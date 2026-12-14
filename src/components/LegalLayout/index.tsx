import { useEffect, useState, type ReactNode } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@heliannuuthus/ui';
import {
  ArrowLeft,
  Building2,
  Calendar,
  FileText,
  Scale,
  ShieldCheck,
} from 'lucide-react';
import clsx from 'clsx';
import { getBrandLogoUrl } from '@/constants/logos';
import styles from './index.module.scss';

export interface LegalSectionItem {
  id: string;
  number: string;
  title: string;
}

interface LegalLayoutProps {
  activeDoc: 'terms' | 'privacy';
  title: string;
  subtitle: string;
  version: string;
  publishedDate: string;
  effectiveDate: string;
  operatorName: string;
  noticeTitle: string;
  noticeContent: ReactNode;
  sections: LegalSectionItem[];
  children: ReactNode;
}

const LegalLayout = ({
  activeDoc,
  title,
  subtitle,
  version,
  publishedDate,
  effectiveDate,
  operatorName,
  noticeTitle,
  noticeContent,
  sections,
  children,
}: LegalLayoutProps) => {
  const navigate = useNavigate();
  const [activeId, setActiveId] = useState(sections[0]?.id ?? '');
  const [logoFailed, setLogoFailed] = useState(false);

  const candidateLogo = getBrandLogoUrl('aegis') || '/aegis.svg';
  const brandLogo = logoFailed ? '/aegis.svg' : candidateLogo;
  const resolvedActiveId = sections.some((s) => s.id === activeId)
    ? activeId
    : (sections[0]?.id ?? '');

  useEffect(() => {
    if (sections.length === 0) return;
    const elements = sections
      .map((s) => document.getElementById(s.id))
      .filter((el): el is HTMLElement => el !== null);
    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]?.target.id) {
          setActiveId(visible[0].target.id);
        }
      },
      {
        rootMargin: '-96px 0px -65% 0px',
        threshold: 0,
      }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [sections]);

  const handleBack = () => {
    if (window.history.length > 1) {
      window.history.back();
    } else {
      navigate('/login');
    }
  };

  const scrollToSection = (id: string) => {
    setActiveId(id);
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className={styles.page}>
      <header className={styles.topBar}>
        <div className={styles.topBarInner}>
          <div className={styles.topBarLeft}>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className={styles.backButton}
              onClick={handleBack}
            >
              <ArrowLeft size={15} aria-hidden="true" />
              <span>返回</span>
            </Button>

            <span className={styles.topBarDivider} aria-hidden="true" />

            <div className={styles.brand}>
              <img
                src={brandLogo}
                alt="Aegis"
                width={22}
                height={22}
                className={styles.brandLogo}
                referrerPolicy="no-referrer"
                onError={() => {
                  if (!logoFailed && brandLogo !== '/aegis.svg') {
                    setLogoFailed(true);
                  }
                }}
              />
              <span className={styles.brandName}>Aegis 法律与合规中心</span>
            </div>
          </div>

          <nav className={styles.docSwitch} aria-label="法律文档切换">
            <Link
              to="/terms"
              className={clsx(
                styles.docSwitchLink,
                activeDoc === 'terms' && styles.docSwitchLinkActive
              )}
              aria-current={activeDoc === 'terms' ? 'page' : undefined}
            >
              <FileText size={14} aria-hidden="true" />
              服务条款
            </Link>
            <Link
              to="/privacy"
              className={clsx(
                styles.docSwitchLink,
                activeDoc === 'privacy' && styles.docSwitchLinkActive
              )}
              aria-current={activeDoc === 'privacy' ? 'page' : undefined}
            >
              <ShieldCheck size={14} aria-hidden="true" />
              隐私政策
            </Link>
          </nav>
        </div>
      </header>

      <div className={styles.workspace}>
        <aside className={styles.sidebar} aria-label="条款目录">
          <div className={styles.sidebarInner}>
            <p className={styles.sidebarLabel}>章节目录</p>
            <ol className={styles.tocList}>
              {sections.map((section) => {
                const isActive = resolvedActiveId === section.id;
                return (
                  <li key={section.id}>
                    <button
                      type="button"
                      className={clsx(
                        styles.tocButton,
                        isActive && styles.tocButtonActive
                      )}
                      aria-current={isActive ? 'true' : undefined}
                      onClick={() => scrollToSection(section.id)}
                    >
                      <span className={styles.tocNumber}>{section.number}</span>
                      <span className={styles.tocText}>{section.title}</span>
                    </button>
                  </li>
                );
              })}
            </ol>
          </div>
        </aside>

        <main className={styles.sheet}>
          <div className={styles.docHeader}>
            <div className={styles.docEyebrow}>
              <span className={styles.versionPill}>{version}</span>
              <span className={styles.docCode}>aegis.heliannuuthus.com</span>
            </div>

            <h1 className={styles.docTitle}>{title}</h1>
            <p className={styles.docSubtitle}>{subtitle}</p>

            <dl className={styles.docMetaGrid}>
              <div className={styles.docMetaCell}>
                <dt>发布 / 更新日期</dt>
                <dd>
                  <Calendar size={12.5} aria-hidden="true" />
                  {publishedDate}
                </dd>
              </div>
              <div className={styles.docMetaCell}>
                <dt>生效日期</dt>
                <dd>
                  <Calendar size={12.5} aria-hidden="true" />
                  {effectiveDate}
                </dd>
              </div>
              <div className={styles.docMetaCell}>
                <dt>运营主体</dt>
                <dd>
                  <Building2 size={12.5} aria-hidden="true" />
                  {operatorName}
                </dd>
              </div>
            </dl>
          </div>

          <section className={styles.formalNotice} aria-label={noticeTitle}>
            <div className={styles.formalNoticeHeader}>
              <Scale size={14} aria-hidden="true" />
              <span>{noticeTitle}</span>
            </div>
            <div className={styles.formalNoticeBody}>{noticeContent}</div>
          </section>

          <nav className={styles.mobileToc} aria-label="条款快速跳转">
            <p className={styles.mobileTocLabel}>章节导航</p>
            <ol className={styles.mobileTocList}>
              {sections.map((section) => (
                <li key={section.id}>
                  <button
                    type="button"
                    className={styles.mobileTocButton}
                    onClick={() => scrollToSection(section.id)}
                  >
                    <span className={styles.tocNumber}>{section.number}</span>
                    <span>{section.title}</span>
                  </button>
                </li>
              ))}
            </ol>
          </nav>

          <article className={styles.article}>{children}</article>

          <footer className={styles.docFooter}>
            <div className={styles.footerLinks}>
              <Link
                to="/terms"
                className={clsx(
                  activeDoc === 'terms' && styles.footerLinkCurrent
                )}
              >
                服务条款
              </Link>
              <span className={styles.footerSeparator} aria-hidden="true">
                ·
              </span>
              <Link
                to="/privacy"
                className={clsx(
                  activeDoc === 'privacy' && styles.footerLinkCurrent
                )}
              >
                隐私政策
              </Link>
              <span className={styles.footerSeparator} aria-hidden="true">
                ·
              </span>
              <Link to="/u">个人中心</Link>
            </div>
            <p className={styles.copyright}>
              © 2026 {operatorName}. 保留所有权利。
            </p>
          </footer>
        </main>
      </div>
    </div>
  );
};

export default LegalLayout;
