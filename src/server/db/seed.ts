/**
 * Idempotent seed — run via `pnpm db:seed` (tsx).
 * Re-running changes nothing: it exits if the admin user already exists.
 * Users come with Better Auth credential accounts (provider_id='credential',
 * password hashed via better-auth/crypto) so /sign-in works right after seeding:
 *   admin@next.local  · writer@next.local  · reader@next.local  / Password123!
 */
try {
  process.loadEnvFile(new URL('../../../.env', import.meta.url).pathname);
} catch {
  // .env missing → rely on real environment variables.
}

async function main() {
  const { createDb } = await import('./create-db');
  const { serverEnvSchema } = await import('@/lib/env/schema');
  const db = createDb(serverEnvSchema.parse(process.env).DATABASE_URL);
  const { user, account, posts, comments, tags, postTags, postLikes } =
    await import('./schema');
  const { eq } = await import('drizzle-orm');
  const { hashPassword } = await import('better-auth/crypto');

  const existing = await db
    .select({ id: user.id })
    .from(user)
    .where(eq(user.email, ADMIN.email));
  if (existing.length > 0) {
    console.log('✔ Seed already applied — nothing to do.');
    return;
  }

  // --- Users + Better Auth credential accounts (P5) ---
  // account.provider_id='credential' + account.password = what /sign-in checks.
  const passwordHash = await hashPassword(DEMO_PASSWORD);
  const users = await db
    .insert(user)
    .values([ADMIN, WRITER, READER])
    .returning({ id: user.id, email: user.email });
  await db.insert(account).values(
    users.map((u) => ({
      id: `acc_${u.id}`,
      accountId: u.id, // credential accounts point at the user id itself
      providerId: 'credential',
      userId: u.id,
      password: passwordHash,
    })),
  );
  const [adminId, writerId, readerId] = users.map((u) => u.id);

  // --- Tags ---
  const tagRows = await db
    .insert(tags)
    .values(
      [
        ['Next.js', 'nextjs'],
        ['React', 'react'],
        ['TypeScript', 'typescript'],
        ['Database', 'database'],
        ['Auth', 'auth'],
        ['Performance', 'performance'],
      ].map(([name, slug]) => ({ name, slug })),
    )
    .returning({ id: tags.id });

  // --- Posts: 10, mixed statuses, cycled across authors ---
  const postSeeds = [
    ['Server Components là gì và vì sao quan trọng', 'published'],
    ['App Router: layouts, groups và streaming', 'published'],
    ['Bốn tầng cache của Next.js giải thích bằng Analogies', 'published'],
    ['Server Actions thay thế API routes khi nào?', 'published'],
    ['TanStack Query trong thế giới RSC', 'published'],
    ['Optimistic UI với useOptimistic', 'draft'],
    ['Better Auth: tự host authentication hiện đại', 'published'],
    ['Drizzle ORM: SQL-shaped queries với type safety', 'published'],
    ['React Compiler thử nghiệm thực tế', 'draft'],
    ['So sánh Prisma 7 và Drizzle trên cùng một dự án', 'archived'],
  ] as const;

  const postRows = await db
    .insert(posts)
    .values(
      postSeeds.map(([title, status], i) => ({
        authorId: [writerId, adminId, writerId, adminId][i % 4],
        title,
        slug: slugifyVi(title),
        excerpt: `Tóm tắt: ${title}.`,
        content: Array.from(
          { length: 5 },
          (_, p) =>
            `## Phần ${p + 1}\n\nNội dung demo cho bài "${title}" — đoạn ${p + 1}. Bài viết này được sinh bởi seed script để mọi demo có dữ liệu thật và ổn định giữa các lần chạy.`,
        ).join('\n\n'),
        status,
        publishedAt:
          status === 'published'
            ? new Date(Date.now() - (10 - i) * 86_400_000)
            : null,
        viewCount: (i + 1) * 37,
      })),
    )
    .returning({ id: posts.id });

  // --- Post-tag links: 1-2 tags per post, deterministic pick ---
  await db
    .insert(postTags)
    .values(
      postRows.flatMap((post, i) =>
        [tagRows[i % tagRows.length], tagRows[(i * 3 + 1) % tagRows.length]]
          .filter(
            (tag, idx, arr) => arr.findIndex((t) => t.id === tag.id) === idx,
          )
          .map((tag) => ({ postId: post.id, tagId: tag.id })),
      ),
    );

  // --- Comments: 4 per published post, some threaded ---
  const commentBodies = [
    'Bài viết rất dễ hiểu, cảm ơn tác giả!',
    'Cho mình hỏi demo này chạy được trên Next 15 không?',
    'Đúng cái đang cần cho dự án bên mình.',
    'Phần gotchas đáng giá nhất — đã dính đúng lỗi số 3 😅',
  ];
  const published = postRows.slice(0, 8);
  const commentValues = published.flatMap((post, i) =>
    commentBodies.map((body, j) => ({
      postId: post.id,
      authorId: [readerId, writerId, adminId, readerId][(i + j) % 4],
      body: `${body} (#${i}-${j})`,
    })),
  );
  const insertedComments = await db
    .insert(comments)
    .values(commentValues)
    .returning({ id: comments.id, postId: comments.postId });

  // Thread: for each post, attach the last comment as a reply to the first.
  await Promise.all(
    published.map(async (post) => {
      const postComments = insertedComments.filter((c) => c.postId === post.id);
      if (postComments.length === 4) {
        await db
          .update(comments)
          .set({ parentId: postComments[0].id })
          .where(eq(comments.id, postComments[3].id));
      }
    }),
  );

  // --- Likes: readers like published posts deterministically ---
  await db
    .insert(postLikes)
    .values(
      published.flatMap((post, i) =>
        [readerId, adminId, writerId]
          .slice(0, (i % 3) + 1)
          .map((userId) => ({ postId: post.id, userId })),
      ),
    );

  console.log(
    `✔ Seeded: ${users.length} users, ${postRows.length} posts, ${tagRows.length} tags, ${insertedComments.length} comments.`,
  );
}

const DEMO_PASSWORD = 'Password123!';

const ADMIN = {
  id: 'user_admin_01',
  name: 'Admin Demo',
  email: 'admin@next.local',
  role: 'admin',
};
const WRITER = {
  id: 'user_writer_01',
  name: 'Writer Demo',
  email: 'writer@next.local',
  role: 'user',
};
const READER = {
  id: 'user_reader_01',
  name: 'Reader Demo',
  email: 'reader@next.local',
  role: 'user',
};

/** Local duplicate of lib/utils slugify — seed runs outside Next, avoid lib imports. */
function slugifyVi(input: string): string {
  return input
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/[\s-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error('Seed failed:', error);
    process.exit(1);
  });
