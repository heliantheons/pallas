import { Button, DropdownMenu, Spinner, Tooltip } from '@heliannuuthus/ui';
import type { DropdownMenuEntry } from '@heliannuuthus/ui';
import { ChevronDown } from 'lucide-react';
import { IdentityIcon } from '@/components/IdentityIcon';
import { getIdentityLabel } from '@/constants/identities';
import type { Connection } from '@/types';
import styles from './index.module.scss';

interface IDPButtonProps {
  connection: Connection;
  loading?: boolean;
  disabled?: boolean;
  onClick: (strategy?: string) => void;
}

const strategyNames: Record<string, string> = {
  oauth: 'OAuth 登录',
  web: '网页扫码登录',
  oa: '公众号登录',
};

const IDPButton = ({
  connection,
  loading,
  disabled,
  onClick,
}: IDPButtonProps) => {
  const { connection: connName, strategy = [] } = connection;
  const browserStrategies = strategy.filter((s) => s !== 'mp');
  const displayName = getIdentityLabel(connName);

  const iconContent = (
    <>
      {loading ? (
        <Spinner className={styles.spinner} />
      ) : (
        <IdentityIcon
          idp={connName}
          size={18}
          className={styles.icon}
          fallbackClassName={styles.fallbackInitial}
        />
      )}
      {browserStrategies.length > 1 && (
        <span className={styles.chevronBadge} aria-hidden="true">
          <ChevronDown size={9} />
        </span>
      )}
    </>
  );

  if (browserStrategies.length <= 1) {
    return (
      <Tooltip
        placement="top"
        content={displayName}
        classes={{ content: styles.tooltipContent }}
      >
        <Button
          type="button"
          variant="ghost"
          className={styles.iconButton}
          disabled={disabled || loading}
          aria-label={`使用 ${displayName} 登录`}
          onClick={() => onClick(browserStrategies[0])}
        >
          {iconContent}
        </Button>
      </Tooltip>
    );
  }

  const menuItems: DropdownMenuEntry[] = browserStrategies.map((s) => ({
    label: <span className={styles.menuItem}>{strategyNames[s] || s}</span>,
    onSelect: () => onClick(s),
  }));

  return (
    <DropdownMenu
      items={menuItems}
      disabled={disabled || loading}
      trigger={
        <Button
          type="button"
          variant="ghost"
          className={styles.iconButton}
          disabled={disabled || loading}
          aria-label={`使用 ${displayName} 登录`}
          title={displayName}
        >
          {iconContent}
        </Button>
      }
    />
  );
};

export default IDPButton;
