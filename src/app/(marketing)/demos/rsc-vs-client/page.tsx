import type { Metadata } from 'next';
import { PageHeader } from '@/components/common/page-header';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { getCachedPublishedPosts } from '@/server/cache/cached-queries';
import { ClientCounter } from './client-counter';

export const metadata: Metadata = {
  title: 'RSC vs Client Components',
};

export default async function RscVsClientPage() {
  // This runs ONLY on the server — postgres client never reaches the browser.
  const { items, total } = await getCachedPublishedPosts({
    limit: 3,
    offset: 0,
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="RSC vs Client Components"
        description="Mặc định mọi component là Server Component. Chúng chạy trên server, fetch data trực tiếp, và không gửi JS xuống browser trừ khi có 'use client'."
      />

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="font-heading">
              Server Component (mặc định)
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <p className="text-muted-foreground">
              Component này là async, query DB qua Drizzle, và render HTML
              thuần. Không useState, không useEffect, không event handler.
            </p>
            <div className="bg-muted rounded-md p-3 font-mono text-xs">
              <p>total published posts: {total}</p>
              <p>3 newest:</p>
              <ul className="mt-1 list-disc pl-4">
                {items.map((post) => (
                  <li key={post.id}>{post.title}</li>
                ))}
              </ul>
            </div>
            <p className="text-muted-foreground text-xs">
              View-source: dữ liệu ở trên nằm trong HTML, không phải JSON
              hydration của một bundle JS.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="font-heading">
              Client Component — &apos;use client&apos;
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <p className="text-muted-foreground">
              Component bên dưới có state + event handler, nên nó bắt buộc
              &apos;use client&apos;: JS của nó được gửi xuống browser và
              hydrate. Quy tắc chọn: cần tương tác → client, còn lại → server.
            </p>
            <ClientCounter />
            <p className="text-muted-foreground text-xs">
              Lưu ý ranh giới: props truyền từ Server → Client phải serializable
              (Date được, class instance/function thì không).
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="font-heading">
            Composition pattern chuẩn
          </CardTitle>
        </CardHeader>
        <CardContent className="text-muted-foreground space-y-2 text-sm">
          <p>
            1. Page (Server) fetch data → 2. truyền data xuống Client Component
            con qua props → 3. Client Component con chứa phần tương tác. Đừng
            biến cả page thành &apos;use client&apos; chỉ vì một nút bấm — đẩy
            ranh giới xuống sát lá nhất.
          </p>
          <pre className="bg-muted overflow-x-auto rounded-md p-3 font-mono text-xs">{`// page.tsx (Server) — GIỮ data fetching ở đây
const posts = await getPosts()
return <LikeButton postTitle={posts[0].title} />  // Client island

// like-button.tsx — 'use client' CHỈ phần cần tương tác
export function LikeButton({ postTitle }: { postTitle: string }) {
  const [liked, setLiked] = useState(false)
  ...
}`}</pre>
        </CardContent>
      </Card>
    </div>
  );
}
