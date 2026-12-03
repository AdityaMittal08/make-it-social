import { useState, useEffect } from "react";
import { X } from "lucide-react";
import { usersApi } from "../../api/usersApi";

export function EditProfileModal({ isOpen, onClose, profileData, onProfileUpdated }) {
  const [formData, setFormData] = useState({
    first_name: "",
    last_name: "",
    bio: "",
    profile_pic_url: "",
  });
  const [isSaving, setIsSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    if (isOpen && profileData) {
      setFormData({
        first_name: profileData.first_name || "",
        last_name: profileData.last_name || "",
        bio: profileData.bio || "",
        profile_pic_url: profileData.profile_pic_url || "",
      });
      setErrorMsg("");
    }
  }, [isOpen, profileData]);

  if (!isOpen) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setErrorMsg("");
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    setErrorMsg("");

    try {
      const response = await usersApi.updateProfile({
        first_name: formData.first_name,
        last_name: formData.last_name,
        bio: formData.bio,
        profile_pic_url: formData.profile_pic_url.trim() || null,
      });

      if (response?.data?.userData) {
        onProfileUpdated(response.data.userData);
      }
      onClose();
    } catch (err) {
      setErrorMsg(err.response?.data?.message || err.message || "Failed to update profile");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-[#C7E9B0] border-[5px] border-black rounded-[30px] p-6 w-full max-w-lg shadow-[8px_8px_0px_rgba(0,0,0,1)] font-display">
        <div className="flex justify-between items-center mb-4 border-b-[4px] border-black pb-3">
          <h2 className="text-[28px] font-black">Edit Profile</h2>
          <button
            type="button"
            onClick={onClose}
            className="p-2 bg-white hover:bg-gray-200 border-[3px] border-black rounded-full shadow-[2px_2px_0px_rgba(0,0,0,1)]"
          >
            <X className="w-6 h-6" strokeWidth={3} />
          </button>
        </div>

        {errorMsg && (
          <div className="bg-red-500 text-white font-bold p-3 border-4 border-black rounded-lg mb-4 text-center">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
          <div className="flex gap-3">
            <div className="w-1/2">
              <label className="font-bold text-lg">First Name</label>
              <input
                name="first_name"
                value={formData.first_name}
                onChange={handleChange}
                required
                className="focus:outline-none p-2 border-4 border-black w-full rounded-lg mt-1 bg-white"
              />
            </div>
            <div className="w-1/2">
              <label className="font-bold text-lg">Last Name</label>
              <input
                name="last_name"
                value={formData.last_name}
                onChange={handleChange}
                required
                className="focus:outline-none p-2 border-4 border-black w-full rounded-lg mt-1 bg-white"
              />
            </div>
          </div>

          <div>
            <label className="font-bold text-lg">Bio</label>
            <textarea
              name="bio"
              value={formData.bio}
              onChange={handleChange}
              rows={3}
              maxLength={300}
              placeholder="Tell people about yourself..."
              className="focus:outline-none p-2 border-4 border-black w-full rounded-lg mt-1 bg-white"
            />
          </div>

          <div>
            <label className="font-bold text-lg">Profile Picture URL</label>
            <input
              name="profile_pic_url"
              value={formData.profile_pic_url}
              onChange={handleChange}
              placeholder="https://example.com/avatar.png"
              className="focus:outline-none p-2 border-4 border-black w-full rounded-lg mt-1 bg-white"
            />
          </div>

          <div className="flex justify-end gap-3 mt-3">
            <button
              type="button"
              onClick={onClose}
              className="border-4 border-black bg-white font-bold text-lg px-5 py-2 rounded-lg shadow-[3px_3px_0px_rgba(0,0,0,1)]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="border-4 border-black bg-[#FD7EAF] font-bold text-lg px-6 py-2 rounded-lg shadow-[3px_3px_0px_rgba(0,0,0,1)] disabled:opacity-50"
            >
              {isSaving ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
