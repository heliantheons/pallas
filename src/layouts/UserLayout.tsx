import { useState, useEffect, useCallback, useMemo } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import {
  Avatar,
  Button,
  DropdownMenu,
  Layout,
  Separator,
  Spinner,
  Typography,
  toast,
} from '@heliannuuthus/ui';
import type { DropdownMenuEntry } from '@heliannuuthus/ui';
import { ChevronDown, LogOut } from 'lucide-react';
import { useAuth } from '@/providers/AuthProvider';
import { getProfile } from '@/services/irisApi';
import { IRIS_AUTH_CONFIG } from '@/config/env';
import { getAvatarInitial, getBrandLogoUrl } from '@/constants/logos';
import { passkeyUserCache } from '@/utils/passkeyCache';
import { showError } from '@/utils/error';
import type { UserProfile } from '@/types';
import styles from './UserLayout.module.scss';

const ROUTES = [
  { value: '/u', label: '基本资料' },
  { value: '/u/s', label: '安全设置' },
  { value: '/u/c', label: '关联账号' },
] as const;

const UserLayout = () => {
  const { auth, ready, authenticated, login, logout: authLogout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [brandLogoFailed, setBrandLogoFailed] = useState(false);

  const currentRoute =
    ROUTES.find((item) => item.value === location.pathname) ?? ROUTES[0];

  useEffect(() => {
    if (!ready) return;
    if (!authenticated) {
      void login();
    }
  }, [ready, authenticated, login]);

  const applyProfile = useCallback((data: UserProfile) => {
    setProfile(data);
    passkeyUserCache.stagePasskeyUserHint(IRIS_AUTH_CONFIG.domainId, {
      uid: data.id,
      nickname: data.nickname || '用户',
      picture: data.picture,
    });
  }, []);

  const loadProfile = useCallback(async () => {
    if (!ready || !authenticated) return;
    try {
      const data = await getProfile(auth);
      applyProfile(data);
    } catch (error: unknown) {
      showError(error);
    } finally {
      setLoading(false);
    }
  }, [ready, authenticated, auth, applyProfile]);

  useEffect(() => {
    let cancelled = false;
    if (!ready || !authenticated) return;

    void getProfile(auth)
      .then((data) => {
        if (!cancelled) applyProfile(data);
      })
      .catch((error: unknown) => {
        if (!cancelled) showError(error);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [ready, authenticated, auth, applyProfile]);

  const handleLogout = useCallback(async () => {
    toast.success('已退出登录');
    await authLogout();
  }, [authLogout]);

  const displayName = profile?.nickname || '用户';

  const userMenuItems = useMemo<DropdownMenuEntry[]>(
    () => [
      {
        type: 'label',
        label: (
          <div className={styles.menuUserHeader}>
            <Typography.Text size="sm" weight="semibold">
              {displayName}
            </Typography.Text>
            {profile?.email ? (
              <Typography.Text
                size="sm"
                tone="muted"
                className={styles.menuUserSub}
              >
                {profile.email}
              </Typography.Text>
            ) : profile?.id ? (
              <Typography.Text
                size="sm"
                tone="muted"
                className={styles.menuUserSub}
              >
                {profile.id}
              </Typography.Text>
            ) : null}
          </div>
        ),
      },
      { type: 'separator' },
      ...ROUTES.map((item) => ({
        label: item.label,
        onSelect: () => {
          if (location.pathname !== item.value) {
            navigate(item.value);
          }
        },
      })),
      { type: 'separator' },
      {
        label: '退出登录',
        icon: <LogOut size={14} aria-hidden="true" />,
        destructive: true,
        onSelect: () => {
          void handleLogout();
        },
      },
    ],
    [displayName, profile, location.pathname, navigate, handleLogout]
  );

  if (!ready || !authenticated || loading) {
    return (
      <div className={styles.loading}>
        <Spinner size="lg" />
        <Typography.Text size="sm" tone="muted">
          正在加载账户信息...
        </Typography.Text>
      </div>
    );
  }

  const candidateLogoUrl = getBrandLogoUrl('iris') || '/pallas.svg';
  const irisLogoUrl = brandLogoFailed ? '/pallas.svg' : candidateLogoUrl;

  return (
    <Layout className={styles.page}>
      <div className={styles.headerSticky}>
        <Layout.Header className={styles.topbar}>
          <div className={styles.brand}>
            <img
              src={irisLogoUrl}
              alt="Iris"
              width={32}
              height={32}
              className={styles.brandLogo}
              onError={() => {
                if (!brandLogoFailed && irisLogoUrl !== '/pallas.svg') {
                  setBrandLogoFailed(true);
                }
              }}
            />
            <Typography.Text size="sm" weight="semibold">
              Iris
            </Typography.Text>
            <Typography.Text
              size="sm"
              tone="muted"
              className={styles.brandSep}
              aria-hidden="true"
            >
              /
            </Typography.Text>
            <Typography.Text size="sm" tone="muted">
              个人中心
            </Typography.Text>
          </div>

          <DropdownMenu
            align="end"
            side="bottom"
            items={userMenuItems}
            classes={{ content: styles.userMenuContent }}
            trigger={
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className={styles.userTrigger}
              >
                <Avatar
                  shape="circle"
                  size="default"
                  src={profile?.picture}
                  alt={displayName}
                  fallback={{
                    children: getAvatarInitial(profile?.nickname),
                  }}
                />
                <span className={styles.userName}>{displayName}</span>
                <ChevronDown
                  size={14}
                  className={styles.userChevron}
                  aria-hidden="true"
                />
              </Button>
            }
          />
        </Layout.Header>
      </div>

      <Layout className={styles.body}>
        <Layout.Sidebar
          width={{ expanded: 212 }}
          className={styles.sidebar}
          aria-label="账户菜单"
        >
          <Typography.Text
            size="sm"
            tone="muted"
            weight="medium"
            className={styles.sidebarHeading}
          >
            账户管理
          </Typography.Text>
          <nav className={styles.nav}>
            {ROUTES.map((item) => {
              const isActive = currentRoute.value === item.value;
              return (
                <Button
                  key={item.value}
                  type="button"
                  variant={isActive ? 'secondary' : 'ghost'}
                  block
                  aria-current={isActive ? 'page' : undefined}
                  className={
                    isActive
                      ? `${styles.navItem} ${styles.navItemActive}`
                      : styles.navItem
                  }
                  onClick={() => {
                    if (!isActive) {
                      navigate(item.value);
                    }
                  }}
                >
                  {item.label}
                </Button>
              );
            })}
          </nav>
        </Layout.Sidebar>

        <Layout.Content className={styles.main}>
          <Typography.Title level={4} className={styles.pageTitle}>
            {currentRoute.label}
          </Typography.Title>
          <Separator className={styles.titleSeparator} />
          <Outlet context={{ profile, reloadProfile: loadProfile }} />
        </Layout.Content>
      </Layout>
    </Layout>
  );
};

export default UserLayout;
