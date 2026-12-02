import { useEffect, useState } from 'react';
import { Button, Dialog } from '@heliannuuthus/ui';
import { FLOW_EXPIRED_EVENT } from '@/utils/error';
import styles from './FlowExpiredDialog.module.scss';

export default function FlowExpiredDialog() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const show = () => setOpen(true);
    window.addEventListener(FLOW_EXPIRED_EVENT, show);
    return () => window.removeEventListener(FLOW_EXPIRED_EVENT, show);
  }, []);

  return (
    <Dialog
      open={open}
      title="登录会话已过期"
      description="当前认证流程已失效，请重新加载页面。"
      showCloseButton={false}
      classNames={{ content: styles.content }}
      footer={
        <Button
          className={styles.reloadButton}
          type="button"
          onClick={() => window.location.reload()}
        >
          重新加载
        </Button>
      }
    />
  );
}
