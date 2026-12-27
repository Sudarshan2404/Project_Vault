import { Link } from "react-router-dom";
import Layout from "../components/Layout";

const Notifications = () => {
  return (
    <Layout>
      <div className="mx-auto w-full max-w-3xl px-4 py-6 md:px-8 md:py-8">
        <header>
          <h1 className="text-2xl font-bold text-white md:text-3xl">
            Notifications
          </h1>
          <p className="mt-1 text-sm text-gray-400">
            Updates about your projects and the builders you follow.
          </p>
        </header>

        <div className="mt-8 flex flex-col items-center rounded-2xl border border-dashed border-[#343346] bg-[#14132b] px-6 py-14 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#4345A6]/20 text-2xl">
            🔔
          </div>
          <h2 className="mt-4 text-xl font-semibold text-white">
            You're all caught up
          </h2>
          <p className="mt-1 max-w-sm text-sm text-gray-400">
            When someone likes your project or follows you, their updates will
            appear here. In the meantime, explore what others are building.
          </p>
          <Link
            to="/explore"
            className="mt-5 rounded-xl bg-[#4345A6] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#4f52c4]"
          >
            Explore projects
          </Link>
        </div>
      </div>
    </Layout>
  );
};

export default Notifications;
