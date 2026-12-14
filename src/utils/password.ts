export const MIN_PASSWORD_LENGTH = 8;
export const MAX_PASSWORD_LENGTH = 128;

export function validateNewPassword(
  password: string,
  confirmPassword: string
): string | null {
  if (!password) {
    return '请输入新密码';
  }
  const runeLength = [...password].length;
  if (runeLength < MIN_PASSWORD_LENGTH) {
    return `密码长度至少为 ${MIN_PASSWORD_LENGTH} 位`;
  }
  if (runeLength > MAX_PASSWORD_LENGTH) {
    return `密码长度不能超过 ${MAX_PASSWORD_LENGTH} 位`;
  }
  if (!confirmPassword) {
    return '请再次输入新密码';
  }
  if (password !== confirmPassword) {
    return '两次输入的密码不一致';
  }
  return null;
}
