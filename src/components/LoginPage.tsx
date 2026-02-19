import React from "react";
import { BlobBackground } from "./BlobBackground";

interface Props {
  onLoginDemo: () => void;
  onLoginUTSA: () => void;
  onLoginUH:   () => void;
  onLoginD2L:  () => void;
  error: string;
  isElectron: boolean;
}

export const LoginPage: React.FC<Props> = ({ onLoginDemo, onLoginUTSA, onLoginUH, onLoginD2L, error, isElectron }) => (
  <div style={{ minHeight: "100vh", background: "var(--bg)", display: "flex", alignItems: "center", justifyContent: "center", position: "relative", overflow: "hidden" }}>
    <div className="fixed top-0 left-0 right-0 h-8 z-50" style={{ WebkitAppRegion: "drag" } as any} />
    <BlobBackground />

    <div style={{ position: "relative", zIndex: 1, width: "100%", maxWidth: 420, padding: "0 24px", animation: "popIn 0.55s cubic-bezier(0.22,1,0.36,1) both" }}>

      {/* Logo */}
      <div style={{ textAlign: "center", marginBottom: 32 }}>
        <div style={{ fontSize: "2.8rem", display: "inline-block", animation: "float 4s ease-in-out infinite", marginBottom: 10 }}>🫧</div>
        <h1 style={{ fontFamily: "Fredoka One", fontSize: "2.1rem", color: "var(--text)", margin: "0 0 6px", letterSpacing: "0.01em" }}>SchoolBubble</h1>
        <p style={{ color: "var(--text3)", fontSize: "0.72rem", fontWeight: 700, letterSpacing: "0.07em", textTransform: "uppercase" }}>Your Academic Command Center</p>
      </div>

      {/* Canvas schools */}
      <Label text="Canvas" />
      <div style={{ display: "flex", flexDirection: "column", gap: 9, marginBottom: 10 }}>
        <LoginButton
          onClick={onLoginUTSA} disabled={!isElectron}
          icon={<Abbr text="UTSA" color="#f97316" />}
          iconBg="rgba(249,115,22,0.1)" iconBorder="rgba(249,115,22,0.22)"
          accent="#f97316" label="UTSA Canvas" sub="University of Texas San Antonio" live={isElectron} />
        <LoginButton
          onClick={onLoginUH} disabled={!isElectron}
          icon={<Abbr text="UH" color="#dc2626" />}
          iconBg="rgba(220,38,38,0.1)" iconBorder="rgba(220,38,38,0.22)"
          accent="#ef4444" label="UH Canvas" sub="University of Houston" live={isElectron} />
      </div>

      {/* D2L */}
      <Label text="D2L Brightspace" />
      <div style={{ marginBottom: 14 }}>
        <LoginButton
          onClick={onLoginD2L} disabled={!isElectron}
          icon={<Abbr text="D2L" color="#06b6d4" />}
          iconBg="rgba(6,182,212,0.1)" iconBorder="rgba(6,182,212,0.22)"
          accent="#06b6d4" label="Lone Star D2L" sub="Lone Star College" live={isElectron} />
      </div>

      <Divider />

      <LoginButton
        onClick={onLoginDemo} disabled={false}
        icon={<span style={{ fontSize: "1.1rem" }}>✨</span>}
        iconBg="rgba(139,92,246,0.1)" iconBorder="rgba(139,92,246,0.22)"
        accent="#a78bfa" label="Demo Mode" sub="Explore with sample data" />

      {error && (
        <div style={{ marginTop: 12, padding: "10px 14px", borderRadius: "0.9rem", background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.2)" }}>
          <span style={{ color: "#f87171", fontSize: "0.78rem", fontWeight: 700 }}>⚠ {error}</span>
        </div>
      )}

      <p style={{ color: "var(--text3)", fontSize: "0.67rem", fontWeight: 700, textAlign: "center", marginTop: 20 }}>
        🔒 Credentials never leave your device
      </p>
    </div>
  </div>
);

/* ── Sub-components ─────────────────────────────────────────────────────────── */

const Label: React.FC<{ text: string }> = ({ text }) => (
  <p style={{ color: "var(--text3)", fontSize: "0.65rem", fontWeight: 800, letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: 8 }}>
    {text}
  </p>
);

const Divider = () => (
  <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 14 }}>
    <div style={{ flex: 1, height: 1, background: "var(--border)" }} />
    <span style={{ color: "var(--text3)", fontSize: "0.68rem", fontWeight: 700 }}>or</span>
    <div style={{ flex: 1, height: 1, background: "var(--border)" }} />
  </div>
);

const Abbr: React.FC<{ text: string; color: string }> = ({ text, color }) => (
  <span style={{ fontWeight: 900, fontSize: text.length > 3 ? "0.6rem" : "0.68rem", color, letterSpacing: "0.03em" }}>{text}</span>
);

const LoginButton: React.FC<{
  onClick: () => void; disabled: boolean;
  icon: React.ReactNode; iconBg: string; iconBorder: string;
  accent: string; label: string; sub: string; live?: boolean;
}> = ({ onClick, disabled, icon, iconBg, iconBorder, accent, label, sub, live }) => {
  const [hov, setHov] = React.useState(false);
  return (
    <button onClick={onClick} disabled={disabled}
      onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)}
      style={{
        width: "100%", padding: "13px 15px", borderRadius: "1.1rem",
        display: "flex", alignItems: "center", gap: 13, cursor: disabled ? "not-allowed" : "pointer",
        background: hov && !disabled ? `${accent}0d` : "var(--card)",
        border: `1px solid ${hov && !disabled ? accent + "35" : "var(--border)"}`,
        transition: "all 0.2s cubic-bezier(0.22,1,0.36,1)",
        opacity: disabled ? 0.38 : 1,
        transform: hov && !disabled ? "translateY(-2px)" : "none",
        boxShadow: hov && !disabled ? `0 10px 28px ${accent}15` : "none",
      }}>
      <div style={{
        width: 40, height: 40, borderRadius: "0.75rem", flexShrink: 0,
        background: iconBg, border: `1px solid ${iconBorder}`,
        display: "flex", alignItems: "center", justifyContent: "center",
      }}>
        {icon}
      </div>
      <div style={{ textAlign: "left", flex: 1 }}>
        <div style={{ fontFamily: "Fredoka One", fontSize: "1rem", color: "var(--text)", letterSpacing: "0.01em" }}>{label}</div>
        <div style={{ fontSize: "0.7rem", fontWeight: 700, color: "var(--text3)", marginTop: 1 }}>{sub}</div>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 7 }}>
        {live && <div style={{ width: 6, height: 6, borderRadius: "50%", background: "#4ade80", boxShadow: "0 0 8px #4ade80", animation: "pulse 2.5s infinite" }} />}
        <span style={{ color: "var(--text3)", fontSize: "1rem" }}>›</span>
      </div>
    </button>
  );
};
