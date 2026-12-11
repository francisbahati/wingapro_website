// app/components/ui/Feedback.tsx
// Toast messages and confirm dialogs — replaces window.alert / window.confirm.
'use client';

import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from 'react';
import { Alert, Box, Button, Dialog, Slide, Snackbar, Typography } from '@mui/material';
import type { TransitionProps } from '@mui/material/transitions';
import WarningAmberRoundedIcon from '@mui/icons-material/WarningAmberRounded';
import HelpOutlineRoundedIcon from '@mui/icons-material/HelpOutlineRounded';
import { forwardRef } from 'react';
import { useT } from '@/i18n/LanguageContext';

type Severity = 'success' | 'error' | 'info' | 'warning';
interface ToastState {
  id: number;
  message: string;
  severity: Severity;
}
interface ConfirmOptions {
  title: string;
  message?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  destructive?: boolean;
}

interface FeedbackValue {
  toast: (message: string, severity?: Severity) => void;
  confirm: (opts: ConfirmOptions) => Promise<boolean>;
}

const FeedbackContext = createContext<FeedbackValue | undefined>(undefined);

const SlideUp = forwardRef(function SlideUp(
  props: TransitionProps & { children: React.ReactElement },
  ref: React.Ref<unknown>,
) {
  return <Slide direction="up" ref={ref} {...props} />;
});

export function FeedbackProvider({ children }: { children: ReactNode }) {
  const { t } = useT();
  const [toastState, setToastState] = useState<ToastState | null>(null);
  const [dialog, setDialog] = useState<ConfirmOptions | null>(null);
  const resolver = useRef<((v: boolean) => void) | null>(null);

  const toast = useCallback((message: string, severity: Severity = 'success') => {
    setToastState({ id: Date.now(), message, severity });
  }, []);

  const confirm = useCallback((opts: ConfirmOptions) => {
    setDialog(opts);
    return new Promise<boolean>((resolve) => {
      resolver.current = resolve;
    });
  }, []);

  const close = (v: boolean) => {
    resolver.current?.(v);
    resolver.current = null;
    setDialog(null);
  };

  return (
    <FeedbackContext.Provider value={{ toast, confirm }}>
      {children}

      <Snackbar
        key={toastState?.id}
        open={!!toastState}
        autoHideDuration={4000}
        onClose={(_, reason) => reason !== 'clickaway' && setToastState(null)}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
        slots={{ transition: SlideUp }}
        sx={{ top: { xs: 72, md: 84 } }}
      >
        <Alert
          severity={toastState?.severity ?? 'success'}
          variant="filled"
          onClose={() => setToastState(null)}
          sx={{ borderRadius: 3, boxShadow: 'var(--shadow-lg)', fontWeight: 600, alignItems: 'center' }}
        >
          {toastState?.message}
        </Alert>
      </Snackbar>

      <Dialog
        open={!!dialog}
        onClose={() => close(false)}
        maxWidth="xs"
        fullWidth
        slots={{ transition: SlideUp }}
        slotProps={{ paper: { sx: { borderRadius: 5, p: 1 } } }}
      >
        {dialog && (
          <Box sx={{ p: 2.5, textAlign: 'center' }}>
            <Box
              sx={{
                width: 56,
                height: 56,
                borderRadius: '18px',
                mx: 'auto',
                mb: 2,
                display: 'grid',
                placeItems: 'center',
                bgcolor: dialog.destructive ? 'var(--error-muted)' : 'var(--cyan-muted)',
                color: dialog.destructive ? 'var(--error)' : 'var(--cyan-deep)',
              }}
            >
              {dialog.destructive ? <WarningAmberRoundedIcon /> : <HelpOutlineRoundedIcon />}
            </Box>
            <Typography sx={{ fontWeight: 800, fontSize: '1.15rem', color: 'var(--text)', mb: 1 }}>
              {dialog.title}
            </Typography>
            {dialog.message && (
              <Typography sx={{ color: 'var(--text-muted)', fontSize: '0.92rem', mb: 3 }}>{dialog.message}</Typography>
            )}
            <Box sx={{ display: 'flex', gap: 1.5, mt: dialog.message ? 0 : 3 }}>
              <Button fullWidth variant="outlined" onClick={() => close(false)}>
                {dialog.cancelLabel ?? t('common.cancel')}
              </Button>
              <Button
                fullWidth
                variant="contained"
                onClick={() => close(true)}
                sx={
                  dialog.destructive
                    ? { background: 'var(--error) !important', boxShadow: '0 6px 18px rgba(239,68,68,0.3)' }
                    : undefined
                }
              >
                {dialog.confirmLabel ?? t('common.ok')}
              </Button>
            </Box>
          </Box>
        )}
      </Dialog>
    </FeedbackContext.Provider>
  );
}

export function useFeedback() {
  const ctx = useContext(FeedbackContext);
  if (!ctx) throw new Error('useFeedback must be used within FeedbackProvider');
  return ctx;
}
