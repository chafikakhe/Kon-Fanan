import { useEffect, useRef, useState } from "react";
import {
  Link,
  Navigate,
  Outlet,
  useLocation,
  useNavigate,
  useParams,
} from "react-router-dom";
import {
  ArrowRight,
  Banknote,
  BookOpen,
  Check,
  Landmark,
  LockKeyhole,
  Video,
  Wallet,
} from "lucide-react";
import { useApp } from "../app/AppProvider";
import {
  Badge,
  Button,
  ButtonLink,
  Empty,
  Field,
  Loading,
  Logo,
  Modal,
  Notice,
  PageHeader,
  Panel,
} from "../components/ui";
import { Markdown } from "../components/RichText";
import { CourseVideo, CourseBook } from "../components/CourseMedia";
import { CourseRegistrationLink } from "../components/CourseRegistrationLink";
import { supabase } from "../lib/supabase";
import {
  journeyURL,
  readJourney,
  pendingPackKey,
  useCatalog,
  type Journey,
  type PackOrder,
} from "../lib/packs";
import { accountHome, date, errorMessage, roleLabel } from "../lib/utils";
import { EnrollmentSteps } from "../components/EnrollmentSteps";
import { TrackBadge } from "../components/TrackBadge";

const packSteps = [
  { label: "Pack", to: "/packs" },
  { label: "Matières" },
  { label: "Compte" },
];

export function DiscoveryLayout() {
  const { user, demo } = useApp(),
    location = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname]);
  return (
    <div
      className={`discovery-page ${location.pathname.startsWith("/decouvrir/cours/") ? "discovery-course-page" : ""}`}
    >
      <a href="#discovery-main" className="skip-link">
        Aller au contenu
      </a>
      <header className="discovery-header">
        <Logo />
        <nav aria-label="Découverte">
          <Link to="/decouvrir">Les cours</Link>
          <Link to="/packs">Les packs</Link>
          <ButtonLink variant="secondary" to={accountHome(user)}>
            {user ? "Mon espace" : "Se connecter"}
          </ButtonLink>
        </nav>
      </header>
      <main id="discovery-main" className="discovery-main">
        {demo && (
          <Notice>
            Démonstration · données fictives. Aucun paiement ni achat réussi
            n’est simulé.
          </Notice>
        )}
        <Outlet />
      </main>
      <footer className="discovery-footer">
        <Logo compact />
        <span>Apprendre ouvre des portes.</span>
        <Link to="/conditions">Conditions</Link>
      </footer>
    </div>
  );
}
export function CatalogPage() {
  const location = useLocation(),
    { id } = useParams(),
    j = readJourney(location.search),
    [offset, setOffset] = useState(0);
  const query = id ? { ...j, course: id } : j;
  const { catalog, loading, error, retry } = useCatalog(query, offset);
  useEffect(() => setOffset(0), [j.level, j.track, j.subject, id]);
  if (loading) return <Loading />;
  if (error) return <CatalogError error={error} retry={retry} />;
  if (!catalog) return null;
  const level = catalog.levels.find((l) => l.id === catalog.level_id),
    subject = catalog.subjects.find((s) => s.id === catalog.subject_id),
    course = id ? catalog.courses[0] : undefined;
  const track = catalog.tracks.find((t) => t.id === j.track);
  const chooseTrack = catalog.tracks.length > 0 && !track && !id;
  const context: Journey = {
    level: catalog.level_id || undefined,
    track: track?.id,
    subject: catalog.subject_id || undefined,
    course: course?.id,
  };
  return (
    <>
      <nav className="discovery-steps" aria-label="Ton parcours">
        <Link to="/decouvrir">Niveau</Link>
        {level && (
          <>
            <span>›</span>
            <Link to={journeyURL("/decouvrir", { level: level.id })}>
              {level.label}
            </Link>
          </>
        )}
        {track && (
          <>
            <span>›</span>
            <Link
              to={journeyURL("/decouvrir", {
                level: level?.id,
                track: track.id,
              })}
            >
              {track.label}
            </Link>
          </>
        )}
        {subject && !chooseTrack && (
          <>
            <span>›</span>
            <Link
              to={journeyURL("/decouvrir", { ...context, course: undefined })}
            >
              {subject.label}
            </Link>
          </>
        )}
      </nav>
      <PageHeader
        action={course && <CourseRegistrationLink />}
        eyebrow="À TON RYTHME, SANS COMPTE POUR DÉCOUVRIR"
        title={
          id
            ? course?.title || "Cours indisponible"
            : chooseTrack
              ? "Choisis ta filière"
              : subject
                ? `Les cours de ${subject.label}`
                : level
                  ? "Choisis ta matière"
                  : "Quel est ton niveau ?"
        }
        description={
          id
            ? course?.summary
            : level
              ? level.label
              : "Explore les matières, lis les cours, puis choisis le pack qui te correspond."
        }
      />
      {id ? (
        course ? (
          <div className="course-reading-layout">
            <div className="stack">
              <Panel>
                <span className="eyebrow">
                  {subject?.label} · {course.teacher_name}
                </span>
                <h2>{course.chapter_label || course.title}</h2>
              </Panel>
              <CourseVideo
                provider={course.video_provider}
                id={course.video_id}
                title={course.title}
              />
              <CourseBook key={course.id} courseId={course.id} discovery />
              {course.body.trim() && (
                <Panel>
                  <div
                    className="lesson-body"
                    dir={course.content_language === "ar" ? "rtl" : "auto"}
                  >
                    <Markdown>{course.body}</Markdown>
                  </div>
                </Panel>
              )}
            </div>
            <section
              className="stack course-practice"
              aria-label="Exercices du cours"
            >
              <Panel title="À toi de pratiquer">
                <p>
                  Les exercices et les lives sont inclus dans les packs de cette
                  matière.
                </p>
                <div className="exercise-list">
                  {catalog.exercises.map((e, i) => (
                    <Link
                      key={e.id}
                      to={journeyURL(`/decouvrir/exercices/${e.id}`, {
                        ...context,
                        exercise: e.id,
                      })}
                    >
                      <span className="exercise-number">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <div>
                        <strong>{e.title}</strong>
                        <small>{e.difficulty}</small>
                      </div>
                      <LockKeyhole size={18} />
                    </Link>
                  ))}
                </div>
                {!catalog.exercises.length && (
                  <Empty title="Les exercices arrivent bientôt" />
                )}
              </Panel>
              <ButtonLink to={journeyURL("/packs", context)}>
                Découvrir les packs <ArrowRight size={17} />
              </ButtonLink>
            </section>
          </div>
        ) : (
          <Empty
            title="Ce cours n’est pas disponible"
            action={
              <ButtonLink to="/decouvrir">Explorer les niveaux</ButtonLink>
            }
          />
        )
      ) : !level ? (
        <div className="discovery-grid">
          {catalog.levels.map((l) => (
            <Link
              className="discovery-tile"
              key={l.id}
              to={journeyURL("/decouvrir", { level: l.id })}
            >
              <BookOpen />
              <span>{l.cycle === "college" ? "COLLÈGE" : "LYCÉE"}</span>
              <h2>{l.label}</h2>
              <ArrowRight />
            </Link>
          ))}
        </div>
      ) : chooseTrack ? (
        <div className="track-badge-grid">
          {catalog.tracks.map((t) => (
            <Link
              className="track-badge"
              key={t.id}
              to={journeyURL("/decouvrir", { level: level.id, track: t.id })}
            >
              <TrackBadge label={t.label} />
            </Link>
          ))}
        </div>
      ) : !subject ? (
        <>
          <div className="discovery-grid">
            {catalog.subjects.map((s) => (
              <Link
                className="discovery-tile"
                key={s.id}
                to={journeyURL("/decouvrir", {
                  level: level.id,
                  track: track?.id,
                  subject: s.id,
                })}
              >
                <BookOpen />
                <h2>{s.label}</h2>
                <span>Voir les cours disponibles</span>
                <ArrowRight />
              </Link>
            ))}
          </div>
          {!catalog.subjects.length && (
            <Empty
              title="Les matières de ce niveau sont en préparation"
              description="Les matières apparaissent dès leur association à une classe active par l’administration."
            />
          )}
          <ButtonLink
            variant="secondary"
            to={journeyURL("/packs", { level: level.id, track: track?.id })}
          >
            Consulter les packs
          </ButtonLink>
        </>
      ) : (
        <>
          <div className="discovery-grid">
            {catalog.courses.map((c) => (
              <Panel key={c.id} className="catalog-course">
                <Badge>{c.chapter_label || "Le cours"}</Badge>
                <h2>
                  <Link
                    to={journeyURL(`/decouvrir/cours/${c.id}`, {
                      level: level.id,
                      track: track?.id,
                      subject: subject.id,
                    })}
                  >
                    {c.title}
                  </Link>
                </h2>
                {c.summary.trim() && <p>{c.summary}</p>}
                <span className="muted">Avec {c.teacher_name}</span>
                <ButtonLink
                  to={journeyURL(`/decouvrir/cours/${c.id}`, {
                    level: level.id,
                    track: track?.id,
                    subject: subject.id,
                  })}
                >
                  Ouvrir le cours <ArrowRight size={17} />
                </ButtonLink>
              </Panel>
            ))}
          </div>
          {!catalog.courses.length && (
            <Empty
              title="Les cours arrivent bientôt"
              description="Seuls les cours publiés par les professeurs sont présentés ici."
            />
          )}
          <div className="actions">
            {offset > 0 && (
              <Button
                variant="secondary"
                onClick={() => setOffset((n) => Math.max(0, n - 24))}
              >
                Page précédente
              </Button>
            )}
            {catalog.has_more && (
              <Button onClick={() => setOffset((n) => n + 24)}>
                Page suivante
              </Button>
            )}
          </div>
        </>
      )}
    </>
  );
}
function CatalogError({ error, retry }: { error: string; retry: () => void }) {
  return (
    <Notice tone="error">
      {error}
      <Button variant="secondary" onClick={retry}>
        Réessayer
      </Button>
    </Notice>
  );
}
export function ExerciseEntry() {
  const journey = readJourney(useLocation().search);
  const { id } = useParams(),
    { user, loading: accountLoading, data, demo } = useApp();
  const { catalog, loading, error, retry } = useCatalog({
      ...journey,
      exercise: id,
    }),
    [allowed, setAllowed] = useState<boolean | null>(null),
    [accessRetry, setAccessRetry] = useState(0),
    [accessError, setAccessError] = useState("");
  useEffect(() => {
    let alive = true;
    setAllowed(null);
    setAccessError("");
    if (!user || user.status !== "active" || user.role !== "student") {
      setAllowed(false);
      return;
    }
    if (demo) {
      setAllowed(data.exercises.some((e) => e.id === id));
      return;
    }
    void supabase!.rpc("can_read_exercise", { p_exercise_id: id }).then((r) => {
      if (!alive) return;
      if (r.error)
        setAccessError("Impossible de vérifier ton accès. Réessaie.");
      else setAllowed(r.data === true);
    });
    return () => {
      alive = false;
    };
  }, [id, user?.id, user?.status, data.exercises, demo, accessRetry]);
  if (loading || accountLoading || (allowed === null && !accessError))
    return <Loading />;
  if (error || accessError)
    return (
      <CatalogError
        error={error || accessError}
        retry={() => {
          retry();
          setAccessError("");
          setAllowed(null);
          setAccessRetry((n) => n + 1);
        }}
      />
    );
  if (allowed) return <Navigate replace to={`/etudiant/exercices/${id}`} />;
  if (!catalog?.exercise_id)
    return (
      <Empty
        title="Cet exercice n’est pas disponible"
        action={<ButtonLink to="/decouvrir">Explorer les cours</ButtonLink>}
      />
    );
  return (
    <Navigate
      replace
      to={journeyURL("/packs", {
        level: catalog.level_id!,
        subject: catalog.subject_id!,
        course: catalog.course_id!,
        track: journey.track,
        exercise: catalog.exercise_id,
      })}
    />
  );
}
export function PacksPage() {
  const location = useLocation(),
    navigate = useNavigate(),
    j = readJourney(location.search),
    {
      user,
      loading: accountLoading,
      mutate,
      refresh,
      logout,
      demo,
      data,
    } = useApp();
  const { catalog, loading, error, retry } = useCatalog(j);
  const [busy, setBusy] = useState(false),
    [selection, setSelection] = useState<string[] | null>(j.subjects ?? null),
    [failure, setFailure] = useState(""),
    [order, setOrder] = useState<PackOrder | null>(null),
    [checking, setChecking] = useState(false),
    [signupPath, setSignupPath] = useState("");
  const orderId = new URLSearchParams(location.search).get("order");
  const orderContext = useRef("");
  const subjectsSection = useRef<HTMLDivElement>(null);
  const revealSubjects = useRef(false);
  orderContext.current = `${user?.id || ""}:${orderId || ""}`;
  useEffect(
    () => setSelection(readJourney(location.search).subjects ?? null),
    [location.search],
  );
  useEffect(() => {
    if (!loading && revealSubjects.current && subjectsSection.current) {
      revealSubjects.current = false;
      subjectsSection.current.scrollIntoView({
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "auto"
          : "smooth",
        block: "start",
      });
    }
  }, [loading, catalog?.level_id]);
  async function checkOrder() {
    const context = orderContext.current;
    setChecking(true);
    setFailure("");
    try {
      if (!user || !orderId) {
        setOrder(null);
        return;
      }
      if (demo) {
        setOrder(
          data.pack_orders.find(
            (o) => o.id === orderId && o.student_id === user.id,
          ) || null,
        );
        return;
      }
      const r = await supabase!
        .from("pack_orders")
        .select("*")
        .eq("id", orderId)
        .maybeSingle();
      if (r.error) throw Error("Impossible de vérifier la demande.");
      if (context !== orderContext.current) return;
      setOrder(r.data as PackOrder | null);
      await refresh();
    } catch (e) {
      if (context === orderContext.current) setFailure(errorMessage(e));
    } finally {
      setChecking(false);
    }
  }
  useEffect(() => {
    setOrder(null);
    if (user && orderId) void checkOrder();
  }, [orderId, user?.id]);
  if (loading || accountLoading) return <Loading />;
  if (error) return <CatalogError error={error} retry={retry} />;
  if (!catalog) return null;
  const level = catalog.levels.find(
      (l) => l.id === (catalog.level_id || j.level),
    ),
    offer = catalog.packs.find((p) => p.id === j.pack),
    available = catalog.subjects;
  const track = catalog.tracks.find((t) => t.id === j.track);
  const needsTrack = catalog.tracks.length > 0 && !track;
  const chosen = (
    selection ?? (catalog.subject_id ? [catalog.subject_id] : [])
  ).filter((id) => available.some((s) => s.id === id));
  const valid =
    !!level &&
    !needsTrack &&
    !!offer &&
    offer.is_active &&
    available.length >= offer.subject_count &&
    chosen.length === offer.subject_count;
  const context: Journey = {
    ...j,
    level: level?.id,
    subject: catalog.subject_id || j.subject,
    course: catalog.course_id || j.course,
    exercise: catalog.exercise_id || j.exercise,
  };
  function update(patch: Partial<Journey>) {
    setFailure("");
    if (patch.subjects) setSelection(patch.subjects);
    navigate(journeyURL("/packs", { ...context, ...patch, key: undefined }));
  }
  async function continueOrder() {
    if (!valid) return;
    const checkout = {
        ...context,
        pack: offer!.id,
        subjects: chosen,
        key: j.key || crypto.randomUUID(),
      },
      url = journeyURL("/packs", checkout);
    if (user?.role !== "student") {
      const path = journeyURL("/inscription", checkout);
      if (user) setSignupPath(path);
      else navigate(path);
      return;
    }
    setBusy(true);
    setFailure("");
    try {
      const result = await mutate<PackOrder>("request_pack_order", {
        p_pack_id: offer!.id,
        p_level_id: level!.id,
        p_subject_ids: chosen,
        p_idempotency_key: checkout.key,
        p_course_id: context.course || null,
        p_exercise_id: context.exercise || null,
      });
      localStorage.removeItem(pendingPackKey(user.id));
      setOrder(result);
      navigate(url + `&order=${result.id}`, { replace: true });
    } catch (e) {
      setFailure(errorMessage(e));
      navigate(url, { replace: true });
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="pack-enrollment">
      {!order && <EnrollmentSteps steps={packSteps} current={offer ? 1 : 0} />}
      <PageHeader
        eyebrow="TES MATIÈRES, TON CHOIX"
        title={
          order
            ? "Ta demande de pack"
            : offer
              ? needsTrack
                ? "Choisis ta filière"
                : "Choisis tes matières"
              : "Choisis ton pack"
        }
        description="Un prix total clair. Les cours, les exercices et les séances live des matières que tu choisis."
        back={
          context.course
            ? journeyURL(`/decouvrir/cours/${context.course}`, {
                level: context.level,
                track: context.track,
                subject: context.subject,
              })
            : "/decouvrir"
        }
      />
      {failure && <Notice tone="error">{failure}</Notice>}
      {order ? (
        <Panel className="checkout-summary">
          <Badge status={order.status} />
          <h2>
            {order.pack_name} · {Number(order.total_price)} DH au total
          </h2>
          <p>{catalog.levels.find((l) => l.id === order.level_id)?.label}</p>
          <ul>
            {order.subject_ids.map((id) => (
              <li key={id}>
                {available.find((s) => s.id === id)?.label ||
                  data.subjects.find((s) => s.id === id)?.label ||
                  id}
              </li>
            ))}
          </ul>
          <p className="small-text">
            Demande du {date(order.created_at, true)} · Référence {order.id}
          </p>
          {order.status === "pending_review" ? (
            <Notice>
              Demande enregistrée, en attente de vérification du règlement par
              l’administration. Aucun droit n’est encore activé. Le paiement en
              ligne n’est pas connecté ; contacte l’administration avec cette
              référence pour connaître les modalités de règlement.
            </Notice>
          ) : order.status === "active" ? (
            <Notice tone="success">
              Le règlement a été validé par l’administration. Tes matières sont
              accessibles.
            </Notice>
          ) : (
            <Notice>
              Cette demande est{" "}
              {order.status === "rejected" ? "refusée" : "révoquée"}. Elle ne
              donne aucun droit d’accès.
            </Notice>
          )}
          <div className="actions">
            <Button
              disabled={checking}
              onClick={() => void checkOrder()}
              variant="secondary"
            >
              {checking ? "Vérification…" : "Actualiser le statut"}
            </Button>
            {order.status === "active" && (
              <ButtonLink
                to={
                  order.exercise_id
                    ? `/decouvrir/exercices/${order.exercise_id}`
                    : "/etudiant"
                }
              >
                {order.exercise_id ? "Reprendre mon exercice" : "Mon espace"}
                <ArrowRight size={17} />
              </ButtonLink>
            )}
            <ButtonLink
              variant="ghost"
              to={journeyURL("/packs", { level: order.level_id })}
            >
              Consulter les packs
            </ButtonLink>
          </div>
          {order.status === "active" &&
            order.exercise_id &&
            !order.subject_ids.includes(catalog.subject_id || "") && (
              <Notice>
                La matière de l’exercice initial ne fait pas partie de ce pack.
                Cet exercice reste protégé.
              </Notice>
            )}
        </Panel>
      ) : (
        <>
          {context.exercise && (
            <Notice>
              <LockKeyhole size={17} /> Pour ouvrir cet exercice, choisis un
              pack incluant sa matière. Tu peux modifier la présélection.
            </Notice>
          )}
          {!offer && (
            <div className="pack-grid enrollment-stage" key="packs">
              {catalog.packs.map((p) => {
                const reason = !p.is_active
                  ? "Ce pack est temporairement indisponible."
                  : level && available.length < p.subject_count
                    ? `Ce niveau propose ${available.length} matière${available.length > 1 ? "s" : ""} ; ce pack en nécessite ${p.subject_count}.`
                    : "";
                return (
                  <Panel
                    className={`pack-card ${j.pack === p.id ? "selected" : ""}`}
                    key={p.id}
                  >
                    <span className="eyebrow">{p.name}</span>
                    <div className="pack-price">
                      {Number(p.total_price)} <span>DH</span>
                    </div>
                    <p>Prix total du pack</p>
                    <h2>
                      {p.subject_count} matière{p.subject_count > 1 ? "s" : ""}{" "}
                      au choix
                    </h2>
                    <ul>
                      <li>
                        <Check size={17} />
                        Tous les cours et exercices
                      </li>
                      <li>
                        <Video size={17} />
                        Séances live avec les professeurs
                      </li>
                    </ul>
                    <Button
                      variant={j.pack === p.id ? "primary" : "secondary"}
                      disabled={!!reason}
                      aria-pressed={j.pack === p.id}
                      onClick={() =>
                        update({
                          pack: p.id,
                          subjects: chosen.slice(0, p.subject_count),
                        })
                      }
                    >
                      {j.pack === p.id
                        ? "Pack sélectionné"
                        : `Choisir ${p.name}`}
                    </Button>
                    {reason && <p className="small-text">{reason}</p>}
                  </Panel>
                );
              })}
            </div>
          )}
          {offer && (
            <div className="enrollment-stage" key="subjects">
              <div className="enrollment-selection-heading">
                <p>
                  <strong>{offer.name}</strong> · {Number(offer.total_price)} DH
                  au total · {offer.subject_count} matière
                  {offer.subject_count > 1 ? "s" : ""} au choix
                </p>
                <Button
                  variant="secondary"
                  onClick={() => update({ pack: undefined })}
                >
                  Changer de pack
                </Button>
              </div>
              <section
                className="level-picker"
                aria-labelledby="pack-levels-title"
              >
                <h2 id="pack-levels-title">Ton niveau scolaire</h2>
                <div
                  className="level-choice-grid"
                  role="group"
                  aria-labelledby="pack-levels-title"
                >
                  {catalog.levels.map((l) => (
                    <button
                      type="button"
                      key={l.id}
                      className={`level-choice ${level?.id === l.id ? "selected" : ""}`}
                      aria-label={l.label}
                      aria-pressed={level?.id === l.id}
                      onClick={() => {
                        if (level?.id === l.id) {
                          subjectsSection.current?.scrollIntoView({
                            behavior: window.matchMedia(
                              "(prefers-reduced-motion: reduce)",
                            ).matches
                              ? "auto"
                              : "smooth",
                            block: "start",
                          });
                          return;
                        }
                        revealSubjects.current = true;
                        navigate(
                          journeyURL("/packs", { level: l.id, pack: offer.id }),
                        );
                      }}
                    >
                      <span>
                        <small>
                          {l.cycle === "college" ? "COLLÈGE" : "LYCÉE"}
                        </small>
                        <strong>{l.label}</strong>
                      </span>
                      {level?.id === l.id ? (
                        <Check size={20} aria-hidden="true" />
                      ) : (
                        <ArrowRight size={20} aria-hidden="true" />
                      )}
                    </button>
                  ))}
                </div>
              </section>
              {level && catalog.tracks.length > 0 && (
                <section className="level-picker">
                  <h2>Ta filière</h2>
                  <div className="track-badge-grid">
                    {catalog.tracks.map((t) => (
                      <button
                        type="button"
                        key={t.id}
                        className="track-badge"
                        aria-pressed={track?.id === t.id}
                        onClick={() => {
                          if (t.id !== track?.id)
                            navigate(
                              journeyURL("/packs", {
                                level: level.id,
                                pack: offer.id,
                                track: t.id,
                              }),
                            );
                        }}
                      >
                        <TrackBadge
                          label={t.label}
                          selected={track?.id === t.id}
                        />
                      </button>
                    ))}
                  </div>
                </section>
              )}
              {!level ? (
                <Notice>
                  Choisis ton niveau pour afficher les matières disponibles.
                </Notice>
              ) : needsTrack ? null : (
                <div
                  className="split-layout pack-selection"
                  ref={subjectsSection}
                >
                  <Panel title="Les matières disponibles">
                    <p role="status" aria-live="polite">
                      {chosen.length}/{offer.subject_count} matière
                      {offer.subject_count > 1 ? "s" : ""} sélectionnée
                      {offer.subject_count > 1 ? "s" : ""}
                    </p>
                    <div className="subject-choices">
                      {available.map((s) => (
                        <label
                          className={`subject-choice ${chosen.includes(s.id) ? "selected" : ""}`}
                          key={s.id}
                        >
                          <input
                            type="checkbox"
                            checked={chosen.includes(s.id)}
                            disabled={
                              !chosen.includes(s.id) &&
                              chosen.length >= offer.subject_count
                            }
                            onChange={() =>
                              update({
                                subjects: chosen.includes(s.id)
                                  ? chosen.filter((id) => id !== s.id)
                                  : [...chosen, s.id],
                              })
                            }
                          />
                          <BookOpen size={20} />
                          <span>{s.label}</span>
                        </label>
                      ))}
                    </div>
                    {!available.length && (
                      <Empty title="Aucune matière disponible à ce niveau" />
                    )}
                    {available.length < offer.subject_count && (
                      <Notice>
                        Ce niveau propose {available.length} matière(s) ; ce
                        pack en nécessite {offer.subject_count}. Choisis un
                        autre niveau ou un autre pack.
                      </Notice>
                    )}
                    <div className="pack-selection-action">
                      <Button
                        disabled={
                          !valid ||
                          busy ||
                          (user?.role === "student" &&
                            !["pending", "active"].includes(user.status))
                        }
                        onClick={() => void continueOrder()}
                      >
                        {busy
                          ? "Enregistrement…"
                          : user?.role === "student"
                            ? "Envoyer ma demande d’achat"
                            : "Continuer vers l’inscription"}
                        <ArrowRight size={19} aria-hidden="true" />
                      </Button>
                      <p className="small-text">
                        {user?.role === "student" &&
                        !["pending", "active"].includes(user.status)
                          ? "Contacte l’administration pour rétablir ton compte avant de demander un pack."
                          : !valid
                            ? `Sélectionne ${offer.subject_count} matière${offer.subject_count > 1 ? "s" : ""} pour continuer.`
                            : user?.role === "student"
                              ? "Ta demande sera transmise à l’administration pour validation du paiement."
                              : "Étape suivante : tes informations. Ton pack et tes matières seront conservés."}
                      </p>
                    </div>
                  </Panel>
                  <Panel title="Modes de paiement" className="payment-options">
                    <ul
                      className="payment-methods"
                      aria-label="Moyens de paiement acceptés"
                    >
                      <li>
                        <Banknote size={22} aria-hidden="true" />
                        <strong>Cash Plus</strong>
                      </li>
                      <li>
                        <Wallet size={22} aria-hidden="true" />
                        <strong>Wafacash</strong>
                      </li>
                      <li>
                        <Landmark size={22} aria-hidden="true" />
                        <strong>Virement bancaire</strong>
                      </li>
                    </ul>
                    {context.subject &&
                      !chosen.includes(context.subject) &&
                      context.exercise && (
                        <Notice>
                          La matière de ton exercice n’est plus sélectionnée. Ce
                          pack ne débloquera pas cet exercice.
                        </Notice>
                      )}
                    <p className="payment-activation">
                      L’activation de ton compte et l’accès aux matières de ce
                      pack se font après réception et validation du paiement par
                      l’administration.
                    </p>
                    <Notice>
                      Tu peux aussi demander une séance d’essai avec le
                      professeur{" "}
                      {chosen.length > 1
                        ? "de l’une des matières choisies"
                        : "de la matière choisie"}
                      .
                    </Notice>
                  </Panel>
                </div>
              )}
            </div>
          )}
        </>
      )}
      {signupPath && user && user.role !== "student" && (
        <Modal
          title="Continuer avec un compte étudiant"
          onClose={() => {
            if (!busy) setSignupPath("");
          }}
        >
          <p>
            Tu es connecté avec un compte {roleLabel(user.role).toLowerCase()}.
            Pour inscrire un élève, continue avec un compte étudiant.
          </p>
          <p>
            L’inscription reprend les matières sélectionnées. Avec un compte
            existant, la connexion ouvre ton espace personnel.
          </p>
          {failure && <Notice tone="error">{failure}</Notice>}
          <div className="stack">
            {[
              ["Créer un compte étudiant", signupPath],
              ["Se connecter à un compte étudiant", "/connexion"],
            ].map(([label, path], index) => (
              <Button
                key={path}
                variant={index === 0 ? "primary" : "secondary"}
                disabled={busy}
                onClick={async () => {
                  setBusy(true);
                  setFailure("");
                  try {
                    await logout("local");
                    setSignupPath("");
                    navigate(path);
                  } catch (error) {
                    setFailure(errorMessage(error));
                  } finally {
                    setBusy(false);
                  }
                }}
              >
                {label}
                <ArrowRight size={17} aria-hidden="true" />
              </Button>
            ))}
            <Button
              variant="ghost"
              disabled={busy}
              onClick={() => setSignupPath("")}
            >
              Rester sur ce compte
            </Button>
          </div>
        </Modal>
      )}
    </div>
  );
}
export function StudentPacks({ compact = false }: { compact?: boolean }) {
  const { data, user, hasMore, loadMore } = useApp();
  const orders = data.pack_orders.filter((o) => o.student_id === user?.id),
    active = orders.filter((o) => o.status === "active");
  if (compact && !orders.length) return null;
  return (
    <Panel
      title={compact ? "Mes packs et matières" : "Mes packs"}
      action={
        <ButtonLink variant="secondary" to="/packs">
          Voir les autres packs
        </ButtonLink>
      }
    >
      {!active.length && (
        <p>
          Aucun pack actif. Tes accès déjà attribués par l’administration
          restent disponibles dans « Mes matières ».
        </p>
      )}
      {(compact ? active : orders).map((o) => (
        <div className="pack-order-row" key={o.id}>
          <div>
            <strong>
              {o.pack_name} · {Number(o.total_price)} DH au total
            </strong>
            <p>{data.levels.find((l) => l.id === o.level_id)?.label}</p>
            <div className="actions">
              {o.subject_ids.map((id) => (
                <Link
                  className="badge"
                  key={id}
                  to={journeyURL("/decouvrir", {
                    level: o.level_id,
                    subject: id,
                  })}
                >
                  {data.subjects.find((s) => s.id === id)?.label ||
                    "Voir la matière"}
                </Link>
              ))}
            </div>
          </div>
          <div className="stack">
            <Badge status={o.status} />
            <ButtonLink
              variant="ghost"
              to={
                journeyURL("/packs", {
                  level: o.level_id,
                  course: o.course_id || undefined,
                  exercise: o.exercise_id || undefined,
                }) + `&order=${o.id}`
              }
            >
              Voir la demande
            </ButtonLink>
          </div>
        </div>
      ))}
      {compact && orders.some((o) => o.status === "pending_review") && (
        <ButtonLink variant="ghost" to="/etudiant/packs">
          Voir mes demandes en attente
        </ButtonLink>
      )}
      {hasMore.pack_orders && (
        <Button
          variant="secondary"
          onClick={() => void loadMore("pack_orders")}
        >
          Charger d’autres packs
        </Button>
      )}
      {active.length > 0 && (
        <div className="actions">
          <ButtonLink to="/etudiant/matieres">
            Mes cours et exercices
          </ButtonLink>
          <ButtonLink variant="secondary" to="/etudiant/seances">
            Mes séances live
          </ButtonLink>
        </div>
      )}
    </Panel>
  );
}
export function StudentPacksPage() {
  return (
    <>
      <PageHeader
        title="Mes packs"
        description="Retrouve tes matières et le statut de tes demandes."
      />
      <StudentPacks />
    </>
  );
}
