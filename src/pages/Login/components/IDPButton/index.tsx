import { Button, DropdownMenu, Spinner, Tooltip } from '@heliannuuthus/ui';
import type { DropdownMenuEntry } from '@heliannuuthus/ui';
import { ChevronDown } from 'lucide-react';
import type { Connection } from '@/types';
import styles from './index.module.scss';

interface IDPButtonProps {
  connection: Connection;
  loading?: boolean;
  disabled?: boolean;
  onClick: (strategy?: string) => void;
}

const idpNames: Record<string, string> = {
  github: 'GitHub',
  google: 'Google',
  wechat: '微信',
  feishu: '飞书',
  alipay: '支付宝',
  douyin: '抖音',
  user: '邮箱',
  staff: '平台账号',
};

const strategyNames: Record<string, string> = {
  oauth: 'OAuth 登录',
  web: '网页扫码登录',
  oa: '公众号登录',
};

const iconBrandColors: Record<string, string> = {
  github: '#18181b',
  wechat: '#07c160',
  feishu: '#3370ff',
  alipay: '#1677ff',
  douyin: '#18181b',
  user: '#3f3f46',
  staff: '#364fc7',
};

const IDPIcons: Record<
  string,
  React.FC<{ className?: string; color?: string }>
> = {
  user: ({ className, color }) => (
    <svg
      className={className}
      style={{ color }}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M20 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z" />
    </svg>
  ),
  staff: ({ className, color }) => (
    <svg
      className={className}
      style={{ color }}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 3c1.66 0 3 1.34 3 3s-1.34 3-3 3-3-1.34-3-3 1.34-3 3-3zm0 14.2c-2.5 0-4.71-1.28-6-3.22.03-1.99 4-3.08 6-3.08 1.99 0 5.97 1.09 6 3.08-1.29 1.94-3.5 3.22-6 3.22z" />
    </svg>
  ),
  github: ({ className, color }) => (
    <svg
      className={className}
      style={{ color }}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z" />
    </svg>
  ),
  google: ({ className }) => (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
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
  wechat: ({ className, color }) => (
    <svg
      className={className}
      style={{ color }}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M8.691 2.188C3.891 2.188 0 5.476 0 9.53c0 2.212 1.17 4.203 3.002 5.55a.59.59 0 01.213.665l-.39 1.48c-.019.07-.048.141-.048.213 0 .163.13.295.29.295a.328.328 0 00.186-.059l2.002-1.185a.871.871 0 01.505-.144c.106 0 .21.012.313.036a9.91 9.91 0 002.618.35c.26 0 .518-.013.773-.034-.083-.298-.126-.606-.126-.92 0-3.635 3.532-6.585 7.89-6.585.259 0 .514.013.768.035C16.69 4.994 13.084 2.188 8.691 2.188zm-2.6 4.408c.57 0 1.034.463 1.034 1.034 0 .57-.464 1.034-1.035 1.034-.57 0-1.034-.464-1.034-1.034 0-.571.464-1.034 1.034-1.034zm5.07 0c.57 0 1.034.463 1.034 1.034 0 .57-.464 1.034-1.034 1.034-.571 0-1.035-.464-1.035-1.034 0-.571.464-1.034 1.035-1.034zm5.067 4.61c-3.852 0-6.977 2.603-6.977 5.813 0 3.211 3.125 5.813 6.977 5.813.71 0 1.395-.094 2.04-.266a.67.67 0 01.241-.044c.14 0 .276.039.395.113l1.56.923a.257.257 0 00.145.046c.125 0 .227-.103.227-.23 0-.055-.023-.111-.037-.165l-.305-1.154a.459.459 0 01.166-.519c1.43-1.049 2.345-2.604 2.345-4.317 0-3.21-3.126-5.813-6.977-5.813zm-2.234 3.5c.444 0 .804.36.804.804 0 .444-.36.805-.804.805a.804.804 0 01-.805-.805c0-.444.36-.804.805-.804zm4.468 0c.444 0 .805.36.805.804 0 .444-.361.805-.805.805a.804.804 0 01-.804-.805c0-.444.36-.804.804-.804z" />
    </svg>
  ),
  feishu: ({ className, color }) => (
    <svg
      className={className}
      style={{ color }}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M3.5 3.5L13.2 8.2L20.5 3.5L16.3 13.8L11.8 11.4L3.5 3.5Z" />
      <path
        d="M3.5 3.5L9.4 13.4L20.5 19.8L12.1 20.5L5.2 14.9L3.5 3.5Z"
        opacity="0.72"
      />
    </svg>
  ),
  alipay: ({ className, color }) => (
    <svg
      className={className}
      style={{ color }}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M19.5 3h-15A1.5 1.5 0 003 4.5v15A1.5 1.5 0 004.5 21h15a1.5 1.5 0 001.5-1.5v-15A1.5 1.5 0 0019.5 3zm-1.1 13.1c-1.8-.6-3.7-1.4-5.1-2.1-1.3 1.4-3.1 2.4-5.1 2.4-2.2 0-3.7-1.2-3.7-2.9 0-1.9 1.8-3 4.4-3 1.3 0 2.5.3 3.6.7.4-.9.7-1.8.9-2.7H7.6V7.4h3.9V6.1h1.7v1.3h3.8v1.1h-3.8v1.3h3c-.3 1.3-.8 2.5-1.5 3.6 1.2.5 2.5 1 3.7 1.3v1.4zm-9.6-4.4c-1.5 0-2.5.6-2.5 1.6 0 .9.8 1.5 2 1.5 1.4 0 2.7-.8 3.6-2-.9-.6-2-1.1-3.1-1.1z" />
    </svg>
  ),
  douyin: ({ className, color }) => (
    <svg
      className={className}
      style={{ color }}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z" />
    </svg>
  ),
};

const IDPButton = ({
  connection,
  loading,
  disabled,
  onClick,
}: IDPButtonProps) => {
  const { connection: connName, strategy = [] } = connection;
  const browserStrategies = strategy.filter((s) => s !== 'mp');
  const displayName = idpNames[connName] || connName;
  const IconComponent = IDPIcons[connName];
  const iconColor = iconBrandColors[connName];

  const iconContent = (
    <>
      {loading ? (
        <Spinner className={styles.spinner} />
      ) : IconComponent ? (
        <IconComponent className={styles.icon} color={iconColor} />
      ) : (
        <span className={styles.fallbackInitial}>
          {displayName.charAt(0).toUpperCase()}
        </span>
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
        side="top"
        sideOffset={6}
        content={displayName}
        classNames={{ content: styles.tooltipContent }}
        trigger={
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
        }
      />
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
