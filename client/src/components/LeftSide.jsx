import { Home, Compass, Newspaper, PlusCircle, UserCircle } from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { feedApi } from "../api/feedApi";

export function LeftSide() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const [recentPosts, setRecentPosts] = useState([]);
  const [isLoadingRecent, setIsLoadingRecent] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) {
      setRecentPosts([]);
      return;
    }

    const fetchRecent = async () => {
      setIsLoadingRecent(true);
      try {
        const res = await feedApi.getRecentPosts(3);
        setRecentPosts(res.data?.posts || []);
      } catch (error) {
        console.error("Error fetching recent posts:", error);
      } finally {
        setIsLoadingRecent(false);
      }
    };

    fetchRecent();
  }, [isAuthenticated, location.pathname]);

  const getLinkContainerClasses = (path) => {
    const isActive = location.pathname === path;
    return `flex relative p-2 rounded-[25px] cursor-pointer transition-colors mt-1 ${
      isActive ? "border bg-[#1E293B] hover:opacity-90" : "hover:bg-black/5"
    }`;
  };

  const getIconClasses = (path) =>
    `h-[36px] w-[36px] m-1 ${location.pathname === path ? "text-[#FDF6E3]" : ""}`;
  const getTextClasses = (path) =>
    `text-[24px] font-bold m-1 ${location.pathname === path ? "text-[#FDF6E3]" : ""}`;

  return (
    <div className="border-r-4 border-black pr-4 pt-2 h-full overflow-y-auto w-[300px]">
      <div className="border-[5px] rounded-[25px] bg-[#C3F0CA] border-black p-3 font-display flex flex-col gap-1">
        <Link to="/" className={getLinkContainerClasses("/")}>
          <Home className={getIconClasses("/")} />
          <p className={getTextClasses("/")}>Home</p>
        </Link>
        <Link to="/explore" className={getLinkContainerClasses("/explore")}>
          <Compass className={getIconClasses("/explore")} />
          <p className={getTextClasses("/explore")}>Explore</p>
        </Link>
        <Link to="/news" className={getLinkContainerClasses("/news")}>
          <Newspaper className={getIconClasses("/news")} />
          <p className={getTextClasses("/news")}>News</p>
        </Link>
        <Link to="/create" className={getLinkContainerClasses("/create")}>
          <PlusCircle className={getIconClasses("/create")} />
          <p className={getTextClasses("/create")}>Create</p>
        </Link>
        <Link
          to={user ? `/${user.username}` : "/login"}
          className={getLinkContainerClasses(user ? `/${user.username}` : "/profile")}
        >
          <UserCircle className={getIconClasses(user ? `/${user.username}` : "/profile")} />
          <p className={getTextClasses(user ? `/${user.username}` : "/profile")}>Profile</p>
        </Link>
      </div>

      <div className="border-[5px] rounded-[25px] bg-[#FFDD88] border-black mt-[8px] p-3 font-display">
        <div className="flex justify-center">
          <p className="text-[24px] font-bold">RECENT</p>
        </div>

        <hr className="my-2 h-px border-t-0 bg-black" />

        {!isAuthenticated ? (
          <p className="text-center font-bold text-sm py-3">Log in to see recent posts.</p>
        ) : isLoadingRecent ? (
          <p className="text-center font-bold text-sm py-3">Loading recent...</p>
        ) : recentPosts.length === 0 ? (
          <p className="text-center font-bold text-sm py-3">No recent posts yet.</p>
        ) : (
          recentPosts.map((post) => (
            <div
              key={post.post_id}
              onClick={() => navigate(`/post/${post.post_id}`)}
              className="bg-[#F3E8FF] rounded-[25px] p-4 m-2 mt-3 border-2 border-black cursor-pointer hover:bg-[#e9d5ff] transition-colors"
            >
              <div className="flex justify-center">
                <p className="text-[20px] font-bold truncate">@{post.username}</p>
              </div>
              <hr className="my-2 h-px border-t-0 bg-black" />
              <p className="font-bold text-[16px] leading-[24px] line-clamp-3">{post.content}</p>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
