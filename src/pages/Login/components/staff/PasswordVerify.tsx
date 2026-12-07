import { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, Form, Input, Spinner, toast } from '@heliannuuthus/ui';
import { ArrowLeft, Lock, Eye, EyeOff } from 'lucide-react';
import type {
  AuthError,
  ChallengeResponse,
  LoginResponse,
  RedirectAction,
  Connection,
} from '@/types';
import { initiateIDP, login, isRedirectAction } from '@/services/api';
import { startPasswordLogin, finishPasswordLogin } from '@/utils/opaque';
import {
  isRateLimitError,
  getRateLimitData,
  isFlowExpiredError,
  showFlowExpired,
  showError,
} from '@/utils/error';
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
  const navigate = useNavigate();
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
      const { clientLoginState, ke1 } = await startPasswordLogin(password);
      const initResponse = await initiateIDP({
        connection: 'staff',
        strategy: 'password',
        params: {
          principal: email,
          ke1,
        },
      });

      if (isRedirectAction(initResponse)) {
        onRedirectAction(initResponse);
        return;
      }

      const uid = initResponse.uid;
      const ke2 = (initResponse.options as { ke2?: string } | undefined)?.ke2;
      if (!uid || !ke2) {
        throw new Error('密码认证初始化失败，请重试');
      }

      const finished = await finishPasswordLogin({
        password,
        clientLoginState,
        ke2,
      });

      const response = await login({
        connection: 'staff',
        strategy: 'password',
        principal: email,
        uid,
        proof: finished?.ke3 ?? '',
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
        const authErr = error as AuthError;
        if (isFlowExpiredError(authErr)) {
          showFlowExpired();
        } else if (isRateLimitError(error)) {
          const info = getRateLimitData(error);
          toast.warning(`请求过于频繁，请 ${info?.retryAfter || 60} 秒后重试`);
        } else {
          showError(error);
        }
        throw error;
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
        className={styles.backButton}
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
                className={styles.passwordToggle}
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
            className={styles.inputField}
          />
        </Form.Field>

        <Button
          type="submit"
          size="lg"
          block
          disabled={isLoading}
          className={styles.submitButton}
        >
          {isLoading ? <Spinner size="sm" /> : null}
          登录
        </Button>
      </Form>

      <div className={styles.forgotRow}>
        <Button
          type="button"
          variant="link"
          size="sm"
          className={styles.forgotButton}
          onClick={() =>
            navigate('/reset-password', {
              state: { email, returnTo: '/login' },
            })
          }
        >
          忘记密码？
        </Button>
      </div>
    </div>
  );
};

export default PasswordVerify;
