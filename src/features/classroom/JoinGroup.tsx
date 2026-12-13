import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PageHeading } from "@/components/workspace/PageHeading";
import { classroomMessage, useClassroomApi } from "./api";
import { Notice } from "./ClassroomUI";

/** Spec §4.2: code → preview with what the teacher will see → consent → join. */
export function JoinGroup({ initialCode = "" }: { initialCode?: string }) {
  const api = useClassroomApi();
  const navigate = useNavigate();
  const client = useQueryClient();
  const [code, setCode] = useState(initialCode);
  const [displayName, setDisplayName] = useState("");
  const [birthYear, setBirthYear] = useState("");
  const [consent, setConsent] = useState(false);
  const preview = useMutation({ mutationFn: () => api!.preview(code) });
  const join = useMutation({
    mutationFn: () =>
      api!.join({
        code,
        consent,
        ...(displayName.trim() ? { displayName: displayName.trim() } : {}),
        ...(birthYear ? { birthYear: Number(birthYear) } : {}),
      }),
    onSuccess: async ({ classId }) => {
      await client.invalidateQueries({ queryKey: ["classroom"] });
      navigate({ to: "/groups/$classId", params: { classId } });
    },
  });
  if (!api) return <Notice>Guruhlar bu muhitda yoqilmagan.</Notice>;
  const found = preview.data;
  const asTeacher = found?.joinAs === "coteacher";
  const lookUp = (event: FormEvent) => {
    event.preventDefault();
    join.reset();
    preview.mutate();
  };
  const confirm = (event: FormEvent) => {
    event.preventDefault();
    join.mutate();
  };

  return (
    <div className="cls">
      <PageHeading
        eyebrow="Guruhlar"
        title="Guruhga qo‘shilish"
        description="Ustozingiz bergan 8 belgili kodni kiriting."
      />
      <form className="cls-panel cls-form" onSubmit={lookUp} aria-label="Kodni tekshirish">
        <div className="cls-field">
          <Label htmlFor="cls-code">Guruh kodi</Label>
          <Input
            id="cls-code"
            autoComplete="off"
            autoCapitalize="characters"
            spellCheck={false}
            maxLength={12}
            className="font-mono text-lg tracking-[0.2em] uppercase"
            value={code}
            onChange={(e) => {
              setCode(e.target.value);
              preview.reset();
            }}
            aria-describedby="cls-code-help"
          />
          <small id="cls-code-help">Masalan: ABCD2345. Katta-kichik harf farqi yo‘q.</small>
        </div>
        {preview.isError && <Notice>{classroomMessage(preview.error)}</Notice>}
        <div>
          <Button type="submit" disabled={code.trim().length < 8 || preview.isPending}>
            {preview.isPending ? "Tekshirilmoqda…" : "Davom etish"}
          </Button>
        </div>
      </form>

      {found && (
        <form className="cls-panel cls-form" onSubmit={confirm} aria-labelledby="cls-join-title">
          <h2 id="cls-join-title">{found.title}</h2>
          <p className="cls-meta">Ustoz: {found.teacherName}</p>
          {asTeacher && (
            <Notice tone="info">
              Bu yordamchi ustoz taklif kodi. Siz guruhga ustoz sifatida qo‘shilasiz: topshiriq
              berasiz, ishlarni tekshirasiz va baholaysiz.
            </Notice>
          )}
          {found.membership === "active" || found.membership === "pending" ? (
            <Notice tone="info">
              Siz bu guruhdasiz.{" "}
              <Button
                variant="link"
                className="p-0 h-auto"
                type="button"
                onClick={() =>
                  navigate({ to: "/groups/$classId", params: { classId: found.classId } })
                }
              >
                Guruhni ochish
              </Button>
            </Notice>
          ) : (
            <>
              <div className="cls-form-row">
                <div className="cls-field">
                  <Label htmlFor="cls-name">Guruhdagi ismingiz</Label>
                  <Input
                    id="cls-name"
                    maxLength={40}
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder="Bo‘sh qoldirsangiz, profil ismingiz olinadi"
                  />
                  <small>
                    {asTeacher
                      ? "Bu ismni guruh o‘quvchilari va ustozlari ko‘radi."
                      : "Bu ismni faqat ustoz va siz ko‘rasiz."}
                  </small>
                </div>
                {found.needsBirthYear && (
                  <div className="cls-field">
                    <Label htmlFor="cls-year">Tug‘ilgan yilingiz</Label>
                    <Input
                      id="cls-year"
                      required
                      inputMode="numeric"
                      value={birthYear}
                      onChange={(e) => setBirthYear(e.target.value.replace(/\D/g, "").slice(0, 4))}
                    />
                    <small>
                      {asTeacher
                        ? "Ustozlar 18 yoshdan katta bo‘lishi kerak."
                        : "Guruhlar hozircha 16 yoshdan kattalar uchun."}{" "}
                      Yil bir marta so‘raladi va boshqalarga ko‘rsatilmaydi.
                    </small>
                  </div>
                )}
              </div>
              <Notice tone="neutral">
                {asTeacher
                  ? "Guruh egasi sizni istalgan vaqtda yordamchi ustozlikdan chiqarishi mumkin. Siz o‘quvchilarning faqat shu guruhdagi ishlarini ko‘rasiz."
                  : "Ustoz sizning shu guruhdagi topshiriqlaringizni, yuborgan ishlaringizni va guruhga biriktirilgan darslardagi yutuqlaringizni ko‘radi. Boshqa ma’lumotlaringizni ko‘rmaydi."}
              </Notice>
              <label className="flex items-start gap-2">
                <input
                  type="checkbox"
                  className="mt-1"
                  checked={consent}
                  onChange={(e) => setConsent(e.target.checked)}
                />
                <span>Tushundim va roziman</span>
              </label>
              {!asTeacher && found.joinPolicy === "approval" && (
                <small className="cls-meta">Bu guruhga ustoz tasdiqlaganidan keyin kirasiz.</small>
              )}
              {join.isError && <Notice>{classroomMessage(join.error)}</Notice>}
              <div>
                <Button
                  type="submit"
                  disabled={
                    !consent || join.isPending || (found.needsBirthYear && birthYear.length !== 4)
                  }
                >
                  {join.isPending
                    ? "Qo‘shilmoqda…"
                    : asTeacher
                      ? "Yordamchi ustoz bo‘lib qo‘shilish"
                      : "Guruhga qo‘shilish"}
                </Button>
              </div>
            </>
          )}
        </form>
      )}
    </div>
  );
}
