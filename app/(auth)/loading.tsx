// app/(auth)/loading.tsx
import { Box, Skeleton, Stack } from '@mui/material';

export default function AuthLoading() {
  return (
    <Box>
      <Skeleton variant="rounded" height={36} width={220} sx={{ mb: 1, borderRadius: '12px', bgcolor: 'var(--bg-muted)' }} />
      <Skeleton variant="rounded" height={18} width={300} sx={{ mb: 3, borderRadius: '8px', bgcolor: 'var(--bg-muted)' }} />
      <Skeleton variant="rounded" height={170} sx={{ mb: 2, borderRadius: '28px', bgcolor: 'var(--bg-muted)' }} />
      <Stack spacing={1.5}>
        {[0, 1, 2].map((i) => (
          <Skeleton key={i} variant="rounded" height={96} sx={{ borderRadius: '22px', bgcolor: 'var(--bg-muted)' }} />
        ))}
      </Stack>
    </Box>
  );
}
