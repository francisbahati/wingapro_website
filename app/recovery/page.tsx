// app/recovery/page.tsx — same as /forgot-password (one recovery form, no OTP).
import { redirect } from 'next/navigation';

export default function RecoveryPage() {
  redirect('/forgot-password');
}
