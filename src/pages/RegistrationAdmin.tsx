import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { useApp } from "../app/AppProvider";
import { date } from "../lib/utils";
import {
  registrationRPC,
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
  Notice,
  PageHeader,
  Panel,
  SearchInput,
} from "../components/ui";

export function RegistrationInbox({
  assignment = false,
}: {
  assignment?: boolean;
}) {
  const catalog = useRegistrationRPC<RegistrationCatalog>(
    "registration_catalog",
  );
  const [query, setQuery] = useState("");
  const [search, setSearch] = useState("");
  const [level, setLevel] = useState("");
  const [track, setTrack] = useState("");
  const [subject, setSubject] = useState("");
  const [status, setStatus] = useState(
    assignment ? "awaiting_assignment" : "pending",
  );
  const [offset, setOffset] = useState(0);
  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(query);
      setOffset(0);
    }, 250);
    return () => clearTimeout(timer);
  }, [query]);
  const result = useRegistrationRPC<{
    rows: RegistrationRecord[];
    counts: Record<string, number>;
    total: number;
  }>("registration_inbox", {
    p_query: search,
    p_level_id: level || null,
    p_track_id: track || null,
    p_subject_id: subject || null,
    p_status: status,
    p_offset: offset,
  });
  return (
    <>
      <PageHeader
        title={
          assignment ? "Affectation aux classes" : "Demandes d’inscription"
        }
        description={
          assignment
            ? "Choisissez une classe après validation de l’admission."
            : "Examinez les informations pédagogiques et personnelles avant l’admission."
        }
        action={
          <ButtonLink
            variant="secondary"
            to={assignment ? "/admin/admissions" : "/admin/affectations"}
          >
            {assignment ? "Demandes d’inscription" : "Affectation aux classes"}
          </ButtonLink>
        }
      />
      <Panel>
        <div className="registration-counts">
          {[
            ["pending", "En attente"],
            ["admitted", "Admis"],
            ["partially_assigned", "Affectation partielle"],
            ["assigned", "Affectés"],
            ["rejected", "Refusés"],
          ].map(([value, label]) => (
            <Button
              key={value}
              variant={status === value ? "primary" : "secondary"}
              onClick={() => {
                setStatus(value);
                setOffset(0);
              }}
            >
              {label} ({result.value?.counts[value] || 0})
            </Button>
          ))}
        </div>
        <div className="filters">
          <SearchInput
            value={query}
            onChange={setQuery}
            placeholder="Nom, email ou téléphone…"
          />
          <select
            aria-label="Filtrer par niveau"
            value={level}
            onChange={(e) => {
              setLevel(e.target.value);
              setTrack("");
              setSubject("");
              setOffset(0);
            }}
          >
            <option value="">Tous les niveaux</option>
            {catalog.value?.levels.map((l) => (
              <option key={l.id} value={l.id}>
                {l.label}
              </option>
            ))}
          </select>
          <select
            aria-label="Filtrer par filière"
            value={track}
            onChange={(e) => {
              setTrack(e.target.value);
              setSubject("");
              setOffset(0);
            }}
          >
            <option value="">Toutes les filières</option>
            {catalog.value?.tracks
              .filter((t) => !level || t.level_id === level)
              .map((t) => (
                <option key={t.id} value={t.id}>
                  {t.label}
                </option>
              ))}
          </select>
          <select
            aria-label="Filtrer par matière"
            value={subject}
            onChange={(e) => {
              setSubject(e.target.value);
              setOffset(0);
            }}
          >
            <option value="">Toutes les matières</option>
            {catalog.value?.subjects
              .filter((s) =>
                catalog.value!.links.some(
                  (l) =>
                    l.subject_id === s.id &&
                    (!level || l.level_id === level) &&
                    (!track || l.track_id === track),
                ),
              )
              .map((s) => (
                <option key={s.id} value={s.id}>
                  {s.label}
                </option>
              ))}
          </select>
          <select
            aria-label="Filtrer par statut"
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setOffset(0);
            }}
          >
            <option value="">Tous les statuts</option>
            <option value="pending">En attente d’admission</option>
            <option value="admitted">Admis — En attente d’affectation</option>
            <option value="awaiting_assignment">À affecter</option>
            <option value="partially_assigned">Affectation partielle</option>
            <option value="assigned">Affectation complète</option>
            <option value="rejected">Refusée</option>
          </select>
        </div>
        {catalog.error && <Notice tone="error">{catalog.error}</Notice>}
        {result.loading ? (
          <Loading />
        ) : result.error ? (
          <Notice tone="error">{result.error}</Notice>
        ) : !result.value?.rows.length ? (
          <Empty
            title="Aucune demande dans cette sélection"
            description="Les demandes reçues apparaîtront ici. Vous pouvez modifier les filtres."
          />
        ) : (
          <div className="table-wrap">
            <table className="responsive-table">
              <thead>
                <tr>
                  <th>Étudiant et coordonnées</th>
                  <th>Niveau et filière</th>
                  <th>Matières</th>
                  <th>Date</th>
                  <th>Statut</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {result.value.rows.map((r) => (
                  <tr key={r.id}>
                    <td data-label="Étudiant et coordonnées">
                      <strong>{r.personal_info.name}</strong>
                      <div>{r.personal_info.email}</div>
                      <div>{r.personal_info.phone}</div>
                    </td>
                    <td data-label="Niveau et filière">
                      {r.level_label}
                      <div>{r.track_label}</div>
                    </td>
                    <td data-label="Matières">
                      {r.selected_subjects.map((s) => s.label).join(" · ")}
                    </td>
                    <td data-label="Date">{date(r.created_at, true)}</td>
                    <td data-label="Statut">
                      <Badge status={r.status}>
                        {r.status === "pending"
                          ? "En attente d’admission"
                          : undefined}
                      </Badge>
                    </td>
                    <td>
                      <ButtonLink
                        variant="secondary"
                        to={`/admin/inscriptions/${r.id}`}
                      >
                        {["admitted", "partially_assigned"].includes(r.status)
                          ? "Affecter"
                          : "Voir le dossier"}
                      </ButtonLink>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <div className="actions">
          <Button
            variant="secondary"
            disabled={offset === 0 || result.loading}
            onClick={() => setOffset(Math.max(0, offset - 20))}
          >
            Précédent
          </Button>
          <span>
            {result.value?.total || 0} demande(s) · page {offset / 20 + 1}
          </span>
          <Button
            variant="secondary"
            disabled={
              result.loading || offset + 20 >= (result.value?.total || 0)
            }
            onClick={() => setOffset(offset + 20)}
          >
            Suivant
          </Button>
          <Button variant="secondary" onClick={result.reload}>
            Actualiser
          </Button>
        </div>
      </Panel>
    </>
  );
}

export function RegistrationDetail() {
  const { id } = useParams();
  const { refresh, notify } = useApp();
  const detail = useRegistrationRPC<RegistrationRecord>("registration_detail", {
    p_request_id: id,
  });
  const [classId, setClassId] = useState("");
  const [decision, setDecision] = useState("admitted");
  const r = detail.value;
  async function changed(message: string) {
    notify(message);
    detail.reload();
    await refresh();
  }
  return (
    <>
      <PageHeader title="Dossier d’inscription" back="/admin/admissions" />
      {detail.loading ? (
        <Loading />
      ) : detail.error ? (
        <>
          <Notice tone="error">{detail.error}</Notice>
          <Button onClick={detail.reload}>Réessayer</Button>
        </>
      ) : (
        r && (
          <>
            <div className="split-layout">
              <Panel title="Informations de l’étudiant">
                <Badge status={r.status}>
                  {r.status === "pending"
                    ? "En attente d’admission"
                    : undefined}
                </Badge>
                <h2>{r.personal_info.name}</h2>
                <dl className="detail-list">
                  {[
                    ["Niveau", r.level_label],
                    ["Filière", r.track_label || "Sans filière"],
                    [
                      "Matières",
                      r.selected_subjects.map((s) => s.label).join(" · "),
                    ],
                    ["Email", r.personal_info.email],
                    ["Téléphone", r.personal_info.phone],
                    ["Parent / tuteur", r.personal_info.guardian_name],
                    ["Téléphone du parent", r.personal_info.guardian_phone],
                    ["Date de la demande", date(r.created_at, true)],
                  ].map(([label, value]) => (
                    <div key={label}>
                      <dt>{label}</dt>
                      <dd>{value || "—"}</dd>
                    </div>
                  ))}
                </dl>
                {r.public_message && <Notice>{r.public_message}</Notice>}
              </Panel>
              <Panel
                title={
                  r.status === "pending"
                    ? "Décision d’admission"
                    : "Affectation aux classes"
                }
              >
                {r.status === "pending" ? (
                  <AsyncForm
                    onSubmit={async (form) => {
                      await registrationRPC("review_registration", {
                        p_request_id: r.id,
                        p_decision: decision,
                        p_message: String(
                          new FormData(form).get("message") || "",
                        ),
                      });
                      await changed(
                        decision === "admitted"
                          ? "Admission validée. Choisissez maintenant une classe."
                          : "Demande refusée avec motif.",
                      );
                    }}
                  >
                    <Notice>
                      L’admission ne crée aucune inscription à une classe et
                      n’accorde aucun accès aux ressources.
                    </Notice>
                    <Field label="Décision">
                      <select
                        aria-label="Décision"
                        value={decision}
                        onChange={(e) => setDecision(e.target.value)}
                      >
                        <option value="admitted">Accepter l’admission</option>
                        <option value="rejected">Refuser la demande</option>
                      </select>
                    </Field>
                    <Field
                      label={
                        decision === "rejected"
                          ? "Motif du refus"
                          : "Message à l’étudiant (facultatif)"
                      }
                    >
                      <textarea
                        name="message"
                        required={decision === "rejected"}
                        maxLength={2000}
                        rows={4}
                      />
                    </Field>
                    <Button type="submit">
                      {decision === "rejected"
                        ? "Confirmer le refus"
                        : "Valider l’admission"}
                    </Button>
                  </AsyncForm>
                ) : ["admitted", "partially_assigned"].includes(r.status) ? (
                  <AsyncForm
                    onSubmit={async () => {
                      await registrationRPC("assign_registration", {
                        p_request_id: r.id,
                        p_class_id: classId,
                      });
                      setClassId("");
                      await changed(
                        "Affectation confirmée. Les accès aux matières choisies sont ouverts.",
                      );
                    }}
                  >
                    <Notice>
                      Les classes regroupent plusieurs matières. Choisissez un
                      groupe compatible avec le niveau, la filière et toutes les
                      matières demandées. Les places sont vérifiées à la
                      confirmation.
                    </Notice>
                    <Field label="Classe compatible">
                      <select
                        aria-label="Classe compatible"
                        required
                        value={classId}
                        onChange={(e) => setClassId(e.target.value)}
                      >
                        <option value="">Choisir une classe</option>
                        {r.classes.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.name} · {c.capacity - c.enrolled_count} place(s)
                          </option>
                        ))}
                      </select>
                    </Field>
                    {!r.classes.length && (
                      <Empty
                        title="Aucune classe compatible disponible"
                        description="Vérifiez les matières, la filière, l’année scolaire courante et les places disponibles."
                        action={
                          <ButtonLink to="/admin/classes">
                            Gérer les classes
                          </ButtonLink>
                        }
                      />
                    )}
                    {r.classes
                      .filter((c) => c.id === classId)
                      .map((c) => (
                        <div key={c.id} className="inner-card">
                          <h3>{c.name}</h3>
                          <p>
                            {c.enrolled_count} inscrit(s) ·{" "}
                            {c.capacity - c.enrolled_count} place(s)
                            disponible(s)
                          </p>
                          {c.teaching?.map((t, i) => (
                            <p key={i}>
                              {t.subject} ·{" "}
                              {t.teacher || "Professeur à désigner"}
                            </p>
                          ))}
                          <h4>Emploi du temps</h4>
                          {c.schedule.length ? (
                            c.schedule.map((s) => (
                              <p key={s.id}>
                                {date(s.starts_at, true)} →{" "}
                                {date(s.ends_at, true)}
                              </p>
                            ))
                          ) : (
                            <p>Aucune séance planifiée.</p>
                          )}
                        </div>
                      ))}
                    <Button type="submit" disabled={!classId}>
                      Confirmer l’affectation
                    </Button>
                  </AsyncForm>
                ) : (
                  <div className="stack">
                    <Badge status={r.status}>
                      {r.status === "pending"
                        ? "En attente d’admission"
                        : undefined}
                    </Badge>
                    {r.status === "assigned" &&
                      r.classes.map((c) => <p key={c.id}>Classe : {c.name}</p>)}
                    <ButtonLink
                      to={`/admin/etudiants/${r.student_id}`}
                      variant="secondary"
                    >
                      Voir le profil étudiant
                    </ButtonLink>
                  </div>
                )}
              </Panel>
            </div>
            <Panel title="Historique des statuts">
              {r.status_history.map((h, i) => (
                <p key={i}>
                  <Badge status={h.status} /> {date(h.at, true)}
                  {h.message && ` · ${h.message}`}
                </p>
              ))}
            </Panel>
          </>
        )
      )}
    </>
  );
}
export function Assignments() {
  return <RegistrationInbox assignment />;
}
