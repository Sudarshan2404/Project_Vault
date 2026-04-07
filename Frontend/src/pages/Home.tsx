import Vertnav from "../components/Vertnav";
import api from "../api/axios";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

const Home = () => {
  interface Project {
    id: string;
    title: string;
    description: string;
    techstack: string[];
    tags: string[];
    githublink: string[];
    livelink: string;
    author: {
      id: string;
      name: string;
    };
    likes: {
      userId: string;
    }[];
    createdat: string;
  }
  interface AuthResponse {
    success: boolean;
    message: string;
    projects: Project[];
  }
  const [projects, setProjects] = useState<Project[]>([]);
  const [isLoading, setIsloading] = useState(true);
  const navigate = useNavigate();
  const getProjects = async () => {
    try {
      const res = await api.get<AuthResponse>("/projects/allprojects");
      const data = res.data;

      if (!data.success) {
        navigate("/500");
      }
      console.log(data.projects);
      setIsloading(false);
      setProjects(data.projects);
      console.log(data.success, data.message, data.projects);
    } catch (error) {
      navigate("/500");
    }
  };
  useEffect(() => {
    console.log(projects);
  }, [projects]);
  useEffect(() => {
    getProjects();
  }, []);
  return (
    <div>
      <div className="flex h-screen w-full bg-[#01001F]">
        <Vertnav />
      </div>
    </div>
  );
};

export default Home;
