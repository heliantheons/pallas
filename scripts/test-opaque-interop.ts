import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { resolve } from 'node:path';
import { createInterface } from 'node:readline';
import { once } from 'node:events';
import {
  startPasswordRegistration,
  finishPasswordRegistration,
  startPasswordLogin,
  finishPasswordLogin,
} from '../src/utils/opaque.ts';

const aegisRoot = process.argv[2];
assert.ok(
  aegisRoot,
  'Usage: node --experimental-strip-types scripts/test-opaque-interop.ts /path/to/aegis'
);
const directory = await mkdtemp(resolve(tmpdir(), 'opaque-interop-'));
const binary = resolve(directory, 'bridge');
const build = spawn(
  'go',
  ['build', '-o', binary, './internal/opaque/testdata/interop'],
  {
    cwd: aegisRoot,
    env: { ...process.env, GOWORK: 'off' },
    stdio: 'inherit',
  }
);
assert.equal((await once(build, 'exit'))[0], 0, 'Go bridge build failed');
const bridge = spawn(binary, [], { stdio: ['pipe', 'pipe', 'inherit'] });
const lines = createInterface({ input: bridge.stdout });
const replies = lines[Symbol.asyncIterator]();

interface Reply {
  uid?: string;
  message?: string;
  openid?: string;
  error?: string;
}

async function request(data: Record<string, unknown>): Promise<Reply> {
  bridge.stdin.write(`${JSON.stringify(data)}\n`);
  const next = await replies.next();
  assert.equal(next.done, false, 'Go bridge exited early');
  return JSON.parse(next.value) as Reply;
}

try {
  const password = 'OPAQUE interop password 2026!';
  const registration = await startPasswordRegistration(password);
  const response = await request({
    action: 'register',
    message: registration.registrationRequest,
  });
  assert.equal(response.error, undefined);
  assert.ok(response.uid && response.message);
  const record = await finishPasswordRegistration({
    password,
    clientRegistrationState: registration.clientRegistrationState,
    registrationResponse: response.message,
  });
  const registered = await request({
    action: 'registered',
    uid: response.uid,
    message: record.registrationRecord,
  });
  assert.equal(registered.openid, 'user-1');

  async function begin(candidate: string, unknown = false) {
    const client = await startPasswordLogin(candidate);
    const server = await request({
      action: 'login',
      flow_id: 'flow-1',
      message: client.ke1,
      unknown,
    });
    assert.equal(server.error, undefined);
    assert.ok(server.uid && server.message);
    const finished = await finishPasswordLogin({
      password: candidate,
      clientLoginState: client.clientLoginState,
      ke2: server.message,
    });
    return { server, finished };
  }

  const valid = await begin(password);
  assert.ok(valid.finished, 'Rust/WASM client failed Go KE2 authentication');
  const foreign = await request({
    action: 'finish',
    flow_id: 'foreign-flow',
    uid: valid.server.uid,
    message: valid.finished.ke3,
  });
  assert.ok(foreign.error, 'Foreign flow accepted KE3');
  const completed = await request({
    action: 'finish',
    flow_id: 'flow-1',
    uid: valid.server.uid,
    message: valid.finished.ke3,
  });
  assert.equal(completed.openid, 'staff-1');
  const replay = await request({
    action: 'finish',
    flow_id: 'flow-1',
    uid: valid.server.uid,
    message: valid.finished.ke3,
  });
  assert.ok(replay.error, 'Replayed KE3 accepted');

  const wrong = await begin('incorrect password');
  assert.equal(wrong.finished, null, 'Wrong password authenticated Go KE2');
  const rejected = await request({
    action: 'finish',
    flow_id: 'flow-1',
    uid: wrong.server.uid,
    message: '',
  });
  assert.ok(rejected.error);
  const fake = await begin(password, true);
  assert.equal(fake.finished, null, 'Unknown user fake record authenticated');
  const fakeRejected = await request({
    action: 'finish',
    flow_id: 'flow-1',
    uid: fake.server.uid,
    message: '',
  });
  assert.ok(fakeRejected.error);
  console.log(
    'OPAQUE Rust/WASM ↔ Go: registration, valid/wrong/fake login, flow binding and replay passed.'
  );
} finally {
  lines.close();
  bridge.stdin.end();
  bridge.kill();
  await rm(directory, { recursive: true, force: true });
}
