import { useId, useState, type FormEvent } from "react";
import { Link } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, CheckCircle2, Flag } from "lucide-react";
import { z } from "zod";
import { useLearningScope } from "../persistence/scope";
import { learningCtfEnabled } from "../preview";
import {
  categoryNames,
  challengeById,
  ctfChallenges,
  type Artifact,
  type CtfCategory,
  type Packet,
} from "./challenges";
import { caesar, fromBase64, fromHex } from "./tools";
import "../netlab/netlab.css";
import "./ctf.css";

const progress = z.object({ solved: z.array(z.string()), points: z.number().int().nonnegative() });
const result = z.object({ correct: z.boolean(), alreadySolved: z.boolean() });
const totalPoints = ctfChallenges.reduce((sum, c) => sum + c.points, 0);

/** Server-held CTF progress for the signed-in learner. */
function useCtf() {
  const scope = useLearningScope();
  const generation = scope?.session?.state === "active" ? scope.session.generation : undefined;
  const key = [...(scope?.key ?? ["learning-disabled"]), generation, "ctf"];
  const query = useQuery({
    queryKey: key,
    enabled: learningCtfEnabled && !!scope && !!generation,
    retry: false,
    queryFn: () => scope!.run(() => scope!.api.call("getLearningCtf", {}, progress), generation!),
  });
  return { scope, generation, key, query };
}

function Unavailable() {
  return (
    <div className="nl-home ctf-page">
      <header className="nl-hero">
        <p className="nl-kicker">Kiberxavfsizlik · CTF</p>
        <h1>CTF topshiriqlari</h1>
        <p>CTF hozircha faqat sinov muhitida ishlaydi. Flaglar serverda tekshiriladi.</p>
      </header>
    </div>
  );
}

export function CtfHome() {
  const { query } = useCtf();
  if (!learningCtfEnabled) return <Unavailable />;
  const solved = new Set(query.data?.solved ?? []);
  const categories = Object.keys(categoryNames) as CtfCategory[];
  return (
    <div className="nl-home ctf-page">
      <header className="nl-hero">
        <p className="nl-kicker">Kiberxavfsizlik · CTF</p>
        <h1>CTF topshiriqlari</h1>
        <p>
          Har bir topshiriqda yashirin kalit — flag bor. Uni toping va yuboring: flag serverda
          tekshiriladi. Hammasi xayoliy Nur o‘quv markazida, haqiqiy tizimlarga tegmaydi.
        </p>
        <p className="ctf-score" aria-live="polite">
          {query.isSuccess
            ? `${query.data.points} / ${totalPoints} ball · ${solved.size} / ${ctfChallenges.length} yechilgan`
            : query.isError
              ? "Ballarni yuklab bo‘lmadi."
              : "Ballar yuklanmoqda…"}
        </p>
        <p className="nl-muted">CTF ballari faqat shu sahifada. Ular XP yoki PeerPoints emas.</p>
      </header>
      {categories.map((category) => (
        <section key={category} aria-labelledby={`ctf-${category}`}>
          <h2 id={`ctf-${category}`}>{categoryNames[category]}</h2>
          <ol className="nl-task-list">
            {ctfChallenges
              .filter((c) => c.category === category)
              .map((challenge) => (
                <li key={challenge.id} className="nl-task-card">
                  <span className="nl-task-number" aria-hidden="true">
                    {solved.has(challenge.id) ? <CheckCircle2 /> : <Flag />}
                  </span>
                  <div>
                    <h3>{challenge.title}</h3>
                    <p>{challenge.story}</p>
                    <p className="nl-muted">
                      {challenge.points} ball{solved.has(challenge.id) ? " · Yechilgan" : ""}
                    </p>
                  </div>
                  <Link
                    className="nl-button"
                    to="/learn/ctf/$ctfId"
                    params={{ ctfId: challenge.id }}
                    aria-label={`${challenge.title}: ochish`}
                  >
                    {solved.has(challenge.id) ? "Ko‘rish" : "Boshlash"}
                  </Link>
                </li>
              ))}
          </ol>
        </section>
      ))}
    </div>
  );
}

function reasonOf(error: unknown) {
  const details = (error as { details?: { reason?: unknown } } | null)?.details;
  return typeof details?.reason === "string" ? details.reason : undefined;
}

export function CtfChallengePage({ ctfId }: { ctfId: string }) {
  const challenge = challengeById(ctfId);
  const { scope, generation, key, query } = useCtf();
  const client = useQueryClient();
  const [flag, setFlag] = useState("");
  const flagId = useId();
  const submit = useMutation({
    mutationFn: (value: string) =>
      scope!.run(
        () => scope!.api.call("submitLearningCtfFlag", { challengeId: ctfId, flag: value }, result),
        generation!,
      ),
    onSuccess: (data) => {
      if (data.correct) void client.invalidateQueries({ queryKey: key });
    },
  });
  if (!learningCtfEnabled) return <Unavailable />;
  if (!challenge)
    return (
      <div className="nl-home ctf-page">
        <p>Bunday topshiriq yo‘q.</p>
        <Link to="/learn/ctf">CTF ro‘yxatiga qaytish</Link>
      </div>
    );
  const solved = query.data?.solved.includes(challenge.id) ?? false;
  const ready = !!scope && !!generation;
  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (flag.trim()) submit.mutate(flag);
  };
  let message = "";
  if (submit.isSuccess)
    message = submit.data.correct
      ? submit.data.alreadySolved
        ? "Bu topshiriq avval yechilgan."
        : `To‘g‘ri! +${challenge.points} ball.`
      : "Bu flag emas. Yana urinib ko‘ring.";
  if (submit.isError)
    message =
      reasonOf(submit.error) === "ctf_rate"
        ? "Urinishlar ko‘payib ketdi. Bir soatdan keyin qayta urinib ko‘ring."
        : "Flagni tekshirib bo‘lmadi. Birozdan keyin qayta urinib ko‘ring.";
  return (
    <div className="nl-home ctf-page">
      <Link to="/learn/ctf" className="ctf-back">
        <ArrowLeft aria-hidden="true" /> CTF ro‘yxati
      </Link>
      <header className="nl-hero">
        <p className="nl-kicker">
          {categoryNames[challenge.category]} · {challenge.points} ball
          {solved ? " · Yechilgan" : ""}
        </p>
        <h1>{challenge.title}</h1>
        <p>{challenge.story}</p>
        <p>
          <strong>Vazifa:</strong> {challenge.task}
        </p>
      </header>
      <ArtifactView artifact={challenge.artifact} />
      {challenge.tools && <Tools />}
      <details className="ctf-hint">
        <summary>Maslahat</summary>
        <p>{challenge.hint}</p>
      </details>
      <form className="ctf-flag" onSubmit={onSubmit}>
        <label htmlFor={flagId}>Flag</label>
        <div>
          <input
            id={flagId}
            value={flag}
            onChange={(event) => setFlag(event.target.value)}
            placeholder="PS{...}"
            maxLength={80}
            autoComplete="off"
            spellCheck={false}
          />
          <button
            type="submit"
            className="nl-button"
            disabled={!ready || submit.isPending || !flag.trim()}
          >
            {submit.isPending ? "Tekshirilmoqda…" : "Tekshirish"}
          </button>
        </div>
        <p
          className={`ctf-result${submit.isSuccess && submit.data.correct ? " is-ok" : ""}`}
          role="status"
        >
          {message}
        </p>
      </form>
    </div>
  );
}

function ArtifactView({ artifact }: { artifact: Artifact }) {
  if (artifact.kind === "text")
    return (
      <section className="ctf-artifact" aria-label={artifact.label}>
        <h2>{artifact.label}</h2>
        <pre tabIndex={0}>{artifact.body}</pre>
      </section>
    );
  if (artifact.kind === "source") return <SourceView html={fromBase64(artifact.html64) ?? ""} />;
  if (artifact.kind === "cookie") return <CookieSite flag={fromBase64(artifact.flag64) ?? ""} />;
  return <PacketView packets={artifact.packets} />;
}

function SourceView({ html }: { html: string }) {
  const [open, setOpen] = useState(false);
  return (
    <section className="ctf-artifact" aria-label="Jurnal sayti">
      <h2>jurnal.nur.example/login</h2>
      {/* Empty sandbox: the page cannot run scripts or reach anything. */}
      <iframe
        className="ctf-frame"
        title="Jurnal saytining kirish sahifasi"
        sandbox=""
        srcDoc={html}
      />
      <button type="button" className="nl-ghost ctf-toggle" onClick={() => setOpen(!open)}>
        {open ? "Kodni yashirish" : "Sahifa kodini ko‘rish"}
      </button>
      {open && (
        <pre tabIndex={0} aria-label="Sahifa kodi">
          {html}
        </pre>
      )}
    </section>
  );
}

function CookieSite({ flag }: { flag: string }) {
  const [role, setRole] = useState("student");
  const roleId = useId();
  const admin = role.trim().toLowerCase() === "admin";
  return (
    <section className="ctf-artifact" aria-label="Baholar paneli">
      <h2>baholar.nur.example</h2>
      <div className="ctf-site">
        <p>
          <strong>Baholar paneli</strong>
        </p>
        {admin ? (
          <p>
            Admin bo‘limi ochildi. Kalit: <code>{flag}</code>
          </p>
        ) : (
          <p>Salom, o‘quvchi. Admin bo‘limi faqat administratorlar uchun.</p>
        )}
      </div>
      <div className="ctf-devtools">
        <p className="nl-muted">Brauzer vositalari · Cookie’lar</p>
        <table>
          <thead>
            <tr>
              <th scope="col">Nomi</th>
              <th scope="col">Qiymati</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>session</td>
              <td>
                <code>8f2c41d9e7</code>
              </td>
            </tr>
            <tr>
              <td>
                <label htmlFor={roleId}>role</label>
              </td>
              <td>
                <input
                  id={roleId}
                  value={role}
                  onChange={(event) => setRole(event.target.value)}
                  autoComplete="off"
                  spellCheck={false}
                />
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  );
}

function PacketView({ packets }: { packets: Packet[] }) {
  const [selected, setSelected] = useState<number | null>(null);
  const packet = packets.find((p) => p.no === selected);
  return (
    <section className="ctf-artifact" aria-label="Yozib olingan trafik">
      <h2>Yozib olingan trafik</h2>
      <div className="ctf-table">
        <table>
          <thead>
            <tr>
              <th scope="col">№</th>
              <th scope="col">Vaqt</th>
              <th scope="col">Manba</th>
              <th scope="col">Manzil</th>
              <th scope="col">Protokol</th>
              <th scope="col">Ma’lumot</th>
            </tr>
          </thead>
          <tbody>
            {packets.map((p) => (
              <tr key={p.no} className={p.no === selected ? "is-selected" : undefined}>
                <td>
                  <button
                    type="button"
                    className="ctf-row"
                    aria-pressed={p.no === selected}
                    onClick={() => setSelected(p.no)}
                  >
                    {p.no}
                  </button>
                </td>
                <td>{p.time}</td>
                <td>{p.src}</td>
                <td>{p.dst}</td>
                <td>{p.proto}</td>
                <td>{p.info}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="nl-muted">Paket tafsilotini ko‘rish uchun raqamini bosing.</p>
      {packet && (
        <pre tabIndex={0} aria-label={`${packet.no}-paket tafsiloti`}>
          {packet.detail64
            ? fromBase64(packet.detail64)
            : `${packet.src} → ${packet.dst}  ${packet.proto}\n${packet.info}`}
        </pre>
      )}
    </section>
  );
}

type Operation = "base64" | "hex" | "caesar";

function Tools() {
  const [input, setInput] = useState("");
  const [operation, setOperation] = useState<Operation>("base64");
  const [shift, setShift] = useState(-3);
  const ids = { input: useId(), operation: useId(), shift: useId() };
  const output =
    operation === "base64"
      ? fromBase64(input)
      : operation === "hex"
        ? fromHex(input)
        : caesar(input, shift);
  return (
    <section className="ctf-tools" aria-labelledby={ids.input + "-title"}>
      <h2 id={ids.input + "-title"}>Ochish vositasi</h2>
      <div className="ctf-tools-row">
        <label htmlFor={ids.operation}>Usul</label>
        <select
          id={ids.operation}
          value={operation}
          onChange={(event) => setOperation(event.target.value as Operation)}
        >
          <option value="base64">Base64 → matn</option>
          <option value="hex">Hex → matn</option>
          <option value="caesar">Sezar siljitish</option>
        </select>
        {operation === "caesar" && (
          <>
            <label htmlFor={ids.shift}>Siljish</label>
            <input
              id={ids.shift}
              type="number"
              min={-25}
              max={25}
              value={shift}
              onChange={(event) => setShift(Number(event.target.value) || 0)}
            />
          </>
        )}
      </div>
      <label htmlFor={ids.input}>Kirish matni</label>
      <textarea
        id={ids.input}
        rows={3}
        value={input}
        onChange={(event) => setInput(event.target.value)}
        spellCheck={false}
      />
      <p className="nl-muted">Natija</p>
      <pre aria-live="polite">
        {input ? (output ?? "Bu usul bilan ochib bo‘lmadi.") : "Matnni yuqoriga joylang."}
      </pre>
    </section>
  );
}
