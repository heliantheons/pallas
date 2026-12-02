import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Avatar, Button, Card, Spinner, Tabs, toast } from '@heliannuuthus/ui';
import { User, ShieldCheck, Link2, Pencil, LogOut } from 'lucide-react';
import { getProfile } from '@/services/api';
import { showError } from '@/utils/error';
import { passkeyUserCache } from '@/utils/passkeyCache';
import type { UserProfile } from '@/types';
import ProfileInfo from './components/ProfileInfo';
import SecuritySettings from './components/SecuritySettings';
import LinkedAccounts from './components/LinkedAccounts';
import { IRIS_AUTH_CONFIG } from '@/config/env';
import styles from './index.module.scss';

const ProfilePage = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [activeTab, setActiveTab] = useState('profile');

  const loadProfile = useCallback(async () => {
    try {
      const data = await getProfile();
      setProfile(data);
      // 暂存 Passkey 用户提示，供注册成功后写入缓存
      passkeyUserCache.stagePasskeyUserHint(IRIS_AUTH_CONFIG.domainId, {
        uid: data.id,
        nickname: data.nickname || '用户',
        picture: data.picture,
      });
    } catch (error: unknown) {
      showError(error);
      // 未登录则跳转到登录页
      navigate('/login');
    } finally {
      setLoading(false);
    }
  }, [navigate]);

  useEffect(() => {
    let cancelled = false;

    void getProfile()
      .then((data) => {
        if (cancelled) return;
        setProfile(data);
        passkeyUserCache.stagePasskeyUserHint(IRIS_AUTH_CONFIG.domainId, {
          uid: data.id,
          nickname: data.nickname || '用户',
          picture: data.picture,
        });
      })
      .catch((error: unknown) => {
        if (cancelled) return;
        showError(error);
        navigate('/login');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [navigate]);

  const handleLogout = () => {
    // TODO: 调用登出 API
    toast.success('已退出登录');
    navigate('/login');
  };

  if (loading) {
    return (
      <div className={styles.loading}>
        <Spinner size="lg" />
      </div>
    );
  }

  if (!profile) {
    return null;
  }

  const tabItems = [
    {
      value: 'profile',
      label: (
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
          <User size={15} aria-hidden="true" />
          个人信息
        </span>
      ),
      content: <ProfileInfo profile={profile} onUpdate={loadProfile} />,
    },
    {
      value: 'security',
      label: (
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
          <ShieldCheck size={15} aria-hidden="true" />
          安全设置
        </span>
      ),
      content: <SecuritySettings />,
    },
    {
      value: 'linked',
      label: (
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
          <Link2 size={15} aria-hidden="true" />
          关联账号
        </span>
      ),
      content: <LinkedAccounts />,
    },
  ];

  return (
    <div className={styles.container}>
      <div className={styles.content}>
        {/* 头部用户卡片 */}
        <Card className={styles.headerCard}>
          <div className={styles.userHeader}>
            <div className={styles.avatarSection}>
              <Avatar
                alt={profile.nickname || '用户'}
                src={profile.picture}
                fallback={<User size={32} aria-hidden="true" />}
                style={{ width: 80, height: 80 }}
                className={styles.avatar}
              />
              <Button
                type="button"
                variant="ghost"
                className={styles.editAvatarBtn}
                size="sm"
              >
                <Pencil size={13} aria-hidden="true" />
                更换头像
              </Button>
            </div>
            <div className={styles.userInfo}>
              <h1 className={styles.nickname}>{profile.nickname || '用户'}</h1>
              <p className={styles.userId}>ID: {profile.id}</p>
              {profile.email && (
                <p className={styles.email}>
                  {profile.email}
                  {profile.email_verified && (
                    <span className={styles.verified}>已验证</span>
                  )}
                </p>
              )}
            </div>
            <Button
              type="button"
              variant="ghost"
              onClick={handleLogout}
              className={styles.logoutBtn}
            >
              <LogOut size={15} aria-hidden="true" />
              退出登录
            </Button>
          </div>
        </Card>

        {/* 设置内容 */}
        <Card className={styles.settingsCard}>
          <Tabs
            value={activeTab}
            onChange={(value) => {
              if (value) setActiveTab(value);
            }}
            items={tabItems}
            variant="line"
            className={styles.tabs}
          />
        </Card>
      </div>
    </div>
  );
};

export default ProfilePage;
