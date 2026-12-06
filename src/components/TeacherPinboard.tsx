import { useEffect, useRef, useState, type RefObject } from "react";
import {
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
  useVelocity,
} from "framer-motion";
import { Grid2X2, Shuffle } from "lucide-react";
import type { landingCopy } from "../pages/landingCopy";

// Adapted from Pinfold, version y3xuF3B0MYwJPGB10Mgv.
// https://framer.com/m/Pinfold-PWCe9P.js@y3xuF3B0MYwJPGB10Mgv
const teamProfiles = [
  {
    name: "Salma Amrani",
    subject: "maths",
    image: "/images/team/mathematiques.webp",
  },
  {
    name: "Youssef El Mansouri",
    subject: "physics",
    image: "/images/team/physique-chimie.webp",
  },
  {
    name: "Imane Berrada",
    subject: "french",
    image: "/images/team/francais.webp",
  },
  {
    name: "Karim Alaoui",
    subject: "philosophy",
    image: "/images/team/philosophie.webp",
  },
] as const;

type Profile = (typeof teamProfiles)[number];
type LandingCopy = (typeof landingCopy)["fr"];

function grain(seed: number, index: number, axis: number) {
  let value = (seed * 374761393 + index * 668265263 + axis * 1442695041) >>> 0;
  value = Math.imul(value ^ (value >>> 13), 1274126177);
  value ^= value >>> 16;
  return ((value ^ (value >>> 15)) >>> 0) / 4294967295;
}

function TeacherNote({
  profile,
  subject,
  index,
  board,
  seed,
  neat,
  revision,
  onRaise,
  layer,
  labelLanguage,
}: {
  profile: Profile;
  subject: string;
  index: number;
  board: RefObject<HTMLUListElement | null>;
  seed: number;
  neat: boolean;
  revision: number;
  onRaise: () => void;
  layer: number;
  labelLanguage?: string;
}) {
  const calm = useReducedMotion();
  const offsetX = neat ? 0 : (grain(seed, index, 1) * 2 - 1) * 5;
  const offsetY = neat ? 0 : (grain(seed, index, 2) * 2 - 1) * 9;
  const angle = neat ? 0 : (grain(seed, index, 3) * 2 - 1) * 6;
  const x = useMotionValue(offsetX);
  const y = useMotionValue(offsetY);
  const tilt = useMotionValue(angle);
  const velocity = useVelocity(x);
  const kick = useTransform(velocity, (speed) =>
    calm ? 0 : Math.max(-14, Math.min(14, -speed * 0.012)),
  );
  const swing = useSpring(kick, { stiffness: 260, damping: 16, mass: 0.8 });
  const rotation = useTransform(() => tilt.get() + swing.get());

  useEffect(() => {
    const transition = calm
      ? { duration: 0 }
      : { type: "spring" as const, stiffness: 160, damping: 20 };
    const moves = [
      animate(x, offsetX, transition),
      animate(y, offsetY, transition),
      animate(tilt, angle, transition),
    ];
    return () => moves.forEach((move) => move.stop());
  }, [x, y, tilt, offsetX, offsetY, angle, revision, calm]);

  return (
    <motion.li
      className="team-pin-note"
      style={{ x, y, rotate: rotation, zIndex: layer }}
      drag
      dragConstraints={board}
      dragElastic={0.08}
      dragMomentum={false}
      onPointerDown={onRaise}
      initial={calm ? false : { opacity: 0, scale: 1.12 }}
      whileInView={{ opacity: 1, scale: 1 }}
      viewport={{ once: true }}
      transition={
        calm
          ? { duration: 0 }
          : { type: "spring", stiffness: 230, damping: 19, delay: index * 0.07 }
      }
      whileHover={calm ? undefined : { scale: 1.025 }}
      whileDrag={calm ? undefined : { scale: 1.055 }}
    >
      <span className="team-pushpin" aria-hidden="true" />
      <img
        src={profile.image}
        alt=""
        width={560}
        height={560}
        loading="lazy"
        draggable={false}
      />
      <h3>{profile.name}</h3>
      <p lang={labelLanguage}>{subject}</p>
    </motion.li>
  );
}

export function TeacherPinboard({
  copy,
  labelLanguage,
}: {
  copy: LandingCopy;
  labelLanguage?: string;
}) {
  const board = useRef<HTMLUListElement>(null);
  const [seed, setSeed] = useState(4);
  const [neat, setNeat] = useState(false);
  const [revision, resetPositions] = useState(0);
  const [layers, setLayers] = useState(teamProfiles.map((_, index) => index));

  useEffect(() => {
    const element = board.current;
    if (!element) return;
    let width = element.clientWidth;
    const observer = new ResizeObserver(() => {
      if (element.clientWidth === width) return;
      width = element.clientWidth;
      resetPositions((n) => n + 1);
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  function arrange(tidy: boolean) {
    setNeat(tidy);
    if (!tidy) setSeed((value) => value + 97);
    resetPositions((value) => value + 1);
  }

  return (
    <div className="team-panel">
      <div className="team-header" lang={labelLanguage}>
        <span className="team-pushpin" aria-hidden="true" />
        <h2 id="team-heading">
          {copy.team.heading} <span>Motafawiq</span>
        </h2>
        <p>{copy.team.note}</p>
      </div>
      <ul className="team-pinboard" ref={board} role="list">
        {teamProfiles.map((profile, index) => (
          <TeacherNote
            key={profile.image}
            profile={profile}
            index={index}
            subject={copy.subjects[profile.subject]}
            labelLanguage={labelLanguage}
            board={board}
            seed={seed}
            neat={neat}
            revision={revision}
            layer={layers[index]}
            onRaise={() =>
              setLayers((previous) =>
                previous.map((level, i) =>
                  i === index ? Math.max(...previous) + 1 : level,
                ),
              )
            }
          />
        ))}
      </ul>
      <div className="team-board-tools" lang={labelLanguage}>
        <button type="button" onClick={() => arrange(false)}>
          <Shuffle size={16} aria-hidden="true" />
          {copy.team.shuffle}
        </button>
        <button type="button" onClick={() => arrange(true)}>
          <Grid2X2 size={16} aria-hidden="true" />
          {copy.team.tidy}
        </button>
      </div>
    </div>
  );
}
