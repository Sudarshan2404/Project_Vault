import { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "react-toastify";
import api from "../api/axios";
import type { AllProjectsResponse, Project } from "../types";
import { getApiErrorMessage } from "../lib/utils";
import useAuth from "./Useauth";

const useProjects = () => {
  const { user } = useAuth();
  const [projects, setProjects] = useState<Project[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [likingIds, setLikingIds] = useState<Set<string>>(new Set());

  const fetchProjects = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await api.get<AllProjectsResponse>("/projects/allProjects");
      if (!res.data.success) {
        throw new Error(res.data.message || "Failed to load projects");
      }
      setProjects(res.data.Projects ?? []);
    } catch (err) {
      setError(getApiErrorMessage(err, "Failed to load projects"));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProjects();
  }, [fetchProjects]);

  const toggleLike = useCallback(
    async (projectId: string) => {
      if (!user?._id) {
        toast.info("Please log in to like projects");
        return;
      }
      if (likingIds.has(projectId)) return;

      const target = projects.find((project) => project._id === projectId);
      if (!target) return;

      const originalLikes = target.likes;
      const wasLiked = originalLikes.includes(user._id);

      setLikingIds((prev) => new Set(prev).add(projectId));
      setProjects((prev) =>
        prev.map((project) =>
          project._id === projectId
            ? {
                ...project,
                likes: wasLiked
                  ? project.likes.filter((id) => id !== user._id)
                  : [...project.likes, user._id],
              }
            : project,
        ),
      );

      try {
        const res = await api.post<{ success: boolean; message: string }>(
          `/projects/project/like/${projectId}`,
        );
        if (!res.data.success) {
          throw new Error(res.data.message || "Could not update like");
        }
      } catch (err) {
        setProjects((prev) =>
          prev.map((project) =>
            project._id === projectId
              ? { ...project, likes: originalLikes }
              : project,
          ),
        );
        toast.error(getApiErrorMessage(err, "Could not update like"));
      } finally {
        setLikingIds((prev) => {
          const next = new Set(prev);
          next.delete(projectId);
          return next;
        });
      }
    },
    [likingIds, projects, user],
  );

  const ownProjects = useMemo(() => {
    if (!user?._id) return [];
    return projects.filter((project) => {
      const authorId =
        typeof project.author === "string"
          ? project.author
          : project.author?._id;
      return authorId === user._id;
    });
  }, [projects, user]);

  return {
    projects,
    ownProjects,
    isLoading,
    error,
    likingIds,
    fetchProjects,
    toggleLike,
  };
};

export default useProjects;
