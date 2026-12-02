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
import { getIdentities, unbindIdentity } from '@/services/api';
import { showError } from '@/utils/error';
import type { Identity } from '@/types';
import styles from './LinkedAccounts.module.scss';

// IDP 图标和名称映射
const idpConfig: Record<string, { name: string; color: string }> = {
  github: { name: 'GitHub', color: '#24292e' },
  google: { name: 'Google', color: '#4285f4' },
  'wechat-mp': { name: '微信', color: '#07c160' },
  'alipay-mp': { name: '支付宝', color: '#1677ff' },
};

const LinkedAccounts = () => {
  const [loading, setLoading] = useState(true);
  const [identities, setIdentities] = useState<Identity[]>([]);

  const loadIdentities = useCallback(async () => {
    try {
      const data = await getIdentities();
      setIdentities(data.identities || []);
    } catch (error: unknown) {
      showError(error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;

    void getIdentities()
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
  }, []);

  const handleUnbind = async (idp: string) => {
    const config = idpConfig[idp] || { name: idp };
    try {
      await unbindIdentity(idp);
      toast.success(`${config.name} 已解绑`);
      loadIdentities();
    } catch (error: unknown) {
      showError(error);
    }
  };

  const handleBind = (idp: string) => {
    // TODO: 跳转到绑定流程
    toast.info(`绑定 ${idpConfig[idp]?.name || idp} 功能开发中`);
  };

  if (loading) {
    return (
      <div className={styles.loading}>
        <Spinner />
      </div>
    );
  }

  // 已绑定的 IDP
  const boundIdps = identities.map((i) => i.idp);

  // 可绑定的 IDP（未绑定的）
  const availableIdps = Object.keys(idpConfig).filter(
    (idp) => !boundIdps.includes(idp)
  );

  return (
    <div className={styles.container}>
      {/* 已绑定的账号 */}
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
                    confirmText="确认解绑"
                    confirmVariant="destructive"
                    cancelText="取消"
                    onConfirm={() => void handleUnbind(identity.idp)}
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

      {/* 可绑定的账号 */}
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

export default LinkedAccounts;
