import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Button } from '@heliannuuthus/ui/button';
import { Spinner } from '@heliannuuthus/ui/spinner';
import api, { isRedirectAction } from '@/services/api';
import { getErrorMessage } from '@/utils/error';
import { smartNavigate } from '@/utils/navigation';
import type { AuthError } from '@/types';
import styles from './index.module.scss';

/** 公开授权入口接收 OIDC 查询参数，经由 POST /api/authorize 发起认证流程并按 300 指令跳转。 */
const AuthorizePage = () => {
  const { search } = useLocation();
  const navigate = useNavigate();
  const rawQuery = search.startsWith('?') ? search.slice(1) : search;
  const [loading, setLoading] = useState(Boolean(rawQuery));
  const [error, setError] = useState<string | null>(
    rawQuery ? null : '缺少必要的授权参数'
  );
  const initiatedRef = useRef(false);

  useEffect(() => {
    if (!rawQuery || initiatedRef.current) return;
    initiatedRef.current = true;

    const initiateAuthorize = async () => {
      sessionStorage.setItem('authorize_url', window.location.href);

      try {
        const response = await api.post('/authorize', rawQuery, {
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        });
        if (isRedirectAction(response.data)) {
          smartNavigate(response.data.location, navigate, { replace: true });
          return;
        }
        setError('授权响应异常，请重试');
      } catch (err: unknown) {
        const authError = err as AuthError;
        const desc = authError.data?.error_description as string | undefined;
        const code = authError.data?.error as string | undefined;
        setError(desc || code || getErrorMessage(authError));
      } finally {
        setLoading(false);
      }
    };

    void initiateAuthorize();
  }, [rawQuery, navigate]);

  const handleGoBack = () => {
    if (window.history.length > 1) {
      window.history.back();
    } else {
      window.close();
    }
  };

  if (loading) {
    return (
      <div className={styles.container}>
        <div className={styles.card}>
          <div className={styles.loading}>
            <Spinner />
            <p>正在处理授权请求...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={styles.container}>
        <div className={styles.card}>
          <div className={styles.error}>
            <div className={styles.errorIcon}>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="12" cy="12" r="10" />
                <line x1="15" y1="9" x2="9" y2="15" />
                <line x1="9" y1="9" x2="15" y2="15" />
              </svg>
            </div>
            <h2 className={styles.errorTitle}>授权失败</h2>
            <p className={styles.errorMessage}>{error}</p>
            <Button
              className={styles.errorAction}
              type="button"
              onClick={handleGoBack}
            >
              返回上一页
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return null;
};

export default AuthorizePage;
