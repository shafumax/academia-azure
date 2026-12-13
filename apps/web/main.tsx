import { openAula, saveAction } from "#profile-store";
import { OperationsLab } from "./Exercise";
import React, { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  LayoutDashboard,
  Route,
  FlaskConical,
  ClipboardCheck,
  ChartNoAxesColumnIncreasing,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Clock3,
  Layers3,
  ChevronRight,
  Sun,
  Moon,
  Menu,
  X,
  Compass,
  CheckCircle2,
  GraduationCap,
  MessageSquareWarning,
  Star,
} from "lucide-react";
import "@fontsource-variable/inter";
import "@fontsource-variable/manrope";
import "./style.css";
import type { Action, Catalog, Profile, Track } from "../../packages/model";
import { go, percent } from "./ui";
import { Topology, Mark, Figure } from "./Art";
import { Theory } from "./Theory";
import { CourseRoute, UnitReading, UnitWorkshop, startCourse } from "./Course";
import { PageCheck } from "./PageCheck";
import { Assessments, ExamView, Progress } from "./Study";
const onPages = import.meta.env.MODE === "pages";
const LabView = React.lazy(() => import("./Lab").then((m) => ({ default: m.LabView })));
const Transfer = onPages ? React.lazy(() => import("./Transfer").then((m) => ({ default: m.Transfer }))) : null;
const nav = [
  ["aula", "Mi aula", LayoutDashboard],
  ["rutas", "Rutas de aprendizaje", Route],
  ["labs", "Laboratorios", FlaskConical],
  ["evaluaciones", "Evaluaciones", ClipboardCheck],
  ["progreso", "Mi progreso", ChartNoAxesColumnIncreasing],
] as const;
const tracks = ["AZ-900", "AZ-104"] as const;
const project = "https://github.com/shafumax/academia-azure";
const titles = {
  "AZ-900": "Fundamentos de Azure",
  "AZ-104": "Administración de Azure",
};
function App() {
  const [catalog, setCatalog] = useState<Catalog | null>(null),
    [p, setP] = useState<Profile | null>(null),
    [error, setError] = useState(""),
    [retry, setRetry] = useState(0),
    [page, setPage] = useState(location.hash.slice(1) || "aula"),
    [menu, setMenu] = useState(false),
    [busy, setBusy] = useState(false);
  const current = useRef<Profile | null>(null),
    pendingWrites = useRef(Promise.resolve()),
    pendingCount = useRef(0);
  const menuButton = useRef<HTMLButtonElement>(null);
  function dismissMenu() {
    setMenu(false);
    requestAnimationFrame(() => menuButton.current?.focus());
  }
  useEffect(() => {
    if (!menu) return;
    const mobile = matchMedia("(max-width: 740px)");
    const close = () => setMenu(false);
    mobile.addEventListener("change", close);
    document.querySelector<HTMLButtonElement>(".sidebar nav button")?.focus();
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") dismissMenu();
    }
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      mobile.removeEventListener("change", close);
    };
  }, [menu]);
  function update(profile: Profile) {
    current.current = profile;
    setP(profile);
    document.documentElement.dataset.theme = profile.theme;
  }
  useEffect(() => {
    openAula()
      .then((x) => {
        setCatalog(x.catalog);
        update(x.profile);
        setError("");
      })
      .catch(() =>
        setError(
          onPages
            ? "No se pudo abrir el aula. Comprobá la conexión y que el navegador permita guardar datos del sitio."
            : "No se pudo abrir el aula local. Comprobá que los servicios estén disponibles.",
        ),
      );
  }, [retry]);
  useEffect(() => {
    const fn = () => {
      setPage(location.hash.slice(1) || "aula");
      setMenu(false);
      window.scrollTo(0, 0);
    };
    window.addEventListener("hashchange", fn);
    return () => window.removeEventListener("hashchange", fn);
  }, []);
  function send(action: Action) {
    pendingCount.current++;
    setBusy(true);
    const result = pendingWrites.current.then(() => save(action));
    pendingWrites.current = result.then(
      () => {},
      () => {},
    );
    return result.finally(() => {
      if (--pendingCount.current === 0) setBusy(false);
    });
  }
  async function save(action: Action) {
    if (!current.current) return;
    setError("");
    try {
      const result = await saveAction(action, current.current.version);
      update(result.profile);
      if (result.error) throw Error(result.error);
      return result.profile;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error de conexión.");
    }
  }
  const [section, id, objective] = page.split("/");
  useEffect(() => {
    if (!catalog) return;
    const main = document.getElementById("main");
    const title = main?.querySelector("h1")?.textContent;
    document.title = (title ?? "Aula") + " · Academia Azure";
    if (objective && section === "clase") {
      const topic = document.getElementById("tema-" + objective);
      if (topic) {
        topic.tabIndex = -1;
        topic.focus({ preventScroll: true });
        return;
      }
    }
    main?.focus({ preventScroll: true });
  }, [page, catalog, !!p?.attempts.some((a) => a.scenario === id)]);
  useEffect(() => {
    if (
      section === "lab" &&
      p &&
      catalog?.labs.some((l) => l.id === id) &&
      !p.attempts.some((a) => a.scenario === id)
    )
      void send({ type: "lab", value: id });
    if (section === "clase" && p) {
      const lesson = catalog?.lessons.find((l) => l.id === id);
      const needsDraft = lesson?.unit && !p.workshopDrafts?.[id];
      if (lesson && (p.lastLesson !== id || needsDraft)) void send({ type: "open", id });
    }
  }, [page, !!p]);
  if (!catalog || !p)
    return (
      <main className="loading">
        <h1>Academia Azure</h1>
        <p>{error || "Abriendo tu aula…"}</p>
        {error && (
          <button onClick={() => setRetry((x) => x + 1)}>Reintentar</button>
        )}
      </main>
    );
  const c = catalog,
    prof = p,
    lesson = c.lessons.find((l) => l.id === id),
    track = tracks.find((t) => t === id),
    lab = c.labs.find((l) => l.id === id),
    attempt = prof.attempts.findLast((t) => t.scenario === id),
    exam = prof.exams.find((e) => e.id === id);
  const next =
    c.lessons.find(
      (l) => l.id === prof.lastLesson && !prof.read.includes(l.id),
    ) ??
    c.lessons.find((l) => !prof.read.includes(l.id)) ??
    c.lessons[0];
  const active =
    section === "ruta" || section === "clase"
      ? "rutas"
      : section === "lab"
        ? "labs"
        : section === "intento"
          ? "evaluaciones"
          : section;
  const openLab = async (labId: string) => {
    if (
      prof.attempts.some((a) => a.scenario === labId) ||
      (await send({ type: "lab", value: labId }))
    )
      go("lab/" + labId);
  };
  const startNext = () =>
    prof.read.length === c.lessons.length ? go("labs") : go("clase/" + next.id);
  function courseCards() {
    return (
      <div className="course-grid">
        {tracks.map((code, i) => {
          const list = c.lessons.filter((l) => l.track === code),
            completed = list.filter((l) => prof.read.includes(l.id)).length;
          return (
            <button
              className={"course course-" + i}
              key={code}
              onClick={() => go("ruta/" + code)}
            >
              <div className="course-top">
                <span className="course-icon">
                  {i ? <Layers3 /> : <Compass />}
                </span>
                <span className="course-code">{code}</span>
                <ArrowUpRight className="end" size={18} />
              </div>
              <h3>{titles[code]}</h3>
              <p>
                {i
                  ? "Identidades, permisos y operación de recursos."
                  : "Conceptos de nube y arquitectura de recursos."}
              </p>
              <div className="course-meta">
                <span>
                  <BookOpen size={14} />
                  {list.filter((l) => l.unit).length} módulos y{" "}
                  {list.filter((l) => !l.unit).length} clases introductorias
                </span>
                <b>{percent(completed, list.length)} %</b>
              </div>
              <div className="bar">
                <i style={{ width: percent(completed, list.length) + "%" }} />
              </div>
            </button>
          );
        })}
      </div>
    );
  }
  function labList() {
    return (
      <div className="lab-list">
        {c.labs.map((l) => (
          <button className="lab-row" key={l.id} onClick={() => openLab(l.id)}>
            <span className="lab-icon">
              <FlaskConical size={19} />
            </span>
            <span className="row-title">
              <strong>{l.title}</strong>
              <small>AZ-{l.objective.split(".")[0]} · {l.kind}{prof.attempts.some((a) => a.scenario === l.id && a.done) ? " · Resuelto" : ""}</small>
            </span>
            <span className="duration">
              <Clock3 size={14} /> {l.minutes} min
            </span>
            <ChevronRight size={17} />
          </button>
        ))}
        {c.exercises.map((x) => (
          <button
            className="lab-row"
            key={x.lesson}
            onClick={() => go("clase/" + x.lesson + "/diagnostico")}
          >
            <span className="lab-icon">
              <FlaskConical size={19} />
            </span>
            <span className="row-title">
              <strong>{x.title}</strong>
              <small>AZ-104 · Diagnóstico con sondas</small>
            </span>
            <ChevronRight size={17} />
          </button>
        ))}
      </div>
    );
  }
  const side = (
    <>
      <div className="brand">
        <Mark />
        <div>
          Academia <b>Azure</b>
        </div>
      </div>
      <div className="side-caption">APRENDIZAJE</div>
      <nav>
        {nav.map(([k, label, Icon]) => (
          <button
            key={k}
            className={k === active ? "active" : ""}
            aria-current={k === active ? "page" : undefined}
            onClick={() => {
              if (menu && page === k) dismissMenu();
              else setMenu(false);
              go(k);
            }}
          >
            <Icon size={19} />
            {label}
          </button>
        ))}
      </nav>
      <div className="side-footer">
        <span className="avatar">E</span>
        <span>
          <b>Estudiante</b>
          <small>Perfil local</small>
        </span>
      </div>
    </>
  );
  let content: React.ReactNode;
  if (section === "aula")
    content = (
      <>
        <div className="welcome">
          <div>
            <div className="kicker">ESPACIO DE APRENDIZAJE</div>
            <h1>Mi aula</h1>
          </div>
          <span className="local">
            <span /> {onPages ? "Progreso en este navegador" : "Entorno local"}
          </span>
        </div>
        <section className="hero">
          <div className="hero-copy">
            <div className="hero-kicker">
              <span />
              {prof.read.length === c.lessons.length
                ? "PRÁCTICA GUIADA"
                : prof.lastLesson
                  ? "CONTINUAR APRENDIENDO"
                  : "COMENZÁ TU RECORRIDO"}
            </div>
            <h2>
              {prof.read.length === c.lessons.length
                ? "Llevá la teoría al laboratorio."
                : !prof.lastLesson
                  ? "Tu primer paso en Azure."
                  : next.title}
            </h2>
            <p>
              {prof.read.length === c.lessons.length
                ? "Aplicá lo aprendido en un entorno de administración local."
                : !prof.lastLesson
                  ? "Aprendé gratis y sin suscripción. En 6 minutos, descubrí quién administra cada capa de la nube y resolvé tu primer caso."
                  : next.summary}
            </p>
            <button onClick={startNext}>
              {prof.read.length === c.lessons.length
                ? "Abrir laboratorios"
                : prof.lastLesson
                  ? "Continuar clase"
                  : "Empezar primera clase"}{" "}
              <ArrowRight size={17} />
            </button>
          </div>
          <Topology />
        </section>
        <div className="section-head">
          <h2>Mis rutas de aprendizaje</h2>
          <button className="link" onClick={() => go("rutas")}>
            Ver rutas <ArrowRight size={15} />
          </button>
        </div>
        {courseCards()}
        <div className="section-head">
          <h2>Laboratorios</h2>
          <button className="link" onClick={() => go("labs")}>
            Ver todos <ArrowRight size={15} />
          </button>
        </div>
        {labList()}
      </>
    );
  else if (section === "rutas")
    content = (
      <>
        <div className="kicker">Formación en español</div>
        <h1>Rutas de aprendizaje</h1>
        <p className="lead">
          Empezá por los fundamentos o entrá directamente en administración.
        </p>
        {courseCards()}
      </>
    );
  else if (section === "ruta" && track)
    content = (
      <>
        <div className="kicker">{track} · Ruta de aprendizaje</div>
        <h1>{titles[track]}</h1>
        <CourseRoute c={c} p={prof} send={send} track={track} />
        <Theory key={track} track={track} />
      </>
    );
  else if (section === "clase" && lesson) {
    const siblings = c.lessons.filter((l) => l.track === lesson.track);
    const following = siblings[siblings.indexOf(lesson) + 1];
    const checkpoint = (topic: string) => (
      <PageCheck topic={topic} questions={c.questions} profile={prof} send={send} />
    );
    content = (
      <article className="lesson">
        <div className="kicker">
          {lesson.track} · Clase teórica · {lesson.minutes} min
        </div>
        <h1>{lesson.title}</h1>
        <p className="lead">{lesson.summary}</p>
        <a className="report-link" target="_blank" rel="noreferrer"
          href={project + "/issues/new?" + new URLSearchParams({
            template: "clase.yml",
            title: "[" + lesson.track + "] " + lesson.title + " · ",
            clase: lesson.id + (lesson.unit?.sections.some((s) => s.id === objective) ? "/" + objective : ""),
          })}>
          <MessageSquareWarning size={15} /> Informar un error en esta clase en GitHub ↗
        </a>
        {lesson.unit ? (
          <>
            <UnitReading
              labs={c.labs}
              unit={lesson.unit}
              track={lesson.track}
              target={objective}
              checkpoint={checkpoint}
            />
            <UnitWorkshop key={lesson.id} l={lesson} p={prof} send={send} />
            {c.exercises
              .filter((x) => x.lesson === lesson.id)
              .map((exercise) => {
                const attempt = prof.exercises?.findLast(
                  (a) => a.lesson === lesson.id,
                );
                return (
                  <OperationsLab
                    key={attempt?.id ?? lesson.id}
                    exercise={exercise}
                    attempt={attempt}
                    send={send}
                  />
                );
              })}
          </>
        ) : (
          <div className="panel reading">
            <h2>{lesson.question}</h2>
            <p>{lesson.context}</p>
            <p>{lesson.theory}</p>
            <Figure name={lesson.figure} />
            <h3>Aplicalo al caso</h3>
            <p>{lesson.example}</p>
            <a href={lesson.source} target="_blank" rel="noreferrer">
              Lectura oficial en Microsoft Learn ↗
            </a>
            {checkpoint(lesson.id)}
          </div>
        )}
        {c.cases
          .filter((task) => task.lesson === lesson.id)
          .map((task) => {
            const result = prof.decisions?.[task.id];
            return (
              <section className="panel decision" key={task.id}>
                <h2>{task.kind}</h2>
                <p>{task.brief}</p>
                <div className="actions">
                  {task.options.map((label, i) => (
                    <button
                      key={label}
                      aria-pressed={result?.index === i}
                      onClick={() =>
                        send({ type: "decision", id: task.id, index: i })
                      }
                    >
                      {label}
                    </button>
                  ))}
                </div>
                {result && (
                  <p aria-live="polite">
                    <b>
                      {result.ok
                        ? "Decisión correcta. "
                        : "Revisá la decisión. "}
                    </b>
                    {result.why}
                  </p>
                )}
              </section>
            );
          })}
        <div className="actions">
          <button
            className="primary"
            onClick={async () => {
              if (await send({ type: "read", id: lesson.id }))
                following
                  ? go("clase/" + following.id)
                  : go(lesson.unit ? "ruta/" + lesson.track : "labs");
            }}
          >
            {prof.read.includes(lesson.id)
              ? "Continuar"
              : "Completar y continuar"}{" "}
            <ArrowRight size={16} />
          </button>
          <button
            onClick={() => startCourse(send, lesson.track, lesson.id)}
          >
            Evaluación final del tema
          </button>
        </div>
      </article>
    );
  } else if (section === "labs")
    content = (
      <>
        <div className="kicker">AZ-900 y AZ-104 · Simulador local</div>
        <h1>Laboratorios</h1>
        <p className="lead">
          Administrá almacenamiento, máquinas virtuales, identidades y permisos con el portal, Azure CLI y PowerShell. En
          los diagnósticos podés aplicar cambios y comprobar el servicio con
          sondas.
        </p>
        {labList()}
      </>
    );
  else if (section === "lab" && lab && attempt)
    content = <React.Suspense fallback={<p>Abriendo el simulador…</p>}>
      <LabView key={attempt.id} lab={lab} t={attempt} send={send} />
    </React.Suspense>;
  else if (section === "lab" && lab)
    content = (
      <section className="panel">
        <h1>{lab.title}</h1>
        {error ? (
          <button onClick={() => openLab(lab.id)}>
            Reintentar abrir el laboratorio
          </button>
        ) : (
          <p role="status">Abriendo el laboratorio…</p>
        )}
      </section>
    );
  else if (section === "evaluaciones")
    content = <Assessments p={prof} send={send} catalog={c} />;
  else if (section === "intento" && exam)
    content = <ExamView key={exam.id} exam={exam} catalog={c} send={send} />;
  else if (section === "progreso") content = (
    <Progress p={prof} c={c}>
      {Transfer && <React.Suspense fallback={<p>Abriendo opciones de progreso…</p>}>
        <Transfer profile={prof} revision={c.version} busy={busy} />
      </React.Suspense>}
    </Progress>
  );
  else
    content = (
      <div className="panel">
        <h2>Página no disponible</h2>
        <button onClick={() => go("aula")}>Volver a mi aula</button>
      </div>
    );
  return (
    <div className="app">
      <a
        className="skip"
        href="#main"
        onClick={(e) => {
          e.preventDefault();
          document.getElementById("main")?.focus();
        }}
      >
        Saltar al contenido
      </a>
      {menu && (
        <button
          aria-label="Cerrar menú"
          className="scrim"
          onClick={dismissMenu}
        />
      )}
      <aside className={"sidebar " + (menu ? "visible" : "")}>{side}</aside>
      <div className="workspace" inert={menu}>
        <header>
          <button
            className="mobile-toggle"
            ref={menuButton}
            aria-label="Menú de navegación"
            aria-expanded={menu}
            onClick={() => setMenu(!menu)}
          >
            {menu ? <X /> : <Menu />}
          </button>
          <span className="crumb">
            <GraduationCap size={18} /> Academia <ChevronRight size={13} />{" "}
            <b>{nav.find((n) => n[0] === active)?.[1] || "Aula"}</b>
          </span>
          <button
            className="theme"
            aria-label={
              prof.theme === "light"
                ? "Activar tema oscuro"
                : "Activar tema claro"
            }
            title="Cambiar tema"
            onClick={() =>
              send({
                type: "theme",
                value: prof.theme === "light" ? "dark" : "light",
              })
            }
          >
            {prof.theme === "light" ? <Moon size={17} /> : <Sun size={17} />}
          </button>
        </header>
        <main id="main" tabIndex={-1} aria-busy={busy}>
          {error && (
            <div role="alert" className="error">
              {error}
            </div>
          )}
          {content}
          <footer className="project-info">
            <div>
              <b>Academia Azure · Proyecto independiente</b>
              <p>Sin afiliación con Microsoft. Las preguntas son originales y los laboratorios son simulaciones.
                {" "}{onPages ? "El progreso se guarda en este navegador." : "El progreso se guarda en tu servidor local."}
                {" "}{import.meta.env.PROD && <a href={import.meta.env.BASE_URL + "avisos.txt"} target="_blank" rel="noreferrer">Licencias de terceros ↗</a>}</p>
            </div>
            <a href={project} target="_blank" rel="noreferrer"><Star size={16} /> Ver proyecto en GitHub ↗</a>
          </footer>
        </main>
      </div>
    </div>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
