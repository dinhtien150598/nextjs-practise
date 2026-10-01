'use client';

import { RotateCcw, Save } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { PageHeader } from '@/components/common/page-header';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useSettingsStore } from '@/stores/settings-store';

/**
 * Draft autosave demo — Zustand persist as the backend. Every keystroke
 * lands in localStorage (zustand persist writes synchronously on set); the
 * "Đã lưu" badge shows draftSavedAt so the mechanism is visible.
 *
 * Production variant: same UI, but a debounced (1–2s) server action or
 * PATCH /api/v1/settings replaces localStorage — persist stays as the
 * offline-first layer. Component code doesn't change; only markDraftSaved does.
 */
export default function SettingsPage() {
  const {
    displayName,
    emailNotifications,
    bio,
    draftSavedAt,
    setDisplayName,
    setEmailNotifications,
    setBio,
    markDraftSaved,
    reset,
  } = useSettingsStore();

  // Debounced "backend save": 800ms after the first keystroke of a burst,
  // stamp the draft. Dirty ref keeps the timer from firing on plain mount.
  const dirty = useRef(false);
  useEffect(() => {
    if (!dirty.current) return;
    const timer = setTimeout(markDraftSaved, 800);
    return () => clearTimeout(timer);
  }, [displayName, emailNotifications, bio, markDraftSaved]);

  function edit<T>(setter: (value: T) => void) {
    return (value: T) => {
      dirty.current = true;
      setter(value);
    };
  }

  return (
    <div className="flex max-w-xl flex-col gap-6">
      <PageHeader
        title="Cài đặt"
        description="Draft autosave bằng zustand persist — state nằm trong localStorage, F5 là có lại ngay."
        actions={
          <Badge variant={draftSavedAt ? 'default' : 'secondary'}>
            <Save className="size-3" aria-hidden />
            {draftSavedAt
              ? `Đã lưu ${new Date(draftSavedAt).toLocaleTimeString('vi-VN')}`
              : 'Chưa có bản nháp'}
          </Badge>
        }
      />

      <Card>
        <CardContent className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <Label htmlFor="displayName">Tên hiển thị</Label>
            <Input
              id="displayName"
              value={displayName}
              onChange={(e) => edit(setDisplayName)(e.target.value)}
              placeholder="VD: Sến IT"
            />
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="bio">Giới thiệu</Label>
            <Textarea
              id="bio"
              rows={4}
              value={bio}
              onChange={(e) => edit(setBio)(e.target.value)}
              placeholder="Backend dev đang học Next.js…"
            />
          </div>

          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              className="accent-primary size-4"
              checked={emailNotifications}
              onChange={(e) => edit(setEmailNotifications)(e.target.checked)}
            />
            Nhận email khi có bình luận mới
          </label>

          <div className="flex gap-2">
            <Button variant="outline" onClick={reset}>
              <RotateCcw className="size-4" aria-hidden /> Xoá bản nháp
            </Button>
          </div>
        </CardContent>
      </Card>

      <p className="text-muted-foreground text-xs">
        Lưu ý demo: state chỉ là NHÁP localStorage — chưa có API ghi xuống DB.
        P8 sẽ nối form này vào route handler thật.
      </p>
    </div>
  );
}
