import { useState, useEffect, useRef, useCallback } from 'react';
import { toast } from '@heliannuuthus/ui';
import AegisLoader from '@/components/AegisLoader';
import type {
  ChallengeResponse,
  LoginResponse,
  RedirectAction,
  AuthContext,
} from '@/types';
import {
  initiateChallenge,
  continueChallenge,
  login,
  isRedirectAction,
} from '@/services/api';
import {
  isInvalidCredentialsError,
  isRateLimitError,
  getRateLimitData,
  showError,
  isChallengeExpiredError,
  isPreconditionRequiredError,
} from '@/utils/error';
import { CHALLENGE_AUDIENCE } from '@/config/env';
import CaptchaStep from '@/components/CaptchaStep';
import ChallengeVerify from '../ChallengeVerify';
import styles from './index.module.scss';

interface EmailOTPVerifyProps {
  email: string;
  authContext: AuthContext | null;
  onBack: () => void;
  onLoginSuccess: (response: LoginResponse) => void;
  onRedirectAction: (action: RedirectAction) => void;
  onChallenge: (challenge: ChallengeResponse) => void;
  onError: (error: Error) => void;
}

type ViewState = 'init' | 'captcha' | 'code_input';

interface CaptchaConfig {
  siteKey: string;
  strategy: string;
  challengeId: string;
}

const DEFAULT_RETRY_AFTER = 60;

const EmailOTPVerify = ({
  email,
  authContext,
  onBack,
  onLoginSuccess,
  onRedirectAction,
  onChallenge,
  onError,
}: EmailOTPVerifyProps) => {
  const [viewState, setViewState] = useState<ViewState>('init');
  const [isLoading, setIsLoading] = useState(false);
  const [emailOTPChallenge, setEmailOTPChallenge] =
    useState<ChallengeResponse | null>(null);
  const [captchaConfig, setCaptchaConfig] = useState<CaptchaConfig | null>(
    null
  );
  const hasInitiatedRef = useRef(false);

  const initiateOTP = useCallback(async () => {
    if (!authContext?.application?.app_id) {
      onError(new Error('认证上下文不完整'));
      return;
    }

    setViewState('init');
    setIsLoading(true);
    try {
      const challengeResponse = await initiateChallenge({
        client_id: authContext.application.app_id,
        audience: CHALLENGE_AUDIENCE,
        type: 'staff:verify',
        channel_type: 'email-code',
        channel: email,
      });

      const captcha = challengeResponse.required?.captcha;
      if (captcha?.identifier) {
        setCaptchaConfig({
          siteKey: captcha.identifier,
          strategy: captcha.strategy?.[0] ?? 'turnstile',
          challengeId: challengeResponse.challenge_id,
        });
        setViewState('captcha');
      } else {
        setEmailOTPChallenge({
          challenge_id: challengeResponse.challenge_id,
          type: 'email-code',
          hint: `如果该邮箱已注册，验证码已发送至 ${email}`,
          retry_after: challengeResponse.retry_after ?? DEFAULT_RETRY_AFTER,
          connection: 'staff',
          principal: email,
        });
        setViewState('code_input');
      }
    } catch (error) {
      if (isRateLimitError(error)) {
        const info = getRateLimitData(error);
        const retryAfter = info?.retryAfter ?? DEFAULT_RETRY_AFTER;
        toast.warning(`请求过于频繁，请 ${retryAfter} 秒后重试`);
        if (info?.challengeId) {
          setEmailOTPChallenge({
            challenge_id: info.challengeId,
            type: 'email-code',
            hint: `验证码发送过于频繁，请 ${retryAfter} 秒后重试`,
            retry_after: retryAfter,
            connection: 'staff',
            principal: email,
          });
          setViewState('code_input');
        } else {
          onBack();
        }
      } else {
        onError(error instanceof Error ? error : new Error('发送验证码失败'));
        onBack();
      }
    } finally {
      setIsLoading(false);
    }
  }, [email, authContext, onError, onBack]);

  useEffect(() => {
    if (!hasInitiatedRef.current) {
      hasInitiatedRef.current = true;
      initiateOTP();
    }
  }, [initiateOTP]);

  const handleCaptchaSuccess = useCallback(
    async (token: string) => {
      if (!captchaConfig) return;

      try {
        const resp = await continueChallenge(captchaConfig.challengeId, {
          type: 'captcha',
          strategy: captchaConfig.strategy,
          proof: token,
        });

        setEmailOTPChallenge({
          challenge_id: captchaConfig.challengeId,
          type: 'email-code',
          hint: `如果该邮箱已注册，验证码已发送至 ${email}`,
          retry_after: resp.retry_after ?? DEFAULT_RETRY_AFTER,
          connection: 'staff',
          principal: email,
        });
        setViewState('code_input');
        toast.success('如该邮箱已注册，验证码已发送');
      } catch (error) {
        if (isRateLimitError(error)) {
          const info = getRateLimitData(error);
          const retryAfter = info?.retryAfter ?? DEFAULT_RETRY_AFTER;
          toast.warning(`请求过于频繁，请 ${retryAfter} 秒后重试`);
          setEmailOTPChallenge({
            challenge_id: info?.challengeId ?? captchaConfig.challengeId,
            type: 'email-code',
            hint: `验证码发送过于频繁，请 ${retryAfter} 秒后重试`,
            retry_after: retryAfter,
            connection: 'staff',
            principal: email,
          });
          setViewState('code_input');
          return;
        }
        showError(error);
        throw error;
      }
    },
    [captchaConfig, email]
  );

  const handleResend = useCallback(async () => {
    if (!authContext?.application?.app_id) return;

    setIsLoading(true);
    try {
      const challengeResponse = await initiateChallenge({
        client_id: authContext.application.app_id,
        audience: CHALLENGE_AUDIENCE,
        type: 'staff:verify',
        channel_type: 'email-code',
        channel: email,
      });

      const captcha = challengeResponse.required?.captcha;
      if (captcha?.identifier) {
        setCaptchaConfig({
          siteKey: captcha.identifier,
          strategy: captcha.strategy?.[0] ?? 'turnstile',
          challengeId: challengeResponse.challenge_id,
        });
        setViewState('captcha');
      } else {
        setEmailOTPChallenge({
          challenge_id: challengeResponse.challenge_id,
          type: 'email-code',
          hint: `如果该邮箱已注册，验证码已发送至 ${email}`,
          retry_after: challengeResponse.retry_after ?? DEFAULT_RETRY_AFTER,
          connection: 'staff',
          principal: email,
        });
        toast.success('如该邮箱已注册，验证码已重新发送');
      }
    } catch (error) {
      if (isRateLimitError(error)) {
        const info = getRateLimitData(error);
        const retryAfter = info?.retryAfter ?? DEFAULT_RETRY_AFTER;
        toast.warning(`请求过于频繁，请 ${retryAfter} 秒后重试`);
        setEmailOTPChallenge((prev) =>
          prev ? { ...prev, retry_after: retryAfter } : prev
        );
      } else {
        showError(error);
      }
    } finally {
      setIsLoading(false);
    }
  }, [email, authContext]);

  const handleCodeVerify = useCallback(
    async (code: string) => {
      if (!emailOTPChallenge) return;

      setIsLoading(true);
      try {
        const verifyResponse = await continueChallenge(
          emailOTPChallenge.challenge_id,
          {
            type: 'email-code',
            proof: code,
          }
        );

        if (
          verifyResponse.required &&
          Object.keys(verifyResponse.required).length > 0
        ) {
          toast.warning('请先完成前置验证');
          setIsLoading(false);
          return;
        }

        if (!verifyResponse.verified) {
          toast.error('账号或验证码不正确');
          setIsLoading(false);
          return;
        }

        if (verifyResponse.challenge_token) {
          const delegateResponse = await login({
            connection: 'email-code',
            proof: verifyResponse.challenge_token,
          });

          if (!isRedirectAction(delegateResponse)) {
            toast.error('验证失败，请重试');
            setIsLoading(false);
            return;
          }

          if (delegateResponse.actions.length > 0) {
            onRedirectAction(delegateResponse);
            return;
          }

          const loginResponse = await login({
            connection: 'staff',
            principal: email,
          });

          if (isRedirectAction(loginResponse)) {
            onRedirectAction(loginResponse);
          } else if (loginResponse.challenge) {
            onChallenge({
              ...loginResponse.challenge,
              connection: 'staff',
              principal: email,
            });
          } else {
            onLoginSuccess(loginResponse);
          }
        }
      } catch (error: unknown) {
        if (isInvalidCredentialsError(error)) {
          toast.error('账号或验证码不正确');
        } else if (isRateLimitError(error)) {
          const info = getRateLimitData(error);
          toast.warning(`请求过于频繁，请 ${info?.retryAfter || 60} 秒后重试`);
        } else if (isChallengeExpiredError(error)) {
          toast.warning('验证码已过期，请重新发送');
          handleResend();
        } else if (isPreconditionRequiredError(error)) {
          const authError = error as {
            data?: {
              required?: Record<
                string,
                { identifier?: string; strategy?: string[] }
              >;
            };
          };
          const captcha = authError.data?.required?.captcha;
          if (captcha?.identifier && emailOTPChallenge) {
            setCaptchaConfig({
              siteKey: captcha.identifier,
              strategy: captcha.strategy?.[0] ?? 'turnstile',
              challengeId: emailOTPChallenge.challenge_id,
            });
            setViewState('captcha');
          } else {
            showError(error);
          }
        } else {
          showError(error);
        }
      } finally {
        setIsLoading(false);
      }
    },
    [
      emailOTPChallenge,
      email,
      onLoginSuccess,
      onRedirectAction,
      onChallenge,
      handleResend,
    ]
  );

  if (viewState === 'init') {
    return (
      <div className={styles.centerContent}>
        <AegisLoader size="sm" label="正在发送验证码..." />
      </div>
    );
  }

  if (viewState === 'captcha' && captchaConfig) {
    return (
      <CaptchaStep
        key={captchaConfig.challengeId}
        siteKey={captchaConfig.siteKey}
        onSuccess={handleCaptchaSuccess}
        onRetry={() => void initiateOTP()}
        onCancel={onBack}
      />
    );
  }

  if (viewState === 'code_input' && emailOTPChallenge) {
    return (
      <ChallengeVerify
        challenge={emailOTPChallenge}
        loading={isLoading}
        onContinue={handleCodeVerify}
        onCancel={onBack}
        onResend={handleResend}
      />
    );
  }

  return null;
};

export default EmailOTPVerify;
