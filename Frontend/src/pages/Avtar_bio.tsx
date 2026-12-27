import { useEffect, useRef, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import api from "../api/axios";
import Layout from "../components/Layout";
import useAuth from "../hooks/Useauth";
import type { AuthResponse } from "../types";
import {
  DEFAULT_AVATAR,
  getApiErrorMessage,
  handleImageError,
} from "../lib/utils";

const MAX_AVATAR_SIZE = 5 * 1024 * 1024; // 5MB

const Avtar_bio = () => {
  const { user, fetchUser } = useAuth();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

  const [bio, setBio] = useState(user?.bio ?? "");
  const [savingBio, setSavingBio] = useState(false);

  useEffect(() => {
    if (!file) {
      setPreviewUrl(null);
      return;
    }
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const currentAvatar = previewUrl || user?.avtar || DEFAULT_AVATAR;
  const trimmedBio = bio.trim();
  const savedBio = (user?.bio ?? "").trim();
  const bioChanged = trimmedBio !== savedBio;
  const bioTooLong = bio.length > 300;

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const selected = event.target.files?.[0];
    if (!selected) return;

    if (!selected.type.startsWith("image/")) {
      toast.error("Please choose an image file");
      event.target.value = "";
      return;
    }
    if (selected.size > MAX_AVATAR_SIZE) {
      toast.error("Image must be smaller than 5MB");
      event.target.value = "";
      return;
    }

    setFile(selected);
  };

  const clearSelection = () => {
    setFile(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleAvatarUpload = async () => {
    if (!file) {
      toast.info("Choose an image first");
      return;
    }
    if (uploading) return;

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("image", file);
      const res = await api.post<AuthResponse>("/media/avtar/upload", formData);
      if (!res.data.success) {
        throw new Error(res.data.message || "Could not upload avatar");
      }
      await fetchUser();
      clearSelection();
      toast.success("Profile photo updated");
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Could not update profile photo"));
    } finally {
      setUploading(false);
    }
  };

  const handleBioSave = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (savingBio) return;
    if (bioTooLong) {
      toast.error("Bio must be 300 characters or fewer");
      return;
    }
    if (!bioChanged) {
      toast.info("Nothing to save");
      return;
    }

    setSavingBio(true);
    try {
      const res = await api.post<AuthResponse>("/updateprofile/updatebio", {
        bio: trimmedBio,
      });
      if (!res.data.success) {
        throw new Error(res.data.message || "Could not update bio");
      }
      await fetchUser();
      toast.success(res.data.message || "Bio updated successfully");
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Could not update bio"));
    } finally {
      setSavingBio(false);
    }
  };

  return (
    <Layout>
      <div className="mx-auto w-full max-w-3xl px-4 py-6 md:px-8 md:py-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <Link
              to="/profile"
              className="text-sm text-gray-400 transition-colors hover:text-white"
            >
              ← Back to profile
            </Link>
            <h1 className="mt-2 text-2xl font-bold text-white md:text-3xl">
              Edit profile
            </h1>
            <p className="mt-1 text-sm text-gray-400">
              Update how other builders see you in the vault.
            </p>
          </div>
        </div>

        {/* Profile photo */}
        <section className="mt-6 rounded-2xl border border-[#343346] bg-[#14132b] p-5 md:p-6">
          <h2 className="text-lg font-semibold text-white">Profile photo</h2>
          <p className="mt-1 text-sm text-gray-400">
            PNG, JPG or GIF up to 5MB.
          </p>

          <div className="mt-5 flex flex-col gap-5 sm:flex-row sm:items-center">
            <div className="relative h-32 w-32 shrink-0">
              <img
                src={currentAvatar}
                onError={handleImageError}
                alt="Profile picture preview"
                className="h-32 w-32 rounded-full border-[3px] border-[#4f53b9] bg-[#01001F] object-cover"
              />
              {previewUrl && (
                <span className="absolute bottom-1 right-0 rounded-full bg-[#4345A6] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-white">
                  Preview
                </span>
              )}
            </div>

            <div className="flex min-w-0 flex-1 flex-col gap-3">
              <input
                ref={fileInputRef}
                type="file"
                name="image"
                id="avatar"
                accept="image/*"
                onChange={handleFileChange}
                className="sr-only"
              />
              <div className="flex flex-wrap items-center gap-3">
                <label
                  htmlFor="avatar"
                  className="cursor-pointer rounded-xl border border-[#4345A6] bg-[#4345A6]/15 px-4 py-2 text-sm font-medium text-[#c5c7ff] transition-colors hover:bg-[#4345A6]/30 hover:text-white"
                >
                  {file ? "Choose another image" : "Choose image"}
                </label>

                {file && (
                  <button
                    type="button"
                    onClick={clearSelection}
                    disabled={uploading}
                    className="rounded-xl border border-gray-700 px-4 py-2 text-sm text-gray-300 transition-colors hover:border-gray-500 hover:text-white disabled:opacity-50"
                  >
                    Cancel
                  </button>
                )}
              </div>
              <p className="truncate text-xs text-gray-500">
                {file
                  ? `Selected: ${file.name}`
                  : "Pick a new image to replace your current photo."}
              </p>

              {file && (
                <div>
                  <button
                    type="button"
                    onClick={handleAvatarUpload}
                    disabled={uploading}
                    className="rounded-xl bg-[#4345A6] px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#4f52c4] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {uploading ? "Uploading..." : "Save photo"}
                  </button>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Bio */}
        <section className="mt-6 rounded-2xl border border-[#343346] bg-[#14132b] p-5 md:p-6">
          <h2 className="text-lg font-semibold text-white">Bio</h2>
          <p className="mt-1 text-sm text-gray-400">
            Tell the community who you are and what you like to build.
          </p>

          <form onSubmit={handleBioSave} className="mt-5 flex flex-col gap-3">
            <label htmlFor="bio" className="sr-only">
              Bio
            </label>
            <textarea
              id="bio"
              name="bio"
              rows={5}
              value={bio}
              onChange={(event) => setBio(event.target.value)}
              placeholder="Full-stack developer who loves building tools for other developers..."
              className={`w-full resize-y rounded-xl border bg-[#01001F] px-4 py-3 text-sm leading-relaxed text-white outline-none transition-colors placeholder:text-gray-600 focus:border-[#4345A6] ${
                bioTooLong ? "border-red-700" : "border-[#343346]"
              }`}
            />
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span
                className={`text-xs ${
                  bioTooLong ? "text-red-400" : "text-gray-500"
                }`}
              >
                {bio.length}/300 characters
              </span>
              <div className="flex items-center gap-3">
                {bioChanged && (
                  <button
                    type="button"
                    onClick={() => setBio(user?.bio ?? "")}
                    disabled={savingBio}
                    className="text-sm text-gray-400 transition-colors hover:text-white disabled:opacity-50"
                  >
                    Reset
                  </button>
                )}
                <button
                  type="submit"
                  disabled={savingBio || !bioChanged || bioTooLong}
                  className="rounded-xl bg-[#4345A6] px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#4f52c4] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {savingBio ? "Saving..." : "Save bio"}
                </button>
              </div>
            </div>
          </form>
        </section>

        {/* Account details */}
        <section className="mt-6 rounded-2xl border border-[#343346] bg-[#14132b] p-5 md:p-6">
          <h2 className="text-lg font-semibold text-white">Account</h2>
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <p className="text-xs uppercase tracking-wide text-gray-500">
                Full name
              </p>
              <p className="mt-1 text-sm text-white">{user?.name}</p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-wide text-gray-500">
                Username
              </p>
              <p className="mt-1 text-sm text-white">@{user?.username}</p>
            </div>
            {user?.email && (
              <div className="sm:col-span-2">
                <p className="text-xs uppercase tracking-wide text-gray-500">
                  Email
                </p>
                <p className="mt-1 text-sm text-white">{user.email}</p>
              </div>
            )}
          </div>
          <p className="mt-4 text-xs text-gray-500">
            Name, username and email editing isn't available yet.
          </p>
        </section>
      </div>
    </Layout>
  );
};

export default Avtar_bio;
