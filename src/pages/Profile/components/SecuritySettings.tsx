import { useState, useEffect, useCallback } from 'react';
import {
  AlertDialog,
  Button,
  Card,
  Dialog,
  Empty,
  Input,
  Spinner,
  toast,
} from '@heliannuuthus/ui';
import { ShieldCheck, KeyRound, Trash2, Plus } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { getMFAStatus, setupMFA, completeMFA, deleteMFA } from '@/services/api';
import {
  convertAttestationResponse,
  convertToPublicKeyCreationOptions,
} from '@/pages/Login/components/WebAuthn';
import { passkeyUserCache } from '@/utils/passkeyCache';
import { showError } from '@/utils/error';
import type {
  MFAStatusResponse,
  CredentialSummary,
  SetupTOTPResponse,
  SetupWebAuthnBeginResponse,
} from '@/types';
import { IRIS_AUTH_CONFIG } from '@/config/env';
import styles from './SecuritySettings.module.scss';

const formatCredentialId = (credentialId?: string): string => {
  if (!credentialId) return '';
  if (credentialId.length <= 20) return credentialId;
  return `${credentialId.slice(0, 12)}...${credentialId.slice(-6)}`;
};

const SecuritySettings = () => {
  const [loading, setLoading] = useState(true);
  const [mfaStatus, setMfaStatus] = useState<MFAStatusResponse | null>(null);

  // TOTP 设置状态
  const [totpModalVisible, setTotpModalVisible] = useState(false);
  const [totpSetup, setTotpSetup] = useState<SetupTOTPResponse | null>(null);
  const [totpCode, setTotpCode] = useState('');
  const [totpLoading, setTotpLoading] = useState(false);

  // WebAuthn 设置状态
  const [webauthnLoading, setWebauthnLoading] = useState(false);

  const loadMFAStatus = useCallback(async () => {
    try {
      const data = await getMFAStatus();
      setMfaStatus(data);
    } catch (error: unknown) {
      showError(error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;

    void getMFAStatus()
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
  }, []);

  // ==================== TOTP ====================

  const handleSetupTOTP = async () => {
    try {
      setTotpLoading(true);
      const response = await setupMFA({ type: 'totp' });
      if (response.type === 'totp') {
        setTotpSetup(response as SetupTOTPResponse);
        setTotpModalVisible(true);
      }
    } catch (error: unknown) {
      showError(error);
    } finally {
      setTotpLoading(false);
    }
  };

  const handleConfirmTOTP = async () => {
    if (!totpSetup || !totpCode) return;

    try {
      setTotpLoading(true);
      await completeMFA(totpSetup.uid, {
        type: 'totp',
        code: totpCode,
      });
      toast.success('TOTP 绑定成功');
      setTotpModalVisible(false);
      setTotpSetup(null);
      setTotpCode('');
      loadMFAStatus();
    } catch (error: unknown) {
      showError(error);
    } finally {
      setTotpLoading(false);
    }
  };

  const handleDeleteTOTP = async () => {
    try {
      await deleteMFA({ type: 'totp' });
      toast.success('TOTP 已删除');
      loadMFAStatus();
    } catch (error: unknown) {
      showError(error);
    }
  };

  // ==================== WebAuthn ====================

  const handleSetupWebAuthn = async () => {
    try {
      setWebauthnLoading(true);

      // 1. 开始注册
      const beginResponse = await setupMFA({
        type: 'webauthn',
      });
      if (beginResponse.type !== 'webauthn' || !('options' in beginResponse)) {
        throw new Error('Invalid response');
      }

      const { options, uid } = beginResponse as SetupWebAuthnBeginResponse;

      // 2. 转换选项格式并调用 WebAuthn API
      const publicKeyOptions = convertToPublicKeyCreationOptions(options);
      const credential = await navigator.credentials.create({
        publicKey: publicKeyOptions,
      });

      if (!credential) {
        throw new Error('WebAuthn 注册被取消');
      }

      // 3. 序列化 credential 并完成注册
      const attestationResponse = convertAttestationResponse(
        credential as PublicKeyCredential
      );
      const finishResponse = await completeMFA(uid, {
        type: 'webauthn',
        credential: attestationResponse,
      });

      if ('success' in finishResponse && finishResponse.success) {
        toast.success('安全密钥添加成功');
        // 注册成功后提交已暂存的 Passkey 用户提示
        passkeyUserCache.commitPasskeyUserHint(IRIS_AUTH_CONFIG.domainId);
        loadMFAStatus();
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
      await deleteMFA({ type: 'webauthn', credential_id: credentialId });
      toast.success('安全密钥已删除');

      // 如果删除后没有剩余的 passkey/webauthn 凭证，清除本地缓存
      const remaining = webauthnCredentials?.filter(
        (c) => c.credential_id !== credentialId
      );
      if (!remaining || remaining.length === 0) {
        passkeyUserCache.clear(IRIS_AUTH_CONFIG.domainId);
      }

      loadMFAStatus();
    } catch (error: unknown) {
      showError(error);
    }
  };

  if (loading) {
    return (
      <div className={styles.loading}>
        <Spinner />
      </div>
    );
  }

  const totpCredential = mfaStatus?.credentials.find((c) => c.type === 'totp');
  const webauthnCredentials = mfaStatus?.credentials.filter(
    (c) => c.type === 'webauthn' || c.type === 'passkey'
  );

  return (
    <div className={styles.container}>
      {/* TOTP 验证器 */}
      <Card
        header={{
          title: (
            <span className={styles.cardTitle}>
              <ShieldCheck size={18} aria-hidden="true" /> 验证器应用 (TOTP)
            </span>
          ),
          action: totpCredential ? (
            <AlertDialog
              title="确认删除"
              description="删除 TOTP 后，您将无法使用验证器应用进行二次验证。确定要删除吗？"
              confirmText="确认删除"
              confirmVariant="destructive"
              cancelText="取消"
              onConfirm={() => void handleDeleteTOTP()}
              trigger={
                <Button type="button" variant="destructive" size="sm">
                  <Trash2 size={14} aria-hidden="true" />
                  删除
                </Button>
              }
            />
          ) : (
            <Button
              type="button"
              size="sm"
              onClick={handleSetupTOTP}
              disabled={totpLoading}
            >
              {totpLoading ? (
                <Spinner size="sm" />
              ) : (
                <Plus size={14} aria-hidden="true" />
              )}
              设置
            </Button>
          ),
        }}
        className={styles.card}
      >
        {totpCredential ? (
          <div className={styles.credentialInfo}>
            <p className={styles.status}>
              <span className={styles.enabled}>已启用</span>
            </p>
            {totpCredential.last_used_at && (
              <p className={styles.lastUsed}>
                最后使用:{' '}
                {new Date(totpCredential.last_used_at).toLocaleString()}
              </p>
            )}
          </div>
        ) : (
          <p className={styles.description}>
            使用 Google Authenticator、Microsoft Authenticator
            等验证器应用生成一次性验证码
          </p>
        )}
      </Card>

      {/* WebAuthn / Passkey */}
      <Card
        header={{
          title: (
            <span className={styles.cardTitle}>
              <KeyRound size={18} aria-hidden="true" /> 安全密钥 / Passkey
            </span>
          ),
          action: (
            <Button
              type="button"
              size="sm"
              onClick={handleSetupWebAuthn}
              disabled={webauthnLoading}
            >
              {webauthnLoading ? (
                <Spinner size="sm" />
              ) : (
                <Plus size={14} aria-hidden="true" />
              )}
              添加
            </Button>
          ),
        }}
        className={styles.card}
      >
        {webauthnCredentials && webauthnCredentials.length > 0 ? (
          <div className={styles.credentialList}>
            {webauthnCredentials.map((cred: CredentialSummary) => (
              <div key={cred.id} className={styles.credentialItem}>
                <div className={styles.credentialDetails}>
                  <KeyRound
                    size={18}
                    className={styles.credentialIcon}
                    aria-hidden="true"
                  />
                  <div>
                    <p className={styles.credentialType}>
                      {cred.type === 'passkey' ? 'Passkey' : '安全密钥'}
                    </p>
                    <p className={styles.credentialId}>
                      {formatCredentialId(cred.credential_id)}
                    </p>
                    {cred.last_used_at && (
                      <p className={styles.lastUsed}>
                        最后使用: {new Date(cred.last_used_at).toLocaleString()}
                      </p>
                    )}
                  </div>
                </div>
                <AlertDialog
                  title="确认删除"
                  description="删除此安全密钥后，您将无法使用它进行登录。确定要删除吗？"
                  confirmText="确认删除"
                  confirmVariant="destructive"
                  cancelText="取消"
                  onConfirm={() =>
                    void handleDeleteWebAuthn(cred.credential_id || '')
                  }
                  trigger={
                    <Button type="button" variant="destructive" size="sm">
                      <Trash2 size={14} aria-hidden="true" />
                      删除
                    </Button>
                  }
                />
              </div>
            ))}
          </div>
        ) : (
          <Empty title="暂无安全密钥" />
        )}
      </Card>

      {/* TOTP 设置弹窗 */}
      <Dialog
        title="设置验证器应用"
        open={totpModalVisible}
        onOpenChange={(nextOpen) => {
          if (!nextOpen) {
            setTotpModalVisible(false);
            setTotpSetup(null);
            setTotpCode('');
          }
        }}
        styles={{ content: { maxWidth: 400 } }}
      >
        {totpSetup && (
          <div className={styles.totpSetup}>
            <p className={styles.totpStep}>1. 使用验证器应用扫描下方二维码</p>
            <div className={styles.qrcode}>
              <QRCodeSVG value={totpSetup.otpauth_uri} size={200} />
            </div>

            <p className={styles.totpStep}>或手动输入密钥:</p>
            <div className={styles.secretKey}>
              <code>{totpSetup.secret}</code>
            </div>

            <p className={styles.totpStep}>2. 输入验证器显示的 6 位验证码</p>
            <Input
              placeholder="000000"
              value={totpCode}
              onChange={(e) =>
                setTotpCode(e.target.value.replace(/\D/g, '').slice(0, 6))
              }
              maxLength={6}
              className={styles.codeInput}
            />

            <Button
              type="button"
              block
              onClick={handleConfirmTOTP}
              disabled={totpCode.length !== 6 || totpLoading}
            >
              {totpLoading ? <Spinner size="sm" /> : null}
              确认绑定
            </Button>
          </div>
        )}
      </Dialog>
    </div>
  );
};

export default SecuritySettings;
