export interface PublicUser {
  _id: string;
  name: string;
  username: string;
  avtar?: string;
}

export interface User {
  _id: string;
  name: string;
  username: string;
  email?: string;
  avtar?: string;
  bio?: string;
  followers: string[];
  following: string[];
  createdate?: string;
}

export interface ProjectComment {
  _id?: string;
  user: string | PublicUser;
  content: string;
  createdAt: string;
}

export interface Project {
  _id: string;
  title: string;
  description: string;
  techstack: string[];
  tags: string[];
  githublink: string;
  livelink: string;
  screenshot: string;
  author: PublicUser | string | null;
  likes: string[];
  comments?: ProjectComment[];
  createdAt: string;
  updatedAt?: string;
}

export interface AuthResponse {
  success: boolean;
  message: string;
}

export interface ProfileResponse {
  status: boolean;
  message: string;
  user: User;
}

export interface AllProjectsResponse {
  success: boolean;
  message: string;
  Projects?: Project[];
}

export interface ProjectResponse {
  success: boolean;
  message: string;
  project: Project;
}

export interface UploadResponse {
  success: boolean;
  message: string;
  url?: string;
}

export interface PublicUserResponse {
  success: boolean;
  message: string;
  targetuser: PublicUser;
}
