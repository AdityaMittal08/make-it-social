import { ProfileHeader } from "./ProfilePage/ProfileHeader";
import { ProfileTabs } from "./ProfilePage/ProfileTabs";
import { ProfileActivity } from "./ProfilePage/ProfileActivity";
import { useAuth } from "../context/AuthContext";
import { useParams } from "react-router-dom";
import { useState } from "react";

function ProfileContent({ username, user }) {
  const [activeTab, setActiveTab] = useState("Posts");
  const isOwnProfile = user?.username === username;

  return (
    <div className="max-w-4xl mx-auto w-full pb-10">
      <div className="font-display font-bold text-[36px] mb-4">
        {isOwnProfile ? "My Profile:-" : `@${username}'s Profile:-`}
      </div>
      <hr className="my-4 h-px border-t-4 border-black bg-black" />

      <ProfileHeader username={username} />
      <ProfileTabs activeTab={activeTab} setActiveTab={setActiveTab} />
      <ProfileActivity user={user} username={username} activeTab={activeTab} />
    </div>
  );
}

export function ProfilePage() {
  const { username } = useParams();
  const { user } = useAuth();

  return (
    <div className="flex flex-col h-full overflow-y-auto p-6 md:p-8 bg-[#FDF6E3]">
      <ProfileContent key={username} username={username} user={user} />
    </div>
  );
}
