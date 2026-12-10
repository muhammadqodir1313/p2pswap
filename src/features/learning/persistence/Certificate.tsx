import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { Award, Lock, Printer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/lib/i18n";
import { fetchProfile, fullName } from "@/lib/peerswap";
import { catalog, contentCopy } from "../content/catalog";
import { certificateDate, certificateState } from "./certificate-state";
import { useCourseEnrollment, useLearningScope } from "./scope";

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
        <Award className="learning-certificate-mark" aria-hidden="true" />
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
