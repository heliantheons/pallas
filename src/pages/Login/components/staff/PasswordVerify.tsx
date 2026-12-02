import { useState, useCallback, useMemo } from 'react';
import { Button, Form, Input, Spinner, toast } from '@heliannuuthus/ui';
import { ArrowLeft, Lock, Eye, EyeOff } from 'lucide-react';
import type {
  ChallengeResponse,
  LoginResponse,
  RedirectAction,
  Connection,
} from '@/types';
import { login, isRedirectAction } from '@/services/api';
import { isRateLimitError, getRateLimitData, showError } from '@/utils/error';
import CaptchaStep from '@/components/CaptchaStep';
import styles from './index.module.scss';

interface PasswordVerifyProps {
  email: string;
  requiresCaptcha: boolean;
  captchaConfig?: Connection;
  pendingActions?: { seq: number; actions: string[] };
  onBack: () => void;
  onLoginSuccess: (response: LoginResponse) => void;
  onRedirectAction: (action: RedirectAction) => void;
  onChallenge: (challenge: ChallengeResponse) => void;
  onError: (error: Error) => void;
}

type ViewState = 'captcha' | 'password';

const PasswordVerify = ({
  email,
  requiresCaptcha,
  captchaConfig,
  pendingActions = { seq: 0, actions: [] },
  onBack,
  onLoginSuccess,
  onRedirectAction,
  onChallenge,
  onError,
}: PasswordVerifyProps) => {
  const form = Form.useForm<{ password: string }>({
    defaultValues: { password: '' },
  });
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [_captchaVerified, setCaptchaVerified] = useState(false);
  const [dynamicRequireCaptcha, setDynamicRequireCaptcha] = useState(false);
  const [lastPendingSeq, setLastPendingSeq] = useState(0);

  const needsCaptcha =
    (requiresCaptcha || dynamicRequireCaptcha) && !!captchaConfig;
  const initialView: ViewState = needsCaptcha ? 'captcha' : 'password';
  const [viewState, setViewState] = useState<ViewState>(initialView);

  if (pendingActions.seq !== 0 && pendingActions.seq !== lastPendingSeq) {
    setLastPendingSeq(pendingActions.seq);
    if (
      pendingActions.actions.some(
        (a) => captchaConfig && a === captchaConfig.connection
      )
    ) {
      setDynamicRequireCaptcha(true);
      setCaptchaVerified(false);
      setViewState('captcha');
    }
  }

  const performLogin = useCallback(
    async (password: string) => {
      const response = await login({
        connection: 'staff',
        strategy: 'password',
        principal: email,
        proof: password,
      });

      if (isRedirectAction(response)) {
        onRedirectAction(response);
      } else if (response.challenge) {
        onChallenge(response.challenge);
      } else {
        onLoginSuccess(response);
      }
    },
    [email, onLoginSuccess, onRedirectAction, onChallenge]
  );

  const handleCaptchaSuccess = useCallback(
    async (token: string) => {
      try {
        const captchaResp = await login({
          connection: 'captcha',
          strategy: captchaConfig?.strategy?.[0] ?? 'turnstile',
          proof: token,
        });

        if (isRedirectAction(captchaResp)) {
          if (captchaResp.actions.length > 0) {
            onRedirectAction(captchaResp);
            return;
          }
        }

        setCaptchaVerified(true);
        setViewState('password');
      } catch (error) {
        if (isRateLimitError(error)) {
          const info = getRateLimitData(error);
          toast.warning(`请求过于频繁，请 ${info?.retryAfter || 60} 秒后重试`);
        } else {
          showError(error);
        }
        setViewState('captcha');
      }
    },
    [captchaConfig, onRedirectAction]
  );

  const handleSubmit = useCallback(
    async (values: { password: string }) => {
      setIsLoading(true);
      try {
        await performLogin(values.password);
      } catch (error) {
        if (isRateLimitError(error)) {
          const info = getRateLimitData(error);
          toast.warning(`请求过于频繁，请 ${info?.retryAfter || 60} 秒后重试`);
        } else {
          onError(error instanceof Error ? error : new Error('登录失败'));
        }
      } finally {
        setIsLoading(false);
      }
    },
    [performLogin, onError]
  );

  const backButtonStyle = useMemo<React.CSSProperties>(
    () => ({
      display: 'flex',
      alignItems: 'center',
      gap: 6,
      background: 'none',
      border: 'none',
      padding: 0,
      marginBottom: 20,
      fontSize: 14,
      color: '#6b7280',
      height: 'auto',
      boxShadow: 'none',
    }),
    []
  );

  if (viewState === 'captcha' && captchaConfig) {
    return (
      <CaptchaStep
        siteKey={captchaConfig.identifier!}
        onSuccess={handleCaptchaSuccess}
        onCancel={onBack}
      />
    );
  }

  return (
    <div>
      <Button
        type="button"
        variant="link"
        style={backButtonStyle}
        onClick={onBack}
      >
        <ArrowLeft size={14} aria-hidden="true" />
        其他方式
      </Button>

      <div className={styles.userInfo}>
        <span className={styles.email}>{email}</span>
      </div>

      <Form form={form} onSubmit={handleSubmit} className={styles.form}>
        <Form.Field name="password" rules={{ required: '请输入密码' }}>
          <Input
            type={showPassword ? 'text' : 'password'}
            prefix={<Lock size={16} aria-hidden="true" />}
            suffix={
              <button
                type="button"
                onClick={() => setShowPassword((visible) => !visible)}
                aria-label={showPassword ? '隐藏密码' : '显示密码'}
                style={{
                  border: 'none',
                  background: 'transparent',
                  padding: 0,
                  display: 'inline-flex',
                  alignItems: 'center',
                  color: 'inherit',
                  cursor: 'pointer',
                }}
              >
                {showPassword ? (
                  <EyeOff size={16} aria-hidden="true" />
                ) : (
                  <Eye size={16} aria-hidden="true" />
                )}
              </button>
            }
            placeholder="输入密码"
            disabled={isLoading}
            autoComplete="current-password"
          />
        </Form.Field>

        <Button
          type="submit"
          size="lg"
          block
          disabled={isLoading}
          style={{ marginTop: 8 }}
        >
          {isLoading ? <Spinner size="sm" /> : null}
          登录
        </Button>
      </Form>
    </div>
  );
};

export default PasswordVerify;
