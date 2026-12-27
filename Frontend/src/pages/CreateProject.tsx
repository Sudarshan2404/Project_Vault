import { useEffect, useRef, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import api from "../api/axios";
import Layout from "../components/Layout";
import type { AuthResponse, UploadResponse } from "../types";
import {
  getApiErrorMessage,
  isValidHttpUrl,
  parseCommaList,
} from "../lib/utils";

const MAX_SCREENSHOT_SIZE = 10 * 1024 * 1024; // 10MB

const inputClass = (invalid: boolean) =>
  `w-full rounded-xl border bg-[#01001F] px-4 py-2.5 text-sm text-white outline-none transition-colors placeholder:text-gray-600 focus:border-[#4345A6] ${
    invalid ? "border-red-700" : "border-[#343346]"
  }`;

const CreateProject = () => {
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [techstack, setTechstack] = useState("");
  const [tags, setTags] = useState("");
  const [githublink, setGithublink] = useState("");
  const [livelink, setLivelink] = useState("");

  const [file, setFile] = useState<File | null>(null);
  const [filePreviewUrl, setFilePreviewUrl] = useState<string | null>(null);
  const [screenshotUrl, setScreenshotUrl] = useState("");
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!file) {
      setFilePreviewUrl(null);
      return;
    }
    const url = URL.createObjectURL(file);
    setFilePreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const techList = parseCommaList(techstack);
  const tagList = parseCommaList(tags);
  const previewSrc = filePreviewUrl || screenshotUrl;

  const clearError = (field: string) => {
    setErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const selected = event.target.files?.[0];
    if (!selected) return;

    if (!selected.type.startsWith("image/")) {
      toast.error("Please choose an image file");
      event.target.value = "";
      return;
    }
    if (selected.size > MAX_SCREENSHOT_SIZE) {
      toast.error("Screenshot must be smaller than 10MB");
      event.target.value = "";
      return;
    }

    setFile(selected);
    setScreenshotUrl("");
    clearError("screenshot");
  };

  const handleUpload = async () => {
    if (!file || uploading) return;
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("image", file);
      const res = await api.post<UploadResponse>("/media/ss/upload", formData);
      if (!res.data.success || !res.data.url) {
        throw new Error(res.data.message || "Screenshot upload failed");
      }
      setScreenshotUrl(res.data.url);
      setFile(null);
      clearError("screenshot");
      if (fileInputRef.current) fileInputRef.current.value = "";
      toast.success("Screenshot uploaded");
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Could not upload screenshot"));
    } finally {
      setUploading(false);
    }
  };

  const validate = (): Record<string, string> => {
    const next: Record<string, string> = {};
    const trimmedTitle = title.trim();
    const trimmedDescription = description.trim();

    if (!trimmedTitle) {
      next.title = "Title is required.";
    } else if (trimmedTitle.length > 100) {
      next.title = "Title must be 100 characters or fewer.";
    }

    if (!trimmedDescription) {
      next.description = "Description is required.";
    } else if (trimmedDescription.length < 100) {
      next.description = `Description needs at least 100 characters (currently ${trimmedDescription.length}).`;
    } else if (trimmedDescription.length > 2000) {
      next.description = "Description must be 2000 characters or fewer.";
    }

    if (!githublink.trim()) {
      next.githublink = "GitHub link is required.";
    } else if (!isValidHttpUrl(githublink.trim())) {
      next.githublink = "Enter a valid URL starting with http:// or https://";
    }

    if (!livelink.trim()) {
      next.livelink = "Live project link is required.";
    } else if (!isValidHttpUrl(livelink.trim())) {
      next.livelink = "Enter a valid URL starting with http:// or https://";
    }

    if (!screenshotUrl) {
      next.screenshot = file
        ? "Upload the selected screenshot first."
        : "A screenshot is required.";
    }

    return next;
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting || uploading) return;

    const nextErrors = validate();
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      toast.error("Please fix the highlighted fields");
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.post<AuthResponse>("/projects/addProject", {
        title: title.trim(),
        description: description.trim(),
        techstack: parseCommaList(techstack),
        tags: parseCommaList(tags),
        githublink: githublink.trim(),
        livelink: livelink.trim(),
        screenshot: screenshotUrl,
      });
      if (!res.data.success) {
        throw new Error(res.data.message || "Could not share project");
      }
      toast.success("Project shared successfully");
      navigate("/");
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Could not share project"));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Layout>
      <div className="mx-auto w-full max-w-3xl px-4 py-6 md:px-8 md:py-8">
        <Link
          to="/"
          className="text-sm text-gray-400 transition-colors hover:text-white"
        >
          ← Back to feed
        </Link>
        <header className="mt-2">
          <h1 className="text-2xl font-bold text-white md:text-3xl">
            Share a project
          </h1>
          <p className="mt-1 text-sm text-gray-400">
            Show the community what you've built. Fields marked with * are
            required.
          </p>
        </header>

        <form onSubmit={handleSubmit} noValidate className="mt-6 flex flex-col gap-6">
          {/* Basics */}
          <section className="rounded-2xl border border-[#343346] bg-[#14132b] p-5 md:p-6">
            <h2 className="text-lg font-semibold text-white">
              Project basics
            </h2>

            <div className="mt-5 flex flex-col gap-4">
              <div>
                <label
                  htmlFor="project-title"
                  className="mb-1.5 block text-sm font-medium text-gray-300"
                >
                  Title *
                </label>
                <input
                  id="project-title"
                  type="text"
                  value={title}
                  maxLength={100}
                  onChange={(event) => {
                    setTitle(event.target.value);
                    clearError("title");
                  }}
                  placeholder="e.g. DevBoard — a kanban board for side projects"
                  className={inputClass(Boolean(errors.title))}
                />
                {errors.title && (
                  <p className="mt-1.5 text-xs text-red-400">{errors.title}</p>
                )}
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between gap-2">
                  <label
                    htmlFor="project-description"
                    className="block text-sm font-medium text-gray-300"
                  >
                    Description *
                  </label>
                  <span
                    className={`text-xs ${
                      description.trim().length >= 100
                        ? "text-emerald-400"
                        : "text-gray-500"
                    }`}
                  >
                    {description.trim().length}/100 min
                  </span>
                </div>
                <textarea
                  id="project-description"
                  rows={5}
                  maxLength={2000}
                  value={description}
                  onChange={(event) => {
                    setDescription(event.target.value);
                    clearError("description");
                  }}
                  placeholder="What does your project do, what problem does it solve, and what makes it interesting?"
                  className={`${inputClass(
                    Boolean(errors.description),
                  )} resize-y leading-relaxed`}
                />
                {errors.description && (
                  <p className="mt-1.5 text-xs text-red-400">
                    {errors.description}
                  </p>
                )}
              </div>
            </div>
          </section>

          {/* Tech stack and tags */}
          <section className="rounded-2xl border border-[#343346] bg-[#14132b] p-5 md:p-6">
            <h2 className="text-lg font-semibold text-white">
              Tech stack & tags
            </h2>
            <p className="mt-1 text-sm text-gray-400">
              Separate items with commas. Optional, but they help people
              discover your project.
            </p>

            <div className="mt-5 flex flex-col gap-4">
              <div>
                <label
                  htmlFor="project-techstack"
                  className="mb-1.5 block text-sm font-medium text-gray-300"
                >
                  Tech stack
                </label>
                <input
                  id="project-techstack"
                  type="text"
                  value={techstack}
                  onChange={(event) => setTechstack(event.target.value)}
                  placeholder="React, TypeScript, Node.js, MongoDB"
                  className={inputClass(false)}
                />
                {techList.length > 0 && (
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {techList.map((tech) => (
                      <span
                        key={tech}
                        className="rounded-full border border-[#4345A6]/60 bg-[#4345A6]/15 px-2.5 py-0.5 text-[11px] font-medium text-[#b4b6ff]"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <label
                  htmlFor="project-tags"
                  className="mb-1.5 block text-sm font-medium text-gray-300"
                >
                  Tags
                </label>
                <input
                  id="project-tags"
                  type="text"
                  value={tags}
                  onChange={(event) => setTags(event.target.value)}
                  placeholder="developer-tools, productivity, open-source"
                  className={inputClass(false)}
                />
                {tagList.length > 0 && (
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {tagList.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-full border border-gray-700 bg-white/5 px-2.5 py-0.5 text-[11px] text-gray-300"
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </section>

          {/* Links and screenshot */}
          <section className="rounded-2xl border border-[#343346] bg-[#14132b] p-5 md:p-6">
            <h2 className="text-lg font-semibold text-white">
              Links & screenshot
            </h2>

            <div className="mt-5 flex flex-col gap-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="project-github"
                    className="mb-1.5 block text-sm font-medium text-gray-300"
                  >
                    GitHub link *
                  </label>
                  <input
                    id="project-github"
                    type="url"
                    value={githublink}
                    onChange={(event) => {
                      setGithublink(event.target.value);
                      clearError("githublink");
                    }}
                    placeholder="https://github.com/you/project"
                    className={inputClass(Boolean(errors.githublink))}
                  />
                  {errors.githublink && (
                    <p className="mt-1.5 text-xs text-red-400">
                      {errors.githublink}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="project-live"
                    className="mb-1.5 block text-sm font-medium text-gray-300"
                  >
                    Live link *
                  </label>
                  <input
                    id="project-live"
                    type="url"
                    value={livelink}
                    onChange={(event) => {
                      setLivelink(event.target.value);
                      clearError("livelink");
                    }}
                    placeholder="https://project.vercel.app"
                    className={inputClass(Boolean(errors.livelink))}
                  />
                  {errors.livelink && (
                    <p className="mt-1.5 text-xs text-red-400">
                      {errors.livelink}
                    </p>
                  )}
                </div>
              </div>

              <div>
                <span className="mb-1.5 block text-sm font-medium text-gray-300">
                  Screenshot *
                </span>
                <div
                  className={`rounded-xl border border-dashed bg-[#01001F] p-4 ${
                    errors.screenshot
                      ? "border-red-700"
                      : "border-[#343346]"
                  }`}
                >
                  {previewSrc ? (
                    <img
                      src={previewSrc}
                      alt="Project screenshot preview"
                      className="max-h-72 w-full rounded-lg border border-[#343346] object-cover"
                    />
                  ) : (
                    <div className="flex h-40 flex-col items-center justify-center rounded-lg border border-[#23223a] text-center">
                      <span aria-hidden="true" className="text-2xl">
                        🖼️
                      </span>
                      <p className="mt-2 text-sm text-gray-500">
                        No screenshot selected yet
                      </p>
                    </div>
                  )}

                  <input
                    ref={fileInputRef}
                    type="file"
                    id="screenshot-upload"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="sr-only"
                  />
                  <div className="mt-4 flex flex-wrap items-center gap-3">
                    <label
                      htmlFor="screenshot-upload"
                      className="cursor-pointer rounded-xl border border-[#4345A6] bg-[#4345A6]/15 px-4 py-2 text-sm font-medium text-[#c5c7ff] transition-colors hover:bg-[#4345A6]/30 hover:text-white"
                    >
                      {previewSrc ? "Choose another image" : "Choose screenshot"}
                    </label>

                    {file && (
                      <button
                        type="button"
                        onClick={handleUpload}
                        disabled={uploading}
                        className="rounded-xl bg-[#4345A6] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#4f52c4] disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        {uploading ? "Uploading..." : "Upload screenshot"}
                      </button>
                    )}

                    {screenshotUrl && !file && (
                      <span className="text-sm font-medium text-emerald-400">
                        Uploaded ✓
                      </span>
                    )}
                  </div>
                  <p className="mt-3 text-xs text-gray-500">
                    {file
                      ? `Selected: ${file.name} — upload it to attach it to your project.`
                      : "PNG, JPG or GIF up to 10MB."}
                  </p>
                </div>
                {errors.screenshot && (
                  <p className="mt-1.5 text-xs text-red-400">
                    {errors.screenshot}
                  </p>
                )}
              </div>
            </div>
          </section>

          <div className="flex flex-wrap items-center justify-end gap-3">
            <Link
              to="/"
              className="rounded-xl border border-gray-700 px-5 py-2.5 text-sm font-medium text-gray-300 transition-colors hover:border-gray-500 hover:text-white"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={submitting || uploading}
              className="rounded-xl bg-[#4345A6] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#4f52c4] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? "Sharing..." : "Share Project"}
            </button>
          </div>
        </form>
      </div>
    </Layout>
  );
};

export default CreateProject;
