import { useState, useEffect, useCallback } from 'react';
import {
  AlertDialog,
  Button,
  Item,
  Tag,
  Typography,
  toast,
} from '@heliannuuthus/ui';
import AegisLoader from '@/components/AegisLoader';
import { IdentityIcon } from '@/components/IdentityIcon';
import { useAuth } from '@/providers/AuthProvider';
import { getIdentities, unbindIdentity } from '@/services/irisApi';
import {
  PLATFORM_IDENTITY_IDS,
  getIdentityLabel,
  isHiddenIdentity,
} from '@/constants/identities';
import { showError } from '@/utils/error';
import type { Identity } from '@/types';
import mediaStyles from './ProfileMedia.module.scss';
import styles from './LinkedAccounts.module.scss';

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

  const visibleIdentities = identities.filter(
    (item) => !isHiddenIdentity(item.idp)
  );
  const identityMap = new Map(
    visibleIdentities.map((item) => [item.idp, item])
  );

  const orderedIds: string[] = [...PLATFORM_IDENTITY_IDS];
  for (const item of visibleIdentities) {
    if (!orderedIds.includes(item.idp)) {
      orderedIds.push(item.idp);
    }
  }

  return (
    <div className={styles.container}>
      <Typography.Text size="sm" tone="muted" className={styles.sectionHint}>
        管理当前账户已关联的登录身份，关联后可直接使用对应账号登录当前账户
      </Typography.Text>

      <Item.Group
        separator
        className={styles.providerGroup}
        items={orderedIds.map((idp) => {
          const bound = identityMap.get(idp);
          const label = getIdentityLabel(idp);
          const mediaClass = `${mediaStyles.tile} ${mediaStyles.brand}`;

          return {
            key: idp,
            className: styles.providerItem,
            media: {
              type: 'icon' as const,
              content: (
                <IdentityIcon
                  idp={idp}
                  size={20}
                  fallbackClassName={mediaStyles.fallbackGlyph}
                />
              ),
            },
            classes: {
              media: mediaClass,
              title: styles.itemTitle,
            },
            title: (
              <>
                <span>{label}</span>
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
                title={`解绑 ${label}`}
                description={`解绑后将无法继续使用 ${label} 直接登录当前账户。确定要解绑吗？`}
                confirm={{
                  label: '确认解绑',
                  variant: 'destructive',
                  onClick: () => void handleUnbind(idp, label),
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
                onClick={() => handleBind(label)}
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
