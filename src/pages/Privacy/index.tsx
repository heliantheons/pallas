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
  { id: 'general', number: '01', title: '总则、适用范围与定义' },
  { id: 'collection', number: '02', title: '我们如何收集和使用个人信息' },
  { id: 'cookies', number: '03', title: 'Cookie 及同类本地存储技术' },
  { id: 'sharing', number: '04', title: '委托处理、共享、转移与公开披露' },
  { id: 'storage', number: '05', title: '信息存储、跨境说明与保留期限' },
  { id: 'security', number: '06', title: '安全保护与安全事件应急处置' },
  { id: 'rights', number: '07', title: '您的个人信息权利及行权方式' },
  { id: 'minors', number: '08', title: '未成年人个人信息保护' },
  { id: 'updates', number: '09', title: '本政策的修订、通知与生效' },
  { id: 'dispute', number: '10', title: '法律适用、争议解决与救济途径' },
  { id: 'contact', number: '11', title: '联系我们与版本记录' },
];

const PrivacyPage = () => {
  return (
    <LegalLayout
      activeDoc="privacy"
      title="Aegis 隐私政策"
      subtitle="依据《中华人民共和国个人信息保护法》《中华人民共和国网络安全法》《中华人民共和国数据安全法》及《信息安全技术 个人信息安全规范》（GB/T 35273）制定"
      version="v2.0"
      publishedDate="2026 年 12 月 14 日"
      effectiveDate="2026 年 12 月 14 日"
      operatorName={OPERATOR_NAME}
      noticeTitle="特别提示与重要声明"
      noticeContent={
        <>
          <p>
            <strong>{OPERATOR_NAME}</strong>
            （统一社会信用代码：{CREDIT_CODE}
            ，以下简称「我们」）是 Aegis
            身份认证服务的运营主体与个人信息处理者。我们深知个人信息对您的重要性，将恪守合法、正当、必要、诚信与公开透明的原则，依法保护您的个人信息安全。
          </p>
          <p>
            <strong>
              请您在使用 Aegis 身份认证服务及账户管理中心（<code>/u</code>
              ）前，仔细阅读并充分理解本政策的全部内容，尤其是以
              <span className={styles.emphasis}>加粗或下划线</span>
              方式显著提示的涉及敏感个人信息、对外提供、跨境交互及您法定权利的条款。
            </strong>
            当您点击登录、完成身份验证或继续使用本服务，即表示您已充分理解并同意我们按照本政策处理您的相关信息；如您不同意本政策的任何内容，请立即停止使用本服务。
          </p>
          <p>
            <strong>未成年人特别提示：</strong>
            本服务不面向未满 14 周岁的儿童。若您为已满 14 周岁但未满 18
            周岁的未成年人，请在您的法定监护人陪同阅读并取得其明确同意后使用本服务。
          </p>
        </>
      }
      sections={SECTIONS}
    >
      {/* 01 */}
      <section id="general" className={styles.section}>
        <h2>
          <span className={styles.sectionIndex}>01</span>
          总则、适用范围与定义
        </h2>

        <h3>1.1 个人信息处理者与适用范围</h3>
        <p>
          本政策适用于您通过网页端、移动端浏览器或经授权的客户端使用由{' '}
          <strong>{OPERATOR_NAME}</strong> 提供的 Aegis 统一身份认证服务（主域名{' '}
          <code>aegis.heliannuuthus.com</code>
          ，涵盖统一授权登录、第三方账号关联、密码重置、安全验证以及账户管理中心{' '}
          <code>/u</code>，统称「本服务」）。
        </p>
        <p>
          <span className={styles.emphasis}>
            本政策不适用于其他独立第三方向您提供的产品或服务
          </span>
          ，包括但不限于接入本服务的其他业务应用、第三方身份提供商（如
          GitHub、Google、微信、飞书、支付宝、抖音等）及其独立运营的网站、客户端或小程序。您在使用第三方服务时，请另行查阅其各自的隐私政策。
        </p>

        <h3>1.2 核心术语定义</h3>
        <dl className={styles.definitionList}>
          <div>
            <dt>个人信息</dt>
            <dd>
              以电子或者其他方式记录的与已识别或者可识别的自然人有关的各种信息，不包括匿名化处理后的信息。
            </dd>
          </div>
          <div>
            <dt>敏感个人信息</dt>
            <dd>
              一旦泄露或者非法使用，容易导致自然人的人格尊严受到侵害或者人身、财产安全受到危害的个人信息。在本服务中主要包括账户身份鉴别凭证、一次性验证码验证状态、特定通信联系方式及安全审计记录等。
            </dd>
          </div>
          <div>
            <dt>接入应用与目标服务</dt>
            <dd>
              指经我们审核注册并通过 OAuth 2.1 / OpenID Connect
              标准协议委托本服务完成用户身份验证与访问授权的应用及其拟访问的业务服务。
            </dd>
          </div>
          <div>
            <dt>第三方身份提供商</dt>
            <dd>
              指您主动选择用于快捷登录或关联账号的外部身份平台（如
              GitHub、Google、微信、飞书、支付宝、抖音）。
            </dd>
          </div>
          <div>
            <dt>去标识化与匿名化</dt>
            <dd>
              去标识化指通过技术处理使个人信息在不借助额外信息的情况下无法识别特定自然人的过程；匿名化指经过处理无法识别特定自然人且不能复原的过程。
            </dd>
          </div>
        </dl>
      </section>

      {/* 02 */}
      <section id="collection" className={styles.section}>
        <h2>
          <span className={styles.sectionIndex}>02</span>
          我们如何收集和使用个人信息
        </h2>
        <p>
          我们遵循最小必要原则，仅在实现以下明确、合理目的的范围内收集和使用您的个人信息。我们将业务功能区分为
          <strong>基本业务功能</strong>
          （为您提供身份认证与授权登录所必需，如拒绝提供将无法正常登录）与
          <strong>扩展业务功能</strong>
          （用于增强账户安全性或补充个人资料，拒绝提供不影响基础登录功能）。
        </p>

        <h3>2.1 基本业务功能</h3>
        <ol>
          <li>
            <strong>账户识别与登录认证：</strong>
            当您使用邮箱账号登录时，我们需要收集您的{' '}
            <strong>电子邮箱地址</strong>
            作为账户标识，用于查询账户状态并引导完成身份核验。
          </li>
          <li>
            <strong>零明文密码认证（OPAQUE 协议）：</strong>
            当您设置、重置或使用密码登录时，本服务采用增强型非对称口令认证协议（OPAQUE）在您的浏览器本地完成密钥派生与加密校验。
            <span className={styles.emphasis}>
              您的明文密码不会以明文形式上传至服务器，我们既不接收也不存储任何明文密码
            </span>
            ，服务端仅保存不可逆的密码学注册记录用于身份核验。
          </li>
          <li>
            <strong>一次性邮箱验证码：</strong>
            当您选择邮箱验证码登录、验证邮箱、重置密码或进行敏感操作二次确认时，我们会向对应电子邮箱发送短期有效的
            6
            位数字验证码，并临时记录验证会话状态与重发冷却时间，以防止重放攻击与恶意刷码。
          </li>
          <li>
            <strong>第三方身份登录与账户关联：</strong>
            当您主动点击使用第三方身份提供商登录时，经您在该第三方平台授权确认后，我们会接收其返回的唯一用户标识及您授权公开的基础资料（如昵称、头像、已验证邮箱）。若识别到与当前已有账户匹配，页面会明确展示匹配账户摘要，并仅在您主动点击「确认关联」后建立关联。
          </li>
          <li>
            <strong>认证安全与反自动化风控：</strong>
            为防范暴力破解、撞库及自动化脚本滥用，在您访问登录、验证及授权接口时，系统会自动记录必要的网络安全与访问信息（包括访问时间、IP
            地址、请求路径、浏览器类型及
            User-Agent），并在触发风险策略或发送敏感验证码前通过 Cloudflare
            Turnstile 进行人机校验。
          </li>
        </ol>

        <h3>2.2 扩展业务功能（可选）</h3>
        <ol>
          <li>
            <strong>通行密钥（Passkey）与硬件安全密钥（WebAuthn）：</strong>
            当您在账户管理中心安全设置页（<code>/u/s</code>
            ）主动添加通行密钥或安全密钥时，我们会存储您的设备生成的{' '}
            <strong>公钥、凭证标识、添加时间及最近使用时间</strong>。
            <span className={styles.emphasis}>
              郑重声明：指纹、面容、设备 PIN
              等生物识别或本地核验完全在您的终端设备操作系统及安全模块内完成，我们不收集、不传输、不接触亦不存储任何指纹、面部图像等原始生物特征数据。
            </span>
          </li>
          <li>
            <strong>身份验证器（TOTP 两步验证）：</strong>
            当您主动启用两步验证时，我们仅加密存储用于校验 6
            位动态口令的共享密钥及启用状态。
          </li>
          <li>
            <strong>个人资料与联系方式：</strong>
            您在账户管理中心（<code>/u</code>
            ）可查看账户标识、昵称、电子邮箱与手机号码，并可自主编辑显示昵称或对未验证邮箱发起验证。手机号码等非必填信息不影响您使用基础认证服务。
          </li>
        </ol>

        <h3>2.3 个人信息收集清单</h3>
        <div className={styles.tableWrap}>
          <table className={styles.dataTable}>
            <thead>
              <tr>
                <th>功能场景</th>
                <th>收集的信息类型</th>
                <th>信息属性</th>
                <th>处理目的</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>账户登录与资料</td>
                <td>账户唯一标识、电子邮箱、昵称、头像、手机号（可选）</td>
                <td>基础信息 / 联系方式</td>
                <td>识别账户身份、展示个人资料、发送验证码与安全通知</td>
              </tr>
              <tr>
                <td>密码与多因素认证</td>
                <td>
                  OPAQUE 密码学注册记录（不含明文密码）、Passkey/WebAuthn
                  公钥与凭证标识、TOTP 加密密钥、一次性验证码校验状态
                </td>
                <td>
                  身份鉴别凭证
                  <span className={styles.sensitiveTag}>敏感</span>
                </td>
                <td>核验登录及高敏操作身份合法性，防止未授权访问</td>
              </tr>
              <tr>
                <td>第三方登录与关联</td>
                <td>第三方平台唯一用户标识及您授权公开的昵称、头像、邮箱</td>
                <td>关联身份信息</td>
                <td>完成第三方快捷登录及经您确认的账户关联</td>
              </tr>
              <tr>
                <td>安全风控与运行日志</td>
                <td>
                  IP 地址、User-Agent、访问时间戳、频率限制计数、Turnstile
                  一次性人机验证令牌
                </td>
                <td>
                  安全与日志信息
                  <span className={styles.sensitiveTag}>必要留存</span>
                </td>
                <td>抵御撞库与自动化攻击、排查异常故障及满足安全合规要求</td>
              </tr>
            </tbody>
          </table>
        </div>

        <h3>2.4 依法豁免征得同意的情形</h3>
        <p>
          根据《中华人民共和国个人信息保护法》第十三条及相关法律法规规定，在以下法定情形中，我们处理您的个人信息无需征得您的同意：
        </p>
        <ul>
          <li>（一）为订立、履行您作为一方当事人的合同所必需；</li>
          <li>（二）为履行法定职责或者法定义务所必需；</li>
          <li>
            （三）为应对突发公共卫生事件，或者紧急情况下为保护自然人的生命健康和财产安全所必需；
          </li>
          <li>
            （四）为公共利益实施新闻报道、舆论监督等行为，在合理的范围内处理个人信息；
          </li>
          <li>
            （五）依照法律规定在合理的范围内处理您自行公开或者其他已经合法公开的个人信息；
          </li>
          <li>（六）法律、行政法规规定的其他情形。</li>
        </ul>
      </section>

      {/* 03 */}
      <section id="cookies" className={styles.section}>
        <h2>
          <span className={styles.sectionIndex}>03</span>
          Cookie 及同类本地存储技术
        </h2>
        <p>
          为确保认证与授权流程连续、防范跨站请求伪造并优化回访登录体验，我们仅在您的浏览器中写入以下必要项目，
          <strong>绝不植入任何第三方商业广告追踪 Cookie 或跨站画像脚本</strong>
          ：
        </p>
        <div className={styles.tableWrap}>
          <table className={styles.dataTable}>
            <thead>
              <tr>
                <th>存储类别</th>
                <th>技术方式</th>
                <th>用途与内容说明</th>
                <th>安全属性与生命周期</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>认证流程会话 Cookie</td>
                <td>必要 Cookie</td>
                <td>
                  维持登录与 OAuth
                  授权流程中的短期上下文状态，确保同一认证会话连续有效。
                </td>
                <td>
                  启用 <code>HttpOnly</code>、<code>Secure</code>{' '}
                  属性，前端脚本不可读取；流程完成或会话超时后自动失效。
                </td>
              </tr>
              <tr>
                <td>单点登录会话 Cookie</td>
                <td>必要 Cookie</td>
                <td>
                  在您已登录状态下维持同体系应用间的单点登录（SSO）身份状态，避免重复输入凭证。
                </td>
                <td>
                  启用 <code>HttpOnly</code>、<code>Secure</code>、
                  <code>SameSite</code> 安全属性；登出或过期后失效。
                </td>
              </tr>
              <tr>
                <td>OAuth PKCE 临时校验态</td>
                <td>浏览器会话存储</td>
                <td>
                  在账户管理中心（<code>/u</code>）发起 OAuth 2.1 + PKCE
                  授权期间保存防跨站伪造参数与校验码。
                </td>
                <td>授权回调完成或关闭页面后立即清理。</td>
              </tr>
              <tr>
                <td>通行密钥本机回访提示</td>
                <td>浏览器本地存储</td>
                <td>
                  仅在您于本设备成功添加通行密钥后，在本机缓存非敏感展示提示（用户标识、昵称、头像），用于回访登录页渲染快捷验证提示界面。
                  <strong>
                    不含任何私钥、密码或访问令牌，不作为认证依据。
                  </strong>
                </td>
                <td>
                  移除设备全部密钥时自动清除，您也可随时通过浏览器清除站点数据或选择「使用其他方式登录」跳过。
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          您可通过浏览器设置管理或清除上述 Cookie 与本地存储。请您理解，
          <strong>
            若禁用必要的会话 Cookie，登录与授权流程将无法正常完成。
          </strong>
        </p>
      </section>

      {/* 04 */}
      <section id="sharing" className={styles.section}>
        <h2>
          <span className={styles.sectionIndex}>04</span>
          委托处理、共享、转移与公开披露
        </h2>

        <div className={styles.callout}>
          <p>
            <strong>郑重声明：</strong>
            我们绝不出售、出租或以其他方式非法交易您的个人信息，也不会将您的身份信息共享给任何第三方用于商业广告投放或用户画像。
          </p>
        </div>

        <h3>4.1 委托处理</h3>
        <p>
          为保障电子邮件验证码投递、边缘网络接入、反自动化风控及云端系统稳定运行，我们可能委托具备相应资质的基础设施、邮件发送及安全防护服务商处理必要的技术数据。对受托方，我们将严格限定其处理范围与目的，要求其采取充分的数据保护措施，并对其处理活动进行监督。
        </p>

        <h3>4.2 共享（对外提供）</h3>
        <p>
          我们仅在具备合法、正当、必要、特定目的的情形下对外提供必要个人信息：
        </p>
        <ul>
          <li>
            <strong>向您主动登录的接入应用提供最小身份声明：</strong>
            当您通过本服务登录任一接入应用时，登录页面会明确展示发起登录的应用名称及其拟访问的目标服务列表。您完成身份验证后，我们仅在必要授权范围内向其提供基础身份声明与访问凭证。
          </li>
          <li>
            <strong>与您主动选择的第三方身份提供商交互：</strong>
            仅当您主动点击对应的第三方登录图标时，浏览器才会跳转至该提供商完成授权。
          </li>
          <li>
            <strong>法定情形下的对外提供：</strong>
            根据法律法规规定、诉讼或争议解决需要，或依有权司法、行政主管机关依法提出的要求对外提供。
          </li>
        </ul>

        <h3>4.3 转移</h3>
        <p>
          我们原则上不会将您的个人信息控制权转移给任何其他主体。如因经营主体变更、合并、分立、解散、注销等法定原因确需转移个人信息的，我们将提前向您告知接收方的名称或姓名及联系方式，并要求接收方继续受本政策约束；若接收方变更原先的处理目的或处理方式，其应当依法重新征得您的同意。
        </p>

        <h3>4.4 公开披露</h3>
        <p>
          我们仅会在以下情形下公开披露您的个人信息：（一）事先获得您的{' '}
          <strong>单独同意</strong>
          ；（二）基于法律、法规、法律程序、诉讼或政府主管部门强制性要求必须披露的情形。
        </p>

        <h3>4.5 接入的第三方服务与外部身份提供商</h3>
        <div className={styles.tableWrap}>
          <table className={styles.dataTable}>
            <thead>
              <tr>
                <th>外部服务 / 平台</th>
                <th>类型</th>
                <th>触发场景</th>
                <th>交互信息说明</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Cloudflare Turnstile</td>
                <td>人机验证风控服务</td>
                <td>触发前置人机校验或发送敏感验证码前</td>
                <td>浏览器环境风险信号与一次性验证令牌（不传输账户密码）</td>
              </tr>
              <tr>
                <td>GitHub / Google</td>
                <td>第三方 OAuth 身份提供商</td>
                <td>仅当您主动选择对应方式登录时</td>
                <td>OAuth 授权凭证、第三方唯一标识及您同意公开的基础资料</td>
              </tr>
              <tr>
                <td>微信 / 飞书 / 支付宝 / 抖音</td>
                <td>第三方身份提供商</td>
                <td>仅当您主动选择对应方式扫码、跳转或小程序登录时</td>
                <td>
                  授权凭证、平台用户标识及您同意共享的昵称、头像等基础资料
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* 05 */}
      <section id="storage" className={styles.section}>
        <h2>
          <span className={styles.sectionIndex}>05</span>
          信息存储、跨境说明与保留期限
        </h2>

        <h3>5.1 存储与网络交互说明</h3>
        <p>
          我们将您的核心账户信息与加密凭证存储于具备严格访问控制与加密保护的受控服务器设施中。
        </p>
        <p>
          请您知悉并理解：本服务通过全球边缘网络安全节点提供防攻击接入，同时支持
          Cloudflare Turnstile 人机校验及您可自主选择的海外第三方身份提供商（如
          GitHub、Google）。在您触发上述安全校验或主动使用对应海外第三方账号登录时，您的浏览器与相应服务节点之间会产生必要的技术通信。我们将在法律允许的范围内严格遵循最小必要原则，并在涉及依法需履行数据出境合规手续的情形时严格按照国家有关规定执行。
        </p>

        <h3>5.2 保留期限与超期处理</h3>
        <p>
          我们仅在实现本政策所述处理目的所必需的最短期限内保留您的个人信息，法律法规另有强制性保留要求的除外：
        </p>
        <ul>
          <li>
            <strong>账户资料与长期凭证：</strong>
            在您的账户存续期间保留；在您申请注销账户或依法请求删除并完成身份核验后，我们将及时对您的个人信息进行{' '}
            <strong>删除或匿名化处理</strong>。
          </li>
          <li>
            <strong>一次性验证数据与认证流上下文：</strong>
            邮箱验证码、人机校验令牌与临时认证流程上下文均设置严格短时效，消费完成或过期后自动失效清理。
          </li>
          <li>
            <strong>安全与运行日志：</strong>
            在满足网络安全防范、故障排查及适用法律法规要求的最短必要期限内留存，超期后自动轮转清理或去标识化/匿名化处理。
          </li>
        </ul>
      </section>

      {/* 06 */}
      <section id="security" className={styles.section}>
        <h2>
          <span className={styles.sectionIndex}>06</span>
          安全保护与安全事件应急处置
        </h2>

        <h3>6.1 技术与管理保护措施</h3>
        <p>
          我们采取符合业界通行安全标准的技术与管理措施，尽力防止您的个人信息遭到未经授权的访问、披露、篡改、损坏或丢失：
        </p>
        <ul>
          <li>
            <strong>全链路加密与零明文口令：</strong>
            全站强制采用 HTTPS（TLS）加密传输；口令注册与登录采用 OPAQUE
            零明文协议，避免明文密码在网络中传输或落盘存储。
          </li>
          <li>
            <strong>强身份凭证与敏感投递保护：</strong>
            支持基于 FIDO2 / WebAuthn 标准的硬件级公钥认证与 TOTP
            动态口令；系统内部异步投递的敏感验证信息均采用加密密封传输与服务间零信任签名校验。
          </li>
          <li>
            <strong>权限隔离与主动风控：</strong>
            对不同业务域及接入应用的令牌实施最小权限隔离；对登录、发码与验证等敏感接口实施速率限制、防重放与过期会话强制失效策略。
          </li>
          <li>
            <strong>运维权限管控：</strong>
            对密钥及敏感配置采用加密托管管理，严格执行最小运维访问授权原则。
          </li>
        </ul>

        <h3>6.2 安全风险客观提示</h3>
        <p>
          请您理解，互联网环境并非百分之百安全。尽管我们已采取上述审慎的安全保障措施，但仍建议您使用高强度唯一密码、启用通行密钥或身份验证器（TOTP），并妥善保管个人设备与一次性验证码。
        </p>

        <h3>6.3 个人信息安全事件应急处置与告知义务</h3>
        <div className={styles.mutedBox}>
          <p>
            <strong>若不幸发生个人信息泄露、篡改、丢失等安全事件：</strong>
            我们将立即启动应急预案，采取技术阻断与补救措施控制影响范围，并按照《中华人民共和国个人信息保护法》第五十七条等法律法规要求，及时向履行个人信息保护职责的监管部门报告，同时通过绑定邮箱、站内通知或显著公告方式向受影响用户告知：
          </p>
          <ul>
            <li>
              （一）发生或者可能发生个人信息泄露、篡改、丢失的信息种类、原因和可能造成的危害；
            </li>
            <li>
              （二）我们已采取或拟采取的补救措施，以及您可以采取的减轻危害的建议措施；
            </li>
            <li>（三）我们的联系方式与协助渠道。</li>
          </ul>
        </div>
      </section>

      {/* 07 */}
      <section id="rights" className={styles.section}>
        <h2>
          <span className={styles.sectionIndex}>07</span>
          您的个人信息权利及行权方式
        </h2>
        <p>
          根据《中华人民共和国个人信息保护法》第四章及相关法律法规，您对我们处理的您的个人信息享有以下权利：
        </p>

        <h3>7.1 查阅、更正与补充</h3>
        <ul>
          <li>
            <strong>在线自助操作：</strong>
            您可随时登录{' '}
            <Link to="/u" className={styles.inlineLink}>
              账户管理中心（/u）
            </Link>{' '}
            查阅您的账户 ID、昵称、电子邮箱与手机号，直接编辑
            <strong>显示昵称</strong>
            并对未验证的电子邮箱发起验证。
          </li>
          <li>
            <strong>人工协助更正：</strong>
            如需更正或补充暂未开放页面直接修改的资料字段（如换绑邮箱、手机号或调整头像），请通过第
            11 条联系邮箱向我们提交申请。
          </li>
        </ul>

        <h3>7.2 凭证管理、撤回同意与变更授权范围</h3>
        <p>
          您可随时前往{' '}
          <Link to="/u/s" className={styles.inlineLink}>
            安全设置（/u/s）
          </Link>{' '}
          设置或重置登录密码、启用或停用身份验证器（TOTP）、添加或移除通行密钥/安全密钥；也可前往{' '}
          <Link to="/u/c" className={styles.inlineLink}>
            关联账号（/u/c）
          </Link>{' '}
          随时解除已关联的第三方账号。您撤回同意或变更授权范围的决定，
          <strong>不影响撤回前基于您同意已进行的个人信息处理活动的效力</strong>
          ；撤回基本认证功能所需同意可能导致您无法继续使用对应服务。
        </p>

        <h3>7.3 复制与可携带权</h3>
        <p>
          您有权通过第 11
          条联系邮箱申请获取您的个人信息副本；在符合国家网信部门规定条件时，您亦可请求我们将您的个人信息转移至您指定的其他个人信息处理者。
        </p>

        <h3>7.4 删除权</h3>
        <p>在以下法定情形下，您有权要求我们删除您的个人信息：</p>
        <ul>
          <li>（一）处理目的已实现、无法实现或者为实现处理目的不再必要；</li>
          <li>（二）我们停止提供本服务，或者保存期限已届满；</li>
          <li>（三）您依法撤回同意；</li>
          <li>（四）我们违反法律、行政法规或者违反约定处理您的个人信息；</li>
          <li>（五）法律、行政法规规定的其他情形。</li>
        </ul>
        <p>
          若法律、行政法规规定的保存期限未届满，或者删除个人信息从技术上难以实现的，我们将停止除存储和采取必要的安全保护措施之外的处理。
        </p>

        <h3>7.5 账户注销权</h3>
        <p>
          您可通过第 11
          条邮箱申请注销您的账户。我们在核验您的身份并确认不存在未完结的安全争议后为您办理。
          <span className={styles.emphasis}>
            账户注销为不可逆操作，注销完成后您将无法继续使用该账户登录本服务及关联接入应用，我们将依法删除或匿名化处理您的个人信息
          </span>
          （法律法规另有留存期限规定的除外）。
        </p>

        <h3>7.6 约束自动化决策权</h3>
        <p>
          我们不利用您的个人信息开展商业自动化精准营销、信息推送或交易价格歧视。本服务的自动化规则仅用于安全风控（如限流与触发人机验证）；如您认为安全风控拦截对您的权益产生重大影响，您有权通过第
          11 条联系邮箱要求说明情况并进行人工复核。
        </p>

        <h3>7.7 逝者近亲属权利</h3>
        <p>
          依据《个人信息保护法》第四十九条规定，自然人用户去世的，其近亲属为了自身的合法、正当利益，在依法提供必要证明材料并经核验后，可以通过第
          11
          条联系方式对逝者的相关个人信息行使查阅、复制、更正、删除等权利（逝者生前另有安排的除外）。
        </p>

        <h3>7.8 响应时限与法定例外情形</h3>
        <p>
          为保障账户安全，在受理上述书面请求前，我们可能会先要求您验证身份。我们将在核验通过后的{' '}
          <strong>15 个工作日</strong>{' '}
          内作出答复。对于合理请求，我们原则上不收取费用；对多次重复、超出合理限度的请求，我们视情况可能酌情收取成本费或依法说明理由。
        </p>
        <p>
          在以下法律法规规定的情形下，我们将无法响应您的请求并向您说明理由：（一）与我们履行法定职责或法定义务直接相关的；（二）与国家安全、国防安全直接相关的；（三）与公共安全、公共卫生、重大公共利益直接相关的；（四）与刑事侦查、起诉、审判和执行判决等直接相关的；（五）有充分证据表明您存在主观恶意或滥用权利的；（六）响应请求将导致您或其他个人、组织的合法权益受到严重损害的；（七）涉及商业秘密的。
        </p>
      </section>

      {/* 08 */}
      <section id="minors" className={styles.section}>
        <h2>
          <span className={styles.sectionIndex}>08</span>
          未成年人个人信息保护
        </h2>
        <p>
          8.1 本服务不面向未满 14 周岁的儿童提供，我们不会明知而收集未满 14
          周岁儿童的个人信息。若监护人发现被监护人在未经同意的情况下向本服务提供了个人信息，请通过第
          11 条联系方式告知我们，我们将在核实后尽快删除相关数据。
        </p>
        <p>
          8.2 若您为已满 14 周岁但未满 18
          周岁的未成年人，建议您在法定监护人陪同阅读并取得其明确同意和指导下使用本服务。
        </p>
      </section>

      {/* 09 */}
      <section id="updates" className={styles.section}>
        <h2>
          <span className={styles.sectionIndex}>09</span>
          本政策的修订、通知与生效
        </h2>
        <p>
          9.1
          我们可能根据服务演进或法律法规变化适时修订本政策，并在本页面更新版本号与生效日期。未经您明确同意，我们不会削减您按照本政策所应享有的权利。
        </p>
        <p>
          9.2 对于以下<strong>重大变更</strong>
          ，我们将通过登录页面显著提示、弹窗确认或向您的绑定邮箱发送通知等方式提前告知，并在必要时重新征得您的明示同意：
        </p>
        <ul>
          <li>
            （一）我们的服务模式发生重大变化，导致处理个人信息的目的、类型或使用方式发生实质变化；
          </li>
          <li>
            （二）我们在所有权结构、经营主体等方面发生重大变化导致个人信息处理者变更；
          </li>
          <li>
            （三）个人信息对外提供、转移或公开披露的主要对象发生重大变化；
          </li>
          <li>（四）您参与个人信息处理方面的权利及其行使方式发生重大变化；</li>
          <li>（五）我们负责处理个人信息安全的联络方式及投诉渠道发生变化；</li>
          <li>（六）个人信息保护影响评估报告表明存在高风险时。</li>
        </ul>
      </section>

      {/* 10 */}
      <section id="dispute" className={styles.section}>
        <h2>
          <span className={styles.sectionIndex}>10</span>
          法律适用、争议解决与救济途径
        </h2>
        <p>
          10.1 本政策的成立、生效、履行、解释及争议解决均适用
          <strong>中华人民共和国大陆地区法律</strong>（不含冲突法规范）。
        </p>
        <p>
          10.2
          因本政策引起的或与个人信息处理有关的任何争议，双方应首先通过友好协商解决；协商不成的，
          <span className={styles.emphasis}>
            任何一方均有权向广东省深圳市宝安区有管辖权的人民法院提起诉讼
          </span>
          。
        </p>
        <p>
          10.3 <strong>法定投诉与救济途径：</strong>
          如您对我们的答复或个人信息处理行为不满意，特别是认为我们的处理行为损害了您的合法权益，您还可以依法向网信部门、公安机关、市场监督管理部门等履行个人信息保护职责的主管机关投诉或举报。
        </p>
      </section>

      {/* 11 */}
      <section id="contact" className={styles.section}>
        <h2>
          <span className={styles.sectionIndex}>11</span>
          联系我们与版本记录
        </h2>
        <p>
          如您对本隐私政策有任何疑问、建议，或希望行使查阅、复制、更正、删除、撤回同意、账户注销及投诉举报等权利，请通过以下方式联系我们：
        </p>

        <div className={styles.contactCard}>
          <div className={styles.contactLeft}>
            <span className={styles.contactIcon} aria-hidden="true">
              <Mail size={18} />
            </span>
            <div className={styles.contactMeta}>
              <span className={styles.contactLabel}>
                个人信息保护与合规事务联系邮箱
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

        <h3>版本修订记录</h3>
        <div className={styles.tableWrap}>
          <table className={styles.dataTable}>
            <thead>
              <tr>
                <th>版本</th>
                <th>发布 / 生效日期</th>
                <th>主要修订说明</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>
                  <code>v2.0</code>
                </td>
                <td>2026 年 12 月 14 日</td>
                <td>
                  明确运营主体信息与联系渠道；完善基本与扩展业务功能清单、OPAQUE
                  零明文密码与 Passkey
                  零生物特征采集声明、Cookie/本地存储清单、第三方服务目录、安全事件应急机制及完整用户权利与救济条款。
                </td>
              </tr>
              <tr>
                <td>
                  <code>v1.0</code>
                </td>
                <td>2026 年 2 月 3 日</td>
                <td>Aegis 身份认证服务隐私政策初始版本发布。</td>
              </tr>
            </tbody>
          </table>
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

export default PrivacyPage;
