import { useEffect } from "react";
import { PLAY_RIG_OUTLINE, PlayerRig } from "../launcher/PlayerRig";
import { accountDisplayName } from "../../lib/account";
import { ErrorMessage } from "../ui/ErrorMessage";
import { LaunchPanel } from "../filou/LaunchPanel";
import { PlayRetroGrid } from "../effects/PlayRetroGrid";
import { useMinecraftAuthStore } from "../../store/minecraft-auth-store";
import { useProfileStore } from "../../store/profile-store";
import { setDiscordState } from "../../utils/discordRpc";
import { useTranslation } from "react-i18next";

export function PlayTab() {
  const { t } = useTranslation();
  const { profiles, selectedProfile, loading, error, setSelectedProfile } = useProfileStore();
  const { activeAccount } = useMinecraftAuthStore();

  useEffect(() => { setDiscordState("Idling"); }, []);

  useEffect(() => {
    if (!selectedProfile && profiles.length > 0) setSelectedProfile(profiles[0]);
  }, [selectedProfile, profiles, setSelectedProfile]);

  return (
    <div className="h-full relative">
      <PlayRetroGrid className="absolute inset-0 pointer-events-none" />
      <div className="relative z-10 h-full grid grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] items-center gap-6 px-[clamp(2rem,5vw,5rem)]">
        <div>
          {error && !loading && <ErrorMessage message={error || t("common.unknown_error")} />}
          <LaunchPanel profiles={profiles} selected={selectedProfile} onSelect={setSelectedProfile} />
        </div>
        <div className="relative flex justify-center">
          <PlayerRig
            playerName={activeAccount ? accountDisplayName(activeAccount) : undefined}
            outline={PLAY_RIG_OUTLINE}
          />
        </div>
      </div>
    </div>
  );
}
