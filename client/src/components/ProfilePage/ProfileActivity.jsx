import { ThumbsUp, ThumbsDown, MessageCircle, Share2, Circle } from "lucide-react";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { postsApi } from "../../api/postsApi";
import { commentsApi } from "../../api/commentsApi";

export function ProfileActivity({ user, username, activeTab }) {
  const [data, setData] = useState([]);
  const [copiedPostId, setCopiedPostId] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();

  const targetUsername = username || user?.username;

  useEffect(() => {
    const fetchData = async () => {
      if (!targetUsername) return;
      setIsLoading(true);
      try {
        let response;
        if (activeTab === "Posts") {
          response = await postsApi.getAllPostsByUsername(targetUsername);
          setData(response.data?.posts || []);
        } else if (activeTab === "Likes") {
          response = await postsApi.getLikedPostsByUsername(targetUsername);
          setData(response.data?.posts || []);
        } else if (activeTab === "Dislikes") {
          response = await postsApi.getDislikedPostsByUsername(targetUsername);
          setData(response.data?.posts || []);
        } else if (activeTab === "Comments") {
          response = await commentsApi.getAllCommentsByUsername(targetUsername);
          setData(response.data?.comments || []);
        }
      } catch (error) {
        console.error("Error fetching data:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [activeTab, targetUsername]);

  const handleReaction = async (postId, reactionType) => {
    try {
      const response = await postsApi.reactToPost(postId, reactionType);
      setData((current) =>
        current.map((post) => {
          if (post.post_id === postId) {
            const action = response.action;
            let newLikes = parseInt(post.likes_count || 0, 10);
            let newDislikes = parseInt(post.dislike_count || 0, 10);
            const oldReaction = post.user_reaction;

            if (action === "added") {
              if (reactionType === "like") newLikes++;
              if (reactionType === "dislike") newDislikes++;
            } else if (action === "updated") {
              if (reactionType === "like") {
                newLikes++;
                newDislikes = Math.max(0, newDislikes - 1);
              } else if (reactionType === "dislike") {
                newDislikes++;
                newLikes = Math.max(0, newLikes - 1);
              }
            } else if (action === "removed") {
              if (oldReaction === "like") newLikes = Math.max(0, newLikes - 1);
              if (oldReaction === "dislike") newDislikes = Math.max(0, newDislikes - 1);
            }

            return {
              ...post,
              likes_count: newLikes,
              dislike_count: newDislikes,
              user_reaction: action === "removed" ? null : reactionType,
            };
          }
          return post;
        })
      );
    } catch (error) {
      console.error("Error reacting to post:", error);
    }
  };

  const handleShare = async (postId) => {
    try {
      const shareUrl = `${window.location.origin}/post/${postId}`;
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(shareUrl);
      }
      const res = await postsApi.sharePost(postId);
      const updatedShares = res.data?.shares_count;

      setData((current) =>
        current.map((post) =>
          post.post_id === postId
            ? { ...post, shares_count: updatedShares ?? (post.shares_count || 0) + 1 }
            : post
        )
      );
      setCopiedPostId(postId);
      setTimeout(() => setCopiedPostId(null), 1500);
    } catch (error) {
      console.error("Error sharing post:", error);
    }
  };

  if (isLoading) {
    return <div className="text-center font-bold text-xl mt-8">Loading...</div>;
  }

  if (data.length === 0) {
    return <div className="text-center font-bold text-xl mt-8">No {activeTab.toLowerCase()} yet!</div>;
  }

  const bgColors = ["bg-[#FFAA8C]", "bg-[#C7E9B0]", "bg-[#FFD966]", "bg-[#8CB8FF]"];

  return (
    <div className="flex flex-col gap-8">
      {data.map((item, index) => {
        const bgColor = bgColors[index % bgColors.length];
        const itemDate = new Date(item.created_at).toLocaleDateString();

        if (activeTab === "Comments") {
          return (
            <div
              key={item.comment_id}
              className={`border-[5px] rounded-[35px] ${bgColor} border-black p-6 font-display shadow-[8px_8px_0px_rgba(0,0,0,1)]`}
            >
              <div className="flex m-2 mt-0 mb-0 pb-2 justify-between">
                <div className="flex items-center">
                  <Circle className="h-[36px] w-[36px] mr-2" />
                  <p className="font-bold text-[32px] mt-0 mb-0">
                    {item.username || targetUsername}
                  </p>
                </div>
                <p className="mt-2 text-[20px] font-bold">{itemDate}</p>
              </div>

              <hr className="h-px border-t-[3px] border-black bg-black mb-4" />

              <div
                className="cursor-pointer hover:bg-black/5 p-2 rounded-xl transition-colors"
                onClick={() => navigate(`/post/${item.post_id}`)}
              >
                <p className="text-[28px] font-bold mb-4">{item.content}</p>
                <p className="text-sm font-bold opacity-70 mt-2">View parent post →</p>
              </div>
            </div>
          );
        }

        return (
          <div
            key={item.post_id}
            className={`border-[5px] rounded-[35px] ${bgColor} border-black p-6 font-display shadow-[8px_8px_0px_rgba(0,0,0,1)]`}
          >
            <div className="flex m-2 mt-0 mb-0 pb-2 justify-between">
              <div
                className="flex items-center cursor-pointer hover:opacity-80"
                onClick={() => item.username && navigate(`/${item.username}`)}
              >
                <Circle className="h-[36px] w-[36px] mr-2" />
                <p className="font-bold text-[32px] mt-0 mb-0">
                  {item.username || targetUsername}
                </p>
              </div>
              <p className="mt-2 text-[20px] font-bold">{itemDate}</p>
            </div>

            <hr className="h-px border-t-[3px] border-black bg-black mb-4" />

            <div
              className="cursor-pointer hover:bg-black/5 p-2 rounded-xl transition-colors"
              onClick={() => navigate(`/post/${item.post_id}`)}
            >
              <p className="text-[28px] font-bold mb-4">{item.content}</p>
            </div>

            <div className="flex flex-wrap gap-4 mt-4">
              <div className="border-[4px] border-black bg-white rounded-full px-5 py-2 flex items-center justify-center gap-4 shadow-[4px_4px_0px_rgba(0,0,0,1)]">
                <div
                  onClick={() => handleReaction(item.post_id, "like")}
                  className={`flex items-center gap-2 cursor-pointer ${
                    item.user_reaction === "like" ? "text-blue-600" : ""
                  }`}
                >
                  <ThumbsUp
                    className="h-7 w-7"
                    strokeWidth={2.5}
                    fill={item.user_reaction === "like" ? "currentColor" : "none"}
                  />
                  <p className="text-xl font-bold">{item.likes_count || 0}</p>
                </div>
                <div className="w-[4px] h-8 bg-black rounded"></div>
                <div
                  onClick={() => handleReaction(item.post_id, "dislike")}
                  className={`cursor-pointer ${
                    item.user_reaction === "dislike" ? "text-red-600" : ""
                  }`}
                >
                  <ThumbsDown
                    className="h-7 w-7"
                    strokeWidth={2.5}
                    fill={item.user_reaction === "dislike" ? "currentColor" : "none"}
                  />
                </div>
              </div>
              <div
                onClick={() => navigate(`/post/${item.post_id}`)}
                className="border-[4px] border-black bg-[#D9D9D9] rounded-full px-5 py-2 flex items-center justify-center gap-3 cursor-pointer shadow-[4px_4px_0px_rgba(0,0,0,1)] hover:bg-[#c0c0c0] transition-colors"
              >
                <MessageCircle className="h-7 w-7" strokeWidth={2.5} />
                <p className="text-xl font-bold">{item.comments_count || 0}</p>
              </div>
              <div
                onClick={() => handleShare(item.post_id)}
                className="border-[4px] border-black bg-[#D9D9D9] rounded-full px-5 py-2 flex items-center justify-center gap-3 cursor-pointer shadow-[4px_4px_0px_rgba(0,0,0,1)] hover:bg-[#c0c0c0] transition-colors"
              >
                <Share2 className="h-7 w-7" strokeWidth={2.5} />
                <p className="text-xl font-bold">
                  {copiedPostId === item.post_id ? "Copied!" : item.shares_count || 0}
                </p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
