import { useEffect, useState } from "react";
import { Link, Navigate, useNavigate, useSearchParams } from "react-router-dom";
import { EnrollmentSteps } from "../components/EnrollmentSteps";
import { useApp } from "../app/AppProvider";
import { appURL, supabase } from "../lib/supabase";
import { checkoutJourney, journeyURL, pendingPackKey } from "../lib/packs";
import { passwordLength } from "../lib/passwords";
import { normalizeWhatsApp } from "../lib/whatsapp";
import { accountHome, date } from "../lib/utils";
import {
  canRegister,
  registrationRPC,
  registrationSubjects,
  useRegistrationRPC,
  type RegistrationCatalog,
  type RegistrationRecord,
} from "../lib/registration";
import {
  AsyncForm,
  Badge,
  Button,
  ButtonLink,
  Empty,
  Field,
  Loading,
  Logo,
  Notice,
  Panel,
} from "../components/ui";

const steps = [
  { id: "curriculum", label: "Niveau et filière" },
  { id: "subjects", label: "Matières" },
  { id: "personal", label: "Informations personnelles" },
] as const;

const personalFields = [
  {
    key: "name",
    label: "Nom complet",
    type: "text",
    autoComplete: "name",
    maxLength: 120,
    required: true,
  },
  {
    key: "email",
    label: "Adresse email",
    type: "email",
    autoComplete: "email",
    maxLength: 254,
    required: true,
  },
  {
    key: "phone",
    label: "Numéro WhatsApp",
    type: "tel",
    autoComplete: "tel",
    maxLength: 25,
    required: true,
  },
  {
    key: "guardian_name",
    label: "Nom du parent ou tuteur (facultatif)",
    type: "text",
    autoComplete: "off",
    maxLength: 120,
    required: false,
  },
  {
    key: "guardian_phone",
    label: "Téléphone du parent ou tuteur (facultatif)",
    type: "tel",
    autoComplete: "off",
    maxLength: 25,
    required: false,
  },
] as const;

export default function Registration() {
  useEffect(() => {
    const previous = document.title;
    document.title = "motafawiq.ma — Inscription";
    return () => {
      document.title = previous;
    };
  }, []);
  const { user, data, loading } = useApp();
  if (loading) return <Loading />;
  if (!canRegister(user, data))
    return <Navigate to={accountHome(user)} replace />;
  return <RegistrationForm />;
}

function RegistrationForm() {
  const { user, data, refresh, logout } = useApp();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [initial] = useState(() => checkoutJourney(params.toString()));
  const catalog = useRegistrationRPC<RegistrationCatalog>(
    "registration_catalog",
  );
  const [level, setLevel] = useState(initial?.level || "");
  const [track, setTrack] = useState(initial?.track || "");
  const [subjects, setSubjects] = useState<string[]>(initial?.subjects || []);
  const [stepIndex, setStepIndex] = useState(0);
  const step = steps[stepIndex].id;
  const [complete, setComplete] = useState(false);
  const [personal, setPersonal] = useState({
    name: user?.name || "",
    email: user?.email || "",
    phone:
      data.student_contacts.find((contact) => contact.student_id === user?.id)
        ?.whatsapp_number || "",
    guardian_name: "",
    guardian_phone: "",
  });
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  useEffect(() => {
    const source = catalog.value;
    if (!source || !level) return;
    if (!source.levels.some((l) => l.id === level)) {
      setLevel("");
      setTrack("");
      setSubjects([]);
      return;
    }
    if (
      track &&
      !source.tracks.some((t) => t.id === track && t.level_id === level)
    ) {
      setTrack("");
      setSubjects([]);
      return;
    }
    const allowed = new Set(
      registrationSubjects(source, level, track).map((s) => s.id),
    );
    setSubjects((current) => current.filter((id) => allowed.has(id)));
  }, [catalog.value, level, track]);
  const tracks =
    catalog.value?.tracks.filter((t) => t.level_id === level) || [];
  const available = catalog.value
    ? registrationSubjects(catalog.value, level, track)
    : [];
  const selected = available.filter((s) => subjects.includes(s.id));
  const validCurriculum =
    !!catalog.value?.levels.some((item) => item.id === level) &&
    (!tracks.length || tracks.some((item) => item.id === track));
  const validSubjects =
    validCurriculum &&
    selected.length > 0 &&
    selected.length === subjects.length;

  async function submitStep() {
    if (!validCurriculum)
      throw Error("Choisis ton niveau et ta filière si elle est proposée.");
    if (step !== "curriculum" && !validSubjects)
      throw Error("Sélectionne au moins une matière.");
    if (step !== "personal") {
      setStepIndex(stepIndex + 1);
      return;
    }
    if (!supabase) throw Error("Le service d’inscription est indisponible.");
    if (
      !user &&
      (password.length < passwordLength.minLength ||
        password.length > passwordLength.maxLength)
    )
      throw Error(
        `Le mot de passe doit contenir entre ${passwordLength.minLength} et ${passwordLength.maxLength} caractères.`,
      );
    if (!user && password !== confirmation)
      throw Error("Les mots de passe ne correspondent pas.");
    const info = {
      ...personal,
      phone: normalizeWhatsApp(personal.phone),
      guardian_phone: personal.guardian_phone
        ? normalizeWhatsApp(personal.guardian_phone)
        : "",
    };
    if (user) {
      await registrationRPC("submit_registration", {
        p_level_id: level,
        p_track_id: track || null,
        p_subject_ids: subjects,
        p_personal_info: info,
      });
    } else {
      const result = await supabase.auth.signUp({
        email: personal.email,
        password,
        options: {
          emailRedirectTo: `${appURL}/auth/callback`,
          data: {
            display_name: personal.name,
            whatsapp_number: info.phone,
            registration: {
              level_id: level,
              track_id: track || null,
              subject_ids: subjects,
              personal_info: info,
            },
          },
        },
      });
      if (result.error) throw Error(result.error.message);
      // A duplicate signup may return an obfuscated user with no identities.
      if (result.data.user?.identities?.length === 0)
        throw Error(
          "Cette adresse possède peut-être déjà un compte. Connecte-toi ou utilise la récupération du mot de passe.",
        );
      // Pack checkout is retained as a separate payment request, never an assignment.
      if (
        result.data.user &&
        initial?.pack &&
        initial.level === level &&
        (initial.track || "") === track &&
        initial.subjects?.length === subjects.length &&
        initial.subjects.every((s) => subjects.includes(s))
      ) {
        const checkout = {
          ...initial,
          key: initial.key || crypto.randomUUID(),
        };
        const draftKey = pendingPackKey(result.data.user.id);
        localStorage.setItem(draftKey, journeyURL("", checkout));
        if (result.data.session) {
          const pack = await supabase.rpc("request_pack_order", {
            p_pack_id: initial.pack,
            p_level_id: level,
            p_subject_ids: subjects,
            p_idempotency_key: checkout.key,
            p_course_id: initial.course || null,
            p_exercise_id: initial.exercise || null,
          });
          if (!pack.error) localStorage.removeItem(draftKey);
        }
      }
    }
    setPassword("");
    setConfirmation("");
    setComplete(true);
    await refresh();
    const session = await supabase.auth.getSession();
    if (session.data.session) navigate("/admission", { replace: true });
  }
  return (
    <div className="auth-page registration-page">
      <div className="auth-brand">
        <Logo />
        <Link to="/">Retour à l’accueil</Link>
        {user && (
          <Button variant="secondary" onClick={() => void logout()}>
            Se déconnecter
          </Button>
        )}
      </div>
      <main className="registration-container">
        <Panel title="Demande d’inscription">
          {complete ? (
            <div className="stack">
              <Notice tone="success">
                Ta demande est enregistrée. Elle est en attente d’admission par
                l’administration. Si une confirmation d’adresse est demandée,
                utilise le lien reçu par email puis connecte-toi pour suivre ton
                dossier.
              </Notice>
              <ButtonLink to="/connexion">Se connecter</ButtonLink>
            </div>
          ) : (
            <>
              <EnrollmentSteps steps={steps} current={stepIndex} />
              {catalog.loading ? (
                <Loading />
              ) : catalog.error ? (
                <>
                  <Notice tone="error">{catalog.error}</Notice>
                  <Button onClick={catalog.reload}>Réessayer</Button>
                </>
              ) : (
                <AsyncForm key={step} onSubmit={submitStep}>
                  {step === "curriculum" && (
                    <>
                      <Field label="Niveau scolaire">
                        <select
                          aria-label="Niveau scolaire"
                          required
                          value={level}
                          onChange={(e) => {
                            setLevel(e.target.value);
                            setTrack("");
                            setSubjects([]);
                          }}
                        >
                          <option value="">Choisir un niveau</option>
                          {catalog.value?.levels.map((l) => (
                            <option key={l.id} value={l.id}>
                              {l.label}
                            </option>
                          ))}
                        </select>
                      </Field>
                      {!!tracks.length && (
                        <Field label="Filière">
                          <select
                            aria-label="Filière"
                            required
                            value={track}
                            onChange={(e) => {
                              setTrack(e.target.value);
                              setSubjects([]);
                            }}
                          >
                            <option value="">Choisir une filière</option>
                            {tracks.map((t) => (
                              <option key={t.id} value={t.id}>
                                {t.label}
                              </option>
                            ))}
                          </select>
                        </Field>
                      )}
                    </>
                  )}
                  {step === "subjects" && (
                    <fieldset className="checkbox-group">
                      <legend>Matières souhaitées</legend>
                      {available.map((s) => (
                        <label key={s.id} className="checkbox-row">
                          <input
                            type="checkbox"
                            checked={subjects.includes(s.id)}
                            onChange={(e) =>
                              setSubjects(
                                e.target.checked
                                  ? [...subjects, s.id]
                                  : subjects.filter((id) => id !== s.id),
                              )
                            }
                          />
                          {s.label}
                        </label>
                      ))}
                      {!available.length && (
                        <Empty
                          title="Aucune matière proposée pour ce choix"
                          description="Contacte l’administration ou choisis un autre parcours."
                        />
                      )}
                    </fieldset>
                  )}
                  {step === "personal" && (
                    <>
                      {personalFields.map(({ key, label, ...attributes }) => (
                        <Field key={key} label={label}>
                          <input
                            {...attributes}
                            name={key}
                            value={personal[key]}
                            onChange={(event) =>
                              setPersonal({
                                ...personal,
                                [key]: event.target.value,
                              })
                            }
                          />
                        </Field>
                      ))}
                      {!user && (
                        <>
                          <Field label="Mot de passe">
                            <input
                              type="password"
                              autoComplete="new-password"
                              required
                              {...passwordLength}
                              value={password}
                              onChange={(e) => setPassword(e.target.value)}
                            />
                          </Field>
                          <Field label="Confirmer le mot de passe">
                            <input
                              type="password"
                              autoComplete="new-password"
                              required
                              {...passwordLength}
                              value={confirmation}
                              onChange={(e) => setConfirmation(e.target.value)}
                            />
                          </Field>
                        </>
                      )}
                      <Notice>
                        L’administration examinera ta demande puis choisira ta
                        classe. Tu pourras suivre chaque étape dans ton espace.
                      </Notice>
                      <label className="checkbox-row">
                        <input type="checkbox" required />
                        J’accepte les{" "}
                        <Link to="/conditions">
                          conditions d’utilisation
                        </Link>{" "}
                        et l’
                        <Link to="/confidentialite">
                          information de confidentialité
                        </Link>
                        .
                      </label>
                    </>
                  )}
                  <div className="actions">
                    {stepIndex > 0 && (
                      <Button
                        type="button"
                        variant="secondary"
                        onClick={() => setStepIndex(stepIndex - 1)}
                      >
                        Retour
                      </Button>
                    )}
                    <Button
                      type="submit"
                      disabled={
                        !validCurriculum ||
                        (step !== "curriculum" && !validSubjects)
                      }
                    >
                      {step === "personal"
                        ? "Confirmer ma demande"
                        : "Continuer"}
                    </Button>
                  </div>
                </AsyncForm>
              )}
            </>
          )}
          {!user && (
            <p>
              Déjà un compte ? <Link to="/connexion">Se connecter</Link>
            </p>
          )}
        </Panel>
      </main>
    </div>
  );
}

export function RegistrationStatus({
  id,
  standalone = false,
}: {
  id: string;
  standalone?: boolean;
}) {
  const { logout, data, user, refresh } = useApp();
  const pendingPack =
    standalone && user
      ? checkoutJourney(localStorage.getItem(pendingPackKey(user.id)) || "")
      : null;
  const sourceStatus =
    data.admission_requests.find((a) => a.id === id)?.status || "";
  const detail = useRegistrationRPC<RegistrationRecord>(
    "registration_detail",
    { p_request_id: id },
    sourceStatus,
  );
  const r = detail.value;
  const body = (
    <Panel title="Mon inscription">
      {detail.loading ? (
        <Loading />
      ) : detail.error ? (
        <Notice tone="error">{detail.error}</Notice>
      ) : (
        r && (
          <div className="stack">
            <Badge status={r.status}>
              {r.status === "pending" ? "En attente d’admission" : undefined}
            </Badge>
            <h2>{r.personal_info.name}</h2>
            <p>
              {r.level_label}
              {r.track_label && ` · ${r.track_label}`}
            </p>
            <p>{r.selected_subjects.map((s) => s.label).join(" · ")}</p>
            <p>
              {r.status === "pending"
                ? "Ta demande a été transmise à l’administration pour examen."
                : r.status === "admitted"
                  ? "Ton admission est validée. L’administration prépare ton affectation à une classe."
                  : r.status === "rejected"
                    ? "L’administration a refusé ta demande."
                    : "Retrouve ci-dessous tes affectations actuelles."}
            </p>
            {r.public_message && <Notice>{r.public_message}</Notice>}
            {r.status === "rejected" && (
              <ButtonLink to="/inscription" variant="secondary">
                Compléter une nouvelle demande
              </ButtonLink>
            )}
            {pendingPack && (
              <ButtonLink
                to={journeyURL("/packs", pendingPack)}
                variant="secondary"
              >
                Reprendre mon choix de pack
              </ButtonLink>
            )}
            {r.classes.map((c) => (
              <div className="inner-card" key={c.id}>
                <h3>{c.name}</h3>
                {c.teaching?.map((t, i) => (
                  <p key={i}>
                    {t.subject} · {t.teacher || "Professeur à désigner"}
                  </p>
                ))}
                <h4>Emploi du temps</h4>
                {c.schedule.length ? (
                  c.schedule.map((s) => (
                    <p key={s.id}>
                      {date(s.starts_at, true)} → {date(s.ends_at, true)}
                    </p>
                  ))
                ) : (
                  <p>Aucune séance planifiée.</p>
                )}
              </div>
            ))}
            {r.status === "assigned" && (
              <div className="actions">
                <ButtonLink to="/etudiant/matieres">
                  Mes matières et ressources
                </ButtonLink>
                <ButtonLink to="/etudiant/seances" variant="secondary">
                  Mes séances
                </ButtonLink>
              </div>
            )}
            <details>
              <summary>Historique de la demande</summary>
              {r.status_history.map((h, i) => (
                <p key={i}>
                  <Badge status={h.status} /> {date(h.at, true)}
                  {h.message && ` · ${h.message}`}
                </p>
              ))}
            </details>
          </div>
        )
      )}
      <div className="actions">
        <Button
          variant="secondary"
          onClick={() => {
            detail.reload();
            if (standalone) void refresh();
          }}
        >
          Actualiser mon statut
        </Button>
        {standalone && (
          <Button variant="secondary" onClick={() => void logout()}>
            Se déconnecter
          </Button>
        )}
      </div>
    </Panel>
  );
  return standalone ? (
    <div className="auth-page">
      <div className="auth-brand">
        <Logo />
      </div>
      <main className="registration-container">{body}</main>
    </div>
  ) : (
    body
  );
}
