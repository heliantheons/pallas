import { useState } from 'react';
import { Button, Spinner, toast } from '@heliannuuthus/ui';
import { Fingerprint } from 'lucide-react';
import { getAvatarInitial } from '@/constants/logos';
import type { PasskeyUserHint } from '@/utils/passkeyCache';
import styles from './index.module.scss';

interface SecurityMaskProps {
  userHint: PasskeyUserHint;
  onLogin: () => Promise<void>;
  onSwitch: () => void;
}

const SecurityMask = ({ userHint, onLogin, onSwitch }: SecurityMaskProps) => {
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    setLoading(true);
    try {
      await onLogin();
    } catch (error) {
      if (error instanceof Error) {
        if (
          error.name === 'NotAllowedError' ||
          error.message.includes('cancel')
        ) {
          toast.info('本次验证已取消');
          return;
        }
        if (
          error.message.includes('not found') ||
          error.message.includes('credential')
        ) {
          toast.warning('未检测到可用的安全凭证，请使用其他方式登录');
          onSwitch();
          return;
        }
      }
      toast.error('验证失败，请重试');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.overlay}>
      <div className={styles.avatar}>
        {userHint.picture ? (
          <img src={userHint.picture} alt={userHint.nickname} />
        ) : (
          <div className={styles.avatarFallback}>
            {getAvatarInitial(userHint.nickname)}
          </div>
        )}
      </div>

      <h2 className={styles.title}>欢迎回来</h2>
      <p className={styles.nickname}>{userHint.nickname}</p>
      <p className={styles.subtitle}>使用本机通行密钥快速验证登录</p>

      <Button
        type="button"
        size="lg"
        className={styles.primaryButton}
        onClick={handleLogin}
        disabled={loading}
      >
        {loading ? (
          <Spinner size="sm" />
        ) : (
          <Fingerprint size={18} aria-hidden="true" />
        )}
        验证身份并登录
      </Button>

      <Button
        type="button"
        size="lg"
        variant="ghost"
        className={styles.secondaryButton}
        onClick={onSwitch}
        disabled={loading}
      >
        使用其他方式登录
      </Button>
    </div>
  );
};

export default SecurityMask;
