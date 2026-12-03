/**
 * iris 域名下的关联账号页面（/u/c 子路由）
 *
 * 使用 irisApi（Bearer Token）替代原有的 Cookie API
 */

import { useState, useEffect, useCallback } from 'react';
import {
  AlertDialog,
  Button,
  Card,
  Empty,
  Spinner,
  toast,
} from '@heliannuuthus/ui';
import { Link2, Trash2 } from 'lucide-react';
import { useAuth } from '@/providers/AuthProvider';
import { getIdentities, unbindIdentity } from '@/services/irisApi';
import { showError } from '@/utils/error';
import type { Identity } from '@/types';
import styles from './LinkedAccounts.module.scss';

const idpConfig: Record<string, { name: string; color: string }> = {
  github: { name: 'GitHub', color: '#24292e' },
  google: { name: 'Google', color: '#4285f4' },
  'wechat-mp': { name: '微信', color: '#07c160' },
  'alipay-mp': { name: '支付宝', color: '#1677ff' },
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

  const handleUnbind = async (idp: string) => {
    const config = idpConfig[idp] || { name: idp };
    try {
      await unbindIdentity(auth, idp);
      toast.success(`${config.name} 已解绑`);
      loadIdentities();
    } catch (error: unknown) {
      showError(error);
    }
  };

  const handleBind = (idp: string) => {
    toast.info(`绑定 ${idpConfig[idp]?.name || idp} 功能开发中`);
  };

  if (loading) {
    return (
      <div className={styles.loading}>
        <Spinner />
      </div>
    );
  }

  const boundIdps = identities.map((i) => i.idp);
  const availableIdps = Object.keys(idpConfig).filter(
    (idp) => !boundIdps.includes(idp)
  );

  return (
    <div className={styles.container}>
      <Card header={{ title: '已关联账号' }} className={styles.card}>
        {identities.length > 0 ? (
          <div className={styles.identityList}>
            {identities.map((identity) => {
              const config = idpConfig[identity.idp] || {
                name: identity.idp,
                color: '#666',
              };
              return (
                <div key={identity.idp} className={styles.identityItem}>
                  <div className={styles.identityInfo}>
                    <span
                      className={styles.identityIcon}
                      style={{ color: config.color }}
                    >
                      <Link2 size={20} aria-hidden="true" />
                    </span>
                    <div>
                      <p className={styles.identityName}>{config.name}</p>
                      <p className={styles.identityDate}>
                        绑定于{' '}
                        {new Date(identity.created_at).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  <AlertDialog
                    title="确认解绑"
                    description={`解绑 ${config.name} 后，您将无法使用该账号登录。确定要解绑吗？`}
                    confirm={{
                      label: '确认解绑',
                      variant: 'destructive',
                      onClick: () => void handleUnbind(identity.idp),
                    }}
                    cancel={{ label: '取消' }}
                    trigger={
                      <Button type="button" variant="destructive" size="sm">
                        <Trash2 size={14} aria-hidden="true" />
                        解绑
                      </Button>
                    }
                  />
                </div>
              );
            })}
          </div>
        ) : (
          <Empty title="暂无关联账号" />
        )}
      </Card>

      {availableIdps.length > 0 && (
        <Card header={{ title: '可关联账号' }} className={styles.card}>
          <div className={styles.availableList}>
            {availableIdps.map((idp) => {
              const config = idpConfig[idp];
              return (
                <Button
                  key={idp}
                  type="button"
                  variant="outline"
                  className={styles.bindButton}
                  onClick={() => handleBind(idp)}
                >
                  <Link2 size={15} aria-hidden="true" />
                  绑定 {config.name}
                </Button>
              );
            })}
          </div>
        </Card>
      )}
    </div>
  );
};

export default IrisLinkedAccounts;
