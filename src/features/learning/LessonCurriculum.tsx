import { useState } from "react";
import { useLocation } from "@tanstack/react-router";
import { ListTree } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { useWorkspaceTheme } from "@/components/workspace/useWorkspaceTheme";
import { useTranslation } from "@/lib/i18n";
import type { CourseRelease } from "./content/schema";
import { Outline } from "./LearningCourse";

export function LessonCurriculum({
  course,
  lessonId,
}: {
  course: CourseRelease;
  lessonId: string;
}) {
  const { t } = useTranslation();
  const { dark } = useWorkspaceTheme();
  const path = useLocation({ select: (location) => location.pathname });
  const [openedFor, setOpenedFor] = useState<string>();
  const title = t("learning.outline");
  return (
    <>
      <aside className="learning-workspace-curriculum">
        <details open>
          <summary>{title}</summary>
          <Outline course={course} currentLessonId={lessonId} />
        </details>
      </aside>
      <div className="learning-curriculum-trigger">
        <Sheet
          open={openedFor === path}
          onOpenChange={(open) => setOpenedFor(open ? path : undefined)}
        >
          <SheetTrigger asChild>
            <Button variant="outline">
              <ListTree size={17} aria-hidden="true" /> {title}
            </Button>
          </SheetTrigger>
          <SheetContent
            side="bottom"
            data-peer-theme={dark ? "app-dark" : "app-light"}
            className="learning-curriculum-sheet"
            closeLabel={t("exchangeHome.closeMenu")}
          >
            <SheetTitle>{title}</SheetTitle>
            <SheetDescription>{t("learning.expansion.curriculumHint")}</SheetDescription>
            <Outline course={course} currentLessonId={lessonId} />
          </SheetContent>
        </Sheet>
      </div>
    </>
  );
}
