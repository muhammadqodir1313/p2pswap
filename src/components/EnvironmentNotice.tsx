import { FlaskConical } from "lucide-react";
import { emulatorSettings } from "@/lib/firebase";
import { useTranslation } from "@/lib/i18n";

/** Presentation only: SDK emulator configuration and authorization are untouched. */
export function EnvironmentNotice() {
  const { t } = useTranslation();
  if (!emulatorSettings) return null;
  return (
    <p className="peer-demo-notice">
      <FlaskConical size={13} aria-hidden />
      {t("ui1.localNotice")}
    </p>
  );
}
