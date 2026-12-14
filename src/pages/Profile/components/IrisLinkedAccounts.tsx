import { useState, useEffect, useCallback } from 'react';
import type { ReactNode } from 'react';
import {
  AlertDialog,
  Button,
  Item,
  Tag,
  Typography,
  toast,
} from '@heliannuuthus/ui';
import AegisLoader from '@/components/AegisLoader';
import { useAuth } from '@/providers/AuthProvider';
import { getIdentities, unbindIdentity } from '@/services/irisApi';
import { showError } from '@/utils/error';
import type { Identity } from '@/types';
import styles from './LinkedAccounts.module.scss';

interface ProviderMeta {
  id: string;
  name: string;
  icon: ReactNode;
}

const PROVIDERS: readonly ProviderMeta[] = [
  {
    id: 'github',
    name: 'GitHub',
    icon: (
      <svg
        viewBox="0 0 24 24"
        fill="currentColor"
        width={17}
        height={17}
        aria-hidden="true"
      >
        <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z" />
      </svg>
    ),
  },
  {
    id: 'google',
    name: 'Google',
    icon: (
      <svg viewBox="0 0 24 24" width={17} height={17} aria-hidden="true">
        <path
          fill="#4285F4"
          d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
        />
        <path
          fill="#34A853"
          d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
        />
        <path
          fill="#FBBC05"
          d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
        />
        <path
          fill="#EA4335"
          d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
        />
      </svg>
    ),
  },
  {
    id: 'wechat-mp',
    name: '微信',
    icon: (
      <svg
        viewBox="0 0 24 24"
        fill="#07c160"
        width={18}
        height={18}
        aria-hidden="true"
      >
        <path d="M8.691 2.188C3.891 2.188 0 5.476 0 9.53c0 2.212 1.17 4.203 3.002 5.55a.59.59 0 01.213.665l-.39 1.48c-.019.07-.048.141-.048.213 0 .163.13.295.29.295a.328.328 0 00.186-.059l2.002-1.185a.871.871 0 01.505-.144c.106 0 .21.012.313.036a9.91 9.91 0 002.618.35c.26 0 .518-.013.773-.034-.083-.298-.126-.606-.126-.92 0-3.635 3.532-6.585 7.89-6.585.259 0 .514.013.768.035C16.69 4.994 13.084 2.188 8.691 2.188zm-2.6 4.408c.57 0 1.034.463 1.034 1.034 0 .57-.464 1.034-1.035 1.034-.57 0-1.034-.464-1.034-1.034 0-.571.464-1.034 1.034-1.034zm5.07 0c.57 0 1.034.463 1.034 1.034 0 .57-.464 1.034-1.034 1.034-.571 0-1.035-.464-1.035-1.034 0-.571.464-1.034 1.035-1.034zm5.067 4.61c-3.852 0-6.977 2.603-6.977 5.813 0 3.211 3.125 5.813 6.977 5.813.71 0 1.395-.094 2.04-.266a.67.67 0 01.241-.044c.14 0 .276.039.395.113l1.56.923a.257.257 0 00.145.046c.125 0 .227-.103.227-.23 0-.055-.023-.111-.037-.165l-.305-1.154a.459.459 0 01.166-.519c1.43-1.049 2.345-2.604 2.345-4.317 0-3.21-3.126-5.813-6.977-5.813zm-2.234 3.5c.444 0 .804.36.804.804 0 .444-.36.805-.804.805a.804.804 0 01-.805-.805c0-.444.36-.804.805-.804zm4.468 0c.444 0 .805.36.805.804 0 .444-.361.805-.805.805a.804.804 0 01-.804-.805c0-.444.36-.804.804-.804z" />
      </svg>
    ),
  },
  {
    id: 'alipay-mp',
    name: '支付宝',
    icon: (
      <svg
        viewBox="0 0 24 24"
        fill="#1677ff"
        width={17}
        height={17}
        aria-hidden="true"
      >
        <path d="M19.5 3h-15A1.5 1.5 0 003 4.5v15A1.5 1.5 0 004.5 21h15a1.5 1.5 0 001.5-1.5v-15A1.5 1.5 0 0019.5 3zm-1.1 13.1c-1.8-.6-3.7-1.4-5.1-2.1-1.3 1.4-3.1 2.4-5.1 2.4-2.2 0-3.7-1.2-3.7-2.9 0-1.9 1.6-3.1 4.1-3.1 1.4 0 2.7.4 3.8.9.5-.9.9-1.9 1.1-2.9H7.2V7.2h4.2V5.8h1.8v1.4h4.2v1.2h-2.1c-.3 1.5-.9 2.9-1.7 4.1 1.5.7 3.3 1.3 4.8 1.7v1.9zM8.5 11.7c-1.4 0-2.3.6-2.3 1.6 0 .9.8 1.5 2 1.5 1.4 0 2.7-.8 3.6-2-.9-.6-2.1-1.1-3.3-1.1z" />
      </svg>
    ),
  },
];

const formatDate = (iso?: string): string => {
  if (!iso) return '';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
};

const IrisLinkedAccounts = () => {
  const { auth } = useAuth();
  const [loading, setLoading] = useState(true);
  const [identities, setIdentities] = useState<Identity[]>([]);

  const loadIdentities = useCallback(async () => {
    try {
      const data = await getIdentities(auth);
      setIdentities(data.identities || []);
    } catch (error: unknown) {
      showError(error);
    } finally {
      setLoading(false);
    }
  }, [auth]);

  useEffect(() => {
    let cancelled = false;

    void getIdentities(auth)
      .then((data) => {
        if (!cancelled) setIdentities(data.identities || []);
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
  }, [auth]);

  const handleUnbind = async (idp: string, name: string) => {
    try {
      await unbindIdentity(auth, idp);
      toast.success(`${name} 已解绑`);
      void loadIdentities();
    } catch (error: unknown) {
      showError(error);
    }
  };

  const handleBind = (name: string) => {
    toast.info(`${name} 绑定功能即将开放`);
  };

  if (loading) {
    return (
      <div className={styles.loading}>
        <AegisLoader size="sm" ariaLabel="正在加载关联账号..." />
      </div>
    );
  }

  const identityMap = new Map(identities.map((item) => [item.idp, item]));
  const extraProviders: ProviderMeta[] = identities
    .filter((item) => !PROVIDERS.some((p) => p.id === item.idp))
    .map((item) => ({
      id: item.idp,
      name: item.idp,
      icon: (
        <span className={styles.fallbackGlyph}>
          {item.idp.slice(0, 1).toUpperCase()}
        </span>
      ),
    }));
  const allRows = [...PROVIDERS, ...extraProviders];

  return (
    <div className={styles.container}>
      <Typography.Text size="sm" tone="muted" className={styles.sectionHint}>
        关联第三方身份后，可直接使用对应账号快捷登录当前账户
      </Typography.Text>

      <Item.Group
        separator
        className={styles.providerGroup}
        items={allRows.map((provider) => {
          const bound = identityMap.get(provider.id);

          return {
            key: provider.id,
            className: styles.providerItem,
            media: {
              type: 'icon' as const,
              content: provider.icon,
            },
            classes: {
              media: styles.itemMedia,
              title: styles.itemTitle,
            },
            title: (
              <>
                <span>{provider.name}</span>
                <Tag type={bound ? 'success' : 'default'}>
                  {bound ? '已关联' : '未关联'}
                </Tag>
              </>
            ),
            description: bound
              ? `关联于 ${formatDate(bound.created_at)}`
              : '尚未关联此登录方式',
            actions: bound ? (
              <AlertDialog
                title={`解绑 ${provider.name}`}
                description={`解绑后将无法继续使用 ${provider.name} 直接登录当前账户。确定要解绑吗？`}
                confirm={{
                  label: '确认解绑',
                  variant: 'destructive',
                  onClick: () => void handleUnbind(provider.id, provider.name),
                }}
                cancel={{ label: '取消' }}
                trigger={
                  <Button type="button" variant="destructive" size="sm">
                    解绑
                  </Button>
                }
              />
            ) : (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => handleBind(provider.name)}
              >
                关联
              </Button>
            ),
          };
        })}
      />
    </div>
  );
};

export default IrisLinkedAccounts;
