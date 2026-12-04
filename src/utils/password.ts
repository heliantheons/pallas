export const MIN_PASSWORD_LENGTH = 8;
export const MAX_PASSWORD_BYTES = 72;

const textEncoder = new TextEncoder();

export function validateNewPassword(
  password: string,
  confirmPassword: string
): string | null {
  if (!password) {
    return '请输入新密码';
  }
  if ([...password].length < MIN_PASSWORD_LENGTH) {
    return `密码长度至少为 ${MIN_PASSWORD_LENGTH} 位`;
  }
  if (textEncoder.encode(password).length > MAX_PASSWORD_BYTES) {
    return `密码长度不能超过 ${MAX_PASSWORD_BYTES} 字节`;
  }
  if (!confirmPassword) {
    return '请再次输入新密码';
  }
  if (password !== confirmPassword) {
    return '两次输入的密码不一致';
  }
  return null;
}
