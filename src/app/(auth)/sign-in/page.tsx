import Link from 'next/link';
import { redirect } from 'next/navigation';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { serverEnv } from '@/lib/env/server';
import { getSessionUser } from '@/server/auth/session';
import { SignInForm } from './sign-in-form';

export const metadata = { title: 'Đăng nhập' };

export default async function SignInPage({
  searchParams,
}: PageProps<'/sign-in'>) {
  // Already signed in? Straight to the dashboard.
  if (await getSessionUser()) {
    redirect('/dashboard');
  }

  const { redirect: rawRedirect } = await searchParams;
  // Next 16: searchParams values are string | string[] — take the first.
  const redirectTo = Array.isArray(rawRedirect) ? rawRedirect[0] : rawRedirect;
  const githubEnabled = Boolean(
    serverEnv.GITHUB_CLIENT_ID && serverEnv.GITHUB_CLIENT_SECRET,
  );

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-2xl">Đăng nhập</CardTitle>
        <CardDescription>
          Dùng tài khoản seed (admin@next.local / Password123!) hoặc GitHub.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <SignInForm redirectTo={redirectTo} githubEnabled={githubEnabled} />
        <p className="text-muted-foreground text-center text-sm">
          Chưa có tài khoản?{' '}
          <Link
            href="/sign-up"
            className="text-primary underline-offset-4 hover:underline"
          >
            Đăng ký
          </Link>
        </p>
      </CardContent>
    </Card>
  );
}
