import Link from 'next/link';
import { redirect } from 'next/navigation';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { getSessionUser } from '@/server/auth/session';
import { SignUpForm } from './sign-up-form';

export const metadata = { title: 'Đăng ký' };

export default async function SignUpPage() {
  if (await getSessionUser()) {
    redirect('/dashboard');
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-2xl">Đăng ký</CardTitle>
        <CardDescription>
          Tạo tài khoản mới bằng email + mật khẩu.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <SignUpForm />
        <p className="text-muted-foreground text-center text-sm">
          Đã có tài khoản?{' '}
          <Link
            href="/sign-in"
            className="text-primary underline-offset-4 hover:underline"
          >
            Đăng nhập
          </Link>
        </p>
      </CardContent>
    </Card>
  );
}
