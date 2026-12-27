import { Link } from "react-router-dom";
import type { Project } from "../types";
import useAuth from "../hooks/Useauth";
import {
  DEFAULT_AVATAR,
  formatCount,
  formatDate,
  getProjectAuthor,
  handleImageError,
} from "../lib/utils";

type ProjectCardProps = {
  project: Project;
  onToggleLike: (projectId: string) => void | Promise<void>;
  isLiking?: boolean;
};

const ProjectCard = ({
  project,
  onToggleLike,
  isLiking = false,
}: ProjectCardProps) => {
  const { user } = useAuth();
  const author = getProjectAuthor(project);
  const liked = Boolean(user?._id && project.likes.includes(user._id));
  const techstack = project.techstack ?? [];
  const tags = project.tags ?? [];

  return (
    <article className="flex h-full flex-col rounded-2xl border border-[#343346] bg-[#262532] p-4 shadow-lg transition-colors hover:border-[#46456a] md:p-5">
      <header className="flex items-center gap-3">
        <Link
          to={author ? `/user/${author._id}` : "#"}
          className="group flex min-w-0 items-center gap-3"
          onClick={(event) => {
            if (!author) event.preventDefault();
          }}
          aria-label={
            author ? `View ${author.name}'s profile` : "Unknown builder"
          }
        >
          <img
            className="h-9 w-9 shrink-0 rounded-full border border-[#4345A6] object-cover"
            src={author?.avtar || DEFAULT_AVATAR}
            onError={handleImageError}
            alt={author?.name || "Project author"}
          />
          <div className="min-w-0">
            <h2 className="truncate text-[14px] font-semibold text-white transition-colors group-hover:text-[#9b9ef5]">
              {author?.name || "Unknown builder"}
            </h2>
            <h4 className="truncate text-[12px] text-gray-400">
              {author?.username ? `@${author.username}` : ""}
            </h4>
          </div>
        </Link>
        {project.createdAt && (
          <span className="ml-auto shrink-0 text-[11px] text-gray-500">
            {formatDate(project.createdAt)}
          </span>
        )}
      </header>

      <Link
        to={`/project/${project._id}`}
        className="mt-4 block overflow-hidden rounded-xl border border-[#343346] bg-[#1a1929]"
        aria-label={`Open ${project.title}`}
      >
        {project.screenshot ? (
          <img
            className="h-48 w-full object-cover transition-transform duration-300 hover:scale-[1.02] md:h-60"
            src={project.screenshot}
            alt={project.title}
            loading="lazy"
          />
        ) : (
          <div className="flex h-48 w-full items-center justify-center text-sm text-gray-500 md:h-60">
            No preview available
          </div>
        )}
      </Link>

      <div className="mt-4 flex flex-1 flex-col">
        <Link to={`/project/${project._id}`} className="group w-fit">
          <h1 className="text-lg font-semibold text-white transition-colors group-hover:text-[#9b9ef5] md:text-xl">
            {project.title}
          </h1>
        </Link>
        <p className="mt-1.5 whitespace-pre-line text-sm leading-relaxed text-gray-300 line-clamp-3">
          {project.description}
        </p>

        {(techstack.length > 0 || tags.length > 0) && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {techstack.map((tech, index) => (
              <span
                key={`tech-${tech}-${index}`}
                className="rounded-full border border-[#4345A6]/60 bg-[#4345A6]/15 px-2.5 py-0.5 text-[11px] font-medium text-[#b4b6ff]"
              >
                {tech}
              </span>
            ))}
            {tags.map((tag, index) => (
              <span
                key={`tag-${tag}-${index}`}
                className="rounded-full border border-gray-700 bg-white/5 px-2.5 py-0.5 text-[11px] text-gray-300"
              >
                #{tag}
              </span>
            ))}
          </div>
        )}
      </div>

      <footer className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#343346] pt-3">
        <button
          type="button"
          onClick={() => onToggleLike(project._id)}
          disabled={isLiking}
          aria-pressed={liked}
          aria-label={liked ? "Unlike project" : "Like project"}
          className={`flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${
            liked
              ? "border-[#4345A6] bg-[#4345A6]/25 text-[#c5c7ff]"
              : "border-gray-700 text-gray-300 hover:border-[#4345A6] hover:text-white"
          }`}
        >
          <span aria-hidden="true">{liked ? "❤️" : "🤍"}</span>
          <span>{formatCount(project.likes.length)}</span>
        </button>

        <div className="flex items-center gap-2">
          {project.githublink && (
            <a
              href={project.githublink}
              target="_blank"
              rel="noreferrer noopener"
              className="rounded-full border border-gray-700 px-3 py-1.5 text-xs text-gray-300 transition-colors hover:border-[#4345A6] hover:text-white"
            >
              GitHub
            </a>
          )}
          {project.livelink && (
            <a
              href={project.livelink}
              target="_blank"
              rel="noreferrer noopener"
              className="rounded-full border border-[#4345A6]/70 bg-[#4345A6]/15 px-3 py-1.5 text-xs text-[#b4b6ff] transition-colors hover:bg-[#4345A6]/30 hover:text-white"
            >
              Live ↗
            </a>
          )}
          <Link
            to={`/project/${project._id}`}
            className="rounded-full px-2 py-1.5 text-xs font-medium text-gray-400 transition-colors hover:text-white"
          >
            Details →
          </Link>
        </div>
      </footer>
    </article>
  );
};

export default ProjectCard;
