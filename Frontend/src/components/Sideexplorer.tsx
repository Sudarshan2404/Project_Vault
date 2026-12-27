type SideexplorerProps = {
  tags: string[];
  selectedTag: string;
  onSelectTag: (tag: string) => void;
  shownCount: number;
  totalCount: number;
};

const Sideexplorer = ({
  tags,
  selectedTag,
  onSelectTag,
  shownCount,
  totalCount,
}: SideexplorerProps) => {
  return (
    <div className="sticky top-6 rounded-2xl border border-[#343346] bg-[#14132b] p-4">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-base font-semibold text-white">Filter projects</h2>
        <span className="rounded-full bg-white/5 px-2 py-0.5 text-[11px] text-gray-400">
          {shownCount}/{totalCount}
        </span>
      </div>
      <p className="mt-1 text-xs text-gray-500">
        Narrow results by tag or technology.
      </p>

      <div className="mt-4 flex flex-col gap-1.5">
        <button
          type="button"
          onClick={() => onSelectTag("")}
          className={`rounded-lg px-3 py-2 text-left text-sm transition-colors ${
            selectedTag === ""
              ? "bg-[#4345A6]/30 text-white"
              : "text-gray-400 hover:bg-white/5 hover:text-white"
          }`}
        >
          All projects
        </button>
        {tags.map((tag) => (
          <button
            key={tag}
            type="button"
            onClick={() => onSelectTag(tag)}
            className={`truncate rounded-lg px-3 py-2 text-left text-sm transition-colors ${
              selectedTag === tag
                ? "bg-[#4345A6]/30 text-white"
                : "text-gray-400 hover:bg-white/5 hover:text-white"
            }`}
          >
            #{tag}
          </button>
        ))}
        {tags.length === 0 && (
          <p className="px-2 py-2 text-xs text-gray-500">
            No tags available yet.
          </p>
        )}
      </div>
    </div>
  );
};

export default Sideexplorer;
