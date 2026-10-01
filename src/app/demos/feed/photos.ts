/** Deterministic demo data — CSS gradients thay vì ảnh thật (không cần remote). */
export type FeedPhoto = {
  id: string;
  title: string;
  caption: string;
  /** Tailwind gradient classes — same in grid, modal và page để morph mượt. */
  gradient: string;
};

export const FEED_PHOTOS: FeedPhoto[] = [
  {
    id: '1',
    title: 'Bình minh Vịnh Hạ Long',
    caption: 'Đợt đi thực tế 2024 — chụp lúc 5:20 sáng từ đỉnh núi.',
    gradient: 'from-orange-400 via-rose-400 to-purple-500',
  },
  {
    id: '2',
    title: 'Phố cổ Hà Nội về đêm',
    caption: 'Đèn vàng phản xuống mặt đường sau cơn mưa.',
    gradient: 'from-amber-500 via-yellow-600 to-stone-800',
  },
  {
    id: '3',
    title: 'Ruộng bậc thang Mù Cang Chải',
    caption: 'Mùa nước đổ — mỗi thửa ruộng một tấm gương.',
    gradient: 'from-emerald-400 via-teal-500 to-cyan-600',
  },
  {
    id: '4',
    title: 'Cà phê Sài Gòn',
    caption: 'Bàn cạnh cửa sổ, cà phê sữa đá và một quyển sách.',
    gradient: 'from-stone-500 via-amber-700 to-neutral-900',
  },
  {
    id: '5',
    title: 'Đèo Hải Vân trong sương',
    caption: 'Đường ven biển lượn qua lớp mây mỏng.',
    gradient: 'from-sky-400 via-blue-500 to-indigo-700',
  },
  {
    id: '6',
    title: 'Hoa xoài mùa hạ',
    caption: 'Góc sân nhà ngoại — thứ màu chỉ mùa hè mới có.',
    gradient: 'from-lime-300 via-yellow-400 to-orange-500',
  },
];

export function getFeedPhoto(id: string): FeedPhoto | undefined {
  return FEED_PHOTOS.find((photo) => photo.id === id);
}
