// app/(auth)/buy/page.tsx — old link; buying happens on /packages.
import { redirect } from 'next/navigation';

export default function BuyRedirectPage() {
  redirect('/packages');
}
