import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import "@fontsource/archivo-black/latin-400.css";
import {
  ArrowRight,
  BookOpen,
  Atom,
  Calculator,
  Languages,
  Lightbulb,
  Play,
  GraduationCap,
  Video,
} from "lucide-react";
import { Button, ButtonLink, Loading, Notice } from "../components/ui";
import { demoEnabled } from "../lib/supabase";
import { journeyURL, useCatalog } from "../lib/packs";
import ThreeDDrawerFooter from "../components/drawer-footer/ThreeDDrawerFooter";
import DynamicIslandNav from "../components/island-nav/DynamicIslandNav";
import { TeacherPinboard } from "../components/TeacherPinboard";
import { LearningConnections } from "../components/LearningConnections";
import { HeroBackground } from "../components/HeroBackground";
import {
  englishGradeLabels,
  isLandingLanguage,
  landingCopy,
  landingLanguages,
  type LandingLanguage,
} from "./landingCopy";

const languagePreferenceKey = "kf-landing-language";

function readLandingLanguage(): LandingLanguage {
  try {
    const saved = localStorage.getItem(languagePreferenceKey);
    return isLandingLanguage(saved) ? saved : "fr";
  } catch {
    return "fr";
  }
}

const subjects = [
  { icon: Calculator, subject: "maths", color: "mint" },
  { icon: Atom, subject: "physics", color: "yellow" },
  { icon: BookOpen, subject: "french", color: "orange" },
  { icon: Lightbulb, subject: "philosophy", color: "cream" },
] as const;

const methodCards = [
  { image: "video", color: "mint", number: "01" },
  { image: "study", color: "yellow", number: "02" },
  { image: "together", color: "orange", number: "03" },
] as const;

export default function Landing() {
  const { catalog, loading, error, retry } = useCatalog({});
  const [language, setLanguage] = useState(readLandingLanguage);
  const copy = landingCopy[language];
  const frenchLabelLanguage = language === "ary-Latn" ? "fr" : undefined;

  useEffect(() => {
    const page = document.documentElement;
    const previousLanguage = page.lang;
    const previousTitle = document.title;
    page.lang = language;
    document.title = `motafawiq.ma — ${copy.title}`;
    return () => {
      page.lang = previousLanguage;
      document.title = previousTitle;
    };
  }, [language, copy.title]);

  function changeLanguage(value: string) {
    if (!isLandingLanguage(value)) return;
    setLanguage(value);
    try {
      localStorage.setItem(languagePreferenceKey, value);
    } catch {
      // The current page can still change language when storage is unavailable.
    }
  }

  return (
    <div className="landing">
      <HeroBackground />
      <div className="hero-shade" aria-hidden="true" />
      <header className="island-header">
        <a className="header-logo" href="#accueil" aria-label={copy.homeLabel}>
          <img
            src="/branding/logo-horizontal.png"
            alt=""
            width="720"
            height="192"
          />
        </a>
        <DynamicIslandNav
          labels={copy.nav}
          lang={frenchLabelLanguage}
          items={[
            { label: copy.nav.team, icon: "user", section: "apropos" },
            { label: copy.nav.courses, icon: "book", section: "matieres" },
            { label: copy.nav.packs, icon: "layers", link: "/packs" },
            { label: copy.nav.signIn, icon: "arrow", link: "/connexion" },
          ]}
        >
          <div className="island-language">
            <Languages size={17} aria-hidden="true" />
            <span aria-hidden="true">
              {language === "ary-Latn" ? "DA" : language.toUpperCase()}
            </span>
            <select
              lang={language}
              aria-label={copy.languageLabel}
              value={language}
              onChange={(event) => changeLanguage(event.currentTarget.value)}
            >
              {landingLanguages.map(({ value, label, lang }) => (
                <option key={value} value={value} lang={lang}>
                  {label}
                </option>
              ))}
            </select>
          </div>
        </DynamicIslandNav>
      </header>
      <main>
        <section className="landing-hero" id="accueil">
          <div className="hero-content">
            <div className="hero-copy">
              <span className="hero-kicker">
                <span />
                {copy.hero.kicker}
              </span>
              <h1 lang={language}>
                {copy.hero.heading[0]}
                <br />
                {copy.hero.heading[1]}
                <br />
                <span>{copy.hero.heading[2]}</span>
              </h1>
              <p>
                {copy.hero.intro}
                <br />
                {copy.hero.support}
              </p>
              <ButtonLink to="/inscription" className="hero-start">
                {copy.hero.start} <ArrowRight size={18} aria-hidden="true" />
              </ButtonLink>
            </div>
            <nav className="hero-levels" aria-labelledby="hero-levels-title">
              <h2 id="hero-levels-title">{copy.hero.levels}</h2>
              {loading ? (
                <Loading label={copy.hero.loading} />
              ) : error ? (
                <Notice tone="error">
                  {copy.hero.error}
                  <Button variant="secondary" onClick={retry}>
                    {copy.hero.retry}
                  </Button>
                </Notice>
              ) : catalog?.levels.length ? (
                <ul className="hero-level-list">
                  {catalog.levels.map((level) => {
                    const translated =
                      language === "en"
                        ? englishGradeLabels.get(level.code)
                        : undefined;
                    return (
                      <li key={level.id}>
                        <ButtonLink
                          to={journeyURL("/decouvrir", { level: level.id })}
                          className="hero-level-link"
                        >
                          <span lang={translated ? undefined : "fr"}>
                            {translated ?? level.label}
                          </span>
                          <ArrowRight size={18} aria-hidden="true" />
                        </ButtonLink>
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <p>{copy.hero.empty}</p>
              )}
            </nav>
            <div className="hero-footnote">{copy.hero.footnote}</div>
          </div>
          <div className="sticker sun-sticker">
            <BookOpen size={42} />
          </div>
          <div className="sticker grad-sticker">
            <GraduationCap size={40} />
            <small>{copy.hero.sticker}</small>
          </div>
          <div className="hero-caption">{copy.hero.caption}</div>
        </section>
        <LearningConnections {...copy.connections} />
        <section
          id="apropos"
          className="team-section landing-section"
          aria-labelledby="team-heading"
        >
          <TeacherPinboard copy={copy} labelLanguage={frenchLabelLanguage} />
        </section>
        <section id="matieres" className="subjects-section landing-section">
          <span className="editorial-kicker">{copy.subjects.kicker}</span>
          <h2>
            <span lang={frenchLabelLanguage}>{copy.subjects.heading}</span>
            <br className="mobile-only" /> {copy.subjects.subheading}
          </h2>
          <p>{copy.subjects.range}</p>
          <div className="landing-subjects">
            {subjects.map(({ icon: Icon, subject, color }) => (
              <Link key={subject} to="/decouvrir" className="landing-subject">
                <span className={`subject-blob ${color}`}>
                  <Icon size={48} strokeWidth={1.4} aria-hidden="true" />
                </span>
                <h3 lang={frenchLabelLanguage}>{copy.subjects[subject]}</h3>
                <span>
                  {copy.subjects.link}{" "}
                  <ArrowRight size={14} aria-hidden="true" />
                </span>
              </Link>
            ))}
          </div>
          <small className="subject-footnote">{copy.subjects.footnote}</small>
        </section>
        <section id="methode" className="method-section landing-section">
          <div className="section-top">
            <div>
              <span className="editorial-kicker">{copy.method.kicker}</span>
              <h2>
                <span lang={frenchLabelLanguage}>{copy.method.heading}</span>
                <br />
                <span className="brand-name">motafawiq.ma</span>
              </h2>
            </div>
            <p>
              {copy.method.intro}
              <br />
              {copy.method.support}
            </p>
          </div>
          <div className="method-grid">
            {methodCards.map(({ image, number, color }) => (
              <article key={image}>
                <div className={`method-photo ${color}`}>
                  <img
                    src={`/images/${image}.webp`}
                    alt=""
                    loading="lazy"
                    width="600"
                    height="440"
                  />
                  <span>{number}</span>
                  {image === "video" && (
                    <div className="play-decoration">
                      <Play fill="currentColor" size={22} />
                    </div>
                  )}
                </div>
                <h3>{copy.method.cards[image].title}</h3>
                <p>{copy.method.cards[image].description}</p>
              </article>
            ))}
          </div>
        </section>
        <section id="challenges" className="challenge-banner">
          <span className="editorial-kicker">{copy.challenge.kicker}</span>
          <h2>
            {copy.challenge.heading}
            <span>.</span>
          </h2>
          <p>
            {copy.challenge.intro}
            <br />
            {copy.challenge.support}
          </p>
          <ButtonLink to="/decouvrir">
            {copy.challenge.start} <ArrowRight size={18} aria-hidden="true" />
          </ButtonLink>
          <div className="challenge-collage">
            <img
              src="/images/study.webp"
              alt={copy.challenge.studyAlt}
              loading="lazy"
              width="400"
              height="260"
            />
            <div>
              <Video size={28} aria-hidden="true" />
              <strong>{copy.challenge.live}</strong>
              <span>{copy.challenge.teacher}</span>
            </div>
            <img
              src="/images/hero.webp"
              alt={copy.challenge.groupAlt}
              loading="lazy"
              width="400"
              height="260"
            />
          </div>
        </section>
        <section className="steps-section landing-section">
          <div>
            <span className="editorial-kicker">{copy.steps.kicker}</span>
            <h2>
              {copy.steps.heading}
              <br />
              {copy.steps.subheading}
            </h2>
          </div>
          <ol>
            {copy.steps.items.map(({ title, description }, index) => (
              <li key={index}>
                <span>{String(index + 1).padStart(2, "0")}</span>
                <div>
                  <h3>{title}</h3>
                  <p>{description}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>
        <section className="final-cta">
          <img
            src="/images/books.webp"
            alt={copy.cta.imageAlt}
            loading="lazy"
            width="1400"
            height="800"
          />
          <div>
            <span>{copy.cta.kicker}</span>
            <h2>
              {copy.cta.heading}
              <br />
              {copy.cta.subheading}
            </h2>
            <ButtonLink to="/decouvrir">
              {copy.cta.explore} <ArrowRight size={18} aria-hidden="true" />
            </ButtonLink>
          </div>
        </section>
      </main>
      <ThreeDDrawerFooter
        word="motafawiq.ma"
        brandLink={{ label: copy.homeLabel, link: "/" }}
        introduction={copy.footer.tagline}
        letterText={copy.hero.footnote}
        actionLabel={copy.cta.explore}
        contact="/decouvrir"
        artworkLink={{ label: copy.cta.explore, link: "/decouvrir" }}
        headings={{
          studio: copy.footer.discover,
          library: copy.footer.account,
        }}
        links={[
          {
            group: "studio",
            label: copy.nav.team,
            link: "#apropos",
            lang: frenchLabelLanguage,
          },
          {
            group: "studio",
            label: copy.nav.courses,
            link: "#matieres",
            lang: frenchLabelLanguage,
          },
          {
            group: "studio",
            label: copy.nav.packs,
            link: "/packs",
            lang: frenchLabelLanguage,
          },
          {
            group: "library",
            label: copy.nav.signIn,
            link: "/connexion",
            lang: frenchLabelLanguage,
          },
          ...(demoEnabled
            ? [
                {
                  group: "library" as const,
                  label: copy.footer.demo,
                  link: "/connexion#demo",
                },
              ]
            : []),
        ]}
        location={{ detail: "" }}
        bottomLinks={[
          {
            label: copy.footer.privacy,
            link: "/confidentialite",
            lang: frenchLabelLanguage,
          },
          {
            label: copy.footer.terms,
            link: "/conditions",
            lang: frenchLabelLanguage,
          },
        ]}
        copyright="© {year} {brand}"
        labels={copy.footer}
      />
    </div>
  );
}
