import { useState, useCallback, useRef } from 'react';
import { Button, Spinner } from '@heliannuuthus/ui';
import { ArrowLeft } from 'lucide-react';
import { Turnstile, type TurnstileInstance } from '@marsidev/react-turnstile';
import type { AuthError } from '@/types';
import { getErrorMessage } from '@/utils/error';
import styles from './index.module.scss';

export interface CaptchaStepProps {
  siteKey: string;
  onSuccess: (token: string) => void | Promise<void>;
  onCancel: () => void;
  /** 验证提交失败后点击重试时的回调（如重新创建 Challenge）；未传时仅重置 Turnstile */
  onRetry?: () => void;
  title?: string;
  hint?: string;
}

function resolveErrorMessage(error: unknown): string {
  if (error instanceof Error && error.message) {
    return error.message;
  }
  if (typeof error === 'object' && error !== null && 'status' in error) {
    return getErrorMessage(error as AuthError);
  }
  return '验证失败，请重试';
}

const CaptchaStep = ({
  siteKey,
  onSuccess,
  onCancel,
  onRetry,
  title = '安全验证',
  hint = '请完成人机验证以继续',
}: CaptchaStepProps) => {
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorState, setErrorState] = useState<{
    message: string;
    fromSubmit: boolean;
  } | null>(null);
  const [widgetAttempt, setWidgetAttempt] = useState(0);
  const turnstileRef = useRef<TurnstileInstance>(null);
  const submittedRef = useRef(false);

  const handleSuccess = useCallback(
    async (token: string) => {
      if (submittedRef.current) return;
      submittedRef.current = true;
      setIsSubmitting(true);
      setErrorState(null);
      try {
        await onSuccess(token);
      } catch (error) {
        setErrorState({
          message: resolveErrorMessage(error),
          fromSubmit: true,
        });
      } finally {
        setIsSubmitting(false);
      }
    },
    [onSuccess]
  );

  const handleWidgetLoad = useCallback(() => {
    setIsLoading(false);
  }, []);

  const handleError = useCallback(() => {
    setIsLoading(false);
    setErrorState({ message: '验证加载失败', fromSubmit: false });
  }, []);

  const handleExpire = useCallback(() => {
    if (submittedRef.current || isSubmitting || errorState) return;
    turnstileRef.current?.reset();
  }, [isSubmitting, errorState]);

  const handleRetry = useCallback(() => {
    const shouldInvokeExternalRetry = Boolean(
      errorState?.fromSubmit && onRetry
    );
    submittedRef.current = false;
    setErrorState(null);
    setIsLoading(true);
    setWidgetAttempt((prev) => prev + 1);
    if (shouldInvokeExternalRetry) {
      onRetry?.();
    }
  }, [errorState, onRetry]);

  const showWidget = Boolean(siteKey) && !errorState;

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <Button
          type="button"
          variant="link"
          className={styles.backBtn}
          disabled={isSubmitting}
          onClick={onCancel}
        >
          <ArrowLeft size={12} /> 返回
        </Button>
      </div>

      <div className={styles.content}>
        <h3 className={styles.title}>{title}</h3>
        <p className={styles.hint}>{hint}</p>

        {showWidget && (
          <div className={styles.turnstileWrapper}>
            {isLoading && (
              <div className={styles.loading}>
                <Spinner />
              </div>
            )}

            <Turnstile
              key={widgetAttempt}
              ref={turnstileRef}
              siteKey={siteKey}
              onSuccess={(token) => void handleSuccess(token)}
              onError={handleError}
              onExpire={handleExpire}
              onWidgetLoad={handleWidgetLoad}
              options={{
                theme: 'light',
                size: 'flexible',
              }}
            />
          </div>
        )}

        {isSubmitting && !errorState && (
          <div className={styles.submitting} role="status">
            <Spinner size="sm" />
            <span>正在提交验证...</span>
          </div>
        )}

        {errorState && (
          <div className={styles.errorArea} role="alert">
            <p className={styles.errorText}>{errorState.message}</p>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleRetry}
            >
              重试
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};

export default CaptchaStep;
