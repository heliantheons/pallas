import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, Spinner } from '@heliannuuthus/ui';
import { AlertCircle } from 'lucide-react';
import { useAuth } from '@/providers/AuthProvider';
import { IRIS_AUTH_CONFIG } from '@/config/env';
import styles from './index.module.scss';

const AuthCallbackPage = () => {
  const { auth } = useAuth();
  const navigate = useNavigate();
  const initiatedRef = useRef(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (initiatedRef.current) return;
    initiatedRef.current = true;

    const handleCallback = async () => {
      const result = await auth.handleRedirectCallback();

      if (!result.success) {
        setError(result.error ?? '登录失败');
        return;
      }

      const redirectTo =
        result.redirectTo ?? IRIS_AUTH_CONFIG.defaultRedirectPath;
      navigate(redirectTo, { replace: true });
    };

    void handleCallback();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (error) {
    return (
      <div className={styles.container}>
        <section className={styles.card}>
          <div className={styles.stateBody}>
            <div className={styles.errorBadge} aria-hidden="true">
              <AlertCircle size={24} />
            </div>
            <h1 className={styles.errorTitle}>登录失败</h1>
            <p className={styles.errorMessage}>{error}</p>
            <Button
              type="button"
              className={styles.primaryAction}
              onClick={() => navigate(IRIS_AUTH_CONFIG.defaultRedirectPath)}
            >
              返回账户中心
            </Button>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <section className={styles.card}>
        <div className={styles.stateBody}>
          <Spinner className={styles.loadingSpinner} />
          <p className={styles.loadingText}>正在完成登录...</p>
        </div>
      </section>
    </div>
  );
};

export default AuthCallbackPage;
