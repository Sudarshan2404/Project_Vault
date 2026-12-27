import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../api/axios";

export default function VaultError500() {
  const [retry, setRetry] = useState(false);
  const [status, setStatus] = useState<string | null>(null);
  const navigate = useNavigate();

  const handleRetry = useCallback(async () => {
    if (retry) return;
    setRetry(true);
    setStatus(null);
    try {
      await api.get("/ping");
      navigate("/", { replace: true });
    } catch {
      setStatus(
        "Vault still offline. Check that the backend is running and try again.",
      );
    } finally {
      setRetry(false);
    }
  }, [navigate, retry]);

  useEffect(() => {
    handleRetry();
    // Run once on mount to check if the backend is back online.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[#0A0A0A] text-gray-300 font-mono relative overflow-hidden">
      {/* Animated grid background */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.1)_1px,transparent_1px)] bg-[size:30px_30px] opacity-10 animate-pulse pointer-events-none"></div>

      {/* Title */}
      <h1 className="text-[8rem] font-bold text-blue-500 relative glitch mb-4 select-none">
        500
      </h1>

      {/* Subtitle */}
      <p className="text-lg text-gray-400 mb-3 tracking-wider uppercase">
        Vault Core Overheated
      </p>
      <p className="text-sm text-gray-500 mb-8 text-center">
        The system encountered an unexpected overload while processing project
        data. <br /> Our engineers have been notified.
      </p>

      <button
        type="button"
        onClick={handleRetry}
        disabled={retry}
        className={`mt-4 border cursor-pointer border-blue-500/50 px-6 py-3 rounded-xl text-sm font-semibold tracking-wide transition-all duration-300 ${
          retry
            ? "bg-gray-700 text-gray-400 cursor-not-allowed"
            : "text-blue-500 hover:text-black hover:bg-blue-400"
        }`}
      >
        {retry ? "Rebooting Vault Core..." : "Retry Boot Sequence"}
      </button>

      {status && (
        <p className="mt-4 text-center text-sm text-red-400">{status}</p>
      )}

      {/* Footer line */}
      <p className="mt-10 text-xs text-gray-600">
        Error ID: <span className="text-blue-400">VAULT-CORE-500</span>
      </p>

      {/* Glitch Animation */}
      <style>{`
        .glitch {
          position: relative;
          color: #34d399;
        }
        .glitch::before,
        .glitch::after {
          content: '500';
          position: absolute;
          left: 0;
          top: 0;
          width: 100%;
          overflow: hidden;
          clip: rect(0, 900px, 0, 0);
        }
        .glitch::before {
          animation: glitchTop 2s infinite linear alternate-reverse;
          color: #00fff9;
        }
        .glitch::after {
          animation: glitchBottom 1.5s infinite linear alternate-reverse;
          color: #ff007f;
        }
        @keyframes glitchTop {
          0% { clip: rect(0, 9999px, 0, 0); transform: translate(0, 0); }
          10% { clip: rect(10px, 9999px, 85px, 0); transform: translate(-2px, -2px); }
          20% { clip: rect(85px, 9999px, 140px, 0); transform: translate(2px, 2px); }
          30% { clip: rect(0, 9999px, 0, 0); transform: translate(0, 0); }
          100% { clip: rect(0, 9999px, 0, 0); transform: translate(0, 0); }
        }
        @keyframes glitchBottom {
          0% { clip: rect(0, 9999px, 0, 0); transform: translate(0, 0); }
          15% { clip: rect(50px, 9999px, 100px, 0); transform: translate(2px, 2px); }
          25% { clip: rect(100px, 9999px, 150px, 0); transform: translate(-2px, -2px); }
          35% { clip: rect(0, 9999px, 0, 0); transform: translate(0, 0); }
          100% { clip: rect(0, 9999px, 0, 0); transform: translate(0, 0); }
        }
      `}</style>
    </div>
  );
}
