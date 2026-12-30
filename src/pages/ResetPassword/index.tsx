import { useState, useCallback } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { Button, Input, Spinner, Typography, toast } from '@heliannuuthus/ui';
import { ArrowLeft, CheckCircle2, Eye, EyeOff, Lock, Mail } from 'lucide-react';
import type { AuthError, ChallengeResponse } from '@/types';
import {
  initiateChallenge,
  continueChallenge,
  setPasswordWithOPAQUE,
} from '@/services/api';
import { CHALLENGE_AUDIENCE, IRIS_AUTH_CONFIG } from '@/config/env';
import {
  isInvalidCredentialsError,
  isRateLimitError,
  getRateLimitData,
  isChallengeExpiredError,
  isPreconditionRequiredError,
  showError,
} from '@/utils/error';
import { validateNewPassword } from '@/utils/password';
import { getBrandLogoUrl } from '@/constants/logos';
import CaptchaStep from '@/components/CaptchaStep';
import ChallengeVerify from '@/pages/Login/components/ChallengeVerify';
import styles from './index.module.scss';

type ViewState = 'email' | 'captcha' | 'code_input' | 'new_password' | 'done';

interface ResetPasswordRouteState {
  email?: string;
  returnTo?: string;
}

interface CaptchaConfig {
  siteKey: string;
  strategy: string;
  challengeId: string;
}

const DEFAULT_RETRY_AFTER = 60;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const sanitizeReturnTo = (target?: string | null): string => {
  if (!target) return '/login';
  if (target.startsWith('/') && !target.startsWith('//')) {
    return target;
  }
  return '/login';
};

const ResetPasswordPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();

  const routeState = (location.state ?? {}) as ResetPasswordRouteState;
  const initialEmail = routeState.email || searchParams.get('email') || '';
  const returnTo = sanitizeReturnTo(
    routeState.returnTo || searchParams.get('return_to')
  );

  const [viewState, setViewState] = useState<ViewState>('email');
  const [email, setEmail] = useState(initialEmail);
  const [emailError, setEmailError] = useState<string | null>(null);

  const [isLoading, setIsLoading] = useState(false);
  const [challenge, setChallenge] = useState<ChallengeResponse | null>(null);
  const [captchaConfig, setCaptchaConfig] = useState<CaptchaConfig | null>(
    null
  );
  const [challengeToken, setChallengeToken] = useState('');

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [brandLogoFailed, setBrandLogoFailed] = useState(false);

  const handleBackToReturn = useCallback(() => {
    navigate(returnTo, { replace: true });
  }, [navigate, returnTo]);

  const startResetChallenge = useCallback(async (targetEmail: string) => {
    setIsLoading(true);
    try {
      const response = await initiateChallenge({
        client_id: IRIS_AUTH_CONFIG.clientId,
        audience: CHALLENGE_AUDIENCE,
        type: 'staff:reset',
        channel_type: 'email-code',
        channel: targetEmail,
      });

      const captcha = response.required?.captcha;
      if (captcha?.identifier) {
        setCaptchaConfig({
          siteKey: captcha.identifier,
          strategy: captcha.strategy?.[0] ?? 'turnstile',
          challengeId: response.challenge_id,
        });
        setViewState('captcha');
      } else {
        setChallenge({
          challenge_id: response.challenge_id,
          type: 'email-code',
          hint: `如果该邮箱已注册，验证码已发送至 ${targetEmail}`,
          retry_after: response.retry_after ?? DEFAULT_RETRY_AFTER,
          principal: targetEmail,
        });
        setViewState('code_input');
      }
    } catch (error: unknown) {
      if (isRateLimitError(error)) {
        const info = getRateLimitData(error);
        const retryAfter = info?.retryAfter ?? DEFAULT_RETRY_AFTER;
        toast.warning(`请求过于频繁，请 ${retryAfter} 秒后重试`);
        if (info?.challengeId) {
          setChallenge({
            challenge_id: info.challengeId,
            type: 'email-code',
            hint: `请求过于频繁，请 ${retryAfter} 秒后重试`,
            retry_after: retryAfter,
            principal: targetEmail,
          });
          setViewState('code_input');
        }
      } else {
        showError(error);
      }
    } finally {
      setIsLoading(false);
    }
  }, []);

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed) {
      setEmailError('请输入账号绑定的邮箱地址');
      return;
    }
    if (!EMAIL_PATTERN.test(trimmed)) {
      setEmailError('请输入有效的邮箱地址');
      return;
    }
    setEmailError(null);
    setEmail(trimmed);
    await startResetChallenge(trimmed);
  };

  const handleCaptchaSuccess = useCallback(
    async (token: string) => {
      if (!captchaConfig) return;

      try {
        const resp = await continueChallenge(captchaConfig.challengeId, {
          type: 'captcha',
          strategy: captchaConfig.strategy,
          proof: token,
        });
        setChallenge({
          challenge_id: captchaConfig.challengeId,
          type: 'email-code',
          hint: `如果该邮箱已注册，验证码已发送至 ${email}`,
          retry_after: resp.retry_after ?? DEFAULT_RETRY_AFTER,
          principal: email,
        });
        setViewState('code_input');
        toast.success('如该邮箱已注册，验证码已发送');
      } catch (error: unknown) {
        if (isInvalidCredentialsError(error)) {
          toast.error('账号或验证码不正确');
        } else if (isRateLimitError(error)) {
          const info = getRateLimitData(error);
          const retryAfter = info?.retryAfter ?? DEFAULT_RETRY_AFTER;
          toast.warning(`请求过于频繁，请 ${retryAfter} 秒后重试`);
          setChallenge({
            challenge_id: info?.challengeId ?? captchaConfig.challengeId,
            type: 'email-code',
            hint: `请求过于频繁，请 ${retryAfter} 秒后重试`,
            retry_after: retryAfter,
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
    if (!email) return;
    await startResetChallenge(email);
  }, [email, startResetChallenge]);

  const handleCodeContinue = useCallback(
    async (code: string) => {
      if (!challenge) return;

      setIsLoading(true);
      try {
        const verifyResponse = await continueChallenge(challenge.challenge_id, {
          type: 'email-code',
          proof: code,
        });

        if (
          verifyResponse.required &&
          Object.keys(verifyResponse.required).length > 0
        ) {
          toast.warning('请先完成前置安全验证');
          return;
        }

        if (!verifyResponse.verified || !verifyResponse.challenge_token) {
          toast.error('账号或验证码不正确');
          return;
        }

        setChallengeToken(verifyResponse.challenge_token);
        setNewPassword('');
        setConfirmPassword('');
        setPasswordError(null);
        setViewState('new_password');
      } catch (error: unknown) {
        if (isInvalidCredentialsError(error)) {
          toast.error('账号或验证码不正确');
        } else if (isRateLimitError(error)) {
          const info = getRateLimitData(error);
          toast.warning(`请求过于频繁，请 ${info?.retryAfter || 60} 秒后重试`);
        } else if (isChallengeExpiredError(error)) {
          toast.warning('验证码已过期，请重新发送');
          void handleResend();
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
          if (captcha?.identifier) {
            setCaptchaConfig({
              siteKey: captcha.identifier,
              strategy: captcha.strategy?.[0] ?? 'turnstile',
              challengeId: challenge.challenge_id,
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
    [challenge, handleResend]
  );

  const handleResetPasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const validationError = validateNewPassword(newPassword, confirmPassword);
    if (validationError) {
      setPasswordError(validationError);
      return;
    }
    if (!challengeToken) {
      toast.warning('安全验证凭证已失效，请重新验证邮箱');
      setViewState('email');
      return;
    }

    setPasswordError(null);
    setIsLoading(true);
    try {
      await setPasswordWithOPAQUE(challengeToken, newPassword);
      setChallengeToken('');
      setNewPassword('');
      setConfirmPassword('');
      setViewState('done');
    } catch (error: unknown) {
      const authError = error as AuthError;
      if (isChallengeExpiredError(error)) {
        toast.warning('安全验证已过期或已使用，请重新验证邮箱');
        setChallengeToken('');
        setViewState('email');
      } else if (authError?.status === 404) {
        toast.error('该邮箱未关联任何账户');
        setChallengeToken('');
        setViewState('email');
      } else if (authError?.status === 403) {
        toast.error('该账户已被禁用，无法重置密码');
      } else {
        showError(error);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const candidateLogoUrl = getBrandLogoUrl('iris') || '/pallas.svg';
  const irisLogoUrl = brandLogoFailed ? '/pallas.svg' : candidateLogoUrl;

  return (
    <div className={styles.container}>
      <section className={styles.card}>
        <div className={styles.brandRow}>
          <img
            src={irisLogoUrl}
            alt="Iris"
            width={34}
            height={34}
            className={styles.brandLogo}
            onError={() => {
              if (!brandLogoFailed && irisLogoUrl !== '/pallas.svg') {
                setBrandLogoFailed(true);
              }
            }}
          />
          <Typography.Text size="sm" weight="semibold">
            重置密码
          </Typography.Text>
        </div>

        <div className={styles.body}>
          {viewState === 'email' && (
            <div>
              <div className={styles.headerRow}>
                <Button
                  type="button"
                  variant="link"
                  className={styles.backButton}
                  onClick={handleBackToReturn}
                >
                  <ArrowLeft size={14} aria-hidden="true" />
                  返回
                </Button>
              </div>

              <div className={styles.intro}>
                <Typography.Title level={5}>验证您的邮箱</Typography.Title>
                <Typography.Text size="sm" tone="muted">
                  我们将向您的邮箱发送 6 位验证码以确认身份
                </Typography.Text>
              </div>

              <form
                className={styles.form}
                onSubmit={(e) => void handleEmailSubmit(e)}
              >
                <div className={styles.fieldGroup}>
                  <Input
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (emailError) setEmailError(null);
                    }}
                    placeholder="请输入绑定的邮箱地址"
                    autoComplete="email"
                    autoFocus
                    disabled={isLoading}
                    prefix={<Mail size={16} aria-hidden="true" />}
                  />
                  {emailError && (
                    <Typography.Text size="sm" className={styles.errorText}>
                      {emailError}
                    </Typography.Text>
                  )}
                </div>

                <Button
                  type="submit"
                  size="lg"
                  block
                  disabled={isLoading || !email.trim()}
                  className={styles.submitBtn}
                >
                  {isLoading ? <Spinner size="sm" /> : null}
                  发送验证码
                </Button>
              </form>
            </div>
          )}

          {viewState === 'captcha' && captchaConfig && (
            <CaptchaStep
              key={captchaConfig.challengeId}
              siteKey={captchaConfig.siteKey}
              onSuccess={handleCaptchaSuccess}
              onRetry={() => void startResetChallenge(email)}
              onCancel={() => setViewState('email')}
            />
          )}

          {viewState === 'code_input' && challenge && (
            <ChallengeVerify
              challenge={challenge}
              loading={isLoading}
              onContinue={(code) => void handleCodeContinue(code)}
              onCancel={() => setViewState('email')}
              onResend={() => void handleResend()}
            />
          )}

          {viewState === 'new_password' && (
            <div>
              <div className={styles.verifiedChip}>
                <Mail size={14} aria-hidden="true" />
                <span>{email}</span>
              </div>

              <div className={styles.intro}>
                <Typography.Title level={5}>设置新密码</Typography.Title>
                <Typography.Text size="sm" tone="muted">
                  邮箱验证已通过，请为您的账户设置新的登录密码
                </Typography.Text>
              </div>

              <form
                className={styles.form}
                onSubmit={(e) => void handleResetPasswordSubmit(e)}
              >
                <div className={styles.fieldGroup}>
                  <Typography.Text size="sm" weight="medium">
                    新密码
                  </Typography.Text>
                  <Input
                    type={showNewPassword ? 'text' : 'password'}
                    value={newPassword}
                    onChange={(e) => {
                      setNewPassword(e.target.value);
                      if (passwordError) setPasswordError(null);
                    }}
                    placeholder="请输入至少 8 位新密码"
                    autoComplete="new-password"
                    autoFocus
                    disabled={isLoading}
                    prefix={<Lock size={15} aria-hidden="true" />}
                    suffix={
                      <button
                        type="button"
                        className={styles.passwordToggle}
                        onClick={() => setShowNewPassword((prev) => !prev)}
                        aria-label={showNewPassword ? '隐藏密码' : '显示密码'}
                      >
                        {showNewPassword ? (
                          <EyeOff size={15} aria-hidden="true" />
                        ) : (
                          <Eye size={15} aria-hidden="true" />
                        )}
                      </button>
                    }
                  />
                </div>

                <div className={styles.fieldGroup}>
                  <Typography.Text size="sm" weight="medium">
                    确认新密码
                  </Typography.Text>
                  <Input
                    type={showConfirmPassword ? 'text' : 'password'}
                    value={confirmPassword}
                    onChange={(e) => {
                      setConfirmPassword(e.target.value);
                      if (passwordError) setPasswordError(null);
                    }}
                    placeholder="请再次输入新密码"
                    autoComplete="new-password"
                    disabled={isLoading}
                    prefix={<Lock size={15} aria-hidden="true" />}
                    suffix={
                      <button
                        type="button"
                        className={styles.passwordToggle}
                        onClick={() => setShowConfirmPassword((prev) => !prev)}
                        aria-label={
                          showConfirmPassword ? '隐藏密码' : '显示密码'
                        }
                      >
                        {showConfirmPassword ? (
                          <EyeOff size={15} aria-hidden="true" />
                        ) : (
                          <Eye size={15} aria-hidden="true" />
                        )}
                      </button>
                    }
                  />
                </div>

                {passwordError ? (
                  <Typography.Text size="sm" className={styles.errorText}>
                    {passwordError}
                  </Typography.Text>
                ) : (
                  <Typography.Text size="sm" tone="muted">
                    密码长度至少 8 位，明文密码不会上传至服务器
                  </Typography.Text>
                )}

                <Button
                  type="submit"
                  size="lg"
                  block
                  disabled={isLoading || !newPassword || !confirmPassword}
                  className={styles.submitBtn}
                >
                  {isLoading ? <Spinner size="sm" /> : null}
                  确认重置密码
                </Button>
              </form>
            </div>
          )}

          {viewState === 'done' && (
            <div className={styles.doneState}>
              <CheckCircle2
                size={44}
                className={styles.doneIcon}
                aria-hidden="true"
              />
              <Typography.Title level={5}>密码重置成功</Typography.Title>
              <Typography.Text size="sm" tone="muted">
                您现在可以使用新密码登录账户
              </Typography.Text>
              <div className={styles.doneActions}>
                <Button
                  type="button"
                  size="lg"
                  block
                  onClick={handleBackToReturn}
                >
                  返回登录
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  block
                  onClick={() => navigate('/u', { replace: true })}
                >
                  前往个人中心
                </Button>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default ResetPasswordPage;
