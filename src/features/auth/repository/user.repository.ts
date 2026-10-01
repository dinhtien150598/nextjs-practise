import 'server-only';

import { and, asc, count, eq, isNull } from 'drizzle-orm';
import { db } from '@/server/db/client';
import { posts, user } from '@/server/db/schema';

/**
 * Read/write helpers for admin user management. Role/ban MUTATIONS go through
 * auth.api (see ../actions/admin.actions.ts) so Better Auth runs its own
 * checks + events — this repository owns plain reads only.
 */
export const userRepository = {
  /** All users with their non-deleted post count, admins excluded from sorting. */
  async findAllWithPostCount() {
    return db
      .select({
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        banned: user.banned,
        banReason: user.banReason,
        createdAt: user.createdAt,
        postCount: count(posts.id),
      })
      .from(user)
      .leftJoin(
        posts,
        and(eq(posts.authorId, user.id), isNull(posts.deletedAt)),
      )
      .groupBy(user.id)
      .orderBy(asc(user.createdAt));
  },

  async findById(id: string) {
    const [row] = await db
      .select({
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      })
      .from(user)
      .where(eq(user.id, id))
      .limit(1);
    return row ?? null;
  },
};
