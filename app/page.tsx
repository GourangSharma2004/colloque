import LibraryScroll from "@/components/library/LibraryScroll";
import { FEATURED_BOOKS_STATIC, getLatestSummary } from "@/app/book-summaries/data";

export default function Home() {
  const latest = getLatestSummary(FEATURED_BOOKS_STATIC) ?? FEATURED_BOOKS_STATIC[0];
  return <LibraryScroll books={FEATURED_BOOKS_STATIC} latest={latest} />;
}
