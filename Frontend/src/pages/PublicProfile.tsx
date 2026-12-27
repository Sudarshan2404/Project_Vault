import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { toast } from "react-toastify";
import novice from "../assets/Banners/Novice.png";
import api from "../api/axios";
import Layout from "../components/Layout";
import Loader from "../components/Loader";
import ProjectCard from "../components/ProjectCard";
import useAuth from "../hooks/Useauth";
import useProjects from "../hooks/useProjects";
import FollowListModal, {
  type FollowListTab,
} from "../components/FollowListModal";
import type {
  PublicProfileUser,
  TargetUserResponse,
  ToggleFollowResponse,
} from "../types";
import {
  DEFAULT_AVATAR,
  formatCount,
  getApiErrorMessage,
  handleImageError,
} from "../lib/utils";

const PublicProfile = () => {
  const { userId } = useParams<{ userId: string }>();
  const { user, fetchUser } = useAuth();
  const {
    projects,
    isLoading: projectsLoading,
    error: projectsError,
    likingIds,
    toggleLike,
    fetchProjects,
  } = useProjects();

  const [profile, setProfile] = useState<PublicProfileUser | null>(null);
  const [isFollowing, setIsFollowing] = useState(false);
  const [followersCount, setFollowersCount] = useState(0);
  const [profileLoading, setProfileLoading] = useState(true);
  const [profileError, setProfileError] = useState<string | null>(null);
  const [followBusy, setFollowBusy] = useState(false);
  const [seepp, setSeepp] = useState(false);

  const [listTab, setListTab] = useState<FollowListTab | null>(null);

  const isOwnProfile = Boolean(user?._id && userId && user._id === userId);

  const fetchProfile = useCallback(async () => {
    if (!userId) {
      setProfileError("User not found");
      setProfileLoading(false);
      return;
    }

    setProfileLoading(true);
    setProfileError(null);
    try {
      const res = await api.get<TargetUserResponse>(
        `/users/getpublicuser/${userId}`,
      );
      if (!res.data.success || !res.data.targetuser) {
        throw new Error(res.data.message || "User not found");
      }
      const target = res.data.targetuser;
      setProfile(target);
      setIsFollowing(Boolean(res.data.userfollowing));
      setFollowersCount(target.followers?.length ?? 0);
    } catch (err) {
      setProfile(null);
      setProfileError(getApiErrorMessage(err, "Could not load this profile"));
    } finally {
      setProfileLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    setProfile(null);
    setListTab(null);
    fetchProfile();
  }, [fetchProfile]);

  useEffect(() => {
    if (!seepp) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setSeepp(false);
    };
    const previousOverflow = document.body.style.overflow;
    document.addEventListener("keydown", handleKeyDown);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [seepp]);

  const handleToggleFollow = async () => {
    if (!profile || !userId || isOwnProfile || followBusy) return;

    const nextFollowing = !isFollowing;
    setIsFollowing(nextFollowing);
    setFollowersCount((count) => Math.max(0, count + (nextFollowing ? 1 : -1)));
    setFollowBusy(true);

    try {
      const res = await api.post<ToggleFollowResponse>(
        `/users/follow/${userId}`,
      );
      if (!res.data.success) {
        throw new Error(res.data.message || "Could not update follow");
      }
      if (typeof res.data.following === "boolean") {
        setIsFollowing(res.data.following);
      }
      toast.success(
        nextFollowing
          ? `Following @${profile.username}`
          : `Unfollowed @${profile.username}`,
      );
      // Keep the logged-in user's following list in sync for the own profile page.
      void fetchUser();
    } catch (err) {
      setIsFollowing(!nextFollowing);
      setFollowersCount((count) =>
        Math.max(0, count + (nextFollowing ? -1 : 1)),
      );
      toast.error(getApiErrorMessage(err, "Could not update follow"));
    } finally {
      setFollowBusy(false);
    }
  };

  const profileProjects = useMemo(() => {
    if (!userId) return [];
    return projects.filter((project) => {
      const authorId =
        typeof project.author === "string"
          ? project.author
          : project.author?._id;
      return authorId === userId;
    });
  }, [projects, userId]);

  const avatar = profile?.avtar?.trim() || DEFAULT_AVATAR;
  const followingCount = profile?.following?.length ?? 0;

  return (
    <Layout>
      {seepp && profile && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center p-6"
          role="dialog"
          aria-modal="true"
          aria-label="Profile picture preview"
        >
          <div
            className="absolute inset-0 bg-black/80"
            onClick={() => setSeepp(false)}
          />
          <button
            type="button"
            onClick={() => setSeepp(false)}
            className="absolute right-4 top-4 z-10 rounded-full border border-gray-700 bg-[#14132b] p-2 text-gray-300 transition-colors hover:text-white"
            aria-label="Close profile picture preview"
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              aria-hidden="true"
            >
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
          <img
            src={avatar}
            onError={handleImageError}
            alt={profile.name}
            className="relative z-[100] h-60 w-60 rounded-full border-2 border-[#4f53b9] object-cover opacity-100 shadow-2xl md:h-80 md:w-80"
          />
        </div>
      )}

      {listTab && profile && userId && (
        <FollowListModal
          key={listTab}
          userId={userId}
          username={profile.username}
          tab={listTab}
          followersCount={followersCount}
          followingCount={followingCount}
          onClose={() => setListTab(null)}
        />
      )}

      <div className="w-full">
        <div className="relative w-full">
          <img
            src={novice}
            alt="Profile banner"
            className="h-40 w-full object-cover md:h-56"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#01001F] via-transparent to-transparent" />
        </div>

        <div className="relative mx-auto w-full max-w-5xl px-4 pb-14 md:px-8">
          {profileLoading && (
            <Loader message="Loading profile..." color="border-[#6b6ef0]" />
          )}

          {!profileLoading && profileError && (
            <div className="-mt-10 rounded-2xl border border-red-900/60 bg-red-950/20 p-6 text-center">
              <h1 className="text-lg font-semibold text-white">
                Couldn't load this profile
              </h1>
              <p className="mt-1 text-sm text-gray-400">{profileError}</p>
              <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => fetchProfile()}
                  className="rounded-xl border border-[#4345A6] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#4345A6]/20"
                >
                  Try again
                </button>
                <Link
                  to="/explore"
                  className="rounded-xl border border-gray-700 px-4 py-2 text-sm text-gray-300 transition-colors hover:border-gray-500 hover:text-white"
                >
                  Back to explore
                </Link>
              </div>
            </div>
          )}

          {!profileLoading && !profileError && profile && (
            <>
              <div className="-mt-14 flex flex-col gap-4 md:-mt-16 md:flex-row md:items-end md:justify-between">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-end">
                  <button
                    type="button"
                    onClick={() => setSeepp(true)}
                    className="w-fit shrink-0 cursor-pointer rounded-full"
                    aria-label="View profile picture in full size"
                  >
                    <img
                      className="h-28 w-28 rounded-full border-[3px] border-[#4f53b9] bg-[#14132b] object-cover shadow-xl md:h-36 md:w-36"
                      src={avatar}
                      onError={handleImageError}
                      alt={profile.name}
                    />
                  </button>
                  <div className="pb-1">
                    <h1 className="Roboto text-2xl font-semibold text-white md:text-3xl">
                      {profile.name}
                    </h1>
                    <h2 className="mt-0.5 text-base font-semibold text-gray-500">
                      @{profile.username}
                    </h2>
                  </div>
                </div>

                <div className="md:pb-2">
                  {isOwnProfile ? (
                    <Link
                      to="/profile/edit"
                      className="inline-flex items-center rounded-full border border-[#474AAF] px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-[#020031] md:text-base"
                    >
                      Edit Profile
                    </Link>
                  ) : (
                    <button
                      type="button"
                      onClick={handleToggleFollow}
                      disabled={followBusy}
                      aria-pressed={isFollowing}
                      className={`inline-flex items-center rounded-full px-5 py-2 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-60 md:text-base ${
                        isFollowing
                          ? "border border-[#4345A6] bg-[#4345A6]/20 text-[#c5c7ff] hover:bg-[#4345A6]/30"
                          : "border border-transparent bg-[#4345A6] text-white hover:bg-[#4f52c4]"
                      }`}
                    >
                      {followBusy
                        ? isFollowing
                          ? "Following..."
                          : "Unfollowing..."
                        : isFollowing
                          ? "Unfollow"
                          : "Follow"}
                    </button>
                  )}
                </div>
              </div>

              <div className="mt-5 flex flex-col gap-4">
                {profile.bio?.trim() ? (
                  <p className="Roboto max-w-2xl whitespace-pre-line text-left text-[15px] leading-relaxed tracking-wide text-gray-100 md:text-base">
                    {profile.bio}
                  </p>
                ) : (
                  <p className="max-w-2xl text-sm italic text-gray-500">
                    This user hasn't added a bio yet.
                  </p>
                )}

                <div className="flex flex-wrap items-center gap-6 md:gap-10">
                  <div className="flex items-baseline gap-1.5">
                    <span className="Roboto text-xl font-semibold text-white md:text-2xl">
                      {projectsLoading ? "—" : profileProjects.length}
                    </span>
                    <span className="text-sm font-semibold text-[#6f73e8] md:text-base">
                      Projects
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setListTab("followers")}
                    className="flex items-baseline gap-1.5 rounded-md transition-colors hover:opacity-80"
                    aria-label={`View followers of ${profile.username}`}
                  >
                    <span className="Roboto text-xl font-semibold text-white md:text-2xl">
                      {formatCount(followersCount)}
                    </span>
                    <span className="text-sm font-semibold text-[#6f73e8] md:text-base">
                      followers
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setListTab("following")}
                    className="flex items-baseline gap-1.5 rounded-md transition-colors hover:opacity-80"
                    aria-label={`View users followed by ${profile.username}`}
                  >
                    <span className="Roboto text-xl font-semibold text-white md:text-2xl">
                      {formatCount(followingCount)}
                    </span>
                    <span className="text-sm font-semibold text-[#6f73e8] md:text-base">
                      following
                    </span>
                  </button>
                </div>
              </div>

              <section className="mt-10">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#23223a] pb-3">
                  <h2 className="Roboto text-lg font-semibold text-white">
                    {isOwnProfile ? "My Projects" : "Projects"}
                  </h2>
                </div>

                {projectsLoading && (
                  <Loader
                    message="Loading projects..."
                    color="border-[#6b6ef0]"
                  />
                )}

                {!projectsLoading && projectsError && (
                  <div className="mt-6 rounded-2xl border border-red-900/60 bg-red-950/20 p-6 text-center">
                    <h3 className="text-base font-semibold text-white">
                      Couldn't load projects
                    </h3>
                    <p className="mt-1 text-sm text-gray-400">
                      {projectsError}
                    </p>
                    <button
                      type="button"
                      onClick={() => fetchProjects()}
                      className="mt-4 rounded-xl border border-[#4345A6] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#4345A6]/20"
                    >
                      Try again
                    </button>
                  </div>
                )}

                {!projectsLoading &&
                  !projectsError &&
                  profileProjects.length === 0 && (
                    <div className="mt-6 flex flex-col items-center rounded-2xl border border-dashed border-[#343346] bg-[#14132b] px-6 py-12 text-center">
                      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#4345A6]/20 text-xl">
                        📦
                      </div>
                      <h3 className="mt-3 text-lg font-semibold text-white">
                        No projects yet
                      </h3>
                      <p className="mt-1 max-w-sm text-sm text-gray-400">
                        {isOwnProfile
                          ? "Share your first project so others can discover what you're building."
                          : `${profile.name} hasn't shared any projects yet.`}
                      </p>
                      {isOwnProfile && (
                        <Link
                          to="/projects/new"
                          className="mt-4 rounded-xl bg-[#4345A6] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#4f52c4]"
                        >
                          Share a project
                        </Link>
                      )}
                    </div>
                  )}

                {!projectsLoading &&
                  !projectsError &&
                  profileProjects.length > 0 && (
                    <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-2">
                      {profileProjects.map((project) => (
                        <ProjectCard
                          key={project._id}
                          project={project}
                          onToggleLike={toggleLike}
                          isLiking={likingIds.has(project._id)}
                        />
                      ))}
                    </div>
                  )}
              </section>
            </>
          )}
        </div>
      </div>
    </Layout>
  );
};

export default PublicProfile;
