import { Link } from 'react-router-dom';
import { Mail, MapPin } from 'lucide-react';
import LegalLayout, { type LegalSectionItem } from '@/components/LegalLayout';
import styles from '@/components/LegalLayout/index.module.scss';

const OPERATOR_NAME = '深圳市宝安区择味信息技术工作室（个体工商户）';
const CREDIT_CODE = '92440300MAK58A8W1L';
const REGISTERED_ADDRESS =
  '广东省深圳市宝安区航城街道利锦社区广深公路东侧翠湖花园第十一栋203';
const CONTACT_EMAIL = 'heliantheons@heliannuuthus.com';

const SECTIONS: LegalSectionItem[] = [
  { id: 'general', number: '01', title: '总则与核心定义' },
  { id: 'formation', number: '02', title: '协议的成立、生效与构成' },
  { id: 'services', number: '03', title: '服务内容与认证机制说明' },
  { id: 'account', number: '04', title: '账户权属、使用规则与安全责任' },
  { id: 'authorization', number: '05', title: '授权接入与第三方服务边界' },
  { id: 'conduct', number: '06', title: '用户行为规范与禁止性义务' },
  { id: 'enforcement', number: '07', title: '违约认定、风控干预与处置' },
  { id: 'continuity', number: '08', title: '服务变更、中断与终止' },
  { id: 'ip', number: '09', title: '知识产权与开源合规声明' },
  { id: 'disclaimer', number: '10', title: '不可抗力、免责声明与责任限制' },
  { id: 'misc', number: '11', title: '通知送达、适用法律与联系我们' },
];

const TermsPage = () => {
  return (
    <LegalLayout
      activeDoc="terms"
      title="Aegis 用户服务条款"
      subtitle="规范您与深圳市宝安区择味信息技术工作室（个体工商户）之间关于 Aegis 身份认证与账户管理服务的法律权利与义务"
      version="v2.0"
      publishedDate="2026 年 12 月 14 日"
      effectiveDate="2026 年 12 月 14 日"
      operatorName={OPERATOR_NAME}
      noticeTitle="特别提示与缔约声明"
      noticeContent={
        <>
          <p>
            欢迎使用由 <strong>{OPERATOR_NAME}</strong>（统一社会信用代码：
            {CREDIT_CODE}，以下简称「我们」）提供的 Aegis
            身份认证服务。在您注册、登录、关联第三方账号、配置安全凭证或以其他方式使用本服务前，
            <strong>
              请务必审慎阅读、充分理解本《用户服务条款》（以下简称「本条款」）的全部内容，特别是以
              <span className={styles.emphasis}>加粗或下划线</span>
              方式显著提示的涉及免除或减轻责任、限制主要权利、账户风控处置、法律适用及争议管辖的条款。
            </strong>
          </p>
          <p>
            <strong>缔约确认与行为能力声明：</strong>
            您确认在签署本条款时具备中华人民共和国法律规定的与您行为相适应的完全民事行为能力；若您为未满
            18
            周岁的未成年人，请在您的法定监护人陪同阅读并征得其明确同意后使用本服务。
            <strong>
              当您点击登录、完成身份验证或继续使用本服务时，即视为您已阅读、理解并同意接受本条款及{' '}
              <Link to="/privacy" className={styles.inlineLink}>
                《Aegis 隐私政策》
              </Link>{' '}
              的全部法律约束。
            </strong>
          </p>
        </>
      }
      sections={SECTIONS}
    >
      {/* 01 */}
      <section id="general" className={styles.section}>
        <h2>
          <span className={styles.sectionIndex}>01</span>
          总则与核心定义
        </h2>
        <p>
          1.1 本条款由您（以下简称「用户」或「您」）与{' '}
          <strong>{OPERATOR_NAME}</strong>（经营地址：{REGISTERED_ADDRESS}
          ，主服务域名 <code>aegis.heliannuuthus.com</code>
          ，以下简称「我们」）共同缔结，对双方均具有法律约束力。
        </p>
        <p>1.2 除语境另有明确说明外，本条款中的下列术语具有如下含义：</p>
        <dl className={styles.definitionList}>
          <div>
            <dt>本服务</dt>
            <dd>
              指我们提供的 Aegis
              统一身份认证与访问授权服务，包括统一登录授权界面、第三方账号关联确认、安全验证、密码重置以及账户管理中心（
              <code>/u</code>）和配套认证接口。
            </dd>
          </div>
          <div>
            <dt>接入应用</dt>
            <dd>
              指经我们审核注册并通过 OAuth 2.1 / OpenID Connect
              协议接入本服务完成用户身份验证与访问授权的关联产品或业务应用（如择味及相关生态应用）。
            </dd>
          </div>
          <div>
            <dt>身份凭证</dt>
            <dd>
              指用于证明您账户身份合法性的各类凭据，包括但不限于登录密码、通行密钥（Passkey
              /
              WebAuthn）、身份验证器动态口令（TOTP）、一次性邮箱验证码、认证及单点登录会话
              Cookie 及访问令牌。
            </dd>
          </div>
          <div>
            <dt>第三方身份提供商</dt>
            <dd>
              指由独立第三方运营、经您主动选择用于快捷登录或账户关联的外部身份平台（如
              GitHub、Google、微信、飞书、支付宝、抖音等）。
            </dd>
          </div>
        </dl>
      </section>

      {/* 02 */}
      <section id="formation" className={styles.section}>
        <h2>
          <span className={styles.sectionIndex}>02</span>
          协议的成立、生效与构成
        </h2>
        <p>
          2.1
          当您通过本服务页面完成登录、点击确认关联账户、通过身份验证或使用账户管理中心，即表示您与我们之间已就本条款达成合意，本条款自此时起生效。
        </p>
        <p>
          2.2 本条款的内容同时包括{' '}
          <Link to="/privacy" className={styles.inlineLink}>
            《Aegis 隐私政策》
          </Link>{' '}
          以及我们在本服务页面中不时发布并显著公示的安全规则、指引与公告。上述文件构成本条款不可分割的组成部分，与本条款正文具有同等法律效力。
        </p>
        <p>
          2.3
          若您代表组织、企业或团队管理或使用相关平台账户，您陈述并保证已获得该组织的合法授权；该组织与您共同受本条款约束。
        </p>
      </section>

      {/* 03 */}
      <section id="services" className={styles.section}>
        <h2>
          <span className={styles.sectionIndex}>03</span>
          服务内容与认证机制说明
        </h2>
        <p>
          3.1 我们基于行业通用安全标准，为您提供以下身份认证与账户管理服务：
        </p>
        <ul>
          <li>
            <strong>（一）统一认证与 OAuth 2.1 + PKCE 授权：</strong>
            为接入应用提供标准化的授权入口、身份核验、单点登录及最小范围访问令牌签发；
          </li>
          <li>
            <strong>（二）多种现代身份验证方式：</strong>
            支持基于 OPAQUE 零明文协议的密码登录与重置、6
            位一次性邮箱验证码登录、Passkey / WebAuthn
            通行密钥与硬件安全密钥登录，以及 TOTP 两步验证；
          </li>
          <li>
            <strong>（三）第三方身份登录与账户关联：</strong>
            支持经您授权的第三方身份提供商快捷登录；当系统识别到与已有账户匹配时，由您在明确知情后自主选择确认关联或取消；
          </li>
          <li>
            <strong>
              （四）账户管理中心（<code>/u</code>）：
            </strong>
            为您提供账户资料查看与昵称修改、邮箱验证、登录密码设置/重置、TOTP
            与通行密钥/安全密钥管理以及第三方账号解绑能力。
          </li>
        </ul>
        <p>
          3.2
          我们目前向用户免费提供上述基础身份认证服务；如未来针对特定企业级或增值能力推出收费服务，将在开通前显著明示收费标准并征得您的明确同意。
        </p>
      </section>

      {/* 04 */}
      <section id="account" className={styles.section}>
        <h2>
          <span className={styles.sectionIndex}>04</span>
          账户权属、使用规则与安全责任
        </h2>
        <p>
          4.1 <strong>账户权属与禁止流转：</strong>
          本服务账户的底层系统与基础设施所有权归我们所有，您开通后依法获得该账户的{' '}
          <strong>使用权</strong>，该使用权仅归初始申请主体本人享有。
          <span className={styles.emphasis}>
            未经我们书面许可，您不得以赠与、借用、租用、转让、售卖或共享凭证等方式许可任何第三方使用您的账户
          </span>
          ，否则由此产生的一切法律责任与损失由您自行承担。
        </p>
        <p>
          4.2 <strong>信息真实性与及时更新：</strong>
          您承诺所提供的电子邮箱及账户信息真实、有效且归您本人合法控制；如信息发生变更，请及时在账户管理中心更新或通过第
          11
          条联系我们协助更新。因联系方式失效导致无法接收安全验证码或重要通知的后果由您自行承担。
        </p>
        <p>
          4.3 <strong>凭证保管与行为推定：</strong>
          您应妥善保管个人设备、登录密码、硬件安全密钥、身份验证器及一次性验证码，并在公共或非信任终端使用完毕后及时退出登录。
          <span className={styles.emphasis}>
            除有确凿证据证明系因本服务系统自身重大安全漏洞所致外，凡经由您有效身份凭证完成的所有认证、授权及账户操作行为，均视为您本人的真实意思表示并由您承担相应后果。
          </span>
        </p>
        <p>
          4.4 <strong>异常安全处置：</strong>
          如您发现账户存在未经授权的登录或凭证疑似泄露，请立即通过{' '}
          <Link to="/reset-password" className={styles.inlineLink}>
            重置密码
          </Link>{' '}
          或在{' '}
          <Link to="/u/s" className={styles.inlineLink}>
            安全设置
          </Link>{' '}
          移除受损凭证，并通过第 11 条联系方式及时通知我们协助处理。
        </p>
      </section>

      {/* 05 */}
      <section id="authorization" className={styles.section}>
        <h2>
          <span className={styles.sectionIndex}>05</span>
          授权接入与第三方服务边界
        </h2>
        <p>
          5.1
          当您通过本服务登录任一接入应用时，登录页面会明确展示发起登录的应用名称及其拟访问的目标服务列表。您继续完成登录，即表示您授权我们在最小必要范围内向该接入应用核验身份并同步必要基础身份声明。
        </p>
        <p>
          5.2{' '}
          <span className={styles.emphasis}>
            独立责任边界声明：本服务仅作为身份认证与授权通道。各独立接入应用及第三方身份提供商（如
            GitHub、Google、微信、飞书、支付宝、抖音等）均有其独立的服务协议与隐私规则；因第三方自身服务故障、政策调整或业务内容引发的争议，由相应服务运营方独立承担责任。
          </span>
        </p>
      </section>

      {/* 06 */}
      <section id="conduct" className={styles.section}>
        <h2>
          <span className={styles.sectionIndex}>06</span>
          用户行为规范与禁止性义务
        </h2>
        <p>
          您在使用本服务时应严格遵守《中华人民共和国网络安全法》《中华人民共和国数据安全法》《中华人民共和国个人信息保护法》及其他适用法律法规，不得从事以下任何行为：
        </p>
        <ul>
          <li>
            （一）制作、复制、发布、传播含有危害国家安全、违法犯罪、侵权诽谤、色情暴力或扰乱社会秩序的内容（包括在昵称、头像等资料中）；
          </li>
          <li>
            （二）对登录、验证码、挑战或授权接口实施暴力破解、撞库、凭证填充、恶意高频刷取或其他自动化滥用请求；
          </li>
          <li>
            （三）通过技术手段绕过、篡改或干扰 Cloudflare Turnstile
            人机验证、速率限制、PKCE 校验、会话过期检查或其他安全风控机制；
          </li>
          <li>
            （四）窃取、伪造、重放、劫持或非法交易他人的认证会话
            Cookie、授权码或访问令牌；
          </li>
          <li>
            （五）未经授权对本服务服务器、网络设施或接口进行漏洞扫描、渗透测试、拒绝服务攻击（DDoS）或其他干扰破坏系统正常运行的活动；
          </li>
          <li>
            （六）冒充他人、虚构组织身份、恶意批量注册或以虚假关联方式侵占他人账户权益；
          </li>
          <li>
            （七）其他违反法律法规、监管要求或损害我们及第三方合法权益的行为。
          </li>
        </ul>
      </section>

      {/* 07 */}
      <section id="enforcement" className={styles.section}>
        <h2>
          <span className={styles.sectionIndex}>07</span>
          违约认定、风控干预与处置
        </h2>
        <p>
          7.1 <strong>风控干预与违约处置：</strong>
          若我们通过安全风控系统、人工巡检、第三方投诉或监管通知发现您存在违反本条款或明显账户异常风险的情形，
          <span className={styles.emphasis}>
            我们有权视情节轻重独立判断并立即采取一项或多项必要措施
          </span>
          ：
        </p>
        <ul>
          <li>（一）要求完成额外人机验证或强制多因素二次核验；</li>
          <li>（二）对异常来源 IP、设备或账户实施临时限流与冷却限制；</li>
          <li>（三）强制注销活跃登录会话、吊销已签发访问令牌；</li>
          <li>（四）临时冻结账户、限制关联或修改敏感安全凭证；</li>
          <li>（五）永久停用账户、终止提供全部或部分本服务；</li>
          <li>
            （六）依法保存相关安全日志与违规记录，并在法律要求或涉嫌违法犯罪时向有关主管部门报告或配合调查。
          </li>
        </ul>
        <p>
          7.2 <strong>损害赔偿责任：</strong>
          因您违反法律法规或本条款约定致使我们或任何第三方遭受损失、行政处罚或索赔的，您应承担全部法律责任并赔偿由此产生的直接损失及合理维权支出。
        </p>
        <p>
          7.3 <strong>申诉与复核：</strong>
          如您对风控限制或违约处置决定存在异议，可通过第 11
          条联系邮箱提交书面申诉及说明材料，我们将在核验身份后 15
          个工作日内完成人工复核并告知结果。
        </p>
      </section>

      {/* 08 */}
      <section id="continuity" className={styles.section}>
        <h2>
          <span className={styles.sectionIndex}>08</span>
          服务变更、中断与终止
        </h2>
        <p>
          8.1 <strong>系统维护与功能演进：</strong>
          为持续保障认证安全性与兼容性，我们可能定期或不定期对服务器、密码学协议、支持的第三方身份提供商或页面交互进行升级、变更或维护。对计划性停机维护或重大功能调整，我们将尽可能提前通过站内公告或绑定邮箱告知。
        </p>
        <p>
          8.2 <strong>服务终止与数据衔接：</strong>
          您可随时按《隐私政策》第 07
          条申请注销账户以终止本条款。如因不可抗力、监管要求或整体业务关停需永久终止本服务，我们将提前合理期限（原则上不少于
          30
          日）通过显著公告或绑定邮箱向您发出通知，并在终止后依法对您的个人信息予以删除或匿名化处理。
        </p>
      </section>

      {/* 09 */}
      <section id="ip" className={styles.section}>
        <h2>
          <span className={styles.sectionIndex}>09</span>
          知识产权与开源合规声明
        </h2>
        <p>
          9.1
          除明确声明归属于第三方或遵循对应开源协议的部分外，本服务所包含的软件程序、界面设计、图形标识、文档及底层架构的著作权、商标权及其他知识产权，均归{' '}
          <strong>{OPERATOR_NAME}</strong> 或相关权利人所有。
        </p>
        <p>
          9.2
          本服务在构建过程中依法使用了部分第三方开源软件组件，我们将严格遵守各组件对应的开源许可证要求。本条款不授予您使用我们商标、标识或对本服务进行反向工程、商业转售的任何许可。
        </p>
        <p>
          9.3 如任何权利人认为本服务中的内容涉嫌侵犯其合法知识产权，请通过第 11
          条邮箱提交书面权属证明与侵权说明，我们将在核实后依法及时处理。
        </p>
      </section>

      {/* 10 */}
      <section id="disclaimer" className={styles.section}>
        <h2>
          <span className={styles.sectionIndex}>10</span>
          不可抗力、免责声明与责任限制
        </h2>
        <div className={styles.mutedBox}>
          <p>
            <strong>
              10.1
              现状提供声明：本服务按「现状」与「可用」基础提供。在法律允许的最大范围内，我们不就本服务完全无瑕疵、绝对不中断、满足您所有特定用途或完全免疫一切未知网络攻击作出任何明示或默示担保。
            </strong>
          </p>
          <p>
            <strong>
              10.2
              不可抗力与免责情形：对于因下列非因我们故意或重大过失所致的原因造成的服务中断、延迟或损失，我们在法律允许的范围内免于承担违约或赔偿责任：
            </strong>
          </p>
          <ul>
            <li>
              （一）自然灾害、战争、罢工、疫情、政府管制、法律法规变更等不可抗力事件；
            </li>
            <li>
              （二）基础电信运营商网络故障、电力中断、云基础设施区域性故障、大规模恶意网络攻击（如
              DDoS）或计算机病毒爆发；
            </li>
            <li>
              （三）第三方身份提供商（如
              GitHub、Google、微信等）或人机验证服务自身故障、接口变更或策略调整导致的登录通道异常；
            </li>
            <li>
              （四）您自身终端设备故障、操作系统或浏览器存在漏洞、感染木马病毒、泄露验证码、使用弱密码或未及时退出公共设备导致的账户受损。
            </li>
          </ul>
          <p>
            <strong>
              10.3
              责任限制：除适用法律明确规定不得免除或限制的责任（如因故意或重大过失造成人身损害或财产损失）外，在任何情况下，我们不对因使用或无法使用本服务而产生的任何间接损失、附带损失、预期利益损失、商誉损失或第三方索赔承担赔偿责任。
            </strong>
          </p>
        </div>
      </section>

      {/* 11 */}
      <section id="misc" className={styles.section}>
        <h2>
          <span className={styles.sectionIndex}>11</span>
          通知送达、适用法律与联系我们
        </h2>
        <p>
          11.1 <strong>通知与送达：</strong>
          我们向您发出的重要通知、条款修订告知或安全提示，可通过本服务页面公告、登录提示或发送至您绑定的电子邮箱等方式送达；该等通知自发布或发送至您预留邮箱服务器之时即视为有效送达。
        </p>
        <p>
          11.2 <strong>协议修订：</strong>
          我们有权根据业务演进或法律法规变化适时修订本条款，并在本页面更新版本与生效日期。对涉及您核心权利义务的重大变更，我们将提前显著公示或通过绑定邮箱通知；如您在变更生效后继续使用本服务，即视为接受修订后的条款。
        </p>
        <p>
          11.3 <strong>可分割性与权利不放弃：</strong>
          若本条款中的任何条款因与适用法律相抵触而被有权机关认定为部分或全部无效，不影响其余条款的继续有效与履行。我们未能或延迟行使本条款项下的任何权利，不构成对该等权利的放弃。
        </p>
        <p>
          11.4 <strong>法律适用与争议管辖：</strong>
          <span className={styles.emphasis}>
            本条款的订立、生效、解释、履行及争议解决均适用中华人民共和国大陆地区法律（不含冲突法规范）。因本条款引起的或与本条款有关的任何争议，双方应首先通过友好协商解决；协商不成的，任何一方均有权向广东省深圳市宝安区有管辖权的人民法院提起诉讼。
          </span>
        </p>

        <div className={styles.contactCard}>
          <div className={styles.contactLeft}>
            <span className={styles.contactIcon} aria-hidden="true">
              <Mail size={18} />
            </span>
            <div className={styles.contactMeta}>
              <span className={styles.contactLabel}>
                法务、安全报告与账户申诉专用邮箱
              </span>
              <a
                href={`mailto:${CONTACT_EMAIL}`}
                className={styles.contactEmail}
              >
                {CONTACT_EMAIL}
              </a>
            </div>
          </div>
          <span className={styles.contactSla}>
            核验身份后 15 个工作日内受理回复
          </span>
        </div>

        <div className={styles.contactCard}>
          <div className={styles.contactLeft}>
            <span className={styles.contactIcon} aria-hidden="true">
              <MapPin size={18} />
            </span>
            <div className={styles.contactMeta}>
              <span className={styles.contactLabel}>
                运营主体与登记地址（统一社会信用代码：{CREDIT_CODE}）
              </span>
              <span className={styles.contactSla}>
                {OPERATOR_NAME} · {REGISTERED_ADDRESS}
              </span>
            </div>
          </div>
        </div>

        <div className={styles.signOff}>
          <div>
            <strong>{OPERATOR_NAME}</strong>
          </div>
          <div>
            发布日期：2026 年 12 月 14 日 · 生效日期：2026 年 12 月 14 日
          </div>
        </div>
      </section>
    </LegalLayout>
  );
};

export default TermsPage;
