// app/lib/useApi.ts — load data with loading / error / reload state.
'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useT } from '@/i18n/LanguageContext';
import { apiMessage } from './format';

export function useApi<T>(loader: () => Promise<T>, deps: unknown[] = []) {
  const { t } = useT();
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const loaderRef = useRef(loader);

  useEffect(() => {
    loaderRef.current = loader;
  });

  // First load, and again when deps change.
  useEffect(() => {
    let cancelled = false;
    loader()
      .then((d) => {
        if (cancelled) return;
        setData(d);
        setError('');
        setLoading(false);
      })
      .catch((e) => {
        if (cancelled) return;
        setError(apiMessage(e, t('common.error'), t('common.networkError')));
        setLoading(false);
      });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  /** Reload on demand (retry button, polling). `silent` keeps the current data on screen. */
  const reload = useCallback(
    async (silent = false) => {
      if (!silent) setLoading(true);
      try {
        const d = await loaderRef.current();
        setData(d);
        setError('');
      } catch (e) {
        if (!silent) setError(apiMessage(e, t('common.error'), t('common.networkError')));
      } finally {
        setLoading(false);
      }
    },
    [t],
  );

  return { data, setData, loading, error, reload };
}
