export interface IdentityCatalogItem {
  id: string;
  label: string;
  brandColor?: string;
}

/** 系统内部身份（不在客户端关联账号列表中展示） */
export const HIDDEN_IDENTITY_IDPS: ReadonlySet<string> = new Set(['global']);

/** 平台个人中心（piris）默认展示的登录身份目录 */
export const PLATFORM_IDENTITY_IDS = ['staff', 'github', 'google'] as const;

const IDENTITY_CATALOG: Readonly<Record<string, IdentityCatalogItem>> = {
  staff: { id: 'staff', label: '员工账号', brandColor: '#002fa7' },
  oper: { id: 'oper', label: '运营账号', brandColor: '#4f46e5' },
  user: { id: 'user', label: '用户账号', brandColor: '#0284c7' },
  github: { id: 'github', label: 'GitHub', brandColor: '#18181b' },
  google: { id: 'google', label: 'Google' },
  feishu: { id: 'feishu', label: '飞书', brandColor: '#3370ff' },
  wecom: { id: 'wecom', label: '企业微信', brandColor: '#07c160' },
  wechat: { id: 'wechat', label: '微信', brandColor: '#07c160' },
  wxmp: { id: 'wxmp', label: '微信小程序', brandColor: '#07c160' },
  alipay: { id: 'alipay', label: '支付宝', brandColor: '#1677ff' },
  almp: { id: 'almp', label: '支付宝小程序', brandColor: '#1677ff' },
  douyin: { id: 'douyin', label: '抖音', brandColor: '#18181b' },
  tt: { id: 'tt', label: '抖音网页', brandColor: '#18181b' },
  ttmp: { id: 'ttmp', label: '抖音小程序', brandColor: '#18181b' },
};

export function isHiddenIdentity(idp: string): boolean {
  return HIDDEN_IDENTITY_IDPS.has(idp.trim().toLowerCase());
}

export function getIdentityLabel(idp: string): string {
  return IDENTITY_CATALOG[idp.trim().toLowerCase()]?.label ?? idp;
}

export function getIdentityBrandColor(idp: string): string | undefined {
  return IDENTITY_CATALOG[idp.trim().toLowerCase()]?.brandColor;
}
