import { useState, useEffect } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { X, Search } from "lucide-react";
import { ExploreNews } from "./ExplorePage/ExploreNews";
import { ExplorePeople } from "./ExplorePage/ExplorePeople";
import { ExploreTopPosts } from "./ExplorePage/ExploreTopPosts";
import { searchApi } from "../api/searchApi";
import { useAuth } from "../context/AuthContext";

export function ExplorePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const query = searchParams.get("q") || "";

  const [searchResults, setSearchResults] = useState(null);
  const [isSearching, setIsSearching] = useState(false);

  useEffect(() => {
    const trimmed = query.trim();
    if (!trimmed || !isAuthenticated) {
      setSearchResults(null);
      return;
    }

    const runSearch = async () => {
      setIsSearching(true);
      try {
        const res = await searchApi.search(trimmed, "all", 10);
        setSearchResults(res.data || { users: [], posts: [], news: [] });
      } catch (error) {
        console.error("Explore search error:", error);
      } finally {
        setIsSearching(false);
      }
    };

    runSearch();
  }, [query, isAuthenticated]);

  return (
    <div className="flex flex-col h-full overflow-y-auto pb-6 bg-[#FDF6E3] font-display">
      <div className="m-4 font-display font-bold text-[36px]">Explore People and News:-</div>
      <hr className="my-2 h-px border-t-4 border-black bg-black" />

      {query.trim() && (
        <div className="m-4 border-[5px] border-black rounded-[30px] bg-white p-5 shadow-[6px_6px_0px_rgba(0,0,0,1)]">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Search className="h-6 w-6" />
              <h2 className="text-[26px] font-black">Search results for "{query}"</h2>
            </div>
            <button
              onClick={() => setSearchParams({})}
              className="flex items-center gap-1 border-2 border-black px-3 py-1 rounded-full font-bold bg-[#FFDD88] hover:opacity-80"
            >
              <X className="h-4 w-4" /> Clear
            </button>
          </div>

          {!isAuthenticated ? (
            <p className="font-bold text-gray-600">Please log in to search users and posts.</p>
          ) : isSearching ? (
            <p className="font-bold">Searching...</p>
          ) : (
            <div className="flex flex-col gap-4">
              {searchResults?.users?.length > 0 && (
                <div>
                  <h3 className="font-black text-lg mb-2">People</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {searchResults.users.map((u) => (
                      <div
                        key={u.user_id}
                        onClick={() => navigate(`/${u.username}`)}
                        className="border-[3px] border-black rounded-2xl p-3 bg-[#C3F0CA] cursor-pointer hover:opacity-90"
                      >
                        <p className="font-black text-lg">@{u.username}</p>
                        <p className="font-bold text-sm text-gray-700">
                          {u.first_name} {u.last_name}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {searchResults?.posts?.length > 0 && (
                <div>
                  <h3 className="font-black text-lg mb-2">Posts</h3>
                  <div className="flex flex-col gap-2">
                    {searchResults.posts.map((p) => (
                      <div
                        key={p.post_id}
                        onClick={() => navigate(`/post/${p.post_id}`)}
                        className="border-[3px] border-black rounded-2xl p-3 bg-[#F3E8FF] cursor-pointer hover:opacity-90"
                      >
                        <p className="font-black text-sm">@{p.username}</p>
                        <p className="font-bold text-base">{p.content}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {searchResults?.news?.length > 0 && (
                <div>
                  <h3 className="font-black text-lg mb-2">News</h3>
                  <div className="flex flex-col gap-2">
                    {searchResults.news.map((n) => (
                      <a
                        key={n.article_id || n.id}
                        href={n.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="border-[3px] border-black rounded-2xl p-3 bg-[#89D3F0] hover:opacity-90 block"
                      >
                        <p className="font-black text-base">{n.title}</p>
                      </a>
                    ))}
                  </div>
                </div>
              )}

              {searchResults &&
                searchResults.users.length === 0 &&
                searchResults.posts.length === 0 &&
                searchResults.news.length === 0 && (
                  <p className="font-bold text-gray-500">No results matched "{query}".</p>
                )}
            </div>
          )}
        </div>
      )}

      <ExploreTopPosts />
      <ExplorePeople />
      <ExploreNews />
    </div>
  );
}
