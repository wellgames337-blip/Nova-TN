// pages/_app.tsx
import '../styles/globals.css';
import type { AppProps } from 'next/app';
import { useRouter } from 'next/router';
import { AnimatePresence, motion } from 'framer-motion';
import { SupabaseProvider } from '../src/context/SupabaseContext';
import { ThemeProvider } from '../src/context/ThemeContext';
import { I18nextProvider } from 'react-i18next';
import i18n from '../i18n';
import { BottomNav } from '../src/components/BottomNav';

const pageVariants = {
  initial: { opacity: 0, y: 10 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.28, ease: [0.16, 1, 0.3, 1] } },
  exit: { opacity: 0, y: -6, transition: { duration: 0.16, ease: [0.16, 1, 0.3, 1] } },
};

export default function MyApp({ Component, pageProps }: AppProps) {
  const router = useRouter();
  return (
    <ThemeProvider>
      <SupabaseProvider>
        <I18nextProvider i18n={i18n}>
          <div className="nova-atmosphere" aria-hidden="true" />
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={router.pathname}
              variants={pageVariants}
              initial="initial"
              animate="animate"
              exit="exit"
            >
              <Component {...pageProps} />
            </motion.div>
          </AnimatePresence>
          <div className="h-28 md:hidden" aria-hidden="true" />
          <BottomNav />
        </I18nextProvider>
      </SupabaseProvider>
    </ThemeProvider>
  );
}
