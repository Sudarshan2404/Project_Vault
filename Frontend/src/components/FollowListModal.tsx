import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/axios";
import type { FollowListResponse, PublicUser } from "../types";
import {
  DEFAULT_AVATAR,
  formatCount,
  getApiErrorMessage,
  handleImageError,
} from "../lib/utils";
import Loader from "./Loader";

export type FollowListTab = "followers" | "following";

interface FollowListModalProps {
  userId: string;
  username?: string;
  tab: FollowListTab;
  followersCount: number;
  followingCount: number;
  onClose: () => void;
}

const FollowListModal = ({
  userId,
  username,
  tab,
  followersCount,
  followingCount,
  onClose,
}: FollowListModalProps) => {
  const [users, setUsers] = useState<PublicUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    const previousOverflow = document.body.style.overflow;
    document.addEventListener("keydown", handleKeyDown);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [onClose]);

  useEffect(() => {
    let cancelled = false;
    setUsers([]);
    setError(null);
    setLoading(true);

    const endpoint =
      tab === "followers"
        ? `/users/getfollowers/${userId}`
        : `/users/getfollowing/${userId}`;

    api
      .get<FollowListResponse>(endpoint)
      .then((res) => {
        if (cancelled) return;
        const data = res.data as FollowListResponse & {
          succes?: boolean;
        };
        const list =
          (tab === "followers" ? data.followers : data.following) ?? [];
        // Some older backend deployments returned a misspelled `succes` flag.
        const failed = data.success === false;
        if (failed) {
          throw new Error(data.message || "Could not load users");
        }
        setUsers(Array.isArray(list) ? list : []);
      })
      .catch((err) => {
        if (cancelled) return;
        setError(getApiErrorMessage(err, "Could not load users"));
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [userId, tab]);

  const count = tab === "followers" ? followersCount : followingCount;
  const label = tab === "followers" ? "Followers" : "Following";

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label={label}
    >
      <div className="absolute inset-0 bg-black/80" onClick={onClose} />
      <div className="relative z-10 flex max-h-[80vh] w-full max-w-md flex-col overflow-hidden rounded-2xl border border-[#343346] bg-[#14132b] shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#343346] px-5 py-4">
          <h2 className="text-lg font-semibold text-white">
            {label} ({formatCount(count)})
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full border border-gray-700 p-1.5 text-gray-300 transition-colors hover:text-white"
            aria-label="Close list"
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              aria-hidden="true"
            >
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-3">
          {loading && (
            <Loader message="Loading users..." color="border-[#6b6ef0]" />
          )}

          {!loading && error && (
            <p className="px-2 py-6 text-center text-sm text-gray-400">
              {error}
            </p>
          )}

          {!loading && !error && users.length === 0 && (
            <p className="px-2 py-6 text-center text-sm text-gray-400">
              {tab === "followers"
                ? "No followers yet."
                : "Not following anyone yet."}
            </p>
          )}

          {!loading && !error && users.length > 0 && (
            <ul className="flex flex-col gap-1">
              {users.map((person) => (
                <li key={person._id}>
                  <Link
                    to={`/user/${person._id}`}
                    onClick={onClose}
                    className="flex items-center gap-3 rounded-xl px-3 py-2.5 transition-colors hover:bg-white/5"
                  >
                    <img
                      src={person.avtar || DEFAULT_AVATAR}
                      onError={handleImageError}
                      alt={person.name}
                      className="h-10 w-10 rounded-full border border-[#4345A6] object-cover"
                    />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-white">
                        {person.name}
                      </p>
                      <p className="truncate text-xs text-gray-400">
                        @{person.username}
                      </p>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>

        {!loading && !error && username && (
          <div className="border-t border-[#343346] px-5 py-3 text-center text-xs text-gray-500">
            {tab === "followers"
              ? `People following @${username}`
              : `People @${username} follows`}
          </div>
        )}
      </div>
    </div>
  );
};

export default FollowListModal;
