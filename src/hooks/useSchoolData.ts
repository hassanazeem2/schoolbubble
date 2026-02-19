import { useState, useCallback, useEffect } from "react";
import { AppScreen, CourseClass, UserProfile, StatDetailType } from "../types";
import { MOCK_CLASSES, MOCK_USER } from "../data/mockData";
import { simulateScrape } from "../utils";

declare global {
  interface Window {
    electronAPI?: {
      isElectron: boolean; platform: string;
      openUTSALogin: () => void;
      openUHLogin:   () => void;
      openD2LLogin:  () => void;
      startUTSAScrape: () => void;
      startUHScrape:   () => void;
      startD2LScrape:  () => void;
      cancelAllLogins: () => void;
      onUTSALoginDetected: (cb: () => void) => void;
      onUHLoginDetected:   (cb: () => void) => void;
      onD2LLoginDetected:  (cb: () => void) => void;
      onUTSAWindowClosed:  (cb: () => void) => void;
      onUHWindowClosed:    (cb: () => void) => void;
      onD2LWindowClosed:   (cb: () => void) => void;
      onScrapeProgress: (cb: (d: { msg: string; pct: number; platform?: string }) => void) => void;
      onDataReady:      (cb: (d: { user: UserProfile; classes: CourseClass[] }) => void) => void;
      onScrapeError:    (cb: (d: { message: string }) => void) => void;
      removeAllListeners: (ch: string) => void;
    };
  }
}

export type LoginMode =
  | "chooser"
  | "demo-loading"
  | "utsa-waiting"  | "utsa-scraping"
  | "uh-waiting"    | "uh-scraping"
  | "d2l-waiting"   | "d2l-scraping";

export function useSchoolData() {
  const [screen, setScreen]               = useState<AppScreen>("login");
  const [loginMode, setLoginMode]         = useState<LoginMode>("chooser");
  const [classes, setClasses]             = useState<CourseClass[]>([]);
  const [user, setUser]                   = useState<UserProfile | null>(null);
  const [loadingMsg, setLoadingMsg]       = useState("");
  const [loadingPct, setLoadingPct]       = useState(0);
  const [selectedClass, setSelectedClass] = useState<CourseClass | null>(null);
  const [statDetail, setStatDetail]       = useState<StatDetailType | null>(null);
  const [error, setError]                 = useState("");
  const [loginDetected, setLoginDetected] = useState(false);

  useEffect(() => {
    const api = window.electronAPI;
    if (!api) return;

    api.onUTSALoginDetected(() => setLoginDetected(true));
    api.onUHLoginDetected(  () => setLoginDetected(true));
    api.onD2LLoginDetected( () => setLoginDetected(true));

    api.onScrapeProgress(({ msg, pct, platform }) => {
      const mode: LoginMode =
        platform === "d2l"  ? "d2l-scraping"  :
        platform === "uh"   ? "uh-scraping"   :
        "utsa-scraping";
      setLoginMode(mode);
      setLoadingMsg(msg);
      setLoadingPct(pct);
    });

    api.onDataReady(({ user: u, classes: c }) => {
      setUser(u); setClasses(c); setScreen("dashboard");
      setLoginMode("chooser"); setLoginDetected(false);
    });

    api.onScrapeError(({ message }) => {
      setError(message); setScreen("login");
      setLoginMode("chooser"); setLoadingPct(0); setLoginDetected(false);
    });

    // If any window closes while we're still in "waiting" mode, go back to login
    const onWindowClose = () => {
      setLoginMode(m => {
        if (m.endsWith("-waiting")) {
          setScreen("login"); setLoadingPct(0); setLoginDetected(false);
          return "chooser";
        }
        return m;
      });
    };
    api.onUTSAWindowClosed(onWindowClose);
    api.onUHWindowClosed(onWindowClose);
    api.onD2LWindowClosed(onWindowClose);

    return () => {
      [
        "utsa-login-detected","uh-login-detected","d2l-login-detected",
        "utsa-window-closed","uh-window-closed","d2l-window-closed",
        "canvas-scrape-progress","canvas-data-ready","canvas-scrape-error",
      ].forEach(ch => api.removeAllListeners(ch));
    };
  }, []);

  // ── Login actions ──────────────────────────────────────────────────────────
  const loginDemo = useCallback(async () => {
    setError(""); setLoginMode("demo-loading"); setScreen("loading");
    await simulateScrape((msg, pct) => { setLoadingMsg(msg); setLoadingPct(pct); });
    setUser({ ...MOCK_USER, platform: "demo" });
    setClasses(MOCK_CLASSES); setScreen("dashboard"); setLoginMode("chooser");
  }, []);

  const loginUTSA = useCallback(() => {
    setError(""); setLoginDetected(false); setLoginMode("utsa-waiting"); setScreen("loading");
    setLoadingMsg("Sign in to UTSA Canvas in the browser window…"); setLoadingPct(5);
    window.electronAPI?.openUTSALogin();
  }, []);

  const loginUH = useCallback(() => {
    setError(""); setLoginDetected(false); setLoginMode("uh-waiting"); setScreen("loading");
    setLoadingMsg("Sign in to UH Canvas in the browser window…"); setLoadingPct(5);
    window.electronAPI?.openUHLogin();
  }, []);

  const loginD2L = useCallback(() => {
    setError(""); setLoginDetected(false); setLoginMode("d2l-waiting"); setScreen("loading");
    setLoadingMsg("Sign in to Lone Star D2L in the browser window…"); setLoadingPct(5);
    window.electronAPI?.openD2LLogin();
  }, []);

  const confirmLoggedIn = useCallback(() => {
    setLoginDetected(false);
    if (loginMode === "uh-waiting") {
      setLoginMode("uh-scraping"); setLoadingMsg("Syncing UH Canvas…"); setLoadingPct(8);
      window.electronAPI?.startUHScrape();
    } else if (loginMode === "d2l-waiting") {
      setLoginMode("d2l-scraping"); setLoadingMsg("Syncing D2L courses…"); setLoadingPct(8);
      window.electronAPI?.startD2LScrape();
    } else {
      setLoginMode("utsa-scraping"); setLoadingMsg("Syncing UTSA Canvas…"); setLoadingPct(8);
      window.electronAPI?.startUTSAScrape();
    }
  }, [loginMode]);

  const cancelLogin = useCallback(() => {
    window.electronAPI?.cancelAllLogins();
    setScreen("login"); setLoginMode("chooser"); setLoadingPct(0);
    setLoginDetected(false); setError("");
  }, []);

  // ── Navigation ─────────────────────────────────────────────────────────────
  const openClass  = useCallback((cls: CourseClass) => { setSelectedClass(cls); setScreen("classDetail"); }, []);
  const closeClass = useCallback(() => { setSelectedClass(null); setScreen("dashboard"); }, []);
  const openStat   = useCallback((t: StatDetailType) => { setStatDetail(t); setScreen("statDetail"); }, []);
  const closeStat  = useCallback(() => { setStatDetail(null); setScreen("dashboard"); }, []);
  const logout     = useCallback(() => {
    setClasses([]); setUser(null); setSelectedClass(null); setStatDetail(null);
    setLoadingMsg(""); setLoadingPct(0); setError(""); setLoginDetected(false);
    setScreen("login"); setLoginMode("chooser");
  }, []);

  return {
    screen, loginMode, loginDetected, classes, user,
    loadingMsg, loadingPct, selectedClass, statDetail, error,
    loginDemo, loginUTSA, loginUH, loginD2L,
    confirmLoggedIn, cancelLogin,
    openClass, closeClass, openStat, closeStat, logout,
    isElectron: !!window.electronAPI?.isElectron,
  };
}
