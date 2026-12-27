import type { FC } from "react";

type LoaderProps = {
  size?: number; // default: 40
  color?: string; // tailwind color class (e.g. "border-blue-500")
  message?: string;
  fullscreen?: boolean;
};

const Loader: FC<LoaderProps> = ({
  size = 40,
  color = "border-blue-500",
  message,
  fullscreen = false,
}) => {
  const spinnerClasses = `animate-spin rounded-full border-4 border-t-transparent ${color}`;
  const wrapperClasses = fullscreen
    ? "fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#01001F]/80 backdrop-blur-sm"
    : "flex w-full flex-col items-center justify-center py-16";

  return (
    <div className={fullscreen ? "" : "flex w-full justify-center"}>
      <div className={wrapperClasses}>
        <div
          className={spinnerClasses}
          style={{
            width: `${size}px`,
            height: `${size}px`,
          }}
        />
        {message && (
          <p className="mt-3 text-sm text-gray-300 Roboto">{message}</p>
        )}
      </div>
    </div>
  );
};

export default Loader;
