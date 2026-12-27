import axios from "axios";
import type { SyntheticEvent } from "react";
import type { Project, PublicUser } from "../types";

export const DEFAULT_AVATAR =
  "https://res.cloudinary.com/dfzwrhyow/image/upload/v1763561327/Gemini_Generated_Image_bailcmbailcmbail_tajt06.png";

const firstString = (value: unknown): string | null => {
  if (typeof value === "string") {
    return value.trim() ? value : null;
  }

  if (Array.isArray(value)) {
    for (const item of value) {
      const found = firstString(item);
      if (found) return found;
    }
    return null;
  }

  if (value && typeof value === "object") {
    const record = value as Record<string, unknown>;
    if (record._errors) {
      const found = firstString(record._errors);
      if (found) return found;
    }
    for (const nested of Object.values(record)) {
      const found = firstString(nested);
      if (found) return found;
    }
  }

  return null;
};

export const getApiErrorMessage = (
  error: unknown,
  fallback = "Something went wrong. Please try again.",
): string => {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as Record<string, unknown> | undefined;
    const fromServer = firstString(
      data?.message ?? data?.errors ?? data?.error,
    );
    if (fromServer) return fromServer;
    if (error.code === "ERR_NETWORK") {
      return "Cannot reach the server. Please try again.";
    }
    return error.message || fallback;
  }

  if (error instanceof Error && error.message) return error.message;
  return fallback;
};

export const getProjectAuthor = (project: Project): PublicUser | null => {
  if (!project.author || typeof project.author === "string") return null;
  return project.author;
};

export const getAuthorId = (project: Project): string | null => {
  if (!project.author) return null;
  return typeof project.author === "string"
    ? project.author
    : project.author._id;
};

export const formatCount = (count: number): string => {
  if (count >= 1_000_000) return `${(count / 1_000_000).toFixed(1)}m`;
  if (count >= 1_000) return `${(count / 1_000).toFixed(1)}k`;
  return String(count);
};

export const formatDate = (input?: string): string => {
  if (!input) return "";
  const date = new Date(input);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
};

export const isValidHttpUrl = (value: string): boolean => {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
};

export const parseCommaList = (value: string): string[] => {
  return Array.from(
    new Set(
      value
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean),
    ),
  );
};

export const handleImageError = (
  event: SyntheticEvent<HTMLImageElement>,
): void => {
  const img = event.currentTarget;
  if (img.src !== DEFAULT_AVATAR) {
    img.src = DEFAULT_AVATAR;
  }
};
