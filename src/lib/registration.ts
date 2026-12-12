import { useEffect, useState } from "react";
import { supabase } from "./supabase";
import { errorMessage } from "./utils";
import type { Data, Level, Subject, User } from "./types";

export function canRegister(user: User | null, data: Data) {
  if (!user) return true;
  if (
    user.role !== "student" ||
    ["suspended", "archived"].includes(user.status)
  )
    return false;
  const hasRequest = data.admission_requests.some(
    (request) =>
      request.student_id === user.id &&
      request.level_id &&
      !["rejected", "withdrawn"].includes(request.status),
  );
  const enrolled = data.class_enrollments.some(
    (enrollment) =>
      enrollment.student_id === user.id && enrollment.status === "active",
  );
  return !hasRequest && !enrolled;
}

export interface RegistrationCatalog {
  levels: Level[];
  subjects: Subject[];
  tracks: { id: string; level_id: string; label: string }[];
  links: { level_id: string; track_id: string | null; subject_id: string }[];
}
export interface RegistrationRecord {
  id: string;
  student_id: string;
  level_id: string;
  track_id: string | null;
  subject_ids: string[];
  status: string;
  created_at: string;
  decided_at: string | null;
  public_message: string;
  personal_info: {
    name: string;
    email: string;
    phone: string;
    guardian_name?: string;
    guardian_phone?: string;
  };
  status_history: { status: string; at: string; message: string }[];
  level_label: string;
  track_label: string | null;
  selected_subjects: { id: string; label: string }[];
  classes: RegistrationClass[];
}
export interface RegistrationClass {
  id: string;
  name: string;
  capacity: number;
  enrolled_count: number;
  teaching: { subject: string; teacher: string | null }[];
  schedule: { id: string; starts_at: string; ends_at: string }[];
}
export async function registrationRPC<T>(
  name: string,
  params = {},
): Promise<T> {
  if (!supabase)
    throw Error(
      "Ce parcours nécessite la connexion à Supabase. Aucune demande fictive ne sera créée.",
    );
  const r = await supabase.rpc(name, params);
  if (r.error?.code === "PGRST202")
    throw Error(
      "Le service d’inscription est momentanément indisponible. Réessaie dans quelques instants.",
    );
  if (r.error) throw Error(errorMessage(r.error.message));
  return r.data as T;
}
export function useRegistrationRPC<T>(
  name: string,
  params = {},
  revision = "",
) {
  const key = JSON.stringify(params);
  const [value, setValue] = useState<T | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [version, setVersion] = useState(0);
  useEffect(() => {
    let alive = true;
    setLoading(true);
    setError("");
    setValue(null);
    void registrationRPC<T>(name, params)
      .then((result) => {
        if (alive) setValue(result);
      })
      .catch((e) => {
        if (alive) setError(errorMessage(e));
      })
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, [name, key, version, revision]);
  return { value, error, loading, reload: () => setVersion((n) => n + 1) };
}
export function registrationSubjects(
  catalog: RegistrationCatalog,
  level: string,
  track: string,
) {
  const ids = new Set(
    catalog.links
      .filter((l) => l.level_id === level && (l.track_id || "") === track)
      .map((l) => l.subject_id),
  );
  return catalog.subjects.filter((s) => ids.has(s.id));
}
