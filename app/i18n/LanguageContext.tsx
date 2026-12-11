// app/i18n/LanguageContext.tsx
'use client';

import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import { DEFAULT_LANG, LANG_COOKIE, messages, type Lang, type MessageKey } from './messages';

type Vars = Record<string, string | number>;

interface LanguageValue {
  lang: Lang;
  setLang: (lang: Lang) => void;
  toggleLang: () => void;
  t: (key: MessageKey, vars?: Vars) => string;
  /** Locale for numbers and dates ('sw-TZ' or 'en-TZ'). */
  locale: string;
}

const LanguageContext = createContext<LanguageValue | undefined>(undefined);

export function LanguageProvider({ initialLang, children }: { initialLang?: Lang; children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(initialLang ?? DEFAULT_LANG);

  const setLang = useCallback((next: Lang) => {
    setLangState(next);
    try {
      document.cookie = `${LANG_COOKIE}=${next}; path=/; max-age=31536000; samesite=lax`;
      localStorage.setItem(LANG_COOKIE, next);
      document.documentElement.lang = next;
    } catch {
      /* ignore */
    }
  }, []);

  const toggleLang = useCallback(() => setLang(lang === 'sw' ? 'en' : 'sw'), [lang, setLang]);

  const t = useCallback(
    (key: MessageKey, vars?: Vars) => {
      let s: string = messages[lang][key] ?? messages[DEFAULT_LANG][key] ?? key;
      if (vars) {
        for (const [k, v] of Object.entries(vars)) s = s.split(`{${k}}`).join(String(v));
      }
      return s;
    },
    [lang],
  );

  const value = useMemo(
    () => ({ lang, setLang, toggleLang, t, locale: lang === 'sw' ? 'sw-TZ' : 'en-TZ' }),
    [lang, setLang, toggleLang, t],
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useT() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error('useT must be used within LanguageProvider');
  return ctx;
}
