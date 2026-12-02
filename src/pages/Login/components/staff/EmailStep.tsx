import { Button, Form, Input, Spinner } from '@heliannuuthus/ui';
import { Mail } from 'lucide-react';
import styles from './index.module.scss';

interface EmailStepProps {
  /** 是否正在加载 */
  loading?: boolean;
  /** 是否禁用 */
  disabled?: boolean;
  /** 初始邮箱（从验证步骤返回时回填） */
  initialEmail?: string;
  /** 提交回调 */
  onSubmit: (email: string) => void;
}

const EmailStep = ({
  loading = false,
  disabled = false,
  initialEmail,
  onSubmit,
}: EmailStepProps) => {
  const form = Form.useForm<{ email: string }>({
    defaultValues: { email: initialEmail ?? '' },
  });

  const handleSubmit = (values: { email: string }) => {
    onSubmit(values.email.trim());
  };

  return (
    <div>
      <Form form={form} onSubmit={handleSubmit} className={styles.form}>
        <Form.Field
          name="email"
          rules={{
            required: '请输入邮箱',
            pattern: {
              value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
              message: '请输入有效的邮箱地址',
            },
          }}
        >
          <Input
            type="email"
            prefix={<Mail size={16} aria-hidden="true" />}
            placeholder="邮箱地址"
            disabled={disabled}
            autoComplete="email webauthn"
            className={styles.inputField}
          />
        </Form.Field>

        <Button
          type="submit"
          size="lg"
          block
          disabled={disabled || loading}
          className={styles.submitButton}
        >
          {loading ? <Spinner size="sm" /> : null}
          下一步
        </Button>
      </Form>
    </div>
  );
};

export default EmailStep;
