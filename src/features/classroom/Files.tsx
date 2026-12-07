import { useMutation } from "@tanstack/react-query";
import { Download, Paperclip, X } from "lucide-react";
import { useId, useRef, useState, type ChangeEvent } from "react";
import { Button } from "@/components/ui/button";
import { classroomMessage, useClassroomApi, type FilePurpose, type FileSummary } from "./api";
import { Notice } from "./ClassroomUI";
import { formatSize } from "./tabs";

/** Same limits as the server (functions/src/classroom/policy.ts `filePolicy`). */
const maxBytes = 3 * 1024 * 1024;
const perItem = 3;
const accept =
  ".pdf,.png,.jpg,.jpeg,.webp,.docx,.xlsx,.pptx,.txt,.md,.csv,.json,.py,.js,.html,.css,.sql";

function readBase64(file: File) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const url = String(reader.result);
      resolve(url.slice(url.indexOf(",") + 1));
    };
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

/**
 * Attached files are only ever downloaded, never opened or rendered in the app: the bytes come
 * back as base64 and are saved with a generic type, so a browser cannot run an uploaded page.
 */
export function AttachmentList({
  classId,
  files,
  label = "Biriktirilgan fayllar",
}: {
  classId: string;
  files: FileSummary[];
  label?: string;
}) {
  const api = useClassroomApi();
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<unknown>(null);
  if (!api || files.length === 0) return null;
  const save = async (file: FileSummary) => {
    setBusy(file.fileId);
    setError(null);
    try {
      const result = await api.download(classId, file.fileId);
      const binary = atob(result.data);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
      const url = URL.createObjectURL(new Blob([bytes], { type: "application/octet-stream" }));
      const link = document.createElement("a");
      link.href = url;
      link.download = result.name;
      link.rel = "noopener";
      document.body.append(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (err) {
      setError(err);
    } finally {
      setBusy(null);
    }
  };
  return (
    <section className="cls-files" aria-label={label}>
      <h3 className="text-sm font-semibold">{label}</h3>
      <ul>
        {files.map((file) => (
          <li key={file.fileId}>
            <Paperclip className="size-4 shrink-0" aria-hidden />
            <span className="cls-file-name">{file.name}</span>
            <span className="cls-meta">
              {file.label} · {formatSize(file.size)}
            </span>
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={busy === file.fileId}
              onClick={() => void save(file)}
              aria-label={`${file.name} faylini yuklab olish`}
            >
              <Download className="size-4" aria-hidden />
              {busy === file.fileId ? "Yuklanmoqda…" : "Yuklab olish"}
            </Button>
          </li>
        ))}
      </ul>
      {error !== null && <Notice>{classroomMessage(error)}</Notice>}
    </section>
  );
}

/** Upload up to three files for one item; the parent saves the list with the item. */
export function AttachmentPicker({
  classId,
  purpose,
  assignmentId,
  files,
  onChange,
  disabled,
}: {
  classId: string;
  purpose: FilePurpose;
  assignmentId?: string;
  files: FileSummary[];
  onChange: (files: FileSummary[]) => void;
  disabled?: boolean;
}) {
  const api = useClassroomApi();
  const inputId = useId();
  const input = useRef<HTMLInputElement>(null);
  const fresh = useRef(new Set<string>());
  const [tooBig, setTooBig] = useState(false);
  const upload = useMutation({
    mutationFn: async (file: File) => {
      if (!api) throw new Error("disabled");
      const data = await readBase64(file);
      return api.upload({
        classId,
        purpose,
        ...(assignmentId ? { assignmentId } : {}),
        name: file.name,
        data,
      });
    },
    onSuccess: (summary) => {
      fresh.current.add(summary.fileId);
      onChange([...files, summary]);
    },
  });
  if (!api) return null;
  const pick = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setTooBig(file.size > maxBytes);
    if (file.size > maxBytes) return;
    upload.mutate(file);
  };
  const remove = (file: FileSummary) => {
    onChange(files.filter((f) => f.fileId !== file.fileId));
    // A file uploaded here and never saved is discarded now; saved ones are unlinked on save.
    if (fresh.current.delete(file.fileId))
      void api.discardFile(classId, file.fileId).catch(() => {});
  };
  const full = files.length >= perItem;
  return (
    <div className="cls-field">
      <span className="text-sm font-medium" id={`${inputId}-label`}>
        Fayllar (ixtiyoriy)
      </span>
      {files.length > 0 && (
        <ul className="cls-files" aria-labelledby={`${inputId}-label`}>
          {files.map((file) => (
            <li key={file.fileId}>
              <Paperclip className="size-4 shrink-0" aria-hidden />
              <span className="cls-file-name">{file.name}</span>
              <span className="cls-meta">{formatSize(file.size)}</span>
              <Button
                type="button"
                size="sm"
                variant="ghost"
                disabled={disabled}
                onClick={() => remove(file)}
                aria-label={`${file.name} faylini olib tashlash`}
              >
                <X className="size-4" aria-hidden />
              </Button>
            </li>
          ))}
        </ul>
      )}
      <input
        ref={input}
        id={inputId}
        type="file"
        accept={accept}
        className="sr-only"
        onChange={pick}
        disabled={disabled || full || upload.isPending}
        aria-describedby={`${inputId}-help`}
      />
      <div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={disabled || full || upload.isPending}
          onClick={() => input.current?.click()}
        >
          <Paperclip className="size-4" aria-hidden />
          {upload.isPending ? "Yuklanmoqda…" : "Fayl biriktirish"}
        </Button>
      </div>
      <small id={`${inputId}-help`} className="cls-meta">
        PDF, rasm, Word, Excel, PowerPoint yoki matn/kod fayli · har biri 3 MB gacha · eng ko‘pi{" "}
        {perItem} ta. Fayllar faqat yuklab olinadi, ilovada ochilmaydi.
      </small>
      {tooBig && <Notice>{classroomMessage({ details: { reason: "file_size" } })}</Notice>}
      {upload.isError && <Notice>{classroomMessage(upload.error)}</Notice>}
    </div>
  );
}
