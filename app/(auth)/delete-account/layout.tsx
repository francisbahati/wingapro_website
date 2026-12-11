// app/(auth)/delete-account/layout.tsx
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Futa Akaunti',
  description: 'Futa kabisa akaunti yako ya WingaPro na taarifa zako binafsi.',
  robots: { index: false, follow: false },
};

export default function DeleteAccountLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
