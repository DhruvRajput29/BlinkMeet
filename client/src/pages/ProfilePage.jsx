
import React, { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Save,
  MapPin,
  Check,
  Upload,
  ImagePlus,
  X,
  Copy,
  UserRound,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import { apiRequest } from "../lib/api";
import { UserLayout } from "../components/layouts/UserLayout";
import { StatusBanner } from "../components/common/StatusBanner";

import avatar1 from "../assets/avtar/avatar1.png";
import avatar2 from "../assets/avtar/avatar2.png";
import avatar3 from "../assets/avtar/avatar3.png";
import avatar4 from "../assets/avtar/avatar4.png";
import avatar5 from "../assets/avtar/avatar5.png";
import avatar6 from "../assets/avtar/avatar6.png";
import avatar7 from "../assets/avtar/avatar7.png";
import avatar8 from "../assets/avtar/avatar8.png";
import avatar9 from "../assets/avtar/avatar9.png";
import avatar10 from "../assets/avtar/avatar10.png";
import avatar11 from "../assets/avtar/avatar11.png";
import avatar12 from "../assets/avtar/avatar12.png";
import avatar13 from "../assets/avtar/avatar13.png";

const AVATARS = [
  avatar1, avatar2, avatar3, avatar4, avatar5,
  avatar6, avatar7, avatar8, avatar9, avatar10,
  avatar11, avatar12, avatar13,
];

const TOPICS = [
  "Any",
  "Technology",
  "Music & Movies",
  "Gaming",
  "Design",
  "Casual",
];

export function ProfilePage() {
  const { user, setUser } = useAuth();
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const [name, setName] = useState(user?.name || "");
  const [bio, setBio] = useState(user?.bio || "");
  const [country, setCountry] = useState(user?.country || "");
  const [city, setCity] = useState(user?.city || "");

  const [avatar, setAvatar] = useState(
    user?.avatar || "avatar1.png"
  );

  const [topic, setTopic] = useState(
    user?.preferences?.topic || "Any"
  );

  const [profileImage, setProfileImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(
    user?.avatarUrl || null
  );

  const [friendCode, setFriendCode] = useState(
    user?.friendCode || ""
  );
  const [copied, setCopied] = useState(false);

  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  // Load Friend ID if it is not already available in AuthContext.
  useEffect(() => {
    setFriendCode(user?.friendCode || "");

    if (user?.friendCode) return;

    let cancelled = false;

    const fetchFriendCode = async () => {
      try {
        const data = await apiRequest("/friends/my-code");

        if (!cancelled) {
          setFriendCode(data.friendCode || "");
        }
      } catch (err) {
        if (!cancelled) {
          console.error("Unable to load Friend ID:", err);
        }
      }
    };

    fetchFriendCode();

    return () => {
      cancelled = true;
    };
  }, [user?.friendCode]);

  // Clean up temporary preview URLs.
  useEffect(() => {
    return () => {
      if (imagePreview?.startsWith("blob:")) {
        URL.revokeObjectURL(imagePreview);
      }
    };
  }, [imagePreview]);

  const selectedAvatarIndex = Math.max(
    0,
    Number(avatar?.match(/\d+/)?.[0] || 1) - 1
  );

  const selectedAvatar = AVATARS[selectedAvatarIndex] || avatar1;

  const currentProfileImage =
    imagePreview || selectedAvatar;

  const handleCopyFriendCode = async () => {
    if (!friendCode) return;

    try {
      await navigator.clipboard.writeText(friendCode);
      setCopied(true);
    } catch (err) {
      setError("Unable to copy Friend ID. Please copy it manually.");
    }
  };

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    setError("");
    setStatus("");

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    if (!allowedTypes.includes(file.type)) {
      setError("Please select a JPG, PNG, or WEBP image.");
      e.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Image size must be less than 5 MB.");
      e.target.value = "";
      return;
    }

    setProfileImage(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const handleRemoveUploadedImage = () => {
    setProfileImage(null);
    setImagePreview(null);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleAvatarSelect = (avatarName) => {
    setAvatar(avatarName);
    setProfileImage(null);
    setImagePreview(null);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();

    setSaving(true);
    setStatus("");
    setError("");

    try {
      const formData = new FormData();

      formData.append("name", name);
      formData.append("bio", bio);
      formData.append("country", country);
      formData.append("city", city);
      formData.append(
        "preferences",
        JSON.stringify({
          ...user?.preferences,
          topic,
        })
      );

      if (profileImage) {
        formData.append("profileImage", profileImage);
      } else if (!imagePreview) {
        formData.append("avatar", avatar);
      }

      const data = await apiRequest("/users/profile", {
        method: "PATCH",
        body: formData,
      });

      setUser(data.user);

      navigate("/talk-to-strangers");
    } catch (err) {
      setError(err.message || "Unable to update profile.");
    } finally {
      setSaving(false);
    }
  };

  const locationLabel = [city, country]
    .filter(Boolean)
    .join(", ");

  return (
    <UserLayout
      title="Profile Management"
      subtitle="Customize how you appear in Random Chat and set your matching preference."
    >
      <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-sm sm:p-8">

        {/* PROFILE PREVIEW */}
        <div className="mb-6 flex items-center gap-4 border-b border-slate-800 pb-6">
          <div className="relative shrink-0">
            <img
              src={currentProfileImage}
              alt="Profile"
              className="h-16 w-16 rounded-2xl border border-slate-700 bg-slate-800 object-cover shadow-sm"
            />

            {imagePreview && (
              <button
                type="button"
                onClick={handleRemoveUploadedImage}
                className="absolute -right-2 -top-2 flex h-6 w-6 items-center justify-center rounded-full bg-red-600 text-white shadow"
                aria-label="Remove uploaded image"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <div>
            <p className="font-bold text-white">
              {name || "User"}
            </p>

            <p className="text-xs text-slate-400">
              {user?.email}
            </p>

            {locationLabel && (
              <p className="mt-1 flex items-center gap-1 text-xs text-violet-300">
                <MapPin className="h-3.5 w-3.5" />
                {locationLabel}
              </p>
            )}
          </div>
        </div>

        {/* FRIEND ID */}
        <div className="mb-6 rounded-2xl border border-violet-500/30 bg-gradient-to-br from-violet-500/10 to-indigo-500/10 p-5">
          <div className="mb-3 flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-500/15 text-violet-300">
              <UserRound className="h-5 w-5" />
            </div>

            <div>
              <h3 className="text-sm font-bold text-white">
                Your BlinkMeet Friend ID
              </h3>
              <p className="text-xs text-slate-400">
                Your unique identity on BlinkMeet
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-700 bg-slate-950 p-3">
            <span className="font-mono text-xl font-bold tracking-wider text-violet-300">
              {friendCode || "Loading..."}
            </span>

            <button
              type="button"
              onClick={handleCopyFriendCode}
              disabled={!friendCode}
              className="inline-flex items-center gap-2 rounded-lg bg-violet-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {copied ? (
                <>
                  <Check className="h-4 w-4" />
                  Copied
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4" />
                  Copy ID
                </>
              )}
            </button>
          </div>

          <p className="mt-3 text-xs leading-relaxed text-slate-400">
            Share your Friend ID with other people so they can
            find your profile and send you a friend request.
            Your Friend ID cannot be changed.
          </p>
        </div>

        <StatusBanner
          type="success"
          message={status}
          className="mb-4"
        />

        <StatusBanner
          type="error"
          message={error}
          className="mb-4"
        />

        <form onSubmit={handleSave} className="space-y-5">

          {/* DISPLAY NAME */}
          <div>
            <label className="mb-1 block text-sm font-semibold text-slate-300">
              Display Name
            </label>

            <input
              type="text"
              required
              minLength={2}
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-slate-100 focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
          </div>

          {/* COUNTRY AND CITY */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-semibold text-slate-300">
                Country
              </label>

              <input
                type="text"
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-brand-500"
                placeholder="Country"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-semibold text-slate-300">
                City
              </label>

              <input
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-brand-500"
                placeholder="City"
              />
            </div>
          </div>

          {/* SHORT BIO */}
          <div>
            <label className="mb-1 block text-sm font-semibold text-slate-300">
              Short Bio
            </label>

            <textarea
              rows={3}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-brand-500"
              placeholder="Tell chat partners a little about your interests..."
            />
          </div>

          {/* UPLOAD PROFILE IMAGE */}
          <div>
            <label className="mb-3 block text-sm font-semibold text-slate-300">
              Upload Your Profile Picture
            </label>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={handleImageChange}
              className="hidden"
              id="profile-image-upload"
            />

            <div className="flex flex-wrap items-center gap-4">
              <label
                htmlFor="profile-image-upload"
                className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-violet-500/50 bg-violet-500/10 px-4 py-3 text-sm font-semibold text-violet-300 transition hover:bg-violet-500/20"
              >
                <ImagePlus className="h-4 w-4" />
                <Upload className="h-4 w-4" />
                Upload Image
              </label>

              <span className="text-xs text-slate-500">
                JPG, PNG or WEBP · Maximum 5 MB
              </span>
            </div>

            {profileImage && (
              <p className="mt-2 text-xs text-emerald-400">
                Selected: {profileImage.name}
              </p>
            )}
          </div>

          {/* AVATAR SELECTION */}
          <div>
            <label className="mb-3 block text-sm font-semibold text-slate-300">
              Or Choose Your Avatar
            </label>

            <div className="grid grid-cols-4 gap-3 sm:grid-cols-6 md:grid-cols-7">
              {AVATARS.map((image, index) => {
                const avatarName = `avatar${index + 1}.png`;

                const isSelected =
                  !profileImage &&
                  !imagePreview &&
                  avatar === avatarName;

                return (
                  <button
                    key={avatarName}
                    type="button"
                    onClick={() => handleAvatarSelect(avatarName)}
                    aria-label={`Select avatar ${index + 1}`}
                    aria-pressed={isSelected}
                    className={`relative aspect-square overflow-hidden rounded-xl border-2 bg-slate-800 transition hover:scale-105 ${
                      isSelected
                        ? "border-violet-500 ring-2 ring-violet-500/30"
                        : "border-slate-700 hover:border-violet-400/60"
                    }`}
                  >
                    <img
                      src={image}
                      alt={`Avatar ${index + 1}`}
                      className="h-full w-full object-cover"
                    />

                    {isSelected && (
                      <span className="absolute right-1 top-1 flex h-5 w-5 items-center justify-center rounded-full bg-violet-600 text-white shadow">
                        <Check className="h-3 w-3" />
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            <p className="mt-2 text-xs text-slate-500">
              Choose a preset avatar or upload your own profile picture.
            </p>
          </div>

          {/* PREFERRED CHAT TOPIC */}
          <div>
            <label className="mb-1 block text-sm font-semibold text-slate-300">
              Preferred Chat Topic
            </label>

            <select
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-slate-100 focus:outline-none focus:ring-2 focus:ring-brand-500"
            >
              {TOPICS.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>

          {/* SAVE BUTTON */}
          <button
            type="submit"
            disabled={saving}
            className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-500 disabled:opacity-60"
          >
            <Save className="h-4 w-4" />
            {saving ? "Saving..." : "Save Profile"}
          </button>
        </form>
      </div>
    </UserLayout>
  );
}
