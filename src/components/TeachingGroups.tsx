import { X } from "lucide-react";
import { useId, useState } from "react";
import { useApp } from "../app/AppProvider";
import { audienceIds, spaceInfo } from "../lib/utils";
import type { TeachingAudience } from "../lib/types";

export function useTeachingGroups(
  initial?: TeachingAudience,
  preferred?: string | null,
) {
  const { data, user } = useApp();
  const choices = data.teaching_spaces.filter((space) => {
    const { cs, schoolClass } = spaceInfo(data, space);
    return (
      space.teacher_id === user?.id &&
      space.is_active &&
      cs?.is_active &&
      schoolClass?.status === "active" &&
      data.academic_years.some(
        (y) => y.id === schoolClass.academic_year_id && y.status === "active",
      )
    );
  });
  const [ids, setIds] = useState<string[]>(() => {
    if (initial) return audienceIds(initial);
    const first =
      choices.find((s) => s.id === preferred) ??
      (choices.length === 1 ? choices[0] : undefined);
    return first ? [first.id] : [];
  });
  function payload() {
    if (!ids.length)
      throw Error("Sélectionnez au moins un groupe destinataire.");
    return { teaching_space_id: ids[0], additional_space_ids: ids.slice(1) };
  }
  return { choices, ids, setIds, payload, owner: initial?.teaching_space_id };
}

export function TeachingGroups({
  selection,
}: {
  selection: ReturnType<typeof useTeachingGroups>;
}) {
  const { data } = useApp();
  const { choices, ids, setIds, owner } = selection;
  const selectId = useId();
  const remaining = choices.filter((s) => !ids.includes(s.id));
  function label(id: string) {
    const { schoolClass, subject } = spaceInfo(data, id);
    return (
      [schoolClass?.name, subject?.label].filter(Boolean).join(" · ") ||
      "Groupe indisponible"
    );
  }
  return (
    <div className="teaching-groups">
      <label htmlFor={selectId}>Groupes destinataires</label>
      <select
        id={selectId}
        value=""
        required={ids.length === 0}
        disabled={remaining.length === 0}
        onChange={(event) => {
          const nextId = event.currentTarget.value;
          if (nextId)
            setIds((previous) =>
              previous.includes(nextId) ? previous : [...previous, nextId],
            );
        }}
      >
        <option value="" disabled>
          {remaining.length
            ? "Ajouter un groupe…"
            : choices.length
              ? "Tous les groupes sont sélectionnés"
              : "Aucun groupe disponible"}
        </option>
        {remaining.map((s) => (
          <option key={s.id} value={s.id}>
            {label(s.id)}
          </option>
        ))}
      </select>
      {ids.length > 0 && (
        <ul className="selected-groups" aria-label="Groupes sélectionnés">
          {ids.map((id) => (
            <li key={id}>
              {label(id)}
              {id !== owner && (
                <button
                  type="button"
                  aria-label={`Retirer ${label(id)}`}
                  onClick={() =>
                    setIds((previous) => previous.filter((item) => item !== id))
                  }
                >
                  <X size={16} aria-hidden="true" />
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
