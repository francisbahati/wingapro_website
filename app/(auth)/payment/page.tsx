// app/(auth)/payment/page.tsx — old link; payment now happens inside the buy window on /packages.
import { redirect } from 'next/navigation';

export default function PaymentRedirectPage() {
  redirect('/packages');
}
