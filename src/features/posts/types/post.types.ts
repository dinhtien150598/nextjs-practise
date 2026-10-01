export type PostStatus = 'draft' | 'published' | 'archived';

export type PostAuthor = {
  id: string;
  name: string | null;
  image: string | null;
};

export type PostTag = {
  id: string;
  name: string;
  slug: string;
};

/** Shape exposed by list endpoints/pages — never the raw DB row. */
export type PostListItem = {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  coverImageUrl: string | null;
  status: PostStatus;
  publishedAt: Date | null;
  viewCount: number;
  author: PostAuthor | null;
  tags: PostTag[];
};

/** PostListItem + body — served on the detail page only. */
export type PostDetail = PostListItem & {
  content: string;
  createdAt: Date;
  updatedAt: Date;
};
