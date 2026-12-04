import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { ArrowRight, Check, Compass, MapPin, X } from "lucide-react";
import { Close as PopoverClose } from "@radix-ui/react-popover";
import { useId, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { useTranslation } from "@/lib/i18n";
import { contentCopy, loadLesson } from "./content/catalog";
import { journeyNodeKey, type JourneyTarget } from "./journey-model";
import { journeySymbolStrokes, type JourneySymbol } from "./journey-symbols";
import { lessonAssessments } from "./persistence/publication";

type NodeState = "available" | "verified" | "unknown" | "unavailable";

export function JourneyMedallion({ children }: { children: ReactNode }) {
  return (
    <span className="journey-medallion" aria-hidden="true">
      <span className="journey-medallion-base" />
      <span className="journey-medallion-face">{children}</span>
    </span>
  );
}

export function JourneyStamp({ symbol }: { symbol: JourneySymbol }) {
  return (
    <svg viewBox="-19 -19 38 38" width="31" height="31" aria-hidden="true">
      {journeySymbolStrokes[symbol].map((line, index) => (
        <polyline
          key={index}
          points={line.map(([x = 0, y = 0]) => `${x},${-y}`).join(" ")}
          fill="none"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ))}
    </svg>
  );
}

export function JourneyAction({ target }: { target: JourneyTarget }) {
  const { t } = useTranslation();
  return (
    <Button className="journey-action" asChild>
      <Link
        to="/learn/courses/$courseId/lessons/$lessonId"
        params={{ courseId: target.course.courseId, lessonId: target.lesson.id }}
        search={{ release: target.course.releaseId }}
        {...(target.activityId ? { hash: `verified-${target.activityId}` } : {})}
      >
        {target.action === "open"
          ? t("learning.openLesson")
          : t(`learning.journey.${target.action}`)}
        <ArrowRight size={17} aria-hidden="true" />
      </Link>
    </Button>
  );
}

export function JourneyLesson({
  target,
  moduleTitle,
  position,
  state,
  current,
  recommended,
  mobile,
  dark,
  symbol,
}: {
  target: JourneyTarget;
  moduleTitle: string;
  position: number;
  state: NodeState;
  current: boolean;
  recommended: boolean;
  mobile: boolean;
  dark: boolean;
  symbol: JourneySymbol;
}) {
  const { t, i18n, interfaceLanguage } = useTranslation();
  const theme = dark ? "app-dark" : "app-light";
  const title = contentCopy(target.lesson.title, interfaceLanguage);
  const titleId = useId();
  const contextId = useId();
  const status = t(`learning.journey.${state}`);
  const stamp = state === "verified" ? "check" : state === "unavailable" ? "lock" : symbol;
  const key = journeyNodeKey(target.course, target.lesson);
  const label = i18n.t("learning.journey.nodeLabel", { position, title, status });
  const trigger = (
    <button
      id={`journey-${key}`}
      type="button"
      className="journey-node"
      data-state-kind={state}
      data-recommended={recommended || undefined}
      data-current={current || undefined}
      data-journey-visual={key}
      data-surface={recommended ? "recommended" : state}
      data-symbol={stamp}
      aria-label={[
        label,
        ...(current ? [t("learning.expansion.current")] : []),
        ...(recommended ? [t("learning.journey.recommended")] : []),
      ].join(". ")}
      aria-current={current ? "step" : undefined}
    >
      <JourneyMedallion>
        <JourneyStamp symbol={stamp} />
      </JourneyMedallion>
      {(current || recommended) && (
        <span className="journey-node-marker" aria-hidden="true">
          {current ? <MapPin size={15} /> : <Compass size={15} />}
        </span>
      )}
    </button>
  );
  const content = <LessonPreview target={target} state={state} />;
  if (mobile) {
    return (
      <Sheet>
        <SheetTrigger asChild>{trigger}</SheetTrigger>
        <SheetContent
          side="bottom"
          className="journey-preview journey-preview-sheet"
          data-peer-theme={theme}
          closeLabel={t("learning.journey.closePreview")}
        >
          <span className="journey-sheet-grip" aria-hidden="true" />
          <SheetTitle className="journey-preview-title">{title}</SheetTitle>
          <SheetDescription className="journey-preview-context">{moduleTitle}</SheetDescription>
          {content}
        </SheetContent>
      </Sheet>
    );
  }
  return (
    <Popover>
      <PopoverTrigger asChild>{trigger}</PopoverTrigger>
      <PopoverContent
        className="journey-preview journey-preview-popover"
        data-peer-theme={theme}
        side="right"
        sideOffset={16}
        collisionPadding={16}
        aria-labelledby={titleId}
        aria-describedby={contextId}
      >
        <PopoverClose
          className="journey-preview-close"
          aria-label={t("learning.journey.closePreview")}
        >
          <X size={18} aria-hidden="true" />
        </PopoverClose>
        <h3 id={titleId} className="journey-preview-title">
          {title}
        </h3>
        <p id={contextId} className="journey-preview-context">
          {moduleTitle}
        </p>
        {content}
      </PopoverContent>
    </Popover>
  );
}

function LessonPreview({ target, state }: { target: JourneyTarget; state: NodeState }) {
  const { t, interfaceLanguage } = useTranslation();
  const revision = target.lesson.revisionId;
  const query = useQuery({
    queryKey: ["learning-content", revision],
    queryFn: () => loadLesson(revision),
    retry: false,
    staleTime: Infinity,
    enabled: state !== "unavailable",
  });
  const blocks = query.data?.locales[interfaceLanguage] ?? query.data?.locales["uz"] ?? [];
  const objective = blocks.find((block) => block.id === "objective-copy" && block.type === "text");
  const description = blocks.find((block) => block.id === "explanation" && block.type === "text");
  const checks = lessonAssessments(target.course.releaseId, revision, query.data?.assessment);
  return (
    <div className="journey-preview-body">
      <p className="journey-preview-status" data-verified={state === "verified" || undefined}>
        {state === "verified" && <Check size={16} aria-hidden="true" />}
        {t(`learning.journey.${state}`)}
      </p>
      {objective?.type === "text" && (
        <p>
          <strong>{objective.text}</strong>
        </p>
      )}
      {description?.type === "text" &&
        description.text !== (objective?.type === "text" && objective.text) && (
          <p className="journey-preview-summary">{description.text}</p>
        )}
      {state !== "unavailable" && (
        <>
          {query.data?.estimatedMinutes && (
            <p className="journey-preview-context">
              {t("learning.estimatedEffort")} {query.data.estimatedMinutes} {t("learning.minutes")}
            </p>
          )}
          {query.isPending && <p role="status">{t("learning.loadingLesson")}</p>}
          {query.isError && (
            <p role="status">
              {t("learning.contentError")}{" "}
              <Button variant="link" onClick={() => void query.refetch()}>
                {t("learning.retry")}
              </Button>
            </p>
          )}
          {(checks.length > 0 || !!query.data?.activities.size) && (
            <ul className="journey-activities" role="list">
              {!!query.data?.activities.size && <li>{t("learning.practice")}</li>}
              {checks.some((item) => item.required) && <li>{t("learning.progress.required")}</li>}
              {checks.some((item) => !item.required) && <li>{t("learning.progress.optional")}</li>}
            </ul>
          )}
          <JourneyAction target={target} />
        </>
      )}
    </div>
  );
}
