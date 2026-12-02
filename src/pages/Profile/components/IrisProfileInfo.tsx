/**
 * iris 域名下的个人信息页面（/u）
 *
 * 使用 irisApi（Bearer Token）替代原有的 Cookie API
 */

import { useState } from 'react';
import { Avatar, Button, Form, Input, Spinner, toast } from '@heliannuuthus/ui';
import { CheckCircle2, IdCard, Mail, Phone, User } from 'lucide-react';
import { useAuth } from '@/providers/AuthProvider';
import { updateProfile } from '@/services/irisApi';
import { showError } from '@/utils/error';
import type { UserProfile, UpdateProfileRequest } from '@/types';
import { useOutletContext } from 'react-router-dom';
import styles from './ProfileInfo.module.scss';

interface UserLayoutContext {
  profile: UserProfile | null;
  reloadProfile: () => void;
}

const IrisProfileInfo = () => {
  const { profile, reloadProfile } = useOutletContext<UserLayoutContext>();
  const { auth } = useAuth();
  const form = Form.useForm<UpdateProfileRequest>({
    defaultValues: {
      nickname: profile?.nickname ?? '',
      picture: profile?.picture ?? '',
    },
  });
  const [loading, setLoading] = useState(false);

  if (!profile) return null;

  const handleSubmit = async (values: UpdateProfileRequest) => {
    try {
      setLoading(true);
      await updateProfile(auth, values);
      toast.success('资料更新成功');
      reloadProfile();
    } catch (error: unknown) {
      showError(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.container}>
      <Form form={form} onSubmit={handleSubmit} className={styles.form}>
        <section className={styles.profileCard}>
          <div className={styles.avatarPreview}>
            <Avatar
              alt={profile.nickname || '用户'}
              src={profile.picture}
              fallback={<User size={26} aria-hidden="true" />}
              style={{ width: 68, height: 68 }}
              className={styles.avatar}
            />
            <div>
              <strong>公开资料</strong>
              <span>这些信息会显示在使用统一身份的服务中。</span>
            </div>
          </div>
          <Form.Field
            label="昵称"
            name="nickname"
            rules={{
              maxLength: { value: 50, message: '昵称不能超过 50 个字符' },
            }}
          >
            <Input
              prefix={<User size={15} aria-hidden="true" />}
              placeholder="请输入昵称"
            />
          </Form.Field>
          <Form.Field label="头像地址" name="picture">
            <Input
              prefix={<IdCard size={15} aria-hidden="true" />}
              placeholder="https://example.com/avatar.png"
            />
          </Form.Field>
          <div className={styles.formActions}>
            <Button
              type="submit"
              disabled={loading}
              className={styles.submitBtn}
            >
              {loading ? <Spinner size="sm" /> : null}
              保存修改
            </Button>
          </div>
        </section>
      </Form>

      <section className={styles.contactCard} aria-labelledby="contact-title">
        <header>
          <div>
            <h3 id="contact-title">联系信息</h3>
            <p>联系信息由身份认证服务管理。</p>
          </div>
          <span>只读</span>
        </header>
        <dl>
          <div>
            <dt>
              <Mail size={14} aria-hidden="true" /> 邮箱
            </dt>
            <dd>
              {profile.email || '未绑定'}
              {profile.email_verified && (
                <span className={styles.verified}>
                  <CheckCircle2 size={12} aria-hidden="true" /> 已验证
                </span>
              )}
            </dd>
          </div>
          <div>
            <dt>
              <Phone size={14} aria-hidden="true" /> 手机号
            </dt>
            <dd>{profile.phone || '未绑定'}</dd>
          </div>
        </dl>
      </section>
    </div>
  );
};

export default IrisProfileInfo;
