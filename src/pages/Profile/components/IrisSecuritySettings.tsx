import { useState, useEffect, useCallback } from 'react';
import {
  AlertDialog,
  Button,
  Dialog,
  Input,
  Item,
  Separator,
  Spinner,
  Tag,
  Typography,
  toast,
} from '@heliannuuthus/ui';
import {
  Copy,
  Check,
  Eye,
  EyeOff,
  Fingerprint,
  KeyRound,
  Lock,
  Mail,
  Plus,
  ShieldCheck,
} from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { useLocation, useNavigate, useOutletContext } from 'react-router-dom';
import { useAuth } from '@/providers/AuthProvider';
import AegisLoader from '@/components/AegisLoader';
import {
  getMFAStatus,
  setupMFA,
  completeMFA,
  deleteMFA,
  resetOwnPassword,
} from '@/services/irisApi';
import {
  convertAttestationResponse,
  convertToPublicKeyCreationOptions,
} from '@/pages/Login/components/WebAuthn';
import { passkeyUserCache } from '@/utils/passkeyCache';
import { IRIS_AUTH_CONFIG } from '@/config/env';
import { isChallengeExpiredError, showError } from '@/utils/error';
import { validateNewPassword } from '@/utils/password';
import type {
  MFAStatusResponse,
  CredentialSummary,
  SetupTOTPResponse,
  SetupWebAuthnBeginResponse,
  UserProfile,
} from '@/types';
import mediaStyles from './ProfileMedia.module.scss';
import styles from './SecuritySettings.module.scss';

const formatCredentialId = (credentialId?: string): string => {
  if (!credentialId) return '';
  if (credentialId.length <= 22) return credentialId;
  return `${credentialId.slice(0, 12)}…${credentialId.slice(-6)}`;
};

const formatDateTime = (iso?: string): string => {
  if (!iso) return '';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
};

interface UserLayoutContext {
  profile: UserProfile | null;
  reloadProfile: () => Promise<void> | void;
}

interface VerifyReturnState {
  verified?: boolean;
  type?: string;
  challengeToken?: string;
}
const IrisSecuritySettings = () => {
  const { auth } = useAuth();
  const { profile, reloadProfile } = useOutletContext<UserLayoutContext>();
  const navigate = useNavigate();
  const location = useLocation();

  const [loading, setLoading] = useState(true);
  const [mfaStatus, setMfaStatus] = useState<MFAStatusResponse | null>(null);

  const [totpModalVisible, setTotpModalVisible] = useState(false);
  const [totpSetup, setTotpSetup] = useState<SetupTOTPResponse | null>(null);
  const [totpCode, setTotpCode] = useState('');
  const [totpLoading, setTotpLoading] = useState(false);
  const [copiedSecret, setCopiedSecret] = useState(false);

  const [webauthnLoading, setWebauthnLoading] = useState(false);

  const initialResetToken = (() => {
    const state = location.state as VerifyReturnState | null;
    if (
      state?.verified &&
      state.type === 'reset_password' &&
      state.challengeToken
    ) {
      return state.challengeToken;
    }
    return '';
  })();

  const [verifyMethodModalVisible, setVerifyMethodModalVisible] =
    useState(false);
  const [resetPasswordModalVisible, setResetPasswordModalVisible] = useState(
    () => Boolean(initialResetToken)
  );
  const [resetChallengeToken, setResetChallengeToken] =
    useState(initialResetToken);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [resetPasswordLoading, setResetPasswordLoading] = useState(false);

  // 从统一验证页 /verify 返回后清理历史状态，避免刷新页面重复触发
  useEffect(() => {
    const state = location.state as VerifyReturnState | null;
    if (
      !state?.verified ||
      state.type !== 'reset_password' ||
      !state.challengeToken
    ) {
      return;
    }
    navigate(location.pathname, { replace: true, state: null });
  }, [location.state, location.pathname, navigate]);

  const loadMFAStatus = useCallback(async () => {
    try {
      const data = await getMFAStatus(auth);
      setMfaStatus(data);
    } catch (error: unknown) {
      showError(error);
    } finally {
      setLoading(false);
    }
  }, [auth]);

  useEffect(() => {
    let cancelled = false;

    void getMFAStatus(auth)
      .then((data) => {
        if (!cancelled) setMfaStatus(data);
      })
      .catch((error: unknown) => {
        if (!cancelled) showError(error);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [auth]);

  const handleSetupTOTP = async () => {
    try {
      setTotpLoading(true);
      const response = await setupMFA(auth, { type: 'totp' });
      if (response.type === 'totp') {
        setTotpSetup(response as SetupTOTPResponse);
        setTotpCode('');
        setCopiedSecret(false);
        setTotpModalVisible(true);
      }
    } catch (error: unknown) {
      showError(error);
    } finally {
      setTotpLoading(false);
    }
  };

  const handleConfirmTOTP = async () => {
    if (!totpSetup || totpCode.length !== 6) return;
    try {
      setTotpLoading(true);
      await completeMFA(auth, totpSetup.uid, {
        type: 'totp',
        code: totpCode,
      });
      toast.success('身份验证器绑定成功');
      setTotpModalVisible(false);
      setTotpSetup(null);
      setTotpCode('');
      void loadMFAStatus();
    } catch (error: unknown) {
      showError(error);
    } finally {
      setTotpLoading(false);
    }
  };

  const handleCopySecret = async () => {
    if (!totpSetup?.secret) return;
    try {
      await navigator.clipboard.writeText(totpSetup.secret);
      setCopiedSecret(true);
      toast.success('密钥已复制');
      window.setTimeout(() => setCopiedSecret(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleDeleteTOTP = async () => {
    try {
      await deleteMFA(auth, { type: 'totp' });
      toast.success('身份验证器已停用');
      void loadMFAStatus();
    } catch (error: unknown) {
      showError(error);
    }
  };

  const handleSetupWebAuthn = async () => {
    try {
      setWebauthnLoading(true);
      const beginResponse = await setupMFA(auth, {
        type: 'webauthn',
      });
      if (beginResponse.type !== 'webauthn' || !('options' in beginResponse)) {
        throw new Error('Invalid response');
      }
      const { options, uid } = beginResponse as SetupWebAuthnBeginResponse;
      const publicKeyOptions = convertToPublicKeyCreationOptions(options);
      const credential = await navigator.credentials.create({
        publicKey: publicKeyOptions,
      });
      if (!credential) throw new Error('WebAuthn 注册被取消');

      const attestationResponse = convertAttestationResponse(
        credential as PublicKeyCredential
      );
      const finishResponse = await completeMFA(auth, uid, {
        type: 'webauthn',
        credential: attestationResponse,
      });

      if ('success' in finishResponse && finishResponse.success) {
        toast.success('安全密钥已添加');
        passkeyUserCache.commitPasskeyUserHint(IRIS_AUTH_CONFIG.domainId);
        void loadMFAStatus();
      } else {
        throw new Error('注册失败');
      }
    } catch (error: unknown) {
      if (error instanceof Error && error.name === 'NotAllowedError') return;
      showError(error);
    } finally {
      setWebauthnLoading(false);
    }
  };

  const handleDeleteWebAuthn = async (credentialId: string) => {
    try {
      await deleteMFA(auth, {
        type: 'webauthn',
        credential_id: credentialId,
      });
      toast.success('安全密钥已移除');
      const remaining = (mfaStatus?.credentials || []).filter(
        (c) =>
          (c.type === 'webauthn' || c.type === 'passkey') &&
          c.credential_id !== credentialId
      );
      if (remaining.length === 0) {
        passkeyUserCache.clear(IRIS_AUTH_CONFIG.domainId);
      }
      void loadMFAStatus();
    } catch (error: unknown) {
      showError(error);
    }
  };

  if (loading) {
    return (
      <div className={styles.loading}>
        <AegisLoader size="sm" ariaLabel="正在加载安全设置..." />
      </div>
    );
  }

  const totpEnabled = mfaStatus?.status?.totp_enabled ?? false;
  const webauthnCredentials: CredentialSummary[] = (
    mfaStatus?.credentials || []
  ).filter((c) => c.type === 'webauthn' || c.type === 'passkey');

  const hasPassword = profile?.has_password ?? false;
  const canVerifyByEmail = Boolean(profile?.email);
  const canVerifyByTotp = Boolean(totpEnabled);
  const passwordActionLabel = hasPassword ? '重置密码' : '设置密码';

  const startPasswordVerify = (channelType: 'email-code' | 'totp') => {
    const channel = channelType === 'email-code' ? profile?.email : undefined;
    if (channelType === 'email-code' && !channel) return;
    setVerifyMethodModalVisible(false);
    navigate('/verify', {
      state: {
        type: 'reset_password',
        channelType,
        channel,
        returnTo: '/u/s',
        title: hasPassword ? '重置密码验证' : '设置密码验证',
      },
    });
  };

  const handleTriggerPasswordReset = () => {
    if (canVerifyByEmail && canVerifyByTotp) {
      setVerifyMethodModalVisible(true);
      return;
    }
    if (canVerifyByEmail) {
      startPasswordVerify('email-code');
      return;
    }
    if (canVerifyByTotp) {
      startPasswordVerify('totp');
      return;
    }
    toast.warning('请先绑定邮箱或启用身份验证器后再操作密码');
  };

  const closeResetPasswordModal = () => {
    setResetPasswordModalVisible(false);
    setResetChallengeToken('');
    setNewPassword('');
    setConfirmPassword('');
    setShowNewPassword(false);
    setShowConfirmPassword(false);
    setPasswordError(null);
  };

  const handleSubmitResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    const validationError = validateNewPassword(newPassword, confirmPassword);
    if (validationError) {
      setPasswordError(validationError);
      return;
    }
    if (!resetChallengeToken) {
      toast.warning('安全验证凭证已失效，请重新验证');
      closeResetPasswordModal();
      return;
    }
    setPasswordError(null);
    try {
      setResetPasswordLoading(true);
      await resetOwnPassword(auth, resetChallengeToken, newPassword);
      toast.success(hasPassword ? '密码已重置' : '密码已设置');
      closeResetPasswordModal();
      await reloadProfile();
    } catch (error: unknown) {
      if (isChallengeExpiredError(error)) {
        toast.warning('安全验证已过期或已使用，请重新验证');
        closeResetPasswordModal();
      } else {
        showError(error);
      }
    } finally {
      setResetPasswordLoading(false);
    }
  };
  return (
    <div className={styles.container}>
      {/* 登录密码 */}
      <section className={styles.section}>
        <Typography.Text
          size="sm"
          tone="muted"
          weight="medium"
          className={styles.sectionLabel}
        >
          登录密码
        </Typography.Text>

        <Item
          className={styles.listItem}
          media={{
            type: 'icon',
            content: <Lock size={16} aria-hidden="true" />,
          }}
          classes={{
            media: `${mediaStyles.tile} ${mediaStyles.klein}`,
            title: styles.itemTitle,
          }}
          title={
            <>
              <span>登录密码</span>
              <Tag type={hasPassword ? 'success' : 'default'}>
                {hasPassword ? '已设置' : '未设置'}
              </Tag>
            </>
          }
          description={
            hasPassword
              ? '通过安全验证后可重置当前账户的登录密码'
              : '设置登录密码后，可使用邮箱和密码登录当前账户'
          }
          actions={
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleTriggerPasswordReset}
            >
              {passwordActionLabel}
            </Button>
          }
        />
      </section>

      <Separator />
      {/* 两步验证（TOTP） */}
      <section className={styles.section}>
        <Typography.Text
          size="sm"
          tone="muted"
          weight="medium"
          className={styles.sectionLabel}
        >
          两步验证
        </Typography.Text>

        <Item
          className={styles.listItem}
          media={{
            type: 'icon',
            content: <ShieldCheck size={16} aria-hidden="true" />,
          }}
          classes={{
            media: `${mediaStyles.tile} ${mediaStyles.emerald}`,
            title: styles.itemTitle,
          }}
          title={
            <>
              <span>身份验证器 (TOTP)</span>
              <Tag type={totpEnabled ? 'success' : 'default'}>
                {totpEnabled ? '已启用' : '未启用'}
              </Tag>
            </>
          }
          description="通过 Google Authenticator、1Password 等应用生成 6 位动态口令"
          actions={
            totpEnabled ? (
              <AlertDialog
                title="停用身份验证器"
                description="停用后登录时将不再要求输入动态验证码。确定要停用吗？"
                confirm={{
                  label: '确认停用',
                  variant: 'destructive',
                  onClick: () => void handleDeleteTOTP(),
                }}
                cancel={{ label: '取消' }}
                trigger={
                  <Button type="button" variant="destructive" size="sm">
                    停用
                  </Button>
                }
              />
            ) : (
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={totpLoading}
                onClick={() => void handleSetupTOTP()}
              >
                {totpLoading ? <Spinner size="sm" /> : null}
                立即启用
              </Button>
            )
          }
        />
      </section>

      <Separator />

      {/* 通行密钥与安全密钥 */}
      <section className={styles.section}>
        <div className={styles.sectionHeader}>
          <div className={styles.sectionHeadingGroup}>
            <Typography.Text
              size="sm"
              tone="muted"
              weight="medium"
              className={styles.sectionLabel}
            >
              通行密钥与安全密钥
            </Typography.Text>
            <Typography.Text size="sm" tone="muted">
              使用指纹、面容 ID 或硬件安全密钥快速无密码登录
            </Typography.Text>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={webauthnLoading}
            onClick={() => void handleSetupWebAuthn()}
          >
            {webauthnLoading ? (
              <Spinner size="sm" />
            ) : (
              <Plus size={14} aria-hidden="true" />
            )}
            添加密钥
          </Button>
        </div>

        {webauthnCredentials.length > 0 ? (
          <Item.Group
            separator
            className={styles.credGroup}
            items={webauthnCredentials.map((cred) => {
              const isPasskey = cred.type === 'passkey';
              const metaText = cred.last_used_at
                ? `最近使用 ${formatDateTime(cred.last_used_at)}`
                : `添加于 ${formatDateTime(cred.created_at)}`;

              return {
                key: cred.id,
                className: styles.listItem,
                media: {
                  type: 'icon' as const,
                  content: isPasskey ? (
                    <Fingerprint size={16} aria-hidden="true" />
                  ) : (
                    <KeyRound size={16} aria-hidden="true" />
                  ),
                },
                classes: {
                  media: `${mediaStyles.tile} ${isPasskey ? mediaStyles.indigo : mediaStyles.amber}`,
                  title: styles.itemTitle,
                },
                title: (
                  <>
                    <span>{isPasskey ? '通行密钥' : '安全密钥'}</span>
                    <Tag type={isPasskey ? 'primary' : 'default'}>
                      {isPasskey ? 'Passkey' : 'WebAuthn'}
                    </Tag>
                    {cred.credential_id ? (
                      <Typography.Code className={styles.credId}>
                        {formatCredentialId(cred.credential_id)}
                      </Typography.Code>
                    ) : null}
                  </>
                ),
                description: metaText,
                actions: (
                  <AlertDialog
                    title="移除此安全密钥"
                    description="移除后将无法继续使用该密钥登录当前账户。确定要移除吗？"
                    confirm={{
                      label: '确认移除',
                      variant: 'destructive',
                      onClick: () =>
                        void handleDeleteWebAuthn(cred.credential_id || ''),
                    }}
                    cancel={{ label: '取消' }}
                    trigger={
                      <Button type="button" variant="destructive" size="xs">
                        移除
                      </Button>
                    }
                  />
                ),
              };
            })}
          />
        ) : (
          <div className={styles.emptyBlock}>
            <Typography.Text size="sm" tone="muted">
              尚未添加通行密钥或硬件安全密钥
            </Typography.Text>
          </div>
        )}
      </section>

      {/* TOTP 绑定弹窗 */}
      <Dialog
        title="绑定身份验证器"
        description="使用验证器应用扫描二维码并输入 6 位动态口令"
        open={totpModalVisible}
        onOpenChange={(nextOpen) => {
          if (!nextOpen) {
            setTotpModalVisible(false);
            setTotpSetup(null);
            setTotpCode('');
          }
        }}
        classes={{ content: styles.totpDialog }}
      >
        {totpSetup && (
          <div className={styles.totpBody}>
            <div className={styles.qrFrame}>
              <QRCodeSVG value={totpSetup.otpauth_uri} size={176} />
            </div>

            <div className={styles.secretRow}>
              <Typography.Code className={styles.secretCode}>
                {totpSetup.secret}
              </Typography.Code>
              <Button
                type="button"
                variant="ghost"
                size="xs"
                className={styles.copySecretBtn}
                onClick={() => void handleCopySecret()}
              >
                {copiedSecret ? (
                  <>
                    <Check size={12} aria-hidden="true" />
                    已复制
                  </>
                ) : (
                  <>
                    <Copy size={12} aria-hidden="true" />
                    复制密钥
                  </>
                )}
              </Button>
            </div>

            <div className={styles.otpBlock}>
              <Typography.Text size="sm" weight="medium">
                输入 6 位验证码
              </Typography.Text>
              <div className={styles.otpWrap}>
                <Input.OTP
                  maxLength={6}
                  variant="separated"
                  value={totpCode}
                  onChange={setTotpCode}
                  disabled={totpLoading}
                  autoFocus
                />
              </div>
            </div>

            <Button
              type="button"
              block
              onClick={() => void handleConfirmTOTP()}
              disabled={totpCode.length !== 6 || totpLoading}
            >
              {totpLoading ? <Spinner size="sm" /> : null}
              确认绑定
            </Button>
          </div>
        )}
      </Dialog>

      {/* 选择重置密码验证方式弹窗 */}
      <Dialog
        title="选择安全验证方式"
        description="完成身份验证后即可设置新的登录密码"
        open={verifyMethodModalVisible}
        onOpenChange={setVerifyMethodModalVisible}
        classes={{ content: styles.passwordDialog }}
      >
        <div className={styles.verifyMethodList}>
          {canVerifyByEmail && (
            <Button
              type="button"
              variant="outline"
              block
              className={styles.verifyMethodBtn}
              onClick={() => startPasswordVerify('email-code')}
            >
              <span
                className={`${mediaStyles.tile} ${mediaStyles.tileSm} ${mediaStyles.sky}`}
                aria-hidden="true"
              >
                <Mail size={15} />
              </span>
              <span className={styles.verifyMethodMeta}>
                <span>邮箱验证码</span>
                <Typography.Text size="sm" tone="muted">
                  {profile?.email}
                </Typography.Text>
              </span>
            </Button>
          )}
          {canVerifyByTotp && (
            <Button
              type="button"
              variant="outline"
              block
              className={styles.verifyMethodBtn}
              onClick={() => startPasswordVerify('totp')}
            >
              <span
                className={`${mediaStyles.tile} ${mediaStyles.tileSm} ${mediaStyles.emerald}`}
                aria-hidden="true"
              >
                <ShieldCheck size={15} />
              </span>
              <span className={styles.verifyMethodMeta}>
                <span>身份验证器 (TOTP)</span>
                <Typography.Text size="sm" tone="muted">
                  使用验证器应用中的 6 位动态口令
                </Typography.Text>
              </span>
            </Button>
          )}
        </div>
      </Dialog>

      {/* 设置/重置密码弹窗 */}
      <Dialog
        title={hasPassword ? '重置登录密码' : '设置登录密码'}
        description="安全验证已通过，请设置新的登录密码"
        open={resetPasswordModalVisible}
        onOpenChange={(nextOpen) => {
          if (!nextOpen) {
            closeResetPasswordModal();
          }
        }}
        classes={{ content: styles.passwordDialog }}
      >
        <form
          className={styles.passwordForm}
          onSubmit={(e) => void handleSubmitResetPassword(e)}
        >
          <div className={styles.passwordFieldGroup}>
            <Typography.Text size="sm" weight="medium">
              新密码
            </Typography.Text>
            <Input
              type={showNewPassword ? 'text' : 'password'}
              value={newPassword}
              onChange={(e) => {
                setNewPassword(e.target.value);
                if (passwordError) setPasswordError(null);
              }}
              placeholder="请输入至少 8 位新密码"
              autoComplete="new-password"
              disabled={resetPasswordLoading}
              autoFocus
              prefix={<Lock size={15} aria-hidden="true" />}
              suffix={
                <button
                  type="button"
                  className={styles.passwordToggle}
                  onClick={() => setShowNewPassword((prev) => !prev)}
                  aria-label={showNewPassword ? '隐藏密码' : '显示密码'}
                >
                  {showNewPassword ? (
                    <EyeOff size={15} aria-hidden="true" />
                  ) : (
                    <Eye size={15} aria-hidden="true" />
                  )}
                </button>
              }
            />
          </div>

          <div className={styles.passwordFieldGroup}>
            <Typography.Text size="sm" weight="medium">
              确认新密码
            </Typography.Text>
            <Input
              type={showConfirmPassword ? 'text' : 'password'}
              value={confirmPassword}
              onChange={(e) => {
                setConfirmPassword(e.target.value);
                if (passwordError) setPasswordError(null);
              }}
              placeholder="请再次输入新密码"
              autoComplete="new-password"
              disabled={resetPasswordLoading}
              prefix={<Lock size={15} aria-hidden="true" />}
              suffix={
                <button
                  type="button"
                  className={styles.passwordToggle}
                  onClick={() => setShowConfirmPassword((prev) => !prev)}
                  aria-label={showConfirmPassword ? '隐藏密码' : '显示密码'}
                >
                  {showConfirmPassword ? (
                    <EyeOff size={15} aria-hidden="true" />
                  ) : (
                    <Eye size={15} aria-hidden="true" />
                  )}
                </button>
              }
            />
          </div>

          {passwordError ? (
            <Typography.Text size="sm" className={styles.passwordError}>
              {passwordError}
            </Typography.Text>
          ) : (
            <Typography.Text size="sm" tone="muted">
              密码长度至少 8 位，明文密码不会上传至服务器
            </Typography.Text>
          )}

          <div className={styles.passwordActions}>
            <Button
              type="button"
              variant="outline"
              onClick={closeResetPasswordModal}
              disabled={resetPasswordLoading}
            >
              取消
            </Button>
            <Button
              type="submit"
              disabled={
                resetPasswordLoading || !newPassword || !confirmPassword
              }
            >
              {resetPasswordLoading ? <Spinner size="sm" /> : null}
              {hasPassword ? '确认重置' : '确认设置'}
            </Button>
          </div>
        </form>
      </Dialog>
    </div>
  );
};

export default IrisSecuritySettings;
