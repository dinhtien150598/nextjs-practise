'use client';

import { Fingerprint } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { authClient } from '@/lib/auth-client';
import { formString } from '@/lib/forms';

type SignInFormProps = {
  redirectTo?: string;
  githubEnabled: boolean;
};

/**
 * Credential + social sign-in via authClient (fetch to /api/v1/auth/*).
 * Plain useState for the form error — auth is a single remote call, not a
 * field-level validation flow, so RHF's machinery would be overhead here.
 */
export function SignInForm({ redirectTo, githubEnabled }: SignInFormProps) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setPending(true);

    const formData = new FormData(event.currentTarget);
    const { data, error: authError } = await authClient.signIn.email({
      email: formString(formData, 'email'),
      password: formString(formData, 'password'),
    });

    setPending(false);
    if (authError) {
      setError(
        authError.message ??
          'Đăng nhập thất bại — kiểm tra lại email và mật khẩu.',
      );
      return;
    }
    if (data?.user) {
      router.push(
        redirectTo && redirectTo.startsWith('/') ? redirectTo : '/dashboard',
      );
      router.refresh(); // RSC re-render with the session cookie set
    }
  }

  async function handleGitHub() {
    setError(null);
    await authClient.signIn.social({
      provider: 'github',
      callbackURL:
        redirectTo && redirectTo.startsWith('/') ? redirectTo : '/dashboard',
    });
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-2">
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            required
            placeholder="admin@next.local"
          />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="password">Mật khẩu</Label>
          <Input
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            required
            minLength={8}
          />
          {error ? (
            <p role="alert" className="text-destructive text-sm">
              {error}
            </p>
          ) : null}
        </div>
      </div>
      <Button type="submit" disabled={pending}>
        {pending ? 'Đang đăng nhập…' : 'Đăng nhập'}
      </Button>
      {githubEnabled ? (
        <>
          <div className="relative">
            <div className="border-border absolute inset-0 flex items-center">
              <span className="w-full border-t" />
            </div>
            <div className="bg-card relative flex justify-center text-xs uppercase">
              <span className="text-muted-foreground bg-background px-2">
                hoặc
              </span>
            </div>
          </div>
          <Button type="button" variant="outline" onClick={handleGitHub}>
            <Fingerprint className="size-4" aria-hidden />
            Tiếp tục với GitHub
          </Button>
        </>
      ) : (
        <p className="text-muted-foreground text-xs">
          GitHub OAuth chưa cấu hình — điền GITHUB_CLIENT_ID/SECRET vào .env để
          bật.
        </p>
      )}
    </form>
  );
}
