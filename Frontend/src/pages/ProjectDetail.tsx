import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { toast } from "react-toastify";
import api from "../api/axios";
import Layout from "../components/Layout";
import Loader from "../components/Loader";
import useAuth from "../hooks/Useauth";
import type {
  Project,
  ProjectResponse,
  PublicUser,
  PublicUserResponse,
} from "../types";
import {
  DEFAULT_AVATAR,
  formatCount,
  formatDate,
  getApiErrorMessage,
  handleImageError,
} from "../lib/utils";

const ProjectDetail = () => {
  const { projectId } = useParams<{ projectId: string }>();
  const { user } = useAuth();

  const [project, setProject] = useState<Project | null>(null);
  const [author, setAuthor] = useState<PublicUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [liking, setLiking] = useState(false);

  const fetchProject = useCallback(async () => {
    if (!projectId) {
      setError("Project not found");
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError(null);
    try {
      const res = await api.get<ProjectResponse>(
        `/projects/getproject/${projectId}`,
      );
      if (!res.data.success) {
        throw new Error(res.data.message || "Project not found");
      }

      const loaded = res.data.project;
      setProject(loaded);

      if (loaded.author && typeof loaded.author === "object") {
        setAuthor(loaded.author);
      } else if (typeof loaded.author === "string") {
        setAuthor(null);
        try {
          const userRes = await api.get<PublicUserResponse>(
            `/users/getpublicuser/${loaded.author}`,
          );
          if (userRes.data.success) setAuthor(userRes.data.targetuser);
        } catch {
          // Author card falls back to a generic label if this fails.
        }
      } else {
        setAuthor(null);
      }
    } catch (err) {
      setError(getApiErrorMessage(err, "Could not load this project"));
    } finally {
      setIsLoading(false);
    }
  }, [projectId]);

  useEffect(() => {
    fetchProject();
  }, [fetchProject]);

  const handleLike = async () => {
    if (!project || !user?._id || liking) return;

    const originalLikes = project.likes;
    const wasLiked = originalLikes.includes(user._id);

    setLiking(true);
    setProject((current) =>
      current
        ? {
            ...current,
            likes: wasLiked
              ? current.likes.filter((id) => id !== user._id)
              : [...current.likes, user._id],
          }
        : current,
    );

    try {
      const res = await api.post<{ success: boolean; message: string }>(
        `/projects/project/like/${project._id}`,
      );
      if (!res.data.success) {
        throw new Error(res.data.message || "Could not update like");
      }
    } catch (err) {
      setProject((current) =>
        current ? { ...current, likes: originalLikes } : current,
      );
      toast.error(getApiErrorMessage(err, "Could not update like"));
    } finally {
      setLiking(false);
    }
  };

  const liked = Boolean(
    project && user?._id && project.likes.includes(user._id),
  );
  const techstack = project?.techstack ?? [];
  const tags = project?.tags ?? [];
  const comments = project?.comments ?? [];

  return (
    <Layout>
      <div className="mx-auto w-full max-w-4xl px-4 py-6 md:px-8 md:py-8">
        <Link
          to="/"
          className="text-sm text-gray-400 transition-colors hover:text-white"
        >
          ← Back to feed
        </Link>

        {isLoading && (
          <Loader message="Loading project..." color="border-[#6b6ef0]" />
        )}

        {!isLoading && error && (
          <div className="mt-6 rounded-2xl border border-red-900/60 bg-red-950/20 p-8 text-center">
            <h1 className="text-xl font-semibold text-white">
              Couldn't open this project
            </h1>
            <p className="mt-1 text-sm text-gray-400">{error}</p>
            <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => fetchProject()}
                className="rounded-xl border border-[#4345A6] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#4345A6]/20"
              >
                Try again
              </button>
              <Link
                to="/"
                className="rounded-xl border border-gray-700 px-4 py-2 text-sm text-gray-300 transition-colors hover:border-gray-500 hover:text-white"
              >
                Back to feed
              </Link>
            </div>
          </div>
        )}

        {!isLoading && !error && project && (
          <article className="mt-4">
            <header>
              <div className="flex flex-wrap items-center gap-3">
                <Link
                  to={author ? `/user/${author._id}` : "#"}
                  onClick={(event) => {
                    if (!author) event.preventDefault();
                  }}
                  className="group flex min-w-0 items-center gap-3"
                  aria-label={
                    author ? `View ${author.name}'s profile` : "Unknown builder"
                  }
                >
                  <img
                    src={author?.avtar || DEFAULT_AVATAR}
                    onError={handleImageError}
                    alt={author?.name || "Project author"}
                    className="h-11 w-11 shrink-0 rounded-full border border-[#4345A6] object-cover"
                  />
                  <div className="min-w-0">
                    <h2 className="truncate text-sm font-semibold text-white transition-colors group-hover:text-[#9b9ef5]">
                      {author?.name || "Unknown builder"}
                    </h2>
                    <p className="truncate text-xs text-gray-400">
                      {author?.username ? `@${author.username}` : ""}
                    </p>
                  </div>
                </Link>
                {project.createdAt && (
                  <span className="ml-auto text-xs text-gray-500">
                    {formatDate(project.createdAt)}
                  </span>
                )}
              </div>

              <h1 className="mt-5 text-2xl font-bold leading-tight text-white md:text-4xl">
                {project.title}
              </h1>

              <div className="mt-4 flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={handleLike}
                  disabled={liking || !user?._id}
                  aria-pressed={liked}
                  aria-label={liked ? "Unlike project" : "Like project"}
                  className={`flex items-center gap-1.5 rounded-full border px-4 py-2 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${
                    liked
                      ? "border-[#4345A6] bg-[#4345A6]/25 text-[#c5c7ff]"
                      : "border-gray-700 text-gray-300 hover:border-[#4345A6] hover:text-white"
                  }`}
                >
                  <span aria-hidden="true">{liked ? "❤️" : "🤍"}</span>
                  {formatCount(project.likes.length)}{" "}
                  {project.likes.length === 1 ? "like" : "likes"}
                </button>

                {project.githublink && (
                  <a
                    href={project.githublink}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="rounded-full border border-gray-700 px-4 py-2 text-sm text-gray-300 transition-colors hover:border-gray-500 hover:text-white"
                  >
                    View on GitHub ↗
                  </a>
                )}
                {project.livelink && (
                  <a
                    href={project.livelink}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="rounded-full border border-[#4345A6]/70 bg-[#4345A6]/15 px-4 py-2 text-sm text-[#b4b6ff] transition-colors hover:bg-[#4345A6]/30 hover:text-white"
                  >
                    Open live project ↗
                  </a>
                )}
              </div>
            </header>

            {project.screenshot && (
              <div className="mt-6 overflow-hidden rounded-2xl border border-[#343346] bg-[#14132b]">
                <img
                  src={project.screenshot}
                  alt={`${project.title} screenshot`}
                  className="max-h-[32rem] w-full object-cover"
                />
              </div>
            )}

            <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_280px]">
              <div className="flex flex-col gap-6">
                <section className="rounded-2xl border border-[#343346] bg-[#14132b] p-5 md:p-6">
                  <h2 className="text-lg font-semibold text-white">
                    About this project
                  </h2>
                  <p className="mt-3 whitespace-pre-line text-[15px] leading-relaxed text-gray-200">
                    {project.description}
                  </p>
                </section>

                {comments.length > 0 && (
                  <section className="rounded-2xl border border-[#343346] bg-[#14132b] p-5 md:p-6">
                    <h2 className="text-lg font-semibold text-white">
                      Comments ({comments.length})
                    </h2>
                    <div className="mt-4 flex flex-col gap-3">
                      {comments.map((comment, index) => (
                        <div
                          key={comment._id ?? index}
                          className="rounded-xl border border-[#343346] bg-[#01001F] p-4"
                        >
                          <p className="whitespace-pre-line text-sm text-gray-200">
                            {comment.content}
                          </p>
                          <p className="mt-2 text-xs text-gray-500">
                            {formatDate(comment.createdAt)}
                          </p>
                        </div>
                      ))}
                    </div>
                  </section>
                )}
              </div>

              <aside className="flex flex-col gap-4">
                {techstack.length > 0 && (
                  <section className="rounded-2xl border border-[#343346] bg-[#14132b] p-5">
                    <h2 className="text-sm font-semibold uppercase tracking-wide text-gray-400">
                      Tech stack
                    </h2>
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {techstack.map((tech, index) => (
                        <span
                          key={`${tech}-${index}`}
                          className="rounded-full border border-[#4345A6]/60 bg-[#4345A6]/15 px-2.5 py-1 text-xs font-medium text-[#b4b6ff]"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  </section>
                )}

                {tags.length > 0 && (
                  <section className="rounded-2xl border border-[#343346] bg-[#14132b] p-5">
                    <h2 className="text-sm font-semibold uppercase tracking-wide text-gray-400">
                      Tags
                    </h2>
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {tags.map((tag, index) => (
                        <span
                          key={`${tag}-${index}`}
                          className="rounded-full border border-gray-700 bg-white/5 px-2.5 py-1 text-xs text-gray-300"
                        >
                          #{tag}
                        </span>
                      ))}
                    </div>
                  </section>
                )}

                <section className="rounded-2xl border border-[#343346] bg-[#14132b] p-5">
                  <h2 className="text-sm font-semibold uppercase tracking-wide text-gray-400">
                    Built by
                  </h2>
                  <Link
                    to={author ? `/user/${author._id}` : "#"}
                    onClick={(event) => {
                      if (!author) event.preventDefault();
                    }}
                    className="group mt-3 flex items-center gap-3"
                    aria-label={
                      author
                        ? `View ${author.name}'s profile`
                        : "Unknown builder"
                    }
                  >
                    <img
                      src={author?.avtar || DEFAULT_AVATAR}
                      onError={handleImageError}
                      alt={author?.name || "Project author"}
                      className="h-10 w-10 shrink-0 rounded-full border border-[#4345A6] object-cover"
                    />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-white transition-colors group-hover:text-[#9b9ef5]">
                        {author?.name || "Unknown builder"}
                      </p>
                      <p className="truncate text-xs text-gray-400">
                        {author?.username ? `@${author.username}` : ""}
                      </p>
                    </div>
                  </Link>
                </section>
              </aside>
            </div>
          </article>
        )}
      </div>
    </Layout>
  );
};

export default ProjectDetail;
