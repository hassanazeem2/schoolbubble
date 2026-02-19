import React from "react";
import { BlobBackground } from "./BlobBackground";

interface Props {
  message: string; percent: number; mode?: string;
  loginDetected?: boolean; onConfirmLoggedIn?: () => void; onCancel?: () => void;
}

const MODE_CONFIG: Record<string, { label: string; icon: string; accent: string }> = {
  "utsa-waiting":   { label: "Waiting for UTSA Login",  icon: "🎓", accent: "#f97316" },
  "utsa-scraping":  { label: "Syncing UTSA Canvas",      icon: "🎓", accent: "#f97316" },
  "uh-waiting":     { label: "Waiting for UH Login",     icon: "🏫", accent: "#ef4444" },
  "uh-scraping":    { label: "Syncing UH Canvas",         icon: "🏫", accent: "#ef4444" },
  "d2l-waiting":    { label: "Waiting for D2L Login",    icon: "📚", accent: "#06b6d4" },
  "d2l-scraping":   { label: "Syncing D2L Courses",       icon: "📚", accent: "#06b6d4" },
  "demo-loading":   { label: "Loading Demo",              icon: "✨", accent: "#a78bfa" },
};

export const LoadingScreen: React.FC<Props> = ({ message, percent, mode = "demo-loading", loginDetected = false, onConfirmLoggedIn, onCancel }) => {
  const cfg = MODE_CONFIG[mode] ?? MODE_CONFIG["demo-loading"];
  const isWaiting = mode.endsWith("-waiting");

  return (
    <div style={{ minHeight: "100vh", background: "var(--bg)", display: "flex", alignItems: "center", justifyContent: "center", position: "relative", overflow: "hidden" }}>
      <div className="fixed top-0 left-0 right-0 h-8 z-50" style={{ WebkitAppRegion: "drag" } as any} />
      <BlobBackground />

      <div style={{ position: "relative", zIndex: 1, textAlign: "center", maxWidth: 380, width: "100%", padding: "0 24px", animation: "popIn 0.5s cubic-bezier(0.22,1,0.36,1) both" }}>

        {/* Spinner */}
        <div style={{ display: "flex", justifyContent: "center", marginBottom: 28 }}>
          <div style={{ position: "relative", width: 76, height: 76 }}>
            <div style={{ position: "absolute", inset: 0, borderRadius: "50%", border: "3px solid rgba(255,255,255,0.05)" }} />
            <div style={{ position: "absolute", inset: 0, borderRadius: "50%", border: "3px solid transparent", borderTopColor: cfg.accent, animation: "rotate 1s linear infinite" }} />
            <div style={{ position: "absolute", inset: 11, borderRadius: "50%", border: "2px solid rgba(255,255,255,0.04)" }} />
            <div style={{ position: "absolute", inset: 11, borderRadius: "50%", border: "2px solid transparent", borderTopColor: `${cfg.accent}55`, animation: "rotateR 1.7s linear infinite" }} />
            <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "Fredoka One", color: cfg.accent, fontSize: "1.1rem" }}>
              {cfg.icon}
            </div>
          </div>
        </div>

        <h2 style={{ fontFamily: "Fredoka One", fontSize: "1.5rem", color: "var(--text)", marginBottom: 8, letterSpacing: "0.01em" }}>
          {cfg.label}
        </h2>
        <p style={{ fontSize: "0.82rem", fontWeight: 700, color: "var(--text3)", marginBottom: 26, lineHeight: 1.5 }}>{message}</p>

        {/* Progress bar (scraping only) */}
        {!isWaiting && (
          <div style={{ background: "rgba(255,255,255,0.05)", borderRadius: 999, height: 5, marginBottom: 26, overflow: "hidden" }}>
            <div style={{ height: "100%", borderRadius: 999, width: `${percent}%`, background: cfg.accent, transition: "width 0.5s ease", boxShadow: `0 0 12px ${cfg.accent}80` }} />
          </div>
        )}

        {/* Waiting dots + confirm button */}
        {isWaiting && (
          <>
            <div style={{ display: "flex", justifyContent: "center", gap: 9, marginBottom: 22 }}>
              {[0, 1, 2].map(i => (
                <div key={i} style={{ width: 9, height: 9, borderRadius: "50%", background: cfg.accent, animation: `pulse 1.4s ease-in-out ${i * 0.18}s infinite` }} />
              ))}
            </div>
            <button onClick={onConfirmLoggedIn}
              style={{
                width: "100%", padding: "14px", borderRadius: "1.1rem", cursor: "pointer",
                fontFamily: "Fredoka One", fontSize: "1rem", letterSpacing: "0.01em", marginBottom: 12,
                transition: "all 0.2s",
                background: loginDetected ? "rgba(74,222,128,0.1)" : "var(--card)",
                border: `1px solid ${loginDetected ? "rgba(74,222,128,0.3)" : cfg.accent + "28"}`,
                color: loginDetected ? "#4ade80" : cfg.accent,
                boxShadow: loginDetected ? "0 0 20px rgba(74,222,128,0.15)" : "none",
              }}>
              {loginDetected ? "✅ Login detected — Sync now!" : "✋ I'm Logged In — Sync My Classes"}
            </button>
          </>
        )}

        {onCancel && !mode.endsWith("-scraping") && (
          <button onClick={onCancel} style={{ fontSize: "0.75rem", fontWeight: 700, color: "var(--text3)", cursor: "pointer", background: "none", border: "none", marginTop: 8 }}>
            ✕ Cancel
          </button>
        )}
      </div>
    </div>
  );
};
