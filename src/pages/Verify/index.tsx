import { useState, useEffect, useRef, useCallback } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { Button, Typography, toast } from '@heliannuuthus/ui';
import AegisLoader from '@/components/AegisLoader';
import { ArrowLeft } from 'lucide-react';
import type { ChallengeResponse, ChannelType } from '@/types';
import { initiateChallenge, continueChallenge } from '@/services/api';
import { getWebAuth } from '@/providers/AuthProvider';
import { CHALLENGE_AUDIENCE, IRIS_AUTH_CONFIG } from '@/config/env';
import {
  isInvalidCredentialsError,
  isRateLimitError,
  getRateLimitData,
  isChallengeExpiredError,
  isPreconditionRequiredError,
  showError,
} from '@/utils/error';
import { getBrandLogoUrl } from '@/constants/logos';
import CaptchaStep from '@/components/CaptchaStep';
import ChallengeVerify from '@/pages/Login/components/ChallengeVerify';
import styles from './index.module.scss';

type ViewState = 'init' | 'captcha' | 'code_input' | 'invalid';

const SUPPORTED_CHANNELS: readonly ChannelType[] = [
  'email-code',
  'sms-code',
  'totp',
  'webauthn',
  'telegram-code',
];

const resolveChannelType = (raw?: string | null): ChannelType => {
  if (raw && (SUPPORTED_CHANNELS as readonly string[]).includes(raw)) {
    return raw as ChannelType;
  }
  return 'email-code';
};

interface VerifyRouteState {
  type?: string;
  channelType?: ChannelType;
  channel?: string;
  returnTo?: string;
  title?: string;
}

interface CaptchaConfig {
  siteKey: string;
  strategy: string;
  challengeId: string;
}

const DEFAULT_RETRY_AFTER = 60;

const sanitizeReturnTo = (target?: string | null): string => {
  if (!target) return '/u';
  if (target.startsWith('/') && !target.startsWith('//')) {
    return target;
  }
  return '/u';
};

const getChallengeHint = (
  channelType: ChannelType,
  isAccountChallenge: boolean,
  isMFAChallenge: boolean,
  channel: string
): string => {
  if (channelType === 'totp') {
    return '请输入身份验证器中的 6 位动态口令';
  }
  if (isMFAChallenge) {
    return channelType === 'sms-code'
      ? '验证码已发送至您已绑定的手机号'
      : '验证码已发送至您已绑定的邮箱';
  }
  if (isAccountChallenge) {
    return `如果该账号已注册，验证码已发送至 ${channel}`;
  }
  return `验证码已发送至 ${channel}`;
};

const VerifyPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();

  const state = (location.state ?? {}) as VerifyRouteState;
  const challengeType = state.type || searchParams.get('type') || '';
  const isAccountChallenge =
    challengeType === 'staff:reset' ||
    challengeType === 'user:reset' ||
    challengeType === 'staff:verify' ||
    challengeType === 'user:verify';
  const isMFAChallenge = challengeType === 'mfa:verify';
  const channelType = resolveChannelType(
    state.channelType || searchParams.get('channel_type')
  );
  const channel = state.channel || searchParams.get('channel') || '';
  const requiresChannel =
    !isMFAChallenge && channelType !== 'totp' && channelType !== 'webauthn';
  const requiresAuth =
    !requiresChannel ||
    isMFAChallenge ||
    challengeType === 'staff:email' ||
    challengeType === 'user:email' ||
    challengeType === 'user:phone';
  const canStart =
    Boolean(challengeType) && (!requiresChannel || Boolean(channel));
  const returnTo = sanitizeReturnTo(
    state.returnTo || searchParams.get('return_to')
  );
  const pageTitle = state.title || '安全验证';

  const [viewState, setViewState] = useState<ViewState>(() =>
    canStart ? 'init' : 'invalid'
  );
  const [isLoading, setIsLoading] = useState(false);
  const [challenge, setChallenge] = useState<ChallengeResponse | null>(null);
  const [captchaConfig, setCaptchaConfig] = useState<CaptchaConfig | null>(
    null
  );
  const [brandLogoFailed, setBrandLogoFailed] = useState(false);
  const hasInitiatedRef = useRef(false);

  const handleBack = useCallback(() => {
    navigate(returnTo, { replace: true });
  }, [navigate, returnTo]);

  const startChallenge = useCallback(async () => {
    if (!canStart) {
      setViewState('invalid');
      return;
    }

    setViewState('init');
    setIsLoading(true);
    try {
      let accessToken: string | undefined;
      if (requiresAuth) {
        accessToken =
          (await getWebAuth().getAccessToken(IRIS_AUTH_CONFIG.audience)) ??
          undefined;
        if (!accessToken) {
          toast.error('登录状态已过期，请重新登录');
          handleBack();
          return;
        }
      }

      const response = await initiateChallenge(
        {
          client_id: IRIS_AUTH_CONFIG.clientId,
          audience: CHALLENGE_AUDIENCE,
          type: challengeType,
          channel_type: channelType,
          ...(requiresChannel ? { channel } : {}),
        },
        accessToken
      );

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
          type: channelType,
          hint: getChallengeHint(
            channelType,
            isAccountChallenge,
            isMFAChallenge,
            channel
          ),
          retry_after: response.retry_after ?? DEFAULT_RETRY_AFTER,
          principal: channel,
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
            type: channelType,
            hint: `请求过于频繁，请 ${retryAfter} 秒后重试`,
            retry_after: retryAfter,
            principal: channel,
          });
          setViewState('code_input');
        } else {
          handleBack();
        }
      } else {
        showError(error);
        handleBack();
      }
    } finally {
      setIsLoading(false);
    }
  }, [
    canStart,
    channel,
    challengeType,
    channelType,
    handleBack,
    isAccountChallenge,
    isMFAChallenge,
    requiresAuth,
    requiresChannel,
  ]);

  useEffect(() => {
    if (!canStart || hasInitiatedRef.current) return;
    hasInitiatedRef.current = true;
    void startChallenge();
  }, [canStart, startChallenge]);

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
          type: channelType,
          hint: getChallengeHint(
            channelType,
            isAccountChallenge,
            isMFAChallenge,
            channel
          ),
          retry_after: resp.retry_after ?? DEFAULT_RETRY_AFTER,
          principal: channel,
        });
        setViewState('code_input');
        toast.success(
          isAccountChallenge ? '如该账号已注册，验证码已发送' : '验证码已发送'
        );
      } catch (error: unknown) {
        if (isInvalidCredentialsError(error)) {
          toast.error(
            isAccountChallenge ? '账号或验证码不正确' : '验证码错误，请重试'
          );
        } else if (isRateLimitError(error)) {
          const info = getRateLimitData(error);
          const retryAfter = info?.retryAfter ?? DEFAULT_RETRY_AFTER;
          toast.warning(`请求过于频繁，请 ${retryAfter} 秒后重试`);
          setChallenge({
            challenge_id: info?.challengeId ?? captchaConfig.challengeId,
            type: channelType,
            hint: `请求过于频繁，请 ${retryAfter} 秒后重试`,
            retry_after: retryAfter,
            principal: channel,
          });
          setViewState('code_input');
          return;
        }
        showError(error);
        throw error;
      }
    },
    [captchaConfig, channel, channelType, isAccountChallenge, isMFAChallenge]
  );

  const handleResend = useCallback(async () => {
    await startChallenge();
  }, [startChallenge]);

  const handleContinue = useCallback(
    async (code: string) => {
      if (!challenge) return;

      setIsLoading(true);
      try {
        const verifyResponse = await continueChallenge(challenge.challenge_id, {
          type: channelType,
          proof: code,
        });

        if (
          verifyResponse.required &&
          Object.keys(verifyResponse.required).length > 0
        ) {
          toast.warning('请先完成前置安全验证');
          return;
        }

        if (!verifyResponse.verified) {
          toast.error(
            isAccountChallenge ? '账号或验证码不正确' : '验证码错误，请重试'
          );
          return;
        }

        toast.success('验证通过');
        navigate(returnTo, {
          replace: true,
          state: {
            verified: true,
            type: challengeType,
            challengeToken: verifyResponse.challenge_token,
            channelType,
            channel,
          },
        });
      } catch (error: unknown) {
        if (isInvalidCredentialsError(error)) {
          toast.error(
            isAccountChallenge ? '账号或验证码不正确' : '验证码错误，请重试'
          );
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
    [
      challenge,
      challengeType,
      channelType,
      channel,
      isAccountChallenge,
      navigate,
      returnTo,
      handleResend,
    ]
  );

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
            {pageTitle}
          </Typography.Text>
        </div>

        <div className={styles.body}>
          {viewState === 'invalid' && (
            <div className={styles.centerState}>
              <Typography.Text size="sm" tone="muted">
                缺少待验证的目标信息，请从个人中心重新发起验证
              </Typography.Text>
              <Button type="button" variant="outline" onClick={handleBack}>
                <ArrowLeft size={14} aria-hidden="true" />
                返回个人中心
              </Button>
            </div>
          )}

          {viewState === 'init' && (
            <div className={styles.centerState}>
              <AegisLoader size="md" label="正在发起验证..." />
            </div>
          )}

          {viewState === 'captcha' && captchaConfig && (
            <CaptchaStep
              key={captchaConfig.challengeId}
              siteKey={captchaConfig.siteKey}
              onSuccess={handleCaptchaSuccess}
              onRetry={() => void startChallenge()}
              onCancel={handleBack}
            />
          )}

          {viewState === 'code_input' && challenge && (
            <ChallengeVerify
              challenge={challenge}
              loading={isLoading}
              onContinue={(code) => void handleContinue(code)}
              onCancel={handleBack}
              onResend={
                channelType === 'totp' ? undefined : () => void handleResend()
              }
            />
          )}
        </div>
      </section>
    </div>
  );
};

export default VerifyPage;
