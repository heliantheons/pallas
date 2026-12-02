import { useState } from 'react';
import { Button, Form, Input, Spinner, toast } from '@heliannuuthus/ui';
import { updateProfile } from '@/services/api';
import { showError } from '@/utils/error';
import type { UserProfile, UpdateProfileRequest } from '@/types';
import styles from './ProfileInfo.module.scss';

interface ProfileInfoProps {
  profile: UserProfile;
  onUpdate: () => void;
}

const ProfileInfo = ({ profile, onUpdate }: ProfileInfoProps) => {
  const form = Form.useForm<UpdateProfileRequest>({
    defaultValues: {
      nickname: profile.nickname ?? '',
    },
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (values: UpdateProfileRequest) => {
    try {
      setLoading(true);
      await updateProfile(values);
      toast.success('资料更新成功');
      onUpdate();
    } catch (error: unknown) {
      showError(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.container}>
      <Form form={form} onSubmit={handleSubmit} className={styles.form}>
        <Form.Field
          label="昵称"
          name="nickname"
          rules={{
            maxLength: { value: 50, message: '昵称不能超过 50 个字符' },
          }}
        >
          <Input placeholder="请输入昵称" />
        </Form.Field>

        <div className={styles.readonlyField}>
          <label className={styles.fieldLabel}>邮箱</label>
          <Input
            value={profile.email || '未绑定'}
            disabled
            suffix={
              profile.email_verified ? (
                <span className={styles.verified}>已验证</span>
              ) : profile.email ? (
                <Button type="button" variant="link" size="sm">
                  去验证
                </Button>
              ) : (
                <Button type="button" variant="link" size="sm">
                  绑定邮箱
                </Button>
              )
            }
          />
        </div>

        <div className={styles.readonlyField}>
          <label className={styles.fieldLabel}>手机号</label>
          <Input
            value={profile.phone || '未绑定'}
            disabled
            suffix={
              profile.phone ? null : (
                <Button type="button" variant="link" size="sm">
                  绑定手机
                </Button>
              )
            }
          />
        </div>

        <div className={styles.formActions}>
          <Button type="submit" disabled={loading}>
            {loading ? <Spinner size="sm" /> : null}
            保存修改
          </Button>
        </div>
      </Form>
    </div>
  );
};

export default ProfileInfo;
