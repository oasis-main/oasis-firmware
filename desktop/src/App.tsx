import { useEffect, useState } from "react";
import { api, isDesktop, type AppInfo, type DetectedPort } from "./api";
import { AssistantPanel } from "./components/AssistantPanel";
import { Hardware } from "./views/Hardware";
import { Design } from "./views/Design";
import { Devices } from "./views/Devices";
import { Flash } from "./views/Flash";
import { Simulate } from "./views/Simulate";
import { Activity } from "./views/Activity";
import icon from "../app-icon.svg";

export type ViewId = "hardware" | "design" | "simulate" | "devices" | "flash" | "activity";
type Theme = "paper" | "carbon";

const NAV: { group: string; items: { id: ViewId; idx: string; label: string }[] }[] = [
  {
    group: "Build",
    items: [
      { id: "design", idx: "01", label: "Design" },
      { id: "simulate", idx: "02", label: "Simulate" },
      { id: "flash", idx: "03", label: "Flash" },
    ],
  },
  {
    group: "Reach",
    items: [
      { id: "hardware", idx: "04", label: "Hardware" },
      { id: "devices", idx: "05", label: "Owned devices" },
    ],
  },
  {
    group: "Record",
    items: [{ id: "activity", idx: "06", label: "Activity log" }],
  },
];

function initialTheme(): Theme {
  try {
    const saved = localStorage.getItem("ox-studio-theme");
    if (saved === "paper" || saved === "carbon") return saved;
  } catch {
    // ignore storage errors
  }
  const attr = document.documentElement.getAttribute("data-theme");
  return attr === "paper" ? "paper" : "carbon";
}

export function App() {
  const [view, setView] = useState<ViewId>("hardware");
  const [info, setInfo] = useState<AppInfo | null>(null);
  const [theme, setTheme] = useState<Theme>(initialTheme);
  // A port picked on the Hardware page carries over to the Flash page.
  const [flashPort, setFlashPort] = useState<DetectedPort | null>(null);

  useEffect(() => {
    api.appInfo().then(setInfo, () => setInfo(null));
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    try {
      localStorage.setItem("ox-studio-theme", theme);
    } catch {
      // ignore storage errors
    }
  }, [theme]);

  const toggleTheme = () => setTheme((prev) => (prev === "paper" ? "carbon" : "paper"));

  const toFlash = (p: DetectedPort) => {
    setFlashPort(p);
    setView("flash");
  };

  return (
    <div className="app">
      <header className="topbar">
        <span className="brand">
          <img src={icon} alt="" />
          <span>O-X Studio</span>
          <span className="brand-sub">Oasis-Firmware</span>
        </span>
        <span className="badge teal">[v{info?.version ?? "…"}]</span>
        {!isDesktop && (
          <span className="badge warn" title="No desktop back end. The app shows sample data.">
            [PREVIEW]
          </span>
        )}
        <span className="spacer" />
        {info && isDesktop && (
          <span className="mono muted">
            {info.os} · {info.arch}
          </span>
        )}
        <button
          type="button"
          className="theme-key"
          onClick={toggleTheme}
          title={`Switch to ${theme === "paper" ? "Drafting Carbon (dark)" : "Paper (light)"} theme`}
        >
          [{theme === "paper" ? "PAPER" : "CARBON"}]
        </button>
      </header>
      <div className="workspace">
        <nav className="nav" aria-label="Views">
          {NAV.map((g) => (
            <div key={g.group}>
              <div className="group">{g.group}</div>
              {g.items.map((it) => (
                <button
                  key={it.id}
                  type="button"
                  className={view === it.id ? "active" : ""}
                  onClick={() => setView(it.id)}
                >
                  <span className="nav-idx">{it.idx}</span>
                  <span>{it.label}</span>
                </button>
              ))}
            </div>
          ))}
        </nav>
        <main className="view">
          {view === "hardware" && <Hardware onFlash={toFlash} onAdd={() => setView("devices")} />}
          {view === "design" && <Design info={info} />}
          {view === "simulate" && <Simulate />}
          {view === "devices" && <Devices />}
          {view === "flash" && <Flash port={flashPort} />}
          {view === "activity" && <Activity info={info} />}
        </main>
        <AssistantPanel />
      </div>
    </div>
  );
}
