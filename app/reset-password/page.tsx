// app/reset-password/page.tsx — OTP reset removed; recovery is handled on /forgot-password.
import { redirect } from 'next/navigation';

export default function ResetPasswordPage() {
  redirect('/forgot-password');
}
