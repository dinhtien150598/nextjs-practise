import { Suspense } from 'react';
import { connection } from 'next/server';
import { PageHeader } from '@/components/common/page-header';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { OrderButton } from '@/features/shop/components/order-button';
import { shopService } from '@/features/shop/services/shop.service';
import { formatVnd } from '@/features/shop/shop.types';

export const metadata = { title: 'Prisma 7 demo' };

/**
 * /demos/prisma — Prisma 7 + driver adapter, cùng Postgres với Drizzle
 * nhưng ở schema riêng ("shop"). Trang render category tree (self-relation),
 * products (đặt hàng qua $transaction trừ stock) và orders gần đây.
 */
export default function PrismaDemoPage() {
  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Prisma 7 — shop demo (schema riêng)"
        description='PrismaPg adapter + @@schema("shop") trên CÙNG Postgres với Drizzle. Nút Đặt hàng chạy interactive $transaction: check stock → trừ stock → tạo order + items, atomic.'
      />
      {/*
        Cache Components: Prisma reads là UNCACHED (shop data mutable — stock
        giảm theo đơn) → nằm trong Suspense hole, shell prerender được.
      */}
      <Suspense fallback={<ShopSkeleton />}>
        <ShopCatalog />
      </Suspense>
    </div>
  );
}

async function ShopCatalog() {
  // connection() = "component này luôn request-time" — prerender pass dừng
  // NGAY ĐÂY (fallback lên shell), Prisma internals (new Date()) không bao
  // giờ chạy trong pass prerender → không còn lỗi unstable-value.
  await connection();
  const [categories, orders] = await Promise.all([
    shopService.getCatalog(),
    shopService.getRecentOrders(5),
  ]);

  return (
    <>
      <div className="grid gap-4 md:grid-cols-3">
        {categories.map((category) => (
          <Card key={category.id}>
            <CardHeader>
              <CardTitle className="text-base">
                {category.name}
                {category.parentId ? (
                  <Badge variant="outline" className="ml-2 text-[10px]">
                    con của danh mục khác
                  </Badge>
                ) : null}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {category.products.length === 0 ? (
                <p className="text-muted-foreground text-sm italic">
                  {category.children.length > 0
                    ? `${category.children.length} danh mục con`
                    : 'Chưa có sản phẩm'}
                </p>
              ) : (
                category.products.map((product) => (
                  <div
                    key={product.id}
                    className="border-border flex items-center justify-between gap-2 border-b pb-2 last:border-0"
                  >
                    <div>
                      <p className="text-sm font-medium">{product.name}</p>
                      <p className="text-muted-foreground text-xs">
                        {formatVnd(product.priceCents)} · tồn {product.stock}
                      </p>
                    </div>
                    <OrderButton
                      productId={product.id}
                      disabled={product.stock === 0}
                    />
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Đơn hàng gần đây</CardTitle>
        </CardHeader>
        <CardContent>
          {orders.length === 0 ? (
            <p className="text-muted-foreground text-sm">
              Chưa có đơn — bấm Đặt hàng ở trên (transaction sẽ trừ stock).
            </p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Đơn</TableHead>
                  <TableHead>Items</TableHead>
                  <TableHead className="text-right">Tổng</TableHead>
                  <TableHead>Trạng thái</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {orders.map((order) => (
                  <TableRow key={order.id}>
                    <TableCell className="font-mono text-xs">
                      {order.id.slice(0, 8)}
                    </TableCell>
                    <TableCell className="text-sm">
                      {order.items
                        .map((item) => `${item.product.name} ×${item.quantity}`)
                        .join(', ')}
                    </TableCell>
                    <TableCell className="text-right tabular-nums">
                      {formatVnd(order.totalCents)}
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          order.status === 'PAID' ? 'default' : 'secondary'
                        }
                      >
                        {order.status}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </>
  );
}

function ShopSkeleton() {
  return (
    <div className="grid gap-4 md:grid-cols-3">
      {Array.from({ length: 3 }, (_, i) => (
        <div key={i} className="bg-card h-48 animate-pulse rounded-lg border" />
      ))}
      <p className="text-muted-foreground col-span-full font-mono text-xs">
        prisma stream ở đây (uncached, Suspense hole)…
      </p>
    </div>
  );
}
