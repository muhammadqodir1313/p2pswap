import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import {
  ArrowLeft,
  Cable,
  CircleCheck,
  Circle,
  FolderOpen,
  Maximize2,
  Minimize2,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
  RotateCcw,
  Settings2,
  Terminal,
  Trash2,
} from "lucide-react";
import { useAuth } from "@/lib/auth";
import { cisco, host, newSession, prompt, type Session } from "./cli.ts";
import {
  connect,
  createDevice,
  deviceModel,
  isHost,
  kindLabel,
  parseIp,
  parseMask,
  portActive,
  removeDevice,
  status,
  updateDevice,
  type Device,
  type Kind,
  type Lab,
} from "./model.ts";
import { LessonSteps } from "../course-ui/LessonSteps";
import { DeviceGlyph } from "./DeviceGlyph.tsx";
import { deleteProject, loadProjects, saveProject, type Project } from "./store.ts";
import { labTasks, taskById, type LabTask } from "./tasks.ts";
import "../v2/v2.css";
import "../v2/learning-rebuild.css";
import "./netlab.css";

const W = 900;
const H = 560;
const palette: readonly Kind[] = ["router", "switch", "pc", "laptop", "server"];
const done = (task: LabTask, lab: Lab) => task.checks.filter((check) => check.test(lab)).length;

/** Lab home: practical tasks and the learner's own projects. */
export function NetLabHome() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [projects, setProjects] = useState<Project[]>(() => loadProjects(user?.uid));
  useEffect(() => setProjects(loadProjects(user?.uid)), [user?.uid]);
  const own = projects.filter((p) => !p.taskId);
  return (
    <div className="nl-home">
      <header className="nl-hero">
        <p className="nl-kicker">Kompyuter tarmoqlari · Amaliyot</p>
        <h1>Tarmoq laboratoriyasi</h1>
        <p>
          Qurilmalarni joylang, kabel bilan ulang, buyruq satrida sozlang va paket qanday yurishini
          ko‘ring. Hammasi brauzerda.
        </p>
      </header>

      <section aria-labelledby="nl-tasks">
        <h2 id="nl-tasks">Amaliy topshiriqlar</h2>
        <ol className="nl-task-list">
          {labTasks.map((task, index) => {
            const saved = projects.find((p) => p.id === task.id);
            const count = saved ? done(task, saved.lab) : 0;
            return (
              <li key={task.id} className="nl-task-card">
                <span className="nl-task-number" aria-hidden="true">
                  {index + 1}
                </span>
                <div>
                  <h3>{task.title}</h3>
                  <p>{task.intro}</p>
                  <p className="nl-muted">
                    {count === task.checks.length
                      ? "Bajarildi"
                      : `${count}/${task.checks.length} shart bajarilgan`}
                  </p>
                </div>
                <Link className="nl-button" to="/learn/lab/$labId" params={{ labId: task.id }}>
                  {saved ? "Davom etish" : "Boshlash"}
                </Link>
              </li>
            );
          })}
        </ol>
      </section>

      <section aria-labelledby="nl-projects">
        <div className="nl-row">
          <h2 id="nl-projects">Mening loyihalarim</h2>
          <button
            type="button"
            className="nl-button"
            onClick={() =>
              void navigate({
                to: "/learn/lab/$labId",
                params: { labId: "p-" + Math.random().toString(36).slice(2, 10) },
              })
            }
          >
            <Plus aria-hidden="true" /> Yangi loyiha
          </button>
        </div>
        {own.length ? (
          <ul className="nl-project-list">
            {own.map((project) => (
              <li key={project.id}>
                <FolderOpen aria-hidden="true" />
                <Link to="/learn/lab/$labId" params={{ labId: project.id }}>
                  {project.name}
                </Link>
                <span className="nl-muted">
                  {project.lab.devices.length} ta qurilma ·{" "}
                  {new Date(project.updated).toLocaleDateString("uz-UZ")}
                </span>
                <button
                  type="button"
                  className="nl-icon-button"
                  aria-label={`${project.name} loyihasini o‘chirish`}
                  onClick={() => {
                    deleteProject(user?.uid, project.id);
                    setProjects(loadProjects(user?.uid));
                  }}
                >
                  <Trash2 aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="nl-muted">Hali loyiha yo‘q. Bo‘sh maydonda o‘z tarmog‘ingizni chizing.</p>
        )}
        <p className="nl-muted">Loyihalar faqat shu qurilmada, shu brauzerda saqlanadi.</p>
      </section>
    </div>
  );
}

function openProject(uid: string | undefined, labId: string): Project {
  const saved = loadProjects(uid).find((p) => p.id === labId);
  if (saved) return saved;
  const task = taskById(labId);
  return {
    id: labId,
    name: task ? task.title : "Yangi loyiha",
    updated: Date.now(),
    lab: task ? task.starter() : { devices: [], links: [] },
    ...(task ? { taskId: task.id } : {}),
  };
}

type Packet = { path: string[]; ok: boolean; step: number };

/** The lab editor: canvas, toolbar, device panel and the task checklist. */
export function NetLabEditor({ labId }: { labId: string }) {
  const { user, loading } = useAuth();
  const [project, setProject] = useState(() => openProject(user?.uid, labId));
  const task = project.taskId ? taskById(project.taskId) : undefined;
  const lab = project.lab;
  const [selected, setSelected] = useState<string>();
  const [selectedLink, setSelectedLink] = useState<string>();
  const [cable, setCable] = useState(false);
  const [cableFrom, setCableFrom] = useState<string>();
  const [message, setMessage] = useState("");
  const [stored, setStored] = useState(true);
  const [packet, setPacket] = useState<Packet>();
  const [showLesson, setShowLesson] = useState(true);
  const [pane, setPane] = useState<"lesson" | "lab">("lesson");
  const [verdict, setVerdict] = useState("");
  const [full, setFull] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const sync = () => setFull(document.fullscreenElement === root.current);
    document.addEventListener("fullscreenchange", sync);
    return () => document.removeEventListener("fullscreenchange", sync);
  }, []);
  useEffect(() => setVerdict(""), [lab]);
  const toggleFull = () => {
    if (document.fullscreenElement) void document.exitFullscreen();
    else
      void root.current
        ?.requestFullscreen?.()
        .catch(() => setMessage("To‘liq ekran bu brauzerda ishlamadi."));
  };
  const canvas = useRef<HTMLDivElement>(null);
  type Drag = { id: string; x: number; y: number; ox: number; oy: number; moved: boolean };
  const drag = useRef<Drag | undefined>(undefined);
  const dragged = useRef(false);

  useEffect(() => setProject(openProject(user?.uid, labId)), [labId, user?.uid]);
  // Save shortly after each change, and at once when the editor closes.
  const latest = useRef({ project, uid: user?.uid, loading });
  latest.current = { project, uid: user?.uid, loading };
  useEffect(() => {
    if (loading) return;
    const timer = setTimeout(() => setStored(saveProject(user?.uid, project)), 300);
    return () => clearTimeout(timer);
  }, [project, user?.uid, loading]);
  useEffect(
    () => () => {
      const { project: last, uid, loading: busy } = latest.current;
      if (!busy) saveProject(uid, last);
    },
    [],
  );
  useEffect(() => {
    if (!packet) return;
    const last = packet.step >= packet.path.length - 1;
    const timer = setTimeout(
      () => setPacket(last ? undefined : { ...packet, step: packet.step + 1 }),
      last ? 900 : 450,
    );
    return () => clearTimeout(timer);
  }, [packet]);

  const setLab = (next: Lab) => setProject((p) => ({ ...p, lab: next, updated: Date.now() }));
  const device = lab.devices.find((d) => d.id === selected);
  const at = (id: string) => lab.devices.find((d) => d.id === id);

  const add = (kind: Kind) => {
    const n = lab.devices.length;
    const created = createDevice(
      lab,
      kind,
      110 + (n % 6) * 135,
      90 + (Math.floor(n / 6) % 4) * 125,
    );
    setLab({ ...lab, devices: [...lab.devices, created] });
    setSelected(created.id);
    setMessage(`${created.name} qo‘shildi. Uni sichqoncha bilan suring.`);
  };

  const choose = (id: string) => {
    setSelectedLink(undefined);
    if (!cable) return setSelected(id);
    if (!cableFrom) {
      setCableFrom(id);
      return setMessage(`${at(id)?.name}: endi ikkinchi qurilmani bosing.`);
    }
    const result = connect(lab, cableFrom, id);
    setCableFrom(undefined);
    if (typeof result === "string") return setMessage(result);
    const link = result.links.at(-1)!;
    setLab(result);
    setMessage(
      `Ulandi: ${at(link.a.device)?.name} ${link.a.port} — ${at(link.b.device)?.name} ${link.b.port}`,
    );
  };

  const remove = () => {
    if (selectedLink) {
      setLab({ ...lab, links: lab.links.filter((l) => l.id !== selectedLink) });
      setSelectedLink(undefined);
      return setMessage("Kabel olib tashlandi.");
    }
    if (!device) return;
    setLab(removeDevice(lab, device.id));
    setSelected(undefined);
    setMessage(`${device.name} o‘chirildi.`);
  };

  const scale = () => W / (canvas.current?.getBoundingClientRect().width || W);
  const onPointerDown = (event: PointerEvent<HTMLButtonElement>, d: Device) => {
    if (cable || event.button !== 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = { id: d.id, x: event.clientX, y: event.clientY, ox: d.x, oy: d.y, moved: false };
  };
  const onPointerMove = (event: PointerEvent<HTMLButtonElement>) => {
    const current = drag.current;
    if (!current) return;
    const dx = (event.clientX - current.x) * scale();
    const dy = (event.clientY - current.y) * scale();
    if (!current.moved && Math.abs(dx) + Math.abs(dy) < 4) return;
    current.moved = true;
    setLab(
      updateDevice(lab, current.id, (d) => ({
        ...d,
        x: Math.round(Math.min(W - 50, Math.max(50, current.ox + dx))),
        y: Math.round(Math.min(H - 50, Math.max(45, current.oy + dy))),
      })),
    );
  };
  const onPointerUp = () => {
    dragged.current = !!drag.current?.moved;
    drag.current = undefined;
  };
  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>, d: Device) => {
    const step = {
      ArrowLeft: [-10, 0],
      ArrowRight: [10, 0],
      ArrowUp: [0, -10],
      ArrowDown: [0, 10],
    }[event.key];
    if (step) {
      event.preventDefault();
      setLab(updateDevice(lab, d.id, (x) => ({ ...x, x: x.x + step[0]!, y: x.y + step[1]! })));
    } else if (event.key === "Delete" && selected === d.id) remove();
    else if (event.key === "Escape") {
      setCable(false);
      setCableFrom(undefined);
    }
  };

  const packetAt = packet ? at(packet.path[packet.step]!) : undefined;
  const passed = task ? done(task, lab) : 0;
  const missing = task?.checks.find((check) => !check.test(lab));

  return (
    <div className="nl-editor" ref={root}>
      <header className="nl-bar">
        <Link className="nl-icon-link" to="/learn/lab">
          <ArrowLeft aria-hidden="true" /> Laboratoriya
        </Link>
        {task ? (
          <h1>{task.title}</h1>
        ) : (
          <label className="nl-name">
            <span className="nl-sr">Loyiha nomi</span>
            <input
              value={project.name}
              maxLength={60}
              onChange={(e) =>
                setProject((p) => ({ ...p, name: e.target.value, updated: Date.now() }))
              }
            />
          </label>
        )}
        <span className="nl-muted nl-saved" role="status">
          {stored ? "Shu qurilmada saqlandi" : "Saqlab bo‘lmadi (brauzer xotirasi)"}
        </span>
        {task && (
          <button
            type="button"
            className="nl-ghost nl-wide-only"
            aria-pressed={!showLesson}
            onClick={() => setShowLesson(!showLesson)}
          >
            {showLesson ? (
              <PanelLeftClose aria-hidden="true" />
            ) : (
              <PanelLeftOpen aria-hidden="true" />
            )}
            {showLesson ? "Darsni yashirish" : "Darsni ko‘rsatish"}
          </button>
        )}
        <button type="button" className="nl-ghost" aria-pressed={full} onClick={toggleFull}>
          {full ? <Minimize2 aria-hidden="true" /> : <Maximize2 aria-hidden="true" />}
          {full ? "Kichraytirish" : "To‘liq ekran"}
        </button>
        {task && (
          <button
            type="button"
            className="nl-ghost"
            onClick={() => {
              setLab(task.starter());
              setSelected(undefined);
              setMessage("Topshiriq boshidan boshlandi.");
            }}
          >
            <RotateCcw aria-hidden="true" /> Qayta boshlash
          </button>
        )}
      </header>

      {task && showLesson && (
        <div className="nl-panes" role="group" aria-label="Oyna">
          <button type="button" aria-pressed={pane === "lesson"} onClick={() => setPane("lesson")}>
            Dars
          </button>
          <button type="button" aria-pressed={pane === "lab"} onClick={() => setPane("lab")}>
            Laboratoriya
          </button>
        </div>
      )}

      <div className="nl-split" data-lesson={(task && showLesson) || undefined} data-pane={pane}>
        {task && showLesson && (
          <aside className="lv2 nl-lesson" data-rebuild="lab" aria-label="Dars">
            <LessonSteps
              key={task.id}
              steps={task.lesson}
              title={[task.title, task.title]}
              onFinish={() => {}}
              done={
                <p className="nl-lesson-next">
                  Endi amaliyot: quyidagi topshiriqni laboratoriyada bajaring.
                </p>
              }
            />
            <section className="nl-card nl-task" aria-labelledby="nl-task-title">
              <h2 id="nl-task-title">Topshiriq</h2>
              <p>{task.intro}</p>
              {task.table && (
                <table className="nl-table">
                  <thead>
                    <tr>
                      {task.table[0]!.map((cell) => (
                        <th key={cell}>{cell}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {task.table.slice(1).map((row) => (
                      <tr key={row.join()}>
                        {row.map((cell, i) => (
                          <td key={i}>{cell}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
              <details open>
                <summary>Qadamlar</summary>
                <ol>
                  {task.steps.map((step) => (
                    <li key={step}>{step}</li>
                  ))}
                </ol>
              </details>
            </section>
          </aside>
        )}
        <div className="nl-work">
          <div className="nl-layout">
            <div className="nl-stage">
              <div className="nl-toolbar" role="toolbar" aria-label="Qurilmalar va asboblar">
                {palette.map((kind) => (
                  <button
                    key={kind}
                    type="button"
                    className="nl-tool nl-tool-device"
                    onClick={() => add(kind)}
                  >
                    <DeviceGlyph kind={kind} />
                    <span>
                      <strong>{kindLabel[kind]}</strong>
                      <small>{deviceModel[kind]}</small>
                    </span>
                  </button>
                ))}
                <span className="nl-divider" aria-hidden="true" />
                <button
                  type="button"
                  className="nl-tool"
                  aria-pressed={cable}
                  onClick={() => {
                    setCable(!cable);
                    setCableFrom(undefined);
                    setMessage(cable ? "" : "Kabel: birinchi qurilmani bosing.");
                  }}
                >
                  <Cable aria-hidden="true" /> Kabel
                </button>
                <button
                  type="button"
                  className="nl-tool"
                  disabled={!device && !selectedLink}
                  onClick={remove}
                >
                  <Trash2 aria-hidden="true" /> O‘chirish
                </button>
              </div>
              <p className="nl-message" role="status" aria-live="polite">
                {message}
              </p>
              <div className="nl-canvas-scroll">
                <div
                  ref={canvas}
                  className="nl-canvas"
                  data-cable={cable || undefined}
                  onClick={(e) => {
                    if (e.target === e.currentTarget) {
                      setSelected(undefined);
                      setSelectedLink(undefined);
                    }
                  }}
                >
                  <svg viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
                    {lab.links.map((link) => {
                      const a = at(link.a.device);
                      const b = at(link.b.device);
                      if (!a || !b) return null;
                      const pa = a.ports.find((p) => p.name === link.a.port);
                      const pb = b.ports.find((p) => p.name === link.b.port);
                      const live = !!pa && !!pb && portActive(lab, a, pa) && portActive(lab, b, pb);
                      const label = (
                        from: Device,
                        to: Device,
                        name: string,
                        up: boolean | undefined,
                      ) => {
                        const x = from.x + (to.x - from.x) * 0.34;
                        const y = from.y + (to.y - from.y) * 0.34;
                        return (
                          <g>
                            <circle
                              cx={x}
                              cy={y}
                              r={5}
                              data-up={up ? "" : undefined}
                              className="nl-port-dot"
                            />
                            <text x={x + 9} y={y + 5} className="nl-port-label">
                              {name}
                            </text>
                          </g>
                        );
                      };
                      return (
                        <g
                          key={link.id}
                          className="nl-link"
                          data-live={live || undefined}
                          data-selected={selectedLink === link.id || undefined}
                        >
                          <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} />
                          {label(a, b, link.a.port, pa?.up)}
                          {label(b, a, link.b.port, pb?.up)}
                        </g>
                      );
                    })}
                    {packetAt && (
                      <circle
                        className="nl-packet"
                        data-ok={packet!.ok || undefined}
                        r={14}
                        style={{ transform: `translate(${packetAt.x}px, ${packetAt.y}px)` }}
                      />
                    )}
                  </svg>
                  {lab.links.map((link) => {
                    const a = at(link.a.device);
                    const b = at(link.b.device);
                    if (!a || !b) return null;
                    return (
                      <button
                        key={link.id}
                        type="button"
                        className="nl-link-hit"
                        aria-label={`Kabel: ${a.name} ${link.a.port} — ${b.name} ${link.b.port}`}
                        aria-pressed={selectedLink === link.id}
                        style={{
                          left: `${((a.x + b.x) / 2 / W) * 100}%`,
                          top: `${((a.y + b.y) / 2 / H) * 100}%`,
                        }}
                        onClick={() => {
                          setSelected(undefined);
                          setSelectedLink(link.id);
                          setMessage("Kabel tanlandi. O‘chirish uchun “O‘chirish”ni bosing.");
                        }}
                      />
                    );
                  })}
                  {lab.devices.map((d) => {
                    return (
                      <button
                        key={d.id}
                        type="button"
                        className="nl-device"
                        data-kind={d.kind}
                        data-selected={selected === d.id || undefined}
                        data-cable-from={cableFrom === d.id || undefined}
                        aria-pressed={selected === d.id}
                        aria-label={`${kindLabel[d.kind]} ${d.name}`}
                        style={{ left: `${(d.x / W) * 100}%`, top: `${(d.y / H) * 100}%` }}
                        onPointerDown={(e) => onPointerDown(e, d)}
                        onPointerMove={onPointerMove}
                        onPointerUp={onPointerUp}
                        onKeyDown={(e) => onKeyDown(e, d)}
                        onClick={() => {
                          if (dragged.current) {
                            dragged.current = false;
                            return;
                          }
                          choose(d.id);
                        }}
                      >
                        <DeviceGlyph kind={d.kind} />
                        <span className="nl-device-name">
                          <small>{deviceModel[d.kind]}</small>
                          {d.name}
                        </span>
                      </button>
                    );
                  })}
                  {!lab.devices.length && (
                    <p className="nl-empty">Yuqoridagi paneldan qurilma qo‘shing.</p>
                  )}
                </div>
              </div>
            </div>

            <aside className="nl-side">
              {device && (
                <DevicePanel
                  key={device.id}
                  lab={lab}
                  device={device}
                  onLab={setLab}
                  onPing={(path, ok) => setPacket({ path, ok, step: 0 })}
                />
              )}
              {task && (
                <section className="nl-card nl-results" aria-labelledby="nl-results-title">
                  <div className="nl-row">
                    <h2 id="nl-results-title">
                      Natija · {passed}/{task.checks.length}
                    </h2>
                    <button
                      type="button"
                      className="nl-button"
                      onClick={() =>
                        setVerdict(
                          missing
                            ? `${passed}/${task.checks.length} bajarildi. Keyingisi: ${missing.label}.`
                            : "Topshiriq bajarildi! Laboratoriyaga qaytib keyingisini oching.",
                        )
                      }
                    >
                      Tekshirish
                    </button>
                  </div>
                  <ul className="nl-checks">
                    {task.checks.map((check) => {
                      const ok = check.test(lab);
                      return (
                        <li key={check.label} data-ok={ok || undefined}>
                          {ok ? <CircleCheck aria-hidden="true" /> : <Circle aria-hidden="true" />}
                          {check.label}
                          <span className="nl-sr">{ok ? " — bajarildi" : " — hali emas"}</span>
                        </li>
                      );
                    })}
                  </ul>
                  <p
                    className={missing ? "nl-verdict" : "nl-success"}
                    role="status"
                    hidden={!verdict && !!missing}
                  >
                    {verdict || "Topshiriq bajarildi! Laboratoriyaga qaytib keyingisini oching."}
                  </p>
                </section>
              )}
              {!device && !task && (
                <section className="nl-card">
                  <h2>Qanday ishlaydi</h2>
                  <ol>
                    <li>Yuqoridan qurilma qo‘shing va suring.</li>
                    <li>“Kabel” bilan ikkita qurilmani ulang.</li>
                    <li>Qurilmani bosing: Sozlamalar yoki Buyruq satri ochiladi.</li>
                    <li>Kompyuterdan ping qiling va paket yo‘lini kuzating.</li>
                  </ol>
                </section>
              )}
            </aside>
          </div>
        </div>
      </div>
    </div>
  );
}

function DevicePanel({
  lab,
  device,
  onLab,
  onPing,
}: {
  lab: Lab;
  device: Device;
  onLab: (lab: Lab) => void;
  onPing: (path: string[], ok: boolean) => void;
}) {
  const hostDevice = isHost(device);
  const [tab, setTab] = useState<"settings" | "cli">(hostDevice ? "settings" : "cli");
  const [session, setSession] = useState<Session>(newSession);
  const [log, setLog] = useState<string>(() =>
    hostDevice
      ? "Buyruqlar: ipconfig, ipconfig /renew, ping <ip | nom>, nslookup <nom>"
      : device.banner
        ? device.banner + "\n"
        : "Press RETURN to get started.",
  );
  const [line, setLine] = useState("");
  const [history, setHistory] = useState<string[]>([]);
  const [back, setBack] = useState(0);
  const output = useRef<HTMLPreElement>(null);
  useEffect(() => {
    output.current?.scrollTo({ top: output.current.scrollHeight });
  }, [log, tab]);
  const port = device.ports[0]!;
  const edit = (change: (d: Device) => Device) => onLab(updateDevice(lab, device.id, change));

  const run = () => {
    const before = prompt(device, session) + (session.awaiting ? "" : line);
    if (hostDevice) {
      const result = host(lab, device.id, line);
      setLog((old) => old + "\n" + before + "\n" + result.output);
      if (result.lab !== lab) onLab(result.lab);
      if (result.ping) onPing(result.ping.path, result.ping.ok);
    } else {
      const result = cisco(lab, device.id, session, line);
      setLog((old) => old + "\n" + before + (result.output ? "\n" + result.output : ""));
      setSession(result.session);
      if (result.lab !== lab) onLab(result.lab);
      if (result.ping) onPing(result.ping.path, result.ping.ok);
    }
    if (line.trim() && !session.awaiting) setHistory((h) => [line, ...h].slice(0, 30));
    setBack(0);
    setLine("");
  };

  const field = (
    label: string,
    value: string | undefined,
    valid: boolean,
    set: (v: string) => void,
  ) => (
    <label className="nl-field">
      <span>{label}</span>
      <input
        value={value ?? ""}
        inputMode="decimal"
        spellCheck={false}
        aria-invalid={!valid || undefined}
        onChange={(e) => set(e.target.value.trim())}
      />
      {!valid && <small>Masalan: 192.168.1.10</small>}
    </label>
  );

  return (
    <section className="nl-card nl-device-panel" aria-labelledby="nl-device-title">
      <header className="nl-device-head">
        <DeviceGlyph kind={device.kind} />
        <div>
          <h2 id="nl-device-title">{device.name}</h2>
          <p className="nl-muted">
            {kindLabel[device.kind]} · {deviceModel[device.kind]}
          </p>
        </div>
      </header>
      <div className="nl-tabs" role="group" aria-label="Qurilma oynasi">
        <button type="button" aria-pressed={tab === "settings"} onClick={() => setTab("settings")}>
          <Settings2 aria-hidden="true" /> Sozlamalar
        </button>
        <button type="button" aria-pressed={tab === "cli"} onClick={() => setTab("cli")}>
          <Terminal aria-hidden="true" /> Buyruq satri
        </button>
      </div>
      {tab === "settings" ? (
        hostDevice ? (
          <div className="nl-form">
            <label className="nl-field">
              <span>Nomi</span>
              <input
                value={device.name}
                maxLength={20}
                onChange={(e) => edit((d) => ({ ...d, name: e.target.value }))}
              />
            </label>
            {field("IP manzil", port.ip, !port.ip || parseIp(port.ip) !== undefined, (ip) =>
              edit((d) => ({ ...d, dhcp: false, ports: [{ ...d.ports[0]!, ip }] })),
            )}
            {field("Maska", port.mask, !port.mask || parseMask(port.mask) !== undefined, (mask) =>
              edit((d) => ({ ...d, dhcp: false, ports: [{ ...d.ports[0]!, mask }] })),
            )}
            {field(
              "Shlyuz (gateway)",
              device.gateway,
              !device.gateway || parseIp(device.gateway) !== undefined,
              (gateway) => edit((d) => ({ ...d, gateway })),
            )}
            {field(
              "DNS server",
              device.dns,
              !device.dns || parseIp(device.dns) !== undefined,
              (dns) => edit((d) => ({ ...d, dns })),
            )}
            {device.dhcp && <p className="nl-muted">Manzil DHCP dan olingan.</p>}
            <p className="nl-muted">
              Ulanishni tekshirish uchun Buyruq satrida ping yozing. Manzilni avtomatik olish uchun:
              ipconfig /renew
            </p>
          </div>
        ) : (
          <div className="nl-form">
            <p className="nl-muted">Bu qurilma buyruq satri orqali sozlanadi.</p>
            <table className="nl-table">
              <thead>
                <tr>
                  <th>Port</th>
                  <th>Ulangan</th>
                  <th>IP</th>
                  <th>Holat</th>
                </tr>
              </thead>
              <tbody>
                {[...device.ports, ...(device.svi ? [device.svi] : [])].map((p) => {
                  const link = lab.links.find(
                    (l) =>
                      (l.a.device === device.id && l.a.port === p.name) ||
                      (l.b.device === device.id && l.b.port === p.name),
                  );
                  const far = link && (link.a.device === device.id ? link.b : link.a);
                  const state = status(lab, device, p);
                  return (
                    <tr key={p.name}>
                      <td>{p.name}</td>
                      <td>
                        {far
                          ? `${lab.devices.find((d) => d.id === far.device)?.name} ${far.port}`
                          : "—"}
                      </td>
                      <td>{p.ip ?? "—"}</td>
                      <td data-up={state.protocol === "up" || undefined}>
                        {state.status === "up"
                          ? "ishlayapti"
                          : state.status === "down"
                            ? "kabel yo‘q"
                            : "o‘chiq"}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )
      ) : (
        <div className="nl-terminal">
          <pre ref={output} tabIndex={0} aria-label="Buyruq natijalari" aria-live="polite">
            {log}
          </pre>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              run();
            }}
          >
            <label htmlFor="nl-command">{prompt(device, session)}</label>
            <input
              id="nl-command"
              value={line}
              type={session.awaiting ? "password" : "text"}
              autoComplete="off"
              autoCapitalize="off"
              spellCheck={false}
              onChange={(e) => setLine(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "ArrowUp" && history[back]) {
                  e.preventDefault();
                  setLine(history[back]!);
                  setBack(back + 1);
                } else if (e.key === "ArrowDown") {
                  e.preventDefault();
                  const next = Math.max(0, back - 1);
                  setLine(next ? history[next - 1]! : "");
                  setBack(next);
                }
              }}
            />
          </form>
          <p className="nl-muted">“?” — mavjud buyruqlar ro‘yxati.</p>
        </div>
      )}
    </section>
  );
}
