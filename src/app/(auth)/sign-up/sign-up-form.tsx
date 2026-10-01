'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { authClient } from '@/lib/auth-client';
import { formString } from '@/lib/forms';

/**
 * Client-side zod validation mirrors the server (emailAndPassword
 * minPasswordLength + name required) — same idea as the post form, scaled
 * down: two checks don't need a shared schema module yet (P10 moves auth
 * schemas into features/auth/schemas when more flows appear).
 */
export function SignUpForm() {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setPending(true);

    const formData = new FormData(event.currentTarget);
    const { error: authError } = await authClient.signUp.email({
      name: formString(formData, 'name').trim(),
      email: formString(formData, 'email'),
      password: formString(formData, 'password'),
    });

    setPending(false);
    if (authError) {
      setError(authError.message ?? 'Đăng ký thất bại — thử lại sau.');
      return;
    }
    router.push('/dashboard'); // signUp.email signs the user in on success
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-2">
          <Label htmlFor="name">Tên</Label>
          <Input
            id="name"
            name="name"
            required
            minLength={2}
            placeholder="Nguyễn Văn A"
          />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            required
            placeholder="ban@vidu.dev"
          />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="password">Mật khẩu</Label>
          <Input
            id="password"
            name="password"
            type="password"
            autoComplete="new-password"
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
        {pending ? 'Đang tạo tài khoản…' : 'Đăng ký'}
      </Button>
    </form>
  );
}
