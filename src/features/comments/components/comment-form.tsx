'use client';

import { useActionState } from 'react';
import { SubmitButton } from '@/components/common/submit-button';
import { initialFormState } from '@/lib/forms';
import { Textarea } from '@/components/ui/textarea';
import { addCommentAction } from '../actions/comments.actions';

/**
 * useActionState + plain <form action={fn}> — progressive enhancement:
 * the submit works via server round-trip even BEFORE JS/hydration loads.
 * Compare with post-form.tsx which uses RHF for richer client-side UX.
 */
export function CommentForm({ postId }: { postId: string }) {
  const [state, formAction] = useActionState(
    addCommentAction,
    initialFormState,
  );

  return (
    <form action={formAction} className="space-y-3">
      <input type="hidden" name="postId" value={postId} />
      <Textarea
        name="body"
        rows={3}
        placeholder="Viết bình luận… (server validates: tối thiểu 3 ký tự)"
        aria-invalid={Boolean(state.fieldErrors?.body)}
      />
      {state.fieldErrors?.body ? (
        <p className="text-destructive text-xs">{state.fieldErrors.body[0]}</p>
      ) : null}
      {state.status === 'success' && state.message ? (
        <p className="text-primary text-xs">{state.message}</p>
      ) : null}
      <SubmitButton size="sm">Gửi bình luận</SubmitButton>
    </form>
  );
}
