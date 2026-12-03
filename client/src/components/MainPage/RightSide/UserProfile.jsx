import { Link, useNavigate } from "react-router-dom";
import { Circle, Bell, CheckCheck } from "lucide-react";
import { useAuth } from "../../../context/AuthContext";
import { usersApi } from "../../../api/usersApi";
import { notificationsApi } from "../../../api/notificationsApi";
import { useState, useEffect, useCallback } from "react";

const formatNotificationText = (notification) => {
  const actor = notification.actor_username || "Someone";
  switch (notification.type) {
    case "like":
      return `${actor} liked your post`;
    case "dislike":
      return `${actor} disliked your post`;
    case "comment":
      return `${actor} commented on your post`;
    case "follow":
      return `${actor} followed you`;
    default:
      return `${actor} interacted with you`;
  }
};

export function UserProfile() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [profileData, setProfileData] = useState({
    username: "",
    profile_pic_url: null,
    followers_count: 0,
    followings_count: 0,
    posts_count: 0,
  });
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  const loadSidebarData = useCallback(async () => {
    if (!user?.id) {
      setIsLoading(false);
      return;
    }

    try {
      const [profileRes, notifRes] = await Promise.all([
        usersApi.fetchUserById(),
        notificationsApi.getNotifications({ limit: 5 }),
      ]);

      if (profileRes?.data?.userData) {
        setProfileData((prev) => ({
          ...prev,
          ...profileRes.data.userData,
        }));
      }

      if (notifRes?.data) {
        setNotifications(notifRes.data.notifications || []);
        setUnreadCount(notifRes.data.unreadCount || 0);
      }
    } catch (error) {
      console.error("Error fetching user sidebar data:", error);
    } finally {
      setIsLoading(false);
    }
  }, [user?.id]);

  useEffect(() => {
    loadSidebarData();
  }, [loadSidebarData]);

  const handleNotificationClick = async (notification) => {
    try {
      if (!notification.is_read) {
        await notificationsApi.markRead(notification.notification_id);
        setNotifications((prev) =>
          prev.map((n) =>
            n.notification_id === notification.notification_id
              ? { ...n, is_read: true }
              : n
          )
        );
        setUnreadCount((prev) => Math.max(0, prev - 1));
      }
    } catch (error) {
      console.error("Error marking notification read:", error);
    }

    if (notification.post_id) {
      navigate(`/post/${notification.post_id}`);
    } else if (notification.actor_username) {
      navigate(`/${notification.actor_username}`);
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await notificationsApi.markAllRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
      setUnreadCount(0);
    } catch (error) {
      console.error("Error marking all notifications read:", error);
    }
  };

  if (isLoading) {
    return <div className="text-center font-bold text-xl mb-8">Loading profile...</div>;
  }

  if (!user) {
    return (
      <div className="border-[5px] rounded-[35px] bg-[#FFAA8C] border-black p-6 text-center">
        <p className="font-bold text-[24px]">Welcome!</p>
        <p className="font-bold text-[18px] mt-2 mb-4">Please log in to see your profile.</p>
        <Link to="/login" className="bg-white px-6 py-2 rounded-full font-bold border-2 border-black">
          Log in
        </Link>
      </div>
    );
  }

  return (
    <div className="border-[5px] rounded-[50px] bg-[#FFAA8C] border-black p-3 flex-col">
      <div className="flex m-2 pb-4 items-center">
        {profileData.profile_pic_url ? (
          <img
            src={profileData.profile_pic_url}
            alt={user.username}
            className="h-[50px] w-[50px] m-2 mb-0 rounded-full border-2 border-black object-cover"
          />
        ) : (
          <Circle className="h-[50px] w-[50px] m-2 mb-0 shrink-0" />
        )}
        <div className="min-w-0">
          <Link to={`/${user.username}`} className="font-bold text-[28px] leading-tight block truncate hover:underline">
            {user.username}
          </Link>
          <p className="font-bold text-sm">{profileData.followers_count || 0} followers</p>
        </div>
      </div>

      <div className="flex justify-between gap-2">
        <div className="bg-white px-4 rounded-[35px] border-2 border-black">
          <p className="font-bold text-[18px] leading-[34px]">{profileData.followings_count || 0} Following</p>
        </div>
        <div className="bg-white px-4 rounded-[35px] border-2 border-black">
          <p className="font-bold text-[18px] leading-[34px]">{profileData.posts_count || 0} Posts</p>
        </div>
      </div>

      <div className="flex-col m-2 mt-4">
        <div className="flex items-center justify-between px-2">
          <div className="flex items-center gap-2">
            <p className="font-bold text-[22px]">Notifications</p>
            <Bell className="h-[24px] w-[24px]" />
            {unreadCount > 0 && (
              <span className="bg-black text-white text-xs font-black px-2 py-0.5 rounded-full">
                {unreadCount}
              </span>
            )}
          </div>
          {unreadCount > 0 && (
            <button
              onClick={handleMarkAllRead}
              title="Mark all as read"
              className="text-xs font-bold flex items-center gap-1 bg-white px-2 py-1 rounded-full border-2 border-black hover:bg-gray-100"
            >
              <CheckCheck className="h-3.5 w-3.5" /> Read
            </button>
          )}
        </div>

        <div className="mt-2">
          {notifications.length === 0 ? (
            <div className="p-2 px-4 bg-[#D9D9D9] rounded-[25px] m-1 text-center">
              <p className="font-bold text-[15px]">No notifications yet</p>
            </div>
          ) : (
            notifications.map((notification) => (
              <div
                key={notification.notification_id}
                onClick={() => handleNotificationClick(notification)}
                className={`p-2 px-4 rounded-[20px] m-1.5 border-2 border-black cursor-pointer transition-colors ${
                  notification.is_read ? "bg-[#D9D9D9] opacity-80" : "bg-white font-black"
                } hover:bg-[#F0FF9D]`}
              >
                <p className="font-bold text-[15px] leading-snug">
                  {formatNotificationText(notification)}
                </p>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
