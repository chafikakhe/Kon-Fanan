import { useEffect, useState } from "react";
import Registration, { RegistrationStatus } from "./Registration";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import {
  BookOpen,
  ArrowLeft,
  Eye,
  EyeOff,
  ArrowRight,
  ShieldCheck,
  Clock,
  Check,
  GraduationCap,
  Users,
  Settings2,
  Mail,
} from "lucide-react";
import { useApp } from "../app/AppProvider";
import { appURL, supabase, demoEnabled } from "../lib/supabase";
import { StudentPacks } from "./Discovery";
import { accountHome, roleLabel } from "../lib/utils";
import type { Role } from "../lib/types";
import { passwordLength } from "../lib/passwords";
import { normalizeWhatsApp } from "../lib/whatsapp";
import {
  Logo,
  Panel,
  Field,
  AsyncForm,
  Button,
  Notice,
  Badge,
  Loading,
  ButtonLink,
} from "../components/ui";
export default function Auth() {
  const location = useLocation(),
    navigate = useNavigate();
  const { user, loginDemo } = useApp();
  const [show, setShow] = useState(false),
    [complete, setComplete] = useState(false);
  const path = location.pathname;
  const forgot = path === "/mot-de-passe-oublie",
    reset = path === "/nouveau-mot-de-passe";
  useEffect(() => {
    const title = forgot
      ? "Mot de passe oublié"
      : reset
        ? "Nouveau mot de passe"
        : "Connexion";
    document.title = `motafawiq.ma — ${title}`;
    return () => {
      document.title = "motafawiq.ma — Apprends. Comprends. Réussis.";
    };
  }, [forgot, reset]);
  useEffect(() => {
    setComplete(false);
  }, [path]);
  if (user && !reset) return <Navigate to={accountHome(user)} replace />;
  async function submit(form: HTMLFormElement) {
    if (!supabase)
      throw Error(
        "Configurez Supabase pour utiliser l’authentification réelle. La démonstration est accessible ci-dessous.",
      );
    const fd = new FormData(form),
      email = String(fd.get("email") || ""),
      password = String(fd.get("password") || "");
    if (reset) {
      if (password !== fd.get("confirmation"))
        throw Error("Les mots de passe ne correspondent pas.");
      if (password.length < passwordLength.minLength)
        throw Error(
          `Utilise au moins ${passwordLength.minLength} caractères pour ton mot de passe.`,
        );
    }
    if (forgot) {
      await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${appURL}/nouveau-mot-de-passe`,
      });
      setComplete(true);
    } else if (reset) {
      const r = await supabase.auth.updateUser({ password });
      if (r.error)
        throw Error(
          "Ce lien ne peut plus être utilisé. Demande un nouveau lien de récupération.",
        );
      setComplete(true);
    } else {
      const r = await supabase.auth.signInWithPassword({ email, password });
      if (r.error)
        throw Error(
          r.error.code === "email_not_confirmed"
            ? "Confirme ton adresse email avant de te connecter."
            : "Adresse email ou mot de passe incorrect.",
        );
      navigate("/auth/callback", { replace: true });
    }
  }
  const title = forgot
    ? "Mot de passe oublié ?"
    : reset
      ? "Un nouveau départ."
      : "Heureux de te retrouver.";
  return (
    <div className="auth-page">
      <div className="auth-brand">
        <Logo />
        <Link to="/" className="back-link">
          <ArrowLeft size={16} />
          Retour à l’accueil
        </Link>
      </div>
      <div className="auth-grid">
        <section className="auth-editorial">
          <div className="eyebrow">LE SAVOIR OUVRE DES PORTES</div>
          <h1>
            CHAQUE JOUR,
            <br />
            UN NOUVEAU
            <br />
            <em>DÉCLIC.</em>
          </h1>
          <p>
            Une question. Une explication.
            <br />
            Et soudain, tout devient plus clair.
          </p>
          <span className="auth-mini-note">
            <BookOpen size={20} />
            Apprendre, comprendre, réussir.
          </span>
        </section>
        <Panel className="auth-form-panel">
          <span className="auth-icon">
            {forgot ? <Mail /> : <GraduationCap />}
          </span>
          <h2>{title}</h2>
          <p className="muted">
            {forgot
              ? "Un lien sécurisé pour retrouver ton espace."
              : reset
                ? `Choisis un mot de passe d’au moins ${passwordLength.minLength} caractères.`
                : "Retrouve tes cours et tes prochaines découvertes."}
          </p>
          {complete ? (
            <div className="stack">
              <Notice tone="success">
                {forgot
                  ? "Si un compte correspond à cette adresse, un email de récupération a été envoyé."
                  : "Ton mot de passe a été enregistré."}
              </Notice>
              <ButtonLink to="/connexion" variant="secondary">
                Retour à la connexion
              </ButtonLink>
            </div>
          ) : (
            <AsyncForm key={path} onSubmit={submit}>
              {!reset && (
                <Field label="Adresse email">
                  <input
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                    placeholder="toi@exemple.com"
                  />
                </Field>
              )}
              {!forgot && (
                <Field label={reset ? "Nouveau mot de passe" : "Mot de passe"}>
                  <span className="password-field">
                    <input
                      name="password"
                      aria-label={
                        reset ? "Nouveau mot de passe" : "Mot de passe"
                      }
                      type={show ? "text" : "password"}
                      autoComplete={reset ? "new-password" : "current-password"}
                      minLength={reset ? passwordLength.minLength : 1}
                      required
                      placeholder="Ton mot de passe"
                    />
                    <button
                      type="button"
                      className="icon-button"
                      onClick={() => setShow(!show)}
                      aria-label={
                        show
                          ? "Masquer le mot de passe"
                          : "Afficher le mot de passe"
                      }
                    >
                      {show ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </span>
                </Field>
              )}
              {reset && (
                <Field label="Confirmer le mot de passe">
                  <input
                    name="confirmation"
                    type={show ? "text" : "password"}
                    autoComplete="new-password"
                    minLength={passwordLength.minLength}
                    required
                    placeholder="Le même mot de passe"
                  />
                </Field>
              )}
              {!forgot && !reset && (
                <Link className="forgot-link" to="/mot-de-passe-oublie">
                  Mot de passe oublié ?
                </Link>
              )}
              <Button type="submit" className="button primary full-width">
                {forgot
                  ? "Envoyer le lien"
                  : reset
                    ? "Enregistrer mon mot de passe"
                    : "Se connecter"}
                <ArrowRight size={17} />
              </Button>
            </AsyncForm>
          )}
          {!complete && (
            <p className="auth-switch">
              Pas encore de compte ? <Link to="/inscription">S’inscrire</Link>
            </p>
          )}
          {!supabase && (
            <Notice>
              Authentification réelle non configurée.
              {!demoEnabled &&
                " Renseignez les variables Supabase pour ouvrir la plateforme."}
            </Notice>
          )}
          {demoEnabled && !forgot && !reset && (
            <div id="demo" className="demo-login">
              <span>EXPLORER LA DÉMONSTRATION</span>
              <p>Données fictives · aucun compte requis</p>
              <div>
                {(["student", "teacher", "admin"] as Role[]).map((role, i) => {
                  const Icon = [GraduationCap, Users, Settings2][i];
                  return (
                    <button key={role} onClick={() => loginDemo(role)}>
                      <Icon size={19} />
                      {roleLabel(role)}
                      <ArrowRight size={14} />
                    </button>
                  );
                })}
              </div>
            </div>
          )}
          <div className="auth-security">
            <ShieldCheck size={14} />
            Un espace personnel, des accès encadrés.
          </div>
        </Panel>
      </div>
      <footer className="auth-footer">
        <div className="footer-brand">
          <Logo compact />
          <span>motafawiq.ma © 2026</span>
        </div>
        <span>Du collège au lycée, à ton rythme.</span>
      </footer>
    </div>
  );
}
export function AuthCallback() {
  const { user, loading, refresh } = useApp();
  const [error, setError] = useState(""),
    [done, setDone] = useState(false);
  useEffect(() => {
    let alive = true;
    async function run() {
      if (!supabase) {
        setDone(true);
        return;
      }
      const code = new URLSearchParams(window.location.search).get("code");
      if (code) {
        const r = await supabase.auth.exchangeCodeForSession(code);
        if (r.error) {
          const s = await supabase.auth.getSession();
          if (!s.data.session) throw Error("Le lien est invalide ou expiré.");
        }
      }
      localStorage.removeItem("kf-requested-class");
      await refresh();
      if (alive) setDone(true);
    }
    void run().catch((e) => setError(e.message));
    return () => {
      alive = false;
    };
  }, []);
  if (error)
    return (
      <div className="full-state">
        <Notice tone="error">{error}</Notice>
        <ButtonLink to="/connexion">Se connecter</ButtonLink>
      </div>
    );
  if (loading || !done)
    return (
      <div className="full-state">
        <Loading />
      </div>
    );
  return <Navigate replace to={accountHome(user)} />;
}
export function AccountState({ suspended = false }: { suspended?: boolean }) {
  const { user, data, loading, logout, refresh, mutate } = useApp();
  const [msg, setMsg] = useState("");
  if (loading) return <Loading />;
  const home = accountHome(user);
  if (!user || home !== (suspended ? "/compte-suspendu" : "/admission"))
    return <Navigate to={home} replace />;
  const registration = data.admission_requests
    .filter((a) => a.student_id === user.id && a.level_id)
    .sort((a, b) => b.created_at.localeCompare(a.created_at))[0];
  if (registration && !suspended)
    return (
      <RegistrationStatus
        key={registration.id}
        id={registration.id}
        standalone
      />
    );
  if (
    !suspended &&
    user.role === "student" &&
    data.account_access.some(
      (a) => a.user_id === user.id && a.requires_class_assignment,
    ) &&
    !registration &&
    !data.class_enrollments.some(
      (e) => e.student_id === user.id && e.status === "active",
    )
  )
    return <Registration />;
  if (
    !suspended &&
    user.role === "student" &&
    ["pending", "rejected"].includes(user.status) &&
    !data.admission_requests.some((a) => a.student_id === user.id) &&
    !data.pack_orders.some((o) => o.student_id === user.id)
  )
    return <Registration />;
  const admission = data.admission_requests.find(
    (a) => a.student_id === user.id,
  );
  const contact = data.student_contacts.find((c) => c.student_id === user.id);
  const requestedPack = data.pack_orders.some(
    (order) =>
      order.student_id === user.id &&
      ["pending_review", "active"].includes(order.status),
  );
  return (
    <div className="account-state auth-page">
      <div className="auth-brand">
        <Logo />
        <Button variant="ghost" onClick={() => void logout()}>
          Se déconnecter
        </Button>
      </div>
      <Panel className="account-state-card">
        <span className="state-illustration">
          {suspended ? <ShieldCheck size={40} /> : <Clock size={40} />}
        </span>
        <Badge
          status={
            suspended
              ? "suspended"
              : user.status === "rejected"
                ? "rejected"
                : "pending"
          }
        />
        <h1>
          {suspended
            ? "Ton accès est temporairement suspendu."
            : user.status === "rejected"
              ? "Une réponse à ta demande."
              : "Ton compte est en cours de traitement."}
        </h1>
        <p>
          {suspended
            ? "Contacte ton administration pour connaître les prochaines étapes."
            : user.status === "rejected"
              ? admission?.public_message ||
                "L’administration n’a pas donné suite à ta demande."
              : "L’administration examine ton inscription. Tu recevras un message sur ton numéro WhatsApp dès que ton compte sera validé."}
        </p>
        <div className="identity-line">
          <span className="avatar">{user.name.charAt(0)}</span>
          <strong>{user.name}</strong>
        </div>
        {!suspended &&
          user.status === "pending" &&
          (contact ? (
            <p>Numéro WhatsApp : {contact.whatsapp_number}</p>
          ) : (
            <AsyncForm
              onSubmit={async (form) => {
                await mutate("save_student_contact", {
                  p_whatsapp_number: normalizeWhatsApp(
                    String(new FormData(form).get("whatsapp") || ""),
                  ),
                });
                setMsg("Ton numéro WhatsApp a été enregistré.");
              }}
            >
              <Field label="Ton numéro WhatsApp">
                <input
                  name="whatsapp"
                  type="tel"
                  required
                  maxLength={25}
                  placeholder="+212 6 12 34 56 78"
                />
              </Field>
              <Button type="submit">Enregistrer mon numéro WhatsApp</Button>
            </AsyncForm>
          ))}
        {!suspended && user.status === "pending" && (
          <ol className="admission-steps">
            <li>
              <Check size={16} />
              Compte créé
            </li>
            <li>
              {admission || requestedPack ? (
                <Check size={16} />
              ) : (
                <span>2</span>
              )}
              {requestedPack
                ? "Pack et matières sélectionnés"
                : admission
                  ? "Demande envoyée"
                  : "Demande à compléter"}
            </li>
            <li>
              <Clock size={16} />
              Validation de l’administration
            </li>
          </ol>
        )}
        {msg && <Notice tone="success">{msg}</Notice>}
        {!suspended && user.role === "student" && <StudentPacks />}
        <div className="actions">
          <Button onClick={() => void refresh()}>Actualiser mon statut</Button>
          <Button variant="secondary" onClick={() => void logout()}>
            Se déconnecter
          </Button>
        </div>
      </Panel>
    </div>
  );
}
