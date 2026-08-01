// src/components/NavBar.tsx
import Link from 'next/link';
import { useRouter } from 'next/router';
import styles from './NavBar.module.css';
import { useTranslation } from 'react-i18next';
import { useSupabase } from '../context/SupabaseContext';

export const NavBar = () => {
  const { t, i18n } = useTranslation();
  const { session } = useSupabase();
  const router = useRouter();

  const changeLanguage = (lng: string) => {
    i18n.changeLanguage(lng);
    document.documentElement.dir = lng === 'ar' ? 'rtl' : 'ltr';
  };

  const navLinks = [
    { href: '/', label: 'Home' },
    { href: '/services', label: 'Services' },
    { href: '/community', label: 'Community' },
    { href: '/lost-found', label: 'Lost & Found' },
    { href: '/dashboard', label: session ? 'Dashboard' : 'Sign In' },
  ];

  return (
    <nav className={styles.navbar}>
      <Link href="/" legacyBehavior>
        <a className={styles.logo}>NOVA TN</a>
      </Link>
      <div className={styles.menu}>
        {navLinks.map(link => (
          <Link key={link.href} href={link.href} legacyBehavior>
            <a className={`${styles.menuItem} ${router.pathname === link.href ? styles.active : ''}`}>
              {link.label}
            </a>
          </Link>
        ))}
        <select
          onChange={(e) => changeLanguage(e.target.value)}
          defaultValue={i18n.language}
          style={{ background: 'var(--color-surface)', color: 'var(--color-text-primary)', border: '1px solid rgba(255,255,255,0.1)', padding: '4px 8px', borderRadius: '6px', fontSize: '13px' }}
        >
          <option value="en">EN</option>
          <option value="fr">FR</option>
          <option value="ar">عر</option>
        </select>
      </div>
    </nav>
  );
};
