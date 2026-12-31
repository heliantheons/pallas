import { useState, useEffect } from 'react';
import {
  Avatar,
  Button,
  Input,
  Item,
  Separator,
  Spinner,
  Tag,
  Tooltip,
  Typography,
  toast,
} from '@heliannuuthus/ui';
import { Check, Copy, Mail, Phone } from 'lucide-react';
import { useLocation, useNavigate, useOutletContext } from 'react-router-dom';
import { useAuth } from '@/providers/AuthProvider';
import { updateEmail, updateProfile } from '@/services/irisApi';
import { getAvatarInitial } from '@/constants/logos';
import { showError } from '@/utils/error';
import type { UserProfile } from '@/types';
import mediaStyles from './ProfileMedia.module.scss';
import styles from './ProfileInfo.module.scss';

interface UserLayoutContext {
  profile: UserProfile | null;
  reloadProfile: () => Promise<void> | void;
}

interface VerifyReturnState {
  verified?: boolean;
  type?: string;
  challengeToken?: string;
  channelType?: string;
}

const IrisProfileInfo = () => {
  const { profile, reloadProfile } = useOutletContext<UserLayoutContext>();
  const { auth } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [editingNickname, setEditingNickname] = useState(false);
  const [nicknameDraft, setNicknameDraft] = useState('');
  const [loading, setLoading] = useState(false);
  const [copiedId, setCopiedId] = useState(false);

  // 从统一验证页 /verify 返回后消费邮箱验证凭证并刷新资料状态
  useEffect(() => {
    const state = location.state as VerifyReturnState | null;
    if (!state?.verified) return;
    navigate(location.pathname, { replace: true, state: null });
    void (async () => {
      try {
        if (
          state.challengeToken &&
          state.type === 'staff:email' &&
          state.channelType === 'email-code'
        ) {
          await updateEmail(auth, state.challengeToken);
          toast.success('邮箱验证成功');
        }
      } catch (error: unknown) {
        showError(error);
      } finally {
        await reloadProfile();
      }
    })();
  }, [auth, location.state, location.pathname, navigate, reloadProfile]);

  if (!profile) return null;

  const displayName = profile.nickname || '用户';

  const handleOpenEdit = () => {
    setNicknameDraft(profile.nickname ?? '');
    setEditingNickname(true);
  };

  const handleCancelEdit = () => {
    setNicknameDraft(profile.nickname ?? '');
    setEditingNickname(false);
  };

  const handleSaveNickname = async () => {
    const trimmed = nicknameDraft.trim();
    if (trimmed.length > 50) {
      toast.error('昵称不能超过 50 个字符');
      return;
    }
    if (trimmed === (profile.nickname ?? '').trim()) {
      setEditingNickname(false);
      return;
    }
    try {
      setLoading(true);
      await updateProfile(auth, { nickname: trimmed });
      toast.success('昵称已更新');
      setEditingNickname(false);
      await reloadProfile();
    } catch (error: unknown) {
      showError(error);
    } finally {
      setLoading(false);
    }
  };

  const handleCopyId = async () => {
    try {
      await navigator.clipboard.writeText(profile.id);
      setCopiedId(true);
      toast.success('已复制账户 ID');
      window.setTimeout(() => setCopiedId(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleStartVerifyEmail = () => {
    if (!profile.email) return;
    navigate('/verify', {
      state: {
        type: 'staff:email',
        channelType: 'email-code',
        channel: profile.email,
        returnTo: '/u',
      },
    });
  };

  return (
    <div className={styles.container}>
      {/* 顶部横向身份行：适中圆形头像在左 + 单行原地编辑昵称 & 账户 ID 在右 */}
      <section className={styles.profileHeader}>
        <Avatar
          shape="circle"
          src={profile.picture}
          alt={displayName}
          className={styles.profileAvatar}
          fallback={{
            children: getAvatarInitial(profile.nickname),
            className: styles.profileAvatarFallback,
          }}
        />

        <div className={styles.identityBody}>
          <div className={styles.nameRow}>
            {editingNickname ? (
              <>
                <Input
                  value={nicknameDraft}
                  onChange={(e) => setNicknameDraft(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      void handleSaveNickname();
                    } else if (e.key === 'Escape') {
                      handleCancelEdit();
                    }
                  }}
                  maxLength={50}
                  placeholder="请输入显示昵称"
                  disabled={loading}
                  autoFocus
                  className={styles.nicknameInput}
                />
                <div className={styles.nameActions}>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    disabled={loading}
                    onClick={handleCancelEdit}
                  >
                    取消
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    disabled={loading}
                    onClick={() => void handleSaveNickname()}
                  >
                    {loading ? <Spinner size="sm" /> : null}
                    保存
                  </Button>
                </div>
              </>
            ) : (
              <>
                <Typography.Title level={4} className={styles.displayName}>
                  {displayName}
                </Typography.Title>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleOpenEdit}
                >
                  编辑昵称
                </Button>
              </>
            )}
          </div>

          <div className={styles.accountIdRow}>
            <Typography.Code className={styles.accountIdCode}>
              {profile.id}
            </Typography.Code>
            <Tooltip
              content={copiedId ? '已复制' : '复制账户 ID'}
              placement="top"
            >
              <Button
                type="button"
                variant="ghost"
                size="icon-xs"
                className={styles.copyIconBtn}
                onClick={() => void handleCopyId()}
                aria-label="复制账户 ID"
              >
                {copiedId ? (
                  <Check size={12} aria-hidden="true" />
                ) : (
                  <Copy size={12} aria-hidden="true" />
                )}
              </Button>
            </Tooltip>
          </div>
        </div>
      </section>

      <Separator />

      {/* 下方通栏联系方式清单（点击未验证直接跳转统一验证页 /verify） */}
      <Item.Group
        separator
        className={styles.contactGroup}
        items={[
          {
            key: 'email',
            className: styles.contactItem,
            media: {
              type: 'icon',
              content: <Mail size={16} aria-hidden="true" />,
            },
            classes: {
              media: `${mediaStyles.tile} ${mediaStyles.sky}`,
              title: styles.itemTitle,
            },
            title: (
              <>
                <span>电子邮箱</span>
                {profile.email ? (
                  profile.email_verified ? (
                    <Tag type="success">已验证</Tag>
                  ) : (
                    <Tag
                      type="warning"
                      role="button"
                      tabIndex={0}
                      className={styles.clickableTag}
                      onClick={handleStartVerifyEmail}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          handleStartVerifyEmail();
                        }
                      }}
                      title="前往验证此邮箱"
                    >
                      未验证 · 点击验证
                    </Tag>
                  )
                ) : null}
              </>
            ),
            description: profile.email || '未绑定',
            actions:
              profile.email && !profile.email_verified ? (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleStartVerifyEmail}
                >
                  开始验证
                </Button>
              ) : undefined,
          },
          {
            key: 'phone',
            className: styles.contactItem,
            media: {
              type: 'icon',
              content: <Phone size={16} aria-hidden="true" />,
            },
            classes: {
              media: `${mediaStyles.tile} ${mediaStyles.emerald}`,
              title: styles.itemTitle,
            },
            title: '手机号码',
            description: profile.phone ? (
              <span className={styles.monoValue}>{profile.phone}</span>
            ) : (
              '未绑定'
            ),
          },
        ]}
      />
    </div>
  );
};

export default IrisProfileInfo;
