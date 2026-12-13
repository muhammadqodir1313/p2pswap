import { useEffect, useState, type ReactNode } from "react";
import { useTranslation } from "@/lib/i18n";
import { PeerLightStream } from "@/components/landing/PeerLightStream";
import { workflowCopy } from "@/components/landing/copy";
import "../ui-refinement.css";
import "./auth.css";
import { Search, MessagesSquare, ArrowUpRight } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { EnvironmentNotice } from "../EnvironmentNotice";
import { BrandMark } from "../BrandMark";

/** Background owns its animation state; children retain their form identity. */
export function AuthLayout({ children }: { children: ReactNode }) {
  const { language, t } = useTranslation();
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  const labels = workflowCopy[ready ? language : "uz"];
  return (
    <div
      data-peer-theme="auth-dark"
      className="peer-auth peer-atmosphere flex min-h-screen items-center justify-center px-4 py-12"
    >
      <PeerLightStream pauseLabel={labels.pause} playLabel={labels.play} />
      <div className="peer-auth-frame">
        <aside className="peer-auth-story">
          <Link to="/" className="peer-auth-brand">
            <BrandMark size={30} />
            PeerSwap
          </Link>
          <p className="ui-eyebrow">{t("ui1.authEyebrow")}</p>
          <h2>
            {t("ui1.authTitle")}
            <br />
            <em>{t("ui1.authAccent")}</em>
          </h2>
          <p className="peer-auth-intro">{t("ui1.authBody")}</p>
          <ol className="peer-auth-steps">
            {[
              { Icon: Search, text: t("ui1.stepFind") },
              { Icon: ArrowUpRight, text: t("ui1.stepRequest") },
              { Icon: MessagesSquare, text: t("ui1.stepChat") },
            ].map(({ Icon, text }, i) => (
              <li key={text}>
                <span aria-hidden>
                  <Icon size={20} />
                </span>
                <b>{text}</b>
                <small aria-hidden>0{i + 1}</small>
              </li>
            ))}
          </ol>
        </aside>
        <div className="peer-auth-form">
          {children}
          <EnvironmentNotice />
        </div>
      </div>
    </div>
  );
}
