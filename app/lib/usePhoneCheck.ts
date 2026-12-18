// app/lib/usePhoneCheck.ts
// Tanzanian numbers (10 digits, e.g. 0712345678) go straight through.
// Any other number is allowed after the user checks it in a confirm dialog.
'use client';

import { useCallback } from 'react';
import { useFeedback } from '@/components/ui/Feedback';
import { useT } from '@/i18n/LanguageContext';
import { isAcceptablePhone, isTanzanianPhone, phoneDigits } from '@/lib/format';

export function usePhoneCheck() {
  const { confirm } = useFeedback();
  const { t } = useT();

  /** Resolves true when the number may be used. */
  return useCallback(
    async (value: string): Promise<boolean> => {
      if (isTanzanianPhone(value)) return true;
      if (!isAcceptablePhone(value)) return false;
      return confirm({
        title: t('phone.notTzTitle'),
        message: t('phone.notTzMsg', { phone: value.trim(), digits: phoneDigits(value) }),
        confirmLabel: t('phone.confirm'),
        cancelLabel: t('phone.edit'),
      });
    },
    [confirm, t],
  );
}
