import { LearningPersistence } from "../persistence/session";
import { Balance } from "./Balance";
import { usePilot } from "./client";
import "./v2.css";

function ProfileBalance() {
  const { progress, pending } = usePilot();
  return (
    <div className="lv2 lv2-profile">
      <Balance xp={progress?.xp} pending={pending} />
    </div>
  );
}

export function ProfileXpV2() {
  return (
    <LearningPersistence>
      <ProfileBalance />
    </LearningPersistence>
  );
}
