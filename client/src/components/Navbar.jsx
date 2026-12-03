import { Search, Mic, User, FileText } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useState, useEffect, useRef } from "react";
import { useAuth } from "../context/AuthContext";
import { searchApi } from "../api/searchApi";

export function Navbar() {
  const { isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  const [query, setQuery] = useState("");
  const [results, setResults] = useState({ users: [], posts: [] });
  const [showDropdown, setShowDropdown] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const containerRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    const trimmed = query.trim();
    if (!isAuthenticated || trimmed.length < 2) {
      setResults({ users: [], posts: [] });
      return;
    }

    const timeoutId = setTimeout(async () => {
      setIsSearching(true);
      try {
        const res = await searchApi.search(trimmed, "all", 5);
        setResults({
          users: res.data?.users || [],
          posts: res.data?.posts || [],
        });
        setShowDropdown(true);
      } catch (error) {
        console.error("Search error:", error);
      } finally {
        setIsSearching(false);
      }
    }, 250);

    return () => clearTimeout(timeoutId);
  }, [query, isAuthenticated]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) return;
    setShowDropdown(false);
    navigate(`/explore?q=${encodeURIComponent(trimmed)}`);
  };

  const handleVoiceSearch = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Voice search is not supported in this browser.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = "en-US";
    recognition.interimResults = false;

    setIsListening(true);
    recognition.onresult = (event) => {
      const transcript = event.results[0]?.[0]?.transcript || "";
      setQuery(transcript);
      if (transcript.trim()) {
        navigate(`/explore?q=${encodeURIComponent(transcript.trim())}`);
      }
    };
    recognition.onerror = () => setIsListening(false);
    recognition.onend = () => setIsListening(false);
    recognition.start();
  };

  const handleAuthAction = async () => {
    if (isAuthenticated) {
      await logout();
      navigate("/login");
    } else {
      navigate("/login");
    }
  };

  return (
    <div className="box-border border-black bg-[#89D3F0] border-[5px] p-3 rounded-[25px] flex items-center justify-between gap-4 font-display">
      <Link to="/" className="font-bold text-[36px] leading-none hover:opacity-80 transition-opacity">
        makeitsocial
      </Link>

      <div ref={containerRef} className="relative flex-1 max-w-[700px]">
        <form onSubmit={handleSearchSubmit} className="flex relative w-full">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onFocus={() => query.trim().length >= 2 && setShowDropdown(true)}
            className="border-4 focus:outline-none border-black rounded-[50px] h-[65px] w-full placeholder:text-[24px] text-[24px] px-16 bg-[#B9E2F5] placeholder:text-[#808080]"
            placeholder="Search users, posts, news..."
          />
          <button
            type="submit"
            aria-label="Search"
            className="absolute top-[15px] left-[17px] cursor-pointer hover:scale-105 transition-transform"
          >
            <Search className="h-[38px] w-[38px]" />
          </button>
          <button
            type="button"
            onClick={handleVoiceSearch}
            aria-label="Voice search"
            title="Voice search"
            className={`absolute right-[15px] top-[17px] cursor-pointer hover:scale-105 transition-transform ${
              isListening ? "text-red-600 animate-pulse" : ""
            }`}
          >
            <Mic className="h-[38px] w-[38px]" />
          </button>
        </form>

        {showDropdown && isAuthenticated && (
          <div className="absolute left-0 right-0 top-[72px] bg-white border-4 border-black rounded-[20px] shadow-[6px_6px_0px_rgba(0,0,0,1)] z-50 max-h-[380px] overflow-y-auto p-3">
            {isSearching ? (
              <p className="font-bold text-center py-2">Searching...</p>
            ) : results.users.length === 0 && results.posts.length === 0 ? (
              <p className="font-bold text-center py-2 text-gray-500">
                No matches found. Press Enter to search Explore.
              </p>
            ) : (
              <div className="flex flex-col gap-3">
                {results.users.length > 0 && (
                  <div>
                    <p className="text-xs font-black uppercase text-gray-500 mb-1 px-2">Users</p>
                    {results.users.map((u) => (
                      <div
                        key={u.user_id}
                        onClick={() => {
                          setShowDropdown(false);
                          navigate(`/${u.username}`);
                        }}
                        className="flex items-center gap-3 p-2 rounded-xl hover:bg-[#C3F0CA] cursor-pointer font-bold"
                      >
                        <User className="h-5 w-5" />
                        <span>@{u.username}</span>
                        <span className="text-sm text-gray-600">
                          ({u.first_name} {u.last_name})
                        </span>
                      </div>
                    ))}
                  </div>
                )}

                {results.posts.length > 0 && (
                  <div>
                    <p className="text-xs font-black uppercase text-gray-500 mb-1 px-2">Posts</p>
                    {results.posts.map((p) => (
                      <div
                        key={p.post_id}
                        onClick={() => {
                          setShowDropdown(false);
                          navigate(`/post/${p.post_id}`);
                        }}
                        className="flex items-start gap-3 p-2 rounded-xl hover:bg-[#FFDD88] cursor-pointer"
                      >
                        <FileText className="h-5 w-5 mt-1 shrink-0" />
                        <div className="min-w-0">
                          <p className="font-bold text-sm">@{p.username}</p>
                          <p className="text-sm truncate">{p.content}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      <button
        onClick={handleAuthAction}
        className="text-[24px] border-4 border-black p-2 px-4 rounded-[25px] text-white bg-[#FF6B6B] font-bold shrink-0 cursor-pointer hover:opacity-90 transition-opacity"
      >
        {isAuthenticated ? "Log out" : "Log in"}
      </button>
    </div>
  );
}
