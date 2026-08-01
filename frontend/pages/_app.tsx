// pages/_app.tsx
import '../styles/globals.css';
import type { AppProps } from 'next/app';
import { SupabaseProvider } from '../src/context/SupabaseContext';
import { I18nextProvider } from 'react-i18next';
import i18n from '../i18n';

export default function MyApp({ Component, pageProps }: AppProps) {
  return (
    <SupabaseProvider>
      <I18nextProvider i18n={i18n}>
        <Component {...pageProps} />
      </I18nextProvider>
    </SupabaseProvider>
  );
}
