import { Link } from "react-router-dom";
import Layout from "../components/Layout";
import ProjectCard from "../components/ProjectCard";
import Loader from "../components/Loader";
import useProjects from "../hooks/useProjects";
import useAuth from "../hooks/Useauth";

const Home = () => {
  const { user } = useAuth();
  const { projects, isLoading, error, likingIds, toggleLike, fetchProjects } =
    useProjects();

  const firstName = user?.name?.split(" ")[0];

  return (
    <Layout>
      <div className="mx-auto w-full max-w-3xl px-4 py-6 md:px-8 md:py-8">
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm text-[#8b8ff0]">
              {firstName ? `Welcome back, ${firstName}` : "Welcome back"}
            </p>
            <h1 className="mt-1 text-2xl font-bold text-white md:text-3xl">
              Project feed
            </h1>
            <p className="mt-1 text-sm text-gray-400">
              See what the community is building right now.
            </p>
          </div>
          <Link
            to="/projects/new"
            className="inline-flex items-center gap-2 rounded-xl bg-[#4345A6] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#4f52c4]"
          >
            <span aria-hidden="true" className="text-lg leading-none">
              +
            </span>
            Share Project
          </Link>
        </header>

        {isLoading && (
          <Loader message="Loading projects..." color="border-[#6b6ef0]" />
        )}

        {!isLoading && error && (
          <div className="mt-8 rounded-2xl border border-red-900/60 bg-red-950/20 p-6 text-center">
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

        {!isLoading && !error && projects.length === 0 && (
          <div className="mt-8 flex flex-col items-center rounded-2xl border border-dashed border-[#343346] bg-[#14132b] px-6 py-14 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#4345A6]/20 text-2xl">
              🚀
            </div>
            <h2 className="mt-4 text-xl font-semibold text-white">
              No projects yet
            </h2>
            <p className="mt-1 max-w-sm text-sm text-gray-400">
              Be the first to share what you're building and inspire other
              developers in the vault.
            </p>
            <Link
              to="/projects/new"
              className="mt-5 rounded-xl bg-[#4345A6] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#4f52c4]"
            >
              Share your first project
            </Link>
          </div>
        )}

        {!isLoading && !error && projects.length > 0 && (
          <div className="mt-6 flex flex-col gap-5">
            {projects.map((project) => (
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
    </Layout>
  );
};

export default Home;
