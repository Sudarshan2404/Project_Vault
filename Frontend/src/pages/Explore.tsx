import { useMemo, useState } from "react";
import Layout from "../components/Layout";
import Loader from "../components/Loader";
import ProjectCard from "../components/ProjectCard";
import Sideexplorer from "../components/Sideexplorer";
import useProjects from "../hooks/useProjects";
import { getProjectAuthor } from "../lib/utils";

const Explore = () => {
  const { projects, isLoading, error, likingIds, toggleLike, fetchProjects } =
    useProjects();
  const [query, setQuery] = useState("");
  const [selectedTag, setSelectedTag] = useState("");

  const allTags = useMemo(() => {
    const tags = new Set<string>();
    projects.forEach((project) => {
      (project.tags ?? []).forEach((tag) => tags.add(tag));
      (project.techstack ?? []).forEach((tech) => tags.add(tech));
    });
    return Array.from(tags).sort((a, b) => a.localeCompare(b));
  }, [projects]);

  const filteredProjects = useMemo(() => {
    const search = query.trim().toLowerCase();
    return projects.filter((project) => {
      const matchesTag =
        !selectedTag ||
        (project.tags ?? []).includes(selectedTag) ||
        (project.techstack ?? []).includes(selectedTag);

      if (!matchesTag) return false;
      if (!search) return true;

      const author = getProjectAuthor(project);
      const haystack = [
        project.title,
        project.description,
        ...(project.tags ?? []),
        ...(project.techstack ?? []),
        author?.name,
        author?.username,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      return haystack.includes(search);
    });
  }, [projects, query, selectedTag]);

  const hasFilters = query.trim().length > 0 || selectedTag.length > 0;

  const clearFilters = () => {
    setQuery("");
    setSelectedTag("");
  };

  return (
    <Layout>
      <div className="mx-auto w-full max-w-7xl px-4 py-6 md:px-8 md:py-8">
        <header>
          <h1 className="text-2xl font-bold text-white md:text-3xl">
            Explore projects
          </h1>
          <p className="mt-1 text-sm text-gray-400">
            Discover projects by title, builder, tag or tech stack.
          </p>
        </header>

        <div className="mt-6 flex flex-col gap-6 lg:flex-row">
          <aside className="hidden w-64 shrink-0 lg:block">
            <Sideexplorer
              tags={allTags}
              selectedTag={selectedTag}
              onSelectTag={setSelectedTag}
              shownCount={filteredProjects.length}
              totalCount={projects.length}
            />
          </aside>

          <div className="min-w-0 flex-1">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <label className="relative flex-1">
                <span className="sr-only">Search projects</span>
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-500"
                >
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                  >
                    <circle cx="11" cy="11" r="7" />
                    <path d="m20 20-3.5-3.5" />
                  </svg>
                </span>
                <input
                  type="search"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Search projects, tags, builders..."
                  className="w-full rounded-xl border border-[#343346] bg-[#14132b] py-2.5 pl-10 pr-4 text-sm text-white outline-none placeholder:text-gray-500 focus:border-[#4345A6]"
                />
              </label>
              {hasFilters && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="rounded-xl border border-gray-700 px-4 py-2.5 text-sm text-gray-300 transition-colors hover:border-[#4345A6] hover:text-white"
                >
                  Clear filters
                </button>
              )}
            </div>

            {/* Mobile tag chips */}
            {allTags.length > 0 && (
              <div className="mt-3 flex gap-2 overflow-x-auto pb-1 lg:hidden">
                <button
                  type="button"
                  onClick={() => setSelectedTag("")}
                  className={`shrink-0 rounded-full border px-3 py-1.5 text-xs transition-colors ${
                    selectedTag === ""
                      ? "border-[#4345A6] bg-[#4345A6]/25 text-white"
                      : "border-gray-700 text-gray-400"
                  }`}
                >
                  All
                </button>
                {allTags.map((tag) => (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => setSelectedTag(tag)}
                    className={`shrink-0 rounded-full border px-3 py-1.5 text-xs transition-colors ${
                      selectedTag === tag
                        ? "border-[#4345A6] bg-[#4345A6]/25 text-white"
                        : "border-gray-700 text-gray-400"
                    }`}
                  >
                    #{tag}
                  </button>
                ))}
              </div>
            )}

            {!isLoading && !error && (
              <p className="mt-4 text-xs text-gray-500">
                Showing {filteredProjects.length} of {projects.length} projects
                {selectedTag ? ` · #${selectedTag}` : ""}
              </p>
            )}

            {isLoading && (
              <Loader message="Loading projects..." color="border-[#6b6ef0]" />
            )}

            {!isLoading && error && (
              <div className="mt-6 rounded-2xl border border-red-900/60 bg-red-950/20 p-6 text-center">
                <h2 className="text-lg font-semibold text-white">
                  Couldn't load projects
                </h2>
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

            {!isLoading &&
              !error &&
              filteredProjects.length === 0 &&
              projects.length > 0 && (
                <div className="mt-6 rounded-2xl border border-dashed border-[#343346] bg-[#14132b] px-6 py-12 text-center">
                  <h2 className="text-lg font-semibold text-white">
                    No matching projects
                  </h2>
                  <p className="mt-1 text-sm text-gray-400">
                    Try a different search term or clear the filters.
                  </p>
                  <button
                    type="button"
                    onClick={clearFilters}
                    className="mt-4 rounded-xl border border-[#4345A6] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#4345A6]/20"
                  >
                    Clear filters
                  </button>
                </div>
              )}

            {!isLoading && !error && projects.length === 0 && (
              <div className="mt-6 rounded-2xl border border-dashed border-[#343346] bg-[#14132b] px-6 py-12 text-center">
                <h2 className="text-lg font-semibold text-white">
                  Nothing to explore yet
                </h2>
                <p className="mt-1 text-sm text-gray-400">
                  Once projects are shared, they'll show up here.
                </p>
              </div>
            )}

            {!isLoading && !error && filteredProjects.length > 0 && (
              <div className="mt-4 grid grid-cols-1 gap-5 xl:grid-cols-2">
                {filteredProjects.map((project) => (
                  <ProjectCard
                    key={project._id}
                    project={project}
                    onToggleLike={toggleLike}
                    isLiking={likingIds.has(project._id)}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Explore;
