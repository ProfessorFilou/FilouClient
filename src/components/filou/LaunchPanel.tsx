import { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import { Icon } from "@iconify/react";
import { gsap } from "gsap";
import type { Profile } from "../../types/profile";
import { useProfileLaunch } from "../../hooks/useProfileLaunch";
import { useVersionSelectionStore } from "../../store/version-selection-store";
import { LaunchState } from "../../store/launch-state-store";
import { prefersReducedMotion } from "./pointer";

const QUICK_PROFILES = 3;

interface LaunchPanelProps {
  profiles: Profile[];
  selected: Profile | null;
  onSelect: (profile: Profile) => void;
}

const loaderName = (profile: Profile) =>
  profile.loader === "neoforge" ? "NeoForge" : profile.loader[0].toUpperCase() + profile.loader.slice(1);

export function LaunchPanel({ profiles, selected, onSelect }: LaunchPanelProps) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const panelRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const { selectedVersion, setSelectedVersion } = useVersionSelectionStore();

  useEffect(() => {
    if (selected && selectedVersion !== selected.id) setSelectedVersion(selected.id);
  }, [selected, selectedVersion, setSelectedVersion]);

  const { handleLaunch, isLaunching, statusMessage, launchState } = useProfileLaunch({
    profileId: selected?.id ?? "",
    onLaunchError: (error: string) => console.error("Launch error:", error),
  });

  useEffect(() => {
    if (prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.from(".launch-rise", { y: 26, opacity: 0, duration: 0.55, stagger: 0.07, ease: "power3.out", clearProps: "all" });
    }, panelRef);
    return () => ctx.revert();
  }, []);

  // Der Startknopf zieht sich leicht zur Maus.
  const pull = (event: React.PointerEvent<HTMLDivElement>) => {
    if (prefersReducedMotion()) return;
    const box = event.currentTarget.getBoundingClientRect();
    gsap.to(buttonRef.current, {
      x: (event.clientX - box.left - box.width / 2) * 0.1,
      y: (event.clientY - box.top - box.height / 2) * 0.18,
      duration: 0.3,
    });
  };
  const release = () => gsap.to(buttonRef.current, { x: 0, y: 0, duration: 0.7, ease: "elastic.out(1, .4)" });

  const failed = launchState === LaunchState.ERROR;
  const quick = [...profiles]
    .sort((a, b) => (b.last_played ?? "").localeCompare(a.last_played ?? ""))
    .slice(0, QUICK_PROFILES);

  return (
    <div ref={panelRef} className="w-full max-w-[30rem]">
      <h2 className="launch-rise filou-type text-[clamp(2.6rem,4.6vw,4.4rem)] [text-wrap:balance] break-words line-clamp-2 pb-2">
        {selected?.name ?? t("nav.play")}
      </h2>
      {selected && (
        <p className="launch-rise mt-3 font-minecraft text-sm text-white/75">
          Minecraft {selected.game_version}, {loaderName(selected)}
        </p>
      )}

      <div className="launch-rise mt-8 w-fit p-3 -m-3" onPointerMove={pull} onPointerLeave={release}>
        <button
          ref={buttonRef}
          type="button"
          disabled={!selected}
          onClick={() => void handleLaunch()}
          className={`filou-launch ${isLaunching ? "is-running" : ""}`}
        >
          <Icon icon={isLaunching ? "solar:stop-bold" : "solar:play-bold"} className="w-8 h-8 shrink-0" />
          <span>{isLaunching ? t("launch.cancel") : t("nav.play")}</span>
        </button>
      </div>
      <p
        role="status"
        className={`mt-5 min-h-[1.25rem] font-minecraft text-xs ${failed ? "text-red-300" : "text-white/75"}`}
      >
        {failed ? t("launch.failed_short") : statusMessage}
      </p>

      <div className="launch-rise mt-4 flex flex-wrap gap-2">
        {quick.map((profile) => (
          <button
            key={profile.id}
            type="button"
            aria-pressed={profile.id === selected?.id}
            disabled={isLaunching}
            onClick={() => onSelect(profile)}
            className="filou-chip"
          >
            <span className="block max-w-[9rem] truncate text-sm text-white">{profile.name}</span>
            <span className="block mt-1 text-[11px] text-white/70">{profile.game_version}</span>
          </button>
        ))}
        <button type="button" onClick={() => navigate("/profiles")} className="filou-chip flex items-center gap-2 text-sm text-white">
          <Icon icon="solar:user-id-bold" className="w-5 h-5" />
          {t("nav.profiles")}
        </button>
      </div>
    </div>
  );
}
