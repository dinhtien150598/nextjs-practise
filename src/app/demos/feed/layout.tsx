/**
 * Feed layout with a @modal slot. The slot's (.)photo/[id] page INTERCEPTS
 * soft navigations to /demos/feed/photo/[id] — same-URL but rendered as a
 * modal on top of the feed. Hard navigations (refresh, direct URL) bypass
 * interception and render the real page.
 */
export default function FeedLayout({
  children,
  modal,
}: {
  children: React.ReactNode;
  modal: React.ReactNode;
}) {
  return (
    <>
      {children}
      {modal}
    </>
  );
}
