import { CircleAlert, CircleCheck, Clock3, Hourglass, RotateCcw, Send } from "lucide-react";
import type { SubmissionState } from "./api";

export type Tone = "neutral" | "info" | "success" | "warning" | "danger";
export type Status = { label: string; tone: Tone; icon: typeof Clock3 };

/** One status vocabulary for students and teachers (docs/classroom/SPEC.md §4.6). */
export function workStatus(
  state: SubmissionState | null | undefined,
  options: {
    late?: boolean | undefined;
    missing?: boolean | undefined;
    teacher?: boolean | undefined;
  } = {},
): Status {
  if (state === "turned_in")
    return options.teacher
      ? { label: "Tekshirish kerak", tone: "info", icon: Hourglass }
      : {
          label: options.late ? "Kechikib topshirildi" : "Topshirildi",
          tone: options.late ? "warning" : "info",
          icon: Send,
        };
  if (state === "returned")
    return {
      label: options.teacher ? "Qaytarildi" : "Qayta ishlash kerak",
      tone: "warning",
      icon: RotateCcw,
    };
  if (state === "accepted") return { label: "Qabul qilindi", tone: "success", icon: CircleCheck };
  if (options.missing) return { label: "Topshirilmagan", tone: "danger", icon: CircleAlert };
  return {
    label: options.teacher ? "Berilgan" : "Bajarilishi kerak",
    tone: "neutral",
    icon: Clock3,
  };
}
