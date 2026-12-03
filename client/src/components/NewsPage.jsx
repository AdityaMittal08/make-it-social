import { useState, useEffect } from "react";
import { useInfiniteQuery } from "@tanstack/react-query";
import { useInView } from "react-intersection-observer";
import {
  Newspaper,
  ArrowUpRight,
  Search,
  X,
  RefreshCw,
  Share2,
  Check,
  Clock,
  Globe,
} from "lucide-react";
import { newsApi } from "../api/newsApi";

const CARD_COLORS = [
  "bg-[#C3F0CA]",
  "bg-[#FFDD88]",
  "bg-[#89D3F0]",
  "bg-[#FFCAAF]",
  "bg-[#F3E8FF]",
  "bg-[#F0FF9D]",
];

const NEWS_PAGE_LIMIT = 12;

function getSourceHost(url) {
  if (!url) return "News";
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return "News";
  }
}

function isValidImageUrl(imageUrl) {
  return (
    typeof imageUrl === "string" &&
    imageUrl !== "None" &&
    /^https?:\/\//i.test(imageUrl.trim())
  );
}

function formatPublishedDate(publishedAt) {
  if (!publishedAt) return "Recent";
  const date = new Date(publishedAt);
  if (Number.isNaN(date.getTime())) return "Recent";
  return date.toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function NewsCard({ article, bgColor, copiedKey, onCopyLink }) {
  const [imgFailed, setImgFailed] = useState(false);
  const articleKey = article.article_id || article.id || article.url || article.title;
  const showImage = isValidImageUrl(article.image_url) && !imgFailed;
  const sourceHost = getSourceHost(article.url);
  const publishedLabel = formatPublishedDate(article.published_at);
  const isCopied = copiedKey === articleKey;

  return (
    <article
      className={`border-[4px] border-black rounded-[28px] ${bgColor} p-5 shadow-[6px_6px_0px_rgba(0,0,0,1)] flex flex-col justify-between gap-4`}
    >
      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 bg-black text-white px-3 py-1 rounded-full text-xs font-black uppercase">
            <Globe className="w-3.5 h-3.5" />
            {sourceHost}
          </span>
          <span className="inline-flex items-center gap-1 bg-white border-2 border-black px-2.5 py-0.5 rounded-full text-xs font-black">
            <Clock className="w-3.5 h-3.5" />
            {publishedLabel}
          </span>
        </div>

        {showImage && (
          <div className="overflow-hidden rounded-2xl border-[3px] border-black bg-white h-44">
            <img
              src={article.image_url}
              alt={article.title}
              loading="lazy"
              onError={() => setImgFailed(true)}
              className="w-full h-full object-cover"
            />
          </div>
        )}

        <h2 className="text-[22px] font-black leading-snug text-black">
          {article.title}
        </h2>

        {article.description && (
          <p className="text-[15px] font-bold text-gray-800 leading-relaxed line-clamp-3">
            {article.description}
          </p>
        )}
      </div>

      <div className="flex items-center justify-between gap-3 pt-3 border-t-[3px] border-black/25">
        <button
          type="button"
          onClick={() => onCopyLink(articleKey, article.url)}
          disabled={!article.url}
          className="inline-flex items-center gap-1.5 bg-white border-[3px] border-black rounded-full px-3.5 py-1.5 text-sm font-black shadow-[2px_2px_0px_rgba(0,0,0,1)] hover:bg-[#F0FF9D] transition-colors disabled:opacity-50"
        >
          {isCopied ? (
            <>
              <Check className="w-4 h-4 text-green-700" />
              <span>Copied!</span>
            </>
          ) : (
            <>
              <Share2 className="w-4 h-4" />
              <span>Share</span>
            </>
          )}
        </button>

        {article.url && (
          <a
            href={article.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 bg-black text-white border-[3px] border-black rounded-full px-4 py-1.5 text-sm font-black shadow-[2px_2px_0px_rgba(0,0,0,1)] hover:opacity-85 transition-opacity"
          >
            <span>Read Article</span>
            <ArrowUpRight className="w-4 h-4" />
          </a>
        )}
      </div>
    </article>
  );
}

export function NewsPage() {
  const [searchInput, setSearchInput] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [copiedKey, setCopiedKey] = useState(null);
  const [scrollRoot, setScrollRoot] = useState(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(searchInput.trim());
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const { ref: loadMoreRef, inView } = useInView({
    threshold: 0.1,
    root: scrollRoot,
  });

  const {
    data,
    status,
    error,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isRefetching,
    refetch,
  } = useInfiniteQuery({
    queryKey: ["news-feed", debouncedQuery],
    queryFn: ({ pageParam = null }) =>
      newsApi.fetchLatestNews(pageParam, {
        limit: NEWS_PAGE_LIMIT,
        q: debouncedQuery,
      }),
    getNextPageParam: (lastPage) =>
      lastPage?.nextCursor ? lastPage.nextCursor : undefined,
  });

  useEffect(() => {
    if (inView && hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  }, [inView, hasNextPage, isFetchingNextPage, fetchNextPage]);

  const handleCopyLink = async (articleKey, url) => {
    if (!url) return;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(url);
      }
      setCopiedKey(articleKey);
      setTimeout(() => {
        setCopiedKey((current) => (current === articleKey ? null : current));
      }, 1500);
    } catch (copyError) {
      console.error("Error copying news link:", copyError);
    }
  };

  const articles = data?.pages?.flatMap((page) => page.data || []) || [];

  return (
    <div className="flex flex-col h-full w-full overflow-hidden bg-[#FDF6E3] font-display">
      {/* Sticky News Feed Header */}
      <header className="shrink-0 border-b-4 border-black bg-[#FDF6E3] px-6 py-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="bg-[#F0FF9D] border-[3px] border-black rounded-2xl p-2.5 shadow-[3px_3px_0px_rgba(0,0,0,1)]">
              <Newspaper className="h-8 w-8" strokeWidth={2.5} />
            </div>
            <div>
              <h1 className="text-[32px] font-black leading-none tracking-tight">
                News Feed
              </h1>
              <p className="text-sm font-bold text-gray-700 mt-1">
                Separate scrollable stream of the latest headlines
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative flex-1 min-w-[220px] sm:w-[300px]">
              <Search className="w-5 h-5 absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-600 pointer-events-none" />
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Filter news headlines..."
                aria-label="Filter news headlines"
                className="w-full border-[3px] border-black rounded-full bg-white pl-10 pr-9 py-2 text-sm font-bold focus:outline-none focus:bg-[#F0FF9D]/30 shadow-[3px_3px_0px_rgba(0,0,0,1)]"
              />
              {searchInput && (
                <button
                  type="button"
                  onClick={() => setSearchInput("")}
                  aria-label="Clear news filter"
                  className="absolute right-3 top-1/2 -translate-y-1/2 hover:opacity-70"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={() => refetch()}
              disabled={isRefetching}
              className="inline-flex items-center gap-2 bg-[#89D3F0] border-[3px] border-black rounded-full px-4 py-2 text-sm font-black shadow-[3px_3px_0px_rgba(0,0,0,1)] hover:bg-[#F0FF9D] transition-colors disabled:opacity-60"
            >
              <RefreshCw
                className={`w-4 h-4 ${isRefetching ? "animate-spin" : ""}`}
              />
              <span>Refresh</span>
            </button>
          </div>
        </div>
      </header>

      {/* Independently Scrollable News Feed Section */}
      <section
        ref={setScrollRoot}
        aria-label="Scrollable news feed"
        className="flex-1 min-h-0 overflow-y-auto px-6 py-5"
      >
        {status === "pending" ? (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div
                key={idx}
                className="border-[4px] border-black rounded-[28px] bg-white p-5 h-60 animate-pulse shadow-[6px_6px_0px_rgba(0,0,0,1)]"
              />
            ))}
          </div>
        ) : status === "error" ? (
          <div className="border-[4px] border-black rounded-[28px] bg-[#FFCAAF] p-8 text-center shadow-[6px_6px_0px_rgba(0,0,0,1)] max-w-xl mx-auto mt-8">
            <p className="text-xl font-black mb-2">Could not load news feed</p>
            <p className="text-sm font-bold text-gray-800 mb-4">
              {error?.message || "Something went wrong while fetching headlines."}
            </p>
            <button
              type="button"
              onClick={() => refetch()}
              className="bg-black text-white px-5 py-2 rounded-full font-black text-sm hover:opacity-85"
            >
              Try Again
            </button>
          </div>
        ) : articles.length === 0 ? (
          <div className="border-[4px] border-black rounded-[28px] bg-white p-8 text-center shadow-[6px_6px_0px_rgba(0,0,0,1)] max-w-xl mx-auto mt-8">
            <p className="text-2xl font-black mb-2">
              {debouncedQuery
                ? `No headlines matching "${debouncedQuery}"`
                : "No news articles available yet"}
            </p>
            <p className="text-sm font-bold text-gray-700 mb-4">
              {debouncedQuery
                ? "Try clearing your filter or searching for another keyword."
                : "Fresh headlines are synced hourly in the background."}
            </p>
            {debouncedQuery && (
              <button
                type="button"
                onClick={() => setSearchInput("")}
                className="bg-[#FFDD88] border-[3px] border-black px-5 py-2 rounded-full font-black text-sm shadow-[3px_3px_0px_rgba(0,0,0,1)]"
              >
                Clear Filter
              </button>
            )}
          </div>
        ) : (
          <>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
              <p className="text-sm font-black uppercase text-gray-700">
                Showing {articles.length} {articles.length === 1 ? "article" : "articles"}
                {debouncedQuery ? ` for "${debouncedQuery}"` : ""}
              </p>
              {hasNextPage && (
                <span className="text-xs font-black bg-white border-2 border-black px-3 py-1 rounded-full">
                  Scroll down for more
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              {articles.map((article, idx) => (
                <NewsCard
                  key={article.article_id || article.id || `${article.url}-${idx}`}
                  article={article}
                  bgColor={CARD_COLORS[idx % CARD_COLORS.length]}
                  copiedKey={copiedKey}
                  onCopyLink={handleCopyLink}
                />
              ))}
            </div>

            <div
              ref={loadMoreRef}
              className="py-8 flex flex-col items-center justify-center gap-3"
            >
              {isFetchingNextPage ? (
                <p className="font-black text-base bg-[#F0FF9D] border-[3px] border-black px-5 py-2 rounded-full shadow-[3px_3px_0px_rgba(0,0,0,1)]">
                  Loading more news...
                </p>
              ) : hasNextPage ? (
                <button
                  type="button"
                  onClick={() => fetchNextPage()}
                  className="bg-white border-[3px] border-black px-6 py-2 rounded-full font-black text-sm shadow-[3px_3px_0px_rgba(0,0,0,1)] hover:bg-[#F0FF9D] transition-colors"
                >
                  Load More Headlines
                </button>
              ) : (
                <p className="font-bold text-sm text-gray-600">
                  You&apos;ve reached the end of the latest news feed.
                </p>
              )}
            </div>
          </>
        )}
      </section>
    </div>
  );
}
