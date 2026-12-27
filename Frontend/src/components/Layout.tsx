import type { ReactNode } from "react";
import Vertnav from "./Vertnav";

const Layout = ({ children }: { children: ReactNode }) => {
  return (
    <div className="min-h-screen min-w-0 bg-[#01001F] text-white">
      <Vertnav />
      <main className="min-h-screen min-w-0 pt-16 md:ml-72 md:pt-0">
        {children}
      </main>
    </div>
  );
};

export default Layout;
