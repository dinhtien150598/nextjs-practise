import { notFound } from 'next/navigation';

/** Gọi notFound() từ Server Component → nearest not-found.tsx + HTTP 404. */
export default function BoomPage() {
  notFound();
}
