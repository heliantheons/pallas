import { useState, useEffect } from 'react';
import { Avatar, Button, Spinner } from '@heliannuuthus/ui';
import { useNavigate } from 'react-router-dom';
import { getIdentifyContext, confirmIdentify } from '@/services/api';
import { getAvatarInitial } from '@/constants/logos';
import { showError, isFlowExpiredError, showFlowExpired } from '@/utils/error';
import { smartNavigate } from '@/utils/navigation';
import type { AuthError, IdentifyResponse } from '@/types';
import styles from './index.module.scss';

const idpNames: Record<string, string> = {
  github: 'GitHub',
  google: 'Google',
  wechat: '微信',
  'wechat-mp': '微信小程序',
  'wechat-web': '微信网页',
  wecom: '企业微信',
  'alipay-mp': '支付宝小程序',
  'alipay-web': '支付宝网页',
  'tt-mp': '抖音小程序',
  'tt-web': '抖音网页',
  user: '账号密码',
  staff: '平台账号',
};

function BindingPage() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [identifyCtx, setIdentifyCtx] = useState<IdentifyResponse | null>(null);

  useEffect(() => {
    const fetchContext = async () => {
      try {
        const ctx = await getIdentifyContext();
        setIdentifyCtx(ctx);
      } catch (error: unknown) {
        const err = error as AuthError;
        if (isFlowExpiredError(err)) {
          showFlowExpired();
          return;
        }
        showError(error);
        navigate('/login');
      } finally {
        setLoading(false);
      }
    };
    void fetchContext();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleConfirm = async () => {
    setSubmitting(true);
    try {
      const response = await confirmIdentify({ confirm: true });
      smartNavigate(response.location, navigate);
    } catch (error: unknown) {
      const err = error as AuthError;
      if (isFlowExpiredError(err)) {
        showFlowExpired();
        return;
      }
      showError(error);
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancel = async () => {
    setSubmitting(true);
    try {
      const response = await confirmIdentify({ confirm: false });
      smartNavigate(response.location, navigate);
    } catch (error: unknown) {
      const err = error as AuthError;
      if (isFlowExpiredError(err)) {
        showFlowExpired();
        return;
      }
      showError(error);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className={styles.container}>
        <section className={styles.card}>
          <div className={styles.loadingState}>
            <Spinner className={styles.loadingSpinner} />
            <p className={styles.loadingText}>正在获取关联信息...</p>
          </div>
        </section>
      </div>
    );
  }

  if (!identifyCtx) {
    return null;
  }

  const connectionName =
    idpNames[identifyCtx.connection] || identifyCtx.connection;
  const { user } = identifyCtx;
  const displayName = user?.nickname || '未知用户';

  return (
    <div className={styles.container}>
      <section className={styles.card}>
        <div className={styles.body}>
          <Avatar
            shape="square"
            alt={displayName}
            src={user?.picture}
            fallback={{
              children: getAvatarInitial(displayName),
              className: styles.avatarFallback,
            }}
            className={styles.avatar}
          />
          <h1 className={styles.title}>{displayName}</h1>
          <p className={styles.description}>
            您的 {connectionName} 账号与当前已有账户匹配，确认关联后即可直接使用{' '}
            {connectionName} 登录。
          </p>

          <div className={styles.actions}>
            <Button
              type="button"
              size="lg"
              block
              onClick={() => void handleConfirm()}
              disabled={submitting}
              className={styles.primaryButton}
            >
              {submitting ? <Spinner size="sm" /> : null}
              确认关联
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="lg"
              block
              onClick={() => void handleCancel()}
              disabled={submitting}
              className={styles.secondaryButton}
            >
              取消
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}

export default BindingPage;
