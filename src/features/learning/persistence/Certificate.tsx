import type { CSSProperties } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { Award, Lock, Printer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/lib/i18n";
import { fetchProfile, fullName } from "@/lib/peerswap";
import { catalog, contentCopy } from "../content/catalog";
import { certificateDate, certificateState } from "./certificate-state";
import { useCourseEnrollment, useLearningScope } from "./scope";

// The landing page's light strands as two corner fans that keep clear of the text; drawn once.
const corner = Array.from({ length: 10 }, (_, i) => ({
  i,
  d: `M ${70 + i * 17} 760 C ${70 + i * 15} ${590 - i * 8}, ${20 + i * 6} ${520 - i * 6}, -40 ${500 - i * 15}`,
  style: { "--strand-delay": `${i * 0.08}s` } as CSSProperties,
}));

function CertificateArt() {
  return (
    <svg
      className="learning-certificate-art"
      viewBox="0 0 1440 720"
      preserveAspectRatio="none"
      fill="none"
      stroke="#C6F432"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <radialGradient id="certificate-glow">
          <stop stopColor="#C6F432" stopOpacity=".16" />
          <stop offset="1" stopColor="#C6F432" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx="0" cy="720" rx="420" ry="300" fill="url(#certificate-glow)" stroke="none" />
      <ellipse cx="1440" cy="0" rx="420" ry="300" fill="url(#certificate-glow)" stroke="none" />
      {[0, 1].map((fan) => (
        <g key={fan} transform={fan ? "rotate(180 720 360)" : undefined}>
          {corner.map(({ i, d, style }) => (
            <path
              key={i}
              className="learning-certificate-strand"
              style={style}
              d={d}
              pathLength="1000"
              strokeWidth={i % 3 === 0 ? "1.3" : ".7"}
              strokeOpacity={i % 3 === 0 ? ".55" : ".28"}
              vectorEffect="non-scaling-stroke"
            />
          ))}
        </g>
      ))}
    </svg>
  );
}

function CertificateSeal() {
  return (
    <span className="learning-certificate-seal">
      <svg viewBox="0 0 160 160" fill="none" aria-hidden="true" focusable="false">
        <circle cx="80" cy="80" r="74" />
        <path
          className="learning-certificate-orbit"
          pathLength="1000"
          d="M14 80C14 30 146 30 146 80S14 130 14 80"
        />
        <circle className="learning-certificate-node" cx="14" cy="80" r="4" />
        <circle className="learning-certificate-node" cx="146" cy="80" r="4" />
      </svg>
      <Award aria-hidden="true" />
    </span>
  );
}

export function CourseCertificate({ release }: { release: string }) {
  const { t, i18n, interfaceLanguage } = useTranslation();
  const scope = useLearningScope();
  const enrollment = useCourseEnrollment(release);
  const profile = useQuery({
    queryKey: ["certificate-profile", scope?.uid],
    queryFn: () => fetchProfile(scope!.uid),
    enabled: Boolean(scope),
  });
  const course = catalog.success
    ? catalog.data.courses.find((entry) => entry.releaseId === release)
    : undefined;
  if (!scope || !course) return <p role="status">{t("learning.certificate.unavailable")}</p>;
  if (enrollment.isPending || profile.isPending)
    return <p role="status">{t("learning.certificate.loading")}</p>;
  if (enrollment.isError || profile.isError)
    return <p role="alert">{t("learning.certificate.unavailable")}</p>;
  const state = certificateState(enrollment.data, profile.data?.plan);
  const title = contentCopy(course.title, interfaceLanguage);
  const back = (
    <Button variant="outline" asChild>
      <Link to="/learn/courses/$courseId" params={{ courseId: course.courseId }}>
        {t("learning.certificate.back")}
      </Link>
    </Button>
  );
  if (state === "incomplete")
    return (
      <section className="learning-panel learning-certificate-note">
        <p role="status">{t("learning.certificate.incomplete")}</p>
        {back}
      </section>
    );
  if (state === "locked")
    return (
      <section className="learning-panel learning-certificate-note">
        <Lock aria-hidden="true" />
        <h1>{t("learning.certificate.lockedTitle")}</h1>
        <p>{i18n.t("learning.certificate.lockedBody", { course: title })}</p>
        <div className="learning-certificate-actions">
          <Button asChild>
            <Link to="/subscription">{t("learning.certificate.upgrade")}</Link>
          </Button>
          {back}
        </div>
      </section>
    );
  const completed = enrollment.data!.completedAt!.toDate();
  return (
    <>
      <article className="learning-certificate" aria-labelledby="certificate-heading">
        <CertificateArt />
        <CertificateSeal />
        <p className="learning-certificate-kicker">PeerSwap</p>
        <h1 id="certificate-heading">{t("learning.certificate.heading")}</h1>
        <p>{t("learning.certificate.presented")}</p>
        <p className="learning-certificate-name">{fullName(profile.data!)}</p>
        <p>{t("learning.certificate.completed")}</p>
        <p className="learning-certificate-course">{title}</p>
        <p>{certificateDate(completed, interfaceLanguage)}</p>
        <p className="learning-certificate-fine">{t("learning.certificate.scope")}</p>
      </article>
      <div className="learning-certificate-actions">
        <Button onClick={() => window.print()}>
          <Printer aria-hidden="true" />
          {t("learning.certificate.print")}
        </Button>
        {back}
      </div>
    </>
  );
}
