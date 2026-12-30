import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { Popover, Tooltip, toast } from '@heliannuuthus/ui';
import AegisLoader from '@/components/AegisLoader';
import { useLocation, useNavigate } from 'react-router-dom';
import clsx from 'clsx';
import {
  getConnections,
  getAuthContext,
  login,
  continueChallenge,
  initiateIDP,
  isRedirectAction,
} from '@/services/api';
import {
  showError,
  isInvalidCredentialsError,
  isFlowExpiredError,
  showFlowExpired,
  isRateLimitError,
  getRateLimitData,
} from '@/utils/error';
import { smartNavigate } from '@/utils/navigation';
import { resolveBrandLogoUrl } from '@/constants/logos';
import { passkeyUserCache } from '@/utils/passkeyCache';
import type {
  ConnectionsMap,
  Connection,
  LoginResponse,
  RedirectAction,
  ChallengeResponse,
  AuthError,
  AuthContext,
  ServiceInfo,
  WebAuthnRequestOptions,
} from '@/types';
import IDPButton from './components/IDPButton';
import ChallengeVerify from './components/ChallengeVerify';
import StaffLogin from './components/staff';
import SecurityMask from './components/SecurityMask';
import { isPlatformAuthenticatorAvailable } from './components/WebAuthn';
import {
  convertToPublicKeyOptions,
  convertAssertionResponse,
  performWebAuthnAssertion,
} from './components/WebAuthn/utils';
import styles from './index.module.scss';

const MAX_VISIBLE_SERVICES = 4;

interface AudienceBridgeProps {
  appId?: string;
  appLogoUrl?: string;
  appName?: string;
  services: ServiceInfo[];
}

const ServiceTileIcon = ({ service }: { service: ServiceInfo }) => {
  const logoSrc = resolveBrandLogoUrl(service.logo_url, service.service_id);
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  if (logoSrc && failedSrc !== logoSrc) {
    return (
      <img
        src={logoSrc}
        alt=""
        width={32}
        height={32}
        className={styles.serviceLogo}
        referrerPolicy="no-referrer"
        onError={() => setFailedSrc(logoSrc)}
      />
    );
  }

  return (
    <span className={styles.serviceFallback} aria-hidden="true">
      {service.name.slice(0, 1).toUpperCase()}
    </span>
  );
};

const AudienceBridge = ({
  appId,
  appLogoUrl,
  appName,
  services,
}: AudienceBridgeProps) => {
  const [popoverOpen, setPopoverOpen] = useState(false);
  const [appLogoFailed, setAppLogoFailed] = useState(false);
  const visibleServices = services.slice(0, MAX_VISIBLE_SERVICES);
  const overflowCount = Math.max(0, services.length - MAX_VISIBLE_SERVICES);
  const candidateAppLogo =
    resolveBrandLogoUrl(appLogoUrl, appId || 'aegis') || '/aegis.svg';
  const resolvedAppLogo = appLogoFailed ? '/aegis.svg' : candidateAppLogo;

  const popoverList = (
    <div className={styles.servicePopoverList}>
      {services.map((service) => (
        <div key={service.service_id} className={styles.servicePopoverRow}>
          <span className={styles.servicePopoverIcon}>
            <ServiceTileIcon service={service} />
          </span>
          <span className={styles.servicePopoverText}>
            <strong className={styles.servicePopoverName}>
              {service.name}
            </strong>
            {service.description ? (
              <span className={styles.servicePopoverDesc}>
                {service.description}
              </span>
            ) : null}
          </span>
        </div>
      ))}
    </div>
  );

  return (
    <div className={styles.bridgeRow}>
      <span className={styles.appTile} title={appName || 'Aegis'}>
        <img
          src={resolvedAppLogo}
          alt={appName || 'Aegis'}
          width={34}
          height={34}
          className={styles.appLogo}
          referrerPolicy="no-referrer"
          onError={() => {
            if (!appLogoFailed && resolvedAppLogo !== '/aegis.svg') {
              setAppLogoFailed(true);
            }
          }}
        />
      </span>

      {services.length > 0 && (
        <>
          <span className={styles.authArrow} aria-hidden="true">
            <svg width={24} height={12} viewBox="0 0 24 12" fill="none">
              <path
                d="M1 6h20M16.5 2L21 6l-4.5 4"
                stroke="currentColor"
                strokeWidth={1.4}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>

          <div className={styles.audienceStack} aria-label="此应用将访问的服务">
            {visibleServices.map((service, index) => {
              const isLastWhenNoOverflow =
                overflowCount === 0 && index === visibleServices.length - 1;
              const tooltipContent = (
                <div className={styles.tooltipBody}>
                  <span className={styles.tooltipName}>{service.name}</span>
                  {service.description ? (
                    <span className={styles.tooltipDesc}>
                      {service.description}
                    </span>
                  ) : null}
                </div>
              );

              if (isLastWhenNoOverflow) {
                return (
                  <div key={service.service_id} className={styles.audienceItem}>
                    <Popover
                      open={popoverOpen}
                      onOpenChange={setPopoverOpen}
                      title="此应用将访问以下服务"
                      content={popoverList}
                      side="bottom"
                      align="center"
                      offset={{ side: 10 }}
                      classes={{ content: styles.popoverContent }}
                      trigger={
                        <button
                          type="button"
                          className={styles.audienceTile}
                          aria-label={service.name}
                          title={
                            service.description
                              ? `${service.name}：${service.description}`
                              : service.name
                          }
                        >
                          <ServiceTileIcon service={service} />
                        </button>
                      }
                    />
                  </div>
                );
              }

              return (
                <div key={service.service_id} className={styles.audienceItem}>
                  <Tooltip
                    placement="top"
                    content={tooltipContent}
                    classes={{ content: styles.tooltipContent }}
                  >
                    <button
                      type="button"
                      className={styles.audienceTile}
                      aria-label={service.name}
                      onClick={() => setPopoverOpen((open) => !open)}
                    >
                      <ServiceTileIcon service={service} />
                    </button>
                  </Tooltip>
                </div>
              );
            })}

            {overflowCount > 0 && (
              <div className={styles.audienceItem}>
                <Popover
                  open={popoverOpen}
                  onOpenChange={setPopoverOpen}
                  title="此应用将访问以下服务"
                  content={popoverList}
                  side="bottom"
                  align="center"
                  offset={{ side: 10 }}
                  classes={{ content: styles.popoverContent }}
                  trigger={
                    <button
                      type="button"
                      className={clsx(styles.audienceTile, styles.audienceMore)}
                      aria-label={`查看更多授权服务（还有 ${overflowCount} 项）`}
                      title={`还有 ${overflowCount} 项服务，点击查看全部`}
                    >
                      +{overflowCount}
                    </button>
                  }
                />
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
};

const LegalFooter = ({ className }: { className?: string }) => (
  <footer className={clsx(styles.footer, className)}>
    <span>
      登录即表示您同意
      <a href="/terms" target="_blank" rel="noopener noreferrer">
        服务条款
      </a>
      和
      <a href="/privacy" target="_blank" rel="noopener noreferrer">
        隐私政策
      </a>
    </span>
  </footer>
);

const LoginPage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [authContext, setAuthContext] = useState<AuthContext | null>(null);
  const [connections, setConnections] = useState<ConnectionsMap>({});
  const [loginLoading, setLoginLoading] = useState(false);
  const [activeConnection, setActiveConnection] = useState<string | null>(null);
  const [challenge, setChallenge] = useState<ChallengeResponse | null>(null);
  const [pendingActions, setPendingActions] = useState<{
    seq: number;
    actions: string[];
  }>({ seq: 0, actions: [] });
  const pendingSeqRef = useRef(0);

  // 安全验证遮罩状态（基于 localStorage 预感知）
  const [showSecurityMask, setShowSecurityMask] = useState(false);
  const authDomainId = authContext?.application?.domain_id;
  const requestedServices = useMemo<ServiceInfo[]>(
    () =>
      authContext
        ? 'services' in authContext
          ? (authContext.services ?? [])
          : authContext.service
            ? [authContext.service]
            : []
        : [],
    [authContext]
  );
  const cachedUser = useMemo(
    () => (authDomainId ? passkeyUserCache.get(authDomainId) : null),
    [authDomainId]
  );

  // Staff 登录步骤状态（用于控制头部与社交登录区块的显示）
  const [staffStep, setStaffStep] = useState<'email' | 'verify'>('email');

  // 处理来自 Callback 等页面通过 navigate state 传递的错误消息
  useEffect(() => {
    const state = location.state as { errorMessage?: string } | null;
    if (state?.errorMessage) {
      toast.error(state.errorMessage);
      window.history.replaceState({}, '');
    }
  }, [location.state]);

  // OAuth 回调错误只展示固定文案，避免把上游错误细节带回登录页。
  useEffect(() => {
    const oauthError = new URLSearchParams(location.search).get('oauth_error');
    if (!oauthError) return;

    toast.error('第三方登录未完成，请重试');
    navigate('/login', { replace: true });
  }, [location.search, navigate]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [authContextData, connectionsData] = await Promise.all([
          getAuthContext(),
          getConnections(),
        ]);
        setAuthContext(authContextData);
        setConnections(connectionsData);
      } catch (error) {
        console.error('获取登录信息失败:', error);
        const err = error as AuthError;
        if (isFlowExpiredError(err)) {
          showFlowExpired();
          return;
        }
        showError(error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  // 预加载 Turnstile 脚本，减少 captcha 弹出时的延迟
  useEffect(() => {
    const TURNSTILE_SCRIPT_URL =
      'https://challenges.cloudflare.com/turnstile/v0/api.js';

    if (document.querySelector(`script[src="${TURNSTILE_SCRIPT_URL}"]`)) {
      return;
    }

    const link = document.createElement('link');
    link.rel = 'preload';
    link.href = TURNSTILE_SCRIPT_URL;
    link.as = 'script';
    document.head.appendChild(link);

    return () => {
      link.remove();
    };
  }, []);

  // Session 定时续期：定期调用 getAuthContext 触发后端滑动窗口续期
  useEffect(() => {
    if (loading) return;

    const KEEPALIVE_INTERVAL = 5 * 60 * 1000;
    const timer = setInterval(async () => {
      try {
        await getAuthContext();
      } catch (error) {
        const err = error as AuthError;
        if (isFlowExpiredError(err)) {
          showFlowExpired();
        }
      }
    }, KEEPALIVE_INTERVAL);

    return () => clearInterval(timer);
  }, [loading]);

  /** 处理 300 RedirectAction 响应 */
  const handleRedirectAction = useCallback(
    (action: RedirectAction) => {
      if (action.actions.includes('identify')) {
        navigate('/binding');
        return;
      }
      if (action.actions.length > 0) {
        pendingSeqRef.current += 1;
        setPendingActions({
          seq: pendingSeqRef.current,
          actions: action.actions,
        });
      } else {
        smartNavigate(action.location, navigate);
      }
    },
    [navigate]
  );

  const handleLoginSuccess = useCallback(
    (response: LoginResponse) => {
      if (response.location) {
        smartNavigate(response.location, navigate);
      }
    },
    [navigate]
  );

  const handleIDPEntry = async (connection: string, strategy?: string) => {
    setLoginLoading(true);
    setActiveConnection(connection);

    try {
      const response = await initiateIDP({ connection, strategy });
      if (isRedirectAction(response)) {
        handleRedirectAction(response);
        return;
      }
      if (response.location) {
        smartNavigate(response.location, navigate);
        return;
      }
      throw new Error(`IDP ${connection} did not return a redirect`);
    } catch (error: unknown) {
      const err = error as AuthError;
      if (isFlowExpiredError(err)) {
        showFlowExpired();
        return;
      }
      showError(error);
    } finally {
      setLoginLoading(false);
      setActiveConnection(null);
    }
  };

  const handleChallengeContinue = async (code: string) => {
    if (!challenge) return;

    setLoginLoading(true);
    try {
      const verifyResponse = await continueChallenge(challenge.challenge_id, {
        type: challenge.type,
        proof: code,
      });

      if (
        verifyResponse.required &&
        Object.keys(verifyResponse.required).length > 0
      ) {
        toast.warning('请先完成前置验证');
        return;
      }

      if (!verifyResponse.verified) {
        toast.error('验证失败，请重试');
        return;
      }

      if (
        verifyResponse.challenge_token &&
        challenge.connection &&
        challenge.principal
      ) {
        const loginResponse = await login({
          connection: challenge.connection,
          principal: challenge.principal,
          proof: verifyResponse.challenge_token,
        });

        if (isRedirectAction(loginResponse)) {
          handleRedirectAction(loginResponse);
        } else if (loginResponse.challenge) {
          setChallenge({
            ...loginResponse.challenge,
            connection: challenge.connection,
            principal: challenge.principal,
          });
        } else {
          handleLoginSuccess(loginResponse);
        }
      }
    } catch (error: unknown) {
      if (isInvalidCredentialsError(error)) {
        toast.error('验证码错误，请重试');
      } else if (isRateLimitError(error)) {
        const info = getRateLimitData(error);
        toast.warning(`请求过于频繁，请 ${info?.retryAfter || 60} 秒后重试`);
      } else {
        showError(error);
      }
    } finally {
      setLoginLoading(false);
    }
  };

  const handleChallengeCancel = () => {
    setChallenge(null);
  };

  // 分离 staff 连接单独处理
  const staffConnection = (connections.idp ?? []).find(
    (c) => c.connection === 'staff'
  );

  // 独立 Passkey IDP 连接（仅用于 localStorage 预感知的 SecurityMask）
  const passkeyConnection = useMemo(
    () => (connections.idp ?? []).find((c) => c.connection === 'passkey'),
    [connections]
  );

  // 检查 staff 是否应该显示
  const shouldShowStaff =
    staffConnection &&
    ((staffConnection.strategy ?? []).length > 0 ||
      (staffConnection.delegate ?? []).some((d) =>
        (connections.factor ?? []).some((m) => m.connection === d)
      ));

  // IDP 连接（社交登录图标按钮）：排除小程序策略，避免浏览器环境出现小程序登录
  const idpConnections: Connection[] = useMemo(
    () =>
      (connections.idp ?? [])
        .filter(
          (c) =>
            c.connection !== 'staff' &&
            c.connection !== 'passkey' &&
            c.connection !== 'email' &&
            !(
              c.connection === 'user' &&
              (!c.delegate || c.delegate.length === 0)
            )
        )
        .flatMap((c) => {
          const originalStrategies = c.strategy ?? [];
          const webStrategies = originalStrategies.filter((s) => s !== 'mp');
          if (originalStrategies.length > 0 && webStrategies.length === 0) {
            return [];
          }
          return [{ ...c, strategy: webStrategies }];
        }),
    [connections]
  );
  // Captcha 配置
  const captchaConfig: Connection | undefined = (connections.vchan ?? []).find(
    (c) => c.connection === 'captcha'
  );

  // 安全验证遮罩三条件判断：本地缓存 + 平台认证器 + passkey connection
  useEffect(() => {
    if (loading || !cachedUser || !passkeyConnection) return;

    let cancelled = false;
    isPlatformAuthenticatorAvailable().then((available) => {
      if (!cancelled && available) {
        setShowSecurityMask(true);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [loading, cachedUser, passkeyConnection]);

  // 执行 Passkey WebAuthn 登录流程
  const performPasskeyLogin = useCallback(async () => {
    if (!authContext) {
      throw new Error('认证上下文不完整');
    }

    const entry = await initiateIDP({ connection: 'passkey' });
    if (isRedirectAction(entry)) return entry;

    if (!entry.options) {
      throw new Error('WebAuthn options missing from idp response');
    }

    const publicKeyOptions = convertToPublicKeyOptions(
      entry.options as unknown as WebAuthnRequestOptions
    );
    const credential = await performWebAuthnAssertion(publicKeyOptions);
    const assertionResponse = convertAssertionResponse(credential);

    return login({
      connection: 'passkey',
      proof: JSON.stringify(assertionResponse),
    });
  }, [authContext]);

  const handleSecurityMaskLogin = useCallback(async () => {
    try {
      const loginResponse = await performPasskeyLogin();

      if (isRedirectAction(loginResponse)) {
        handleRedirectAction(loginResponse);
      } else if (loginResponse.challenge) {
        setChallenge(loginResponse.challenge);
      } else {
        handleLoginSuccess(loginResponse);
      }
    } catch (error) {
      if (isRateLimitError(error)) {
        const info = getRateLimitData(error);
        toast.warning(`请求过于频繁，请 ${info?.retryAfter || 60} 秒后重试`);
      } else if (error instanceof Error) {
        if (
          error.name !== 'NotAllowedError' &&
          !error.message.includes('cancel')
        ) {
          showError(error);
        }
      }
    }
  }, [performPasskeyLogin, handleLoginSuccess, handleRedirectAction]);

  const handleSecurityMaskSwitch = useCallback(() => {
    setShowSecurityMask(false);
  }, []);

  const hasConnections = idpConnections.length > 0 || shouldShowStaff;

  if (loading) {
    return (
      <div className={styles.container}>
        <div className={styles.shell}>
          <section className={styles.card}>
            <div className={styles.main}>
              <div className={styles.loadingState}>
                <AegisLoader size="md" label="正在加载..." />
              </div>
            </div>
          </section>
        </div>
      </div>
    );
  }

  if (challenge) {
    return (
      <div className={styles.container}>
        <div className={styles.shell}>
          <section className={styles.card}>
            <div className={styles.main}>
              <ChallengeVerify
                challenge={challenge}
                loading={loginLoading}
                onContinue={handleChallengeContinue}
                onCancel={handleChallengeCancel}
              />
            </div>
            <LegalFooter className={styles.mobileFooter} />
          </section>
          <LegalFooter className={styles.outerFooter} />
        </div>
      </div>
    );
  }

  const isMaskVisible = showSecurityMask && Boolean(cachedUser);

  return (
    <div className={styles.container}>
      <div className={styles.shell}>
        <section className={styles.card}>
          <div className={styles.main}>
            {isMaskVisible && cachedUser ? (
              <SecurityMask
                userHint={cachedUser}
                onLogin={handleSecurityMaskLogin}
                onSwitch={handleSecurityMaskSwitch}
              />
            ) : (
              <>
                {staffStep === 'email' && (
                  <header className={styles.header}>
                    <AudienceBridge
                      appId={authContext?.application?.app_id}
                      appLogoUrl={authContext?.application?.logo_url}
                      appName={authContext?.application?.name}
                      services={requestedServices}
                    />
                    <h1 className={styles.title}>
                      {authContext?.application?.name
                        ? `登录到 ${authContext.application.name}`
                        : '登录到 Aegis'}
                    </h1>
                    {authContext?.application?.description && (
                      <p className={styles.subtitle}>
                        {authContext.application.description}
                      </p>
                    )}
                  </header>
                )}

                <div className={styles.content}>
                  {shouldShowStaff && staffConnection && (
                    <div className={styles.formSection}>
                      <StaffLogin
                        connection={staffConnection}
                        delegatedConnections={connections.factor ?? []}
                        captchaConfig={captchaConfig}
                        authContext={authContext}
                        loading={loginLoading && activeConnection === 'staff'}
                        disabled={loginLoading}
                        pendingActions={pendingActions}
                        onLogin={handleLoginSuccess}
                        onRedirectAction={handleRedirectAction}
                        onChallenge={setChallenge}
                        onStepChange={setStaffStep}
                      />
                    </div>
                  )}

                  {staffStep === 'email' &&
                    shouldShowStaff &&
                    idpConnections.length > 0 && (
                      <div className={styles.divider}>
                        <span>其他登录方式</span>
                      </div>
                    )}

                  {staffStep === 'email' && idpConnections.length > 0 && (
                    <div className={styles.socialSection}>
                      {idpConnections.map((conn) => (
                        <IDPButton
                          key={conn.connection}
                          connection={conn}
                          loading={
                            loginLoading && activeConnection === conn.connection
                          }
                          disabled={loginLoading}
                          onClick={(strategy) =>
                            handleIDPEntry(conn.connection, strategy)
                          }
                        />
                      ))}
                    </div>
                  )}

                  {!hasConnections && (
                    <div className={styles.emptyState}>
                      <p>暂无可用的登录方式</p>
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
          <LegalFooter className={styles.mobileFooter} />
        </section>
        <LegalFooter className={styles.outerFooter} />
      </div>
    </div>
  );
};

export default LoginPage;
