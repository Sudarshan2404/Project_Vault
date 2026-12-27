import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";
import Loader from "../components/Loader";

const CheckBc = ({ children }: { children: ReactNode }) => {
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const checkBackend = async () => {
      try {
        const res = await api.get("/ping");
        if (res.status !== 200) {
          navigate("/500");
        }
      } catch (err) {
        console.error("Internal server error:", err);
        navigate("/500");
      } finally {
        setLoading(false);
      }
    };

    checkBackend();
  }, [navigate]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#01001F]">
        <Loader message="Checking backend..." color="border-[#6b6ef0]" />
      </div>
    );
  }

  return <>{children}</>;
};

export default CheckBc;
