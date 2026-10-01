import { ShieldBan, ShieldCheck } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { formatDate } from '@/lib/utils';
import {
  banUserAction,
  setRoleAction,
  unbanUserAction,
} from '@/features/auth/actions/admin.actions';
import { userRepository } from '@/features/auth/repository/user.repository';
import { requireAdmin } from '@/server/auth/session';

export const metadata = { title: 'Quản trị người dùng' };

/**
 * RBAC demo (P5): requireAdmin() guards the PAGE; each row's <form action>
 * hits an action that runs requireAdmin() AGAIN — pages and actions are
 * separate endpoints, guard both.
 */
export default async function AdminPage() {
  const me = await requireAdmin('/dashboard/admin');
  const users = await userRepository.findAllWithPostCount();

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold">Quản trị người dùng</h1>
        <p className="text-muted-foreground text-sm">
          Đổi vai trò, cấm/bỏ cấm qua Better Auth admin plugin (
          <code className="text-xs">auth.api.setRole/banUser/unbanUser</code>).
        </p>
      </div>

      <div className="border-border rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Người dùng</TableHead>
              <TableHead>Vai trò</TableHead>
              <TableHead className="text-right">Bài viết</TableHead>
              <TableHead>Tham gia</TableHead>
              <TableHead className="text-right">Hành động</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {users.map((u) => {
              const isMe = u.id === me.id;
              return (
                <TableRow
                  key={u.id}
                  className={u.banned ? 'opacity-60' : undefined}
                >
                  <TableCell>
                    <p className="font-medium">{u.name}</p>
                    <p className="text-muted-foreground text-xs">{u.email}</p>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-col gap-1">
                      <Badge
                        variant={u.role === 'admin' ? 'default' : 'secondary'}
                      >
                        {u.role}
                      </Badge>
                      {u.banned ? (
                        <Badge
                          variant="destructive"
                          title={u.banReason ?? undefined}
                        >
                          bị cấm
                        </Badge>
                      ) : null}
                    </div>
                  </TableCell>
                  <TableCell className="text-right tabular-nums">
                    {u.postCount}
                  </TableCell>
                  <TableCell className="text-muted-foreground text-sm">
                    {formatDate(u.createdAt)}
                  </TableCell>
                  <TableCell>
                    {isMe ? (
                      <p className="text-muted-foreground text-right text-xs">
                        (bản thân)
                      </p>
                    ) : (
                      <div className="flex justify-end gap-2">
                        {/* hidden role feeds the zod enum server-side */}
                        <form action={setRoleAction}>
                          <input type="hidden" name="userId" value={u.id} />
                          <input
                            type="hidden"
                            name="role"
                            value={u.role === 'admin' ? 'user' : 'admin'}
                          />
                          <Button type="submit" variant="outline" size="sm">
                            <ShieldCheck className="size-4" aria-hidden />
                            {u.role === 'admin' ? 'Hạ user' : 'Nâng admin'}
                          </Button>
                        </form>
                        {u.banned ? (
                          <form action={unbanUserAction}>
                            <input type="hidden" name="userId" value={u.id} />
                            <Button type="submit" variant="outline" size="sm">
                              Bỏ cấm
                            </Button>
                          </form>
                        ) : (
                          <form action={banUserAction}>
                            <input type="hidden" name="userId" value={u.id} />
                            <Button
                              type="submit"
                              variant="outline"
                              size="sm"
                              className="text-destructive"
                            >
                              <ShieldBan className="size-4" aria-hidden />
                              Cấm
                            </Button>
                          </form>
                        )}
                      </div>
                    )}
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
