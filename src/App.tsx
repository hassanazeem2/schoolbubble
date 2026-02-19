import React from "react";
import { useSchoolData } from "./hooks/useSchoolData";
import { LoginPage } from "./components/LoginPage";
import { LoadingScreen } from "./components/LoadingScreen";
import { Dashboard } from "./pages/Dashboard";
import { ClassDetail } from "./components/ClassDetail";
import { StatDetail } from "./components/StatDetail";

function App() {
  const {
    screen, loginMode, loginDetected,
    classes, user, loadingMsg, loadingPct,
    selectedClass, statDetail, error,
    loginDemo, loginUTSA, loginUH, loginD2L,
    confirmLoggedIn, cancelLogin,
    openClass, closeClass, openStat, closeStat, logout,
    isElectron,
  } = useSchoolData();

  if (screen === "login")
    return (
      <LoginPage
        onLoginDemo={loginDemo} onLoginUTSA={loginUTSA}
        onLoginUH={loginUH} onLoginD2L={loginD2L}
        error={error} isElectron={isElectron}
      />
    );

  if (screen === "loading")
    return (
      <LoadingScreen
        message={loadingMsg} percent={loadingPct} mode={loginMode}
        loginDetected={loginDetected}
        onConfirmLoggedIn={loginMode.endsWith("-waiting") ? confirmLoggedIn : undefined}
        onCancel={!loginMode.endsWith("-scraping") ? cancelLogin : undefined}
      />
    );

  if (screen === "classDetail" && selectedClass)
    return <ClassDetail cls={selectedClass} onBack={closeClass} />;

  if (screen === "statDetail" && statDetail)
    return (
      <StatDetail
        type={statDetail} classes={classes} onBack={closeStat}
        onGoToCourse={(cls: any) => { closeStat(); setTimeout(() => openClass(cls), 50); }}
      />
    );

  if (screen === "dashboard" && user)
    return (
      <Dashboard
        classes={classes} user={user}
        onSelectClass={openClass} onOpenStat={openStat} onLogout={logout}
      />
    );

  return null;
}
export default App;
