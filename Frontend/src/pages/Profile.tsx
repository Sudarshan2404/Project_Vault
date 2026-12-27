import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import novice from "../assets/Banners/Novice.png";
import Layout from "../components/Layout";
import Loader from "../components/Loader";
import ProjectCard from "../components/ProjectCard";
import FollowListModal, {
  type FollowListTab,
} from "../components/FollowListModal";
import useAuth from "../hooks/Useauth";
import useProjects from "../hooks/useProjects";
import { DEFAULT_AVATAR, formatCount, handleImageError } from "../lib/utils";

const Profile = () => {
  const { user } = useAuth();
  const {
    ownProjects,
    isLoading,
    error,
    likingIds,
    toggleLike,
    fetchProjects,
  } = useProjects();
  const [seepp, setSeepp] = useState(false);
  const [listTab, setListTab] = useState<FollowListTab | null>(null);

  const avatar = user?.avtar?.trim() || DEFAULT_AVATAR;
  const followersCount = user?.followers?.length ?? 0;
  const followingCount = user?.following?.length ?? 0;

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

  return (
    <Layout>
      {listTab && user?._id && (
        <FollowListModal
          key={listTab}
          userId={user._id}
          username={user.username}
          tab={listTab}
          followersCount={followersCount}
          followingCount={followingCount}
          onClose={() => setListTab(null)}
        />
      )}

      {seepp && (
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
            alt="User profile"
            className="relative z-[100] h-60 w-60 rounded-full border-2 border-[#4f53b9] object-cover opacity-100 shadow-2xl md:h-80 md:w-80"
          />
        </div>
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
                  alt="Profile picture"
                />
              </button>
              <div className="pb-1">
                <h1 className="Roboto text-2xl font-semibold text-white md:text-3xl">
                  {user?.name}
                </h1>
                <h2 className="mt-0.5 text-base font-semibold text-gray-500">
                  @{user?.username}
                </h2>
              </div>
            </div>

            <div className="md:pb-2">
              <Link
                to="/profile/edit"
                className="inline-flex items-center rounded-full border border-[#474AAF] px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-[#020031] md:text-base"
              >
                Edit Profile
              </Link>
            </div>
          </div>

          <div className="mt-5 flex flex-col gap-4">
            {user?.bio?.trim() ? (
              <p className="Roboto max-w-2xl whitespace-pre-line text-left text-[15px] leading-relaxed tracking-wide text-gray-100 md:text-base">
                {user.bio}
              </p>
            ) : (
              <p className="max-w-2xl text-sm italic text-gray-500">
                No bio yet. Add one in Edit Profile so people know what you
                build.
              </p>
            )}

            <div className="flex flex-wrap items-center gap-6 md:gap-10">
              <div className="flex items-baseline gap-1.5">
                <span className="Roboto text-xl font-semibold text-white md:text-2xl">
                  {isLoading ? "—" : ownProjects.length}
                </span>
                <span className="text-sm font-semibold text-[#6f73e8] md:text-base">
                  Projects
                </span>
              </div>
              <button
                type="button"
                onClick={() => setListTab("followers")}
                className="flex items-baseline gap-1.5 rounded-md transition-colors hover:opacity-80"
                aria-label="View your followers"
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
                aria-label="View users you follow"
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
                My Projects
              </h2>
              <Link
                to="/projects/new"
                className="inline-flex items-center gap-1.5 rounded-full border border-[#4345A6] px-4 py-1.5 text-sm font-medium text-[#c5c7ff] transition-colors hover:bg-[#4345A6]/20 hover:text-white"
              >
                <span aria-hidden="true">+</span> Share Project
              </Link>
            </div>

            {isLoading && (
              <Loader
                message="Loading your projects..."
                color="border-[#6b6ef0]"
              />
            )}

            {!isLoading && error && (
              <div className="mt-6 rounded-2xl border border-red-900/60 bg-red-950/20 p-6 text-center">
                <h3 className="text-base font-semibold text-white">
                  Couldn't load your projects
                </h3>
                <p className="mt-1 text-sm text-gray-400">{error}</p>
                <button
                  type="button"
                  onClick={() => fetchProjects()}
                  className="mt-4 rounded-xl border border-[#4345A6] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#4345A6]/20"
                >
                  Try again
                </button>
              </div>
            )}

            {!isLoading && !error && ownProjects.length === 0 && (
              <div className="mt-6 flex flex-col items-center rounded-2xl border border-dashed border-[#343346] bg-[#14132b] px-6 py-12 text-center">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#4345A6]/20 text-xl">
                  📦
                </div>
                <h3 className="mt-3 text-lg font-semibold text-white">
                  No projects yet
                </h3>
                <p className="mt-1 max-w-sm text-sm text-gray-400">
                  Share your first project so others can discover what you're
                  building.
                </p>
                <Link
                  to="/projects/new"
                  className="mt-4 rounded-xl bg-[#4345A6] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#4f52c4]"
                >
                  Share a project
                </Link>
              </div>
            )}

            {!isLoading && !error && ownProjects.length > 0 && (
              <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-2">
                {ownProjects.map((project) => (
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
        </div>
      </div>
    </Layout>
  );
};

export default Profile;
