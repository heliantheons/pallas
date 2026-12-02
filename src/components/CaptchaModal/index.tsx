import { useState, useCallback, useRef } from 'react';
import { Dialog, Spinner } from '@heliannuuthus/ui';
import { Turnstile, type TurnstileInstance } from '@marsidev/react-turnstile';
import styles from './index.module.scss';

export interface CaptchaModalProps {
  open: boolean;
  siteKey: string;
  challengeId: string;
  onSuccess: (challengeId: string, token: string) => Promise<void>;
  onCancel: () => void;
}

const CaptchaModal = ({
  open,
  siteKey,
  challengeId,
  onSuccess,
  onCancel,
}: CaptchaModalProps) => {
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const turnstileRef = useRef<TurnstileInstance>(null);

  const handleSuccess = useCallback(
    async (token: string) => {
      setIsSubmitting(true);
      try {
        await onSuccess(challengeId, token);
      } catch {
        turnstileRef.current?.reset();
        setIsSubmitting(false);
      }
    },
    [challengeId, onSuccess]
  );

  const handleWidgetLoad = useCallback(() => {
    setIsLoading(false);
  }, []);

  const handleError = useCallback(() => {
    setIsLoading(false);
  }, []);

  const handleExpire = useCallback(() => {
    turnstileRef.current?.reset();
  }, []);

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen && !isSubmitting) onCancel();
      }}
      title="安全验证"
      description="请完成人机验证以继续"
      showCloseButton={!isSubmitting}
      classNames={{ content: styles.captchaModal }}
    >
      <div className={styles.content}>
        <div className={styles.turnstileWrapper}>
          {isLoading && (
            <div className={styles.loading}>
              <Spinner />
            </div>
          )}

          {open && siteKey && (
            <Turnstile
              ref={turnstileRef}
              siteKey={siteKey}
              onSuccess={handleSuccess}
              onError={handleError}
              onExpire={handleExpire}
              onWidgetLoad={handleWidgetLoad}
              options={{
                theme: 'light',
                size: 'flexible',
              }}
            />
          )}
        </div>

        {isSubmitting && (
          <div className={styles.submitting}>
            <Spinner className={styles.smallSpinner} />
            <span>验证中...</span>
          </div>
        )}
      </div>
    </Dialog>
  );
};

export default CaptchaModal;
