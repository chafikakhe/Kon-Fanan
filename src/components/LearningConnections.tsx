import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";

const teacherPortraits = [
  "/images/team/physique-chimie.webp",
  "/images/connections/teacher-maths.webp",
  "/images/team/francais.webp",
  "/images/team/philosophie.webp",
];
const studentPhotos = [
  "student-library",
  "students-hallway",
  "student-writing",
  "student-participating",
  "student-classroom",
];

type Point = { x: number; y: number };
type Curve = [Point, Point, Point, Point];

function pointAt([a, b, c, d]: Curve, t: number) {
  const u = 1 - t;
  const start = u ** 3;
  const first = 3 * u ** 2 * t;
  const second = 3 * u * t ** 2;
  const end = t ** 3;
  return {
    x: a.x * start + b.x * first + c.x * second + d.x * end,
    y: a.y * start + b.y * first + c.y * second + d.y * end,
  };
}

function connect(from: Point, to: Point, bend: number): Curve {
  const span = to.x - from.x;
  return [
    from,
    { x: from.x + span * 0.38, y: from.y + bend },
    { x: to.x - span * 0.38, y: to.y + bend },
    to,
  ];
}

export function LearningConnections({
  label,
  teacher,
  students,
  playVideo,
  pauseVideo,
}: {
  label: string;
  teacher: string;
  students: string;
  playVideo: string;
  pauseVideo: string;
}) {
  const stage = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const videoPreference = useRef<boolean | null>(null);
  const [playing, setPlaying] = useState(false);
  const [videoFailed, setVideoFailed] = useState(false);
  const teacherCard = useRef<HTMLDivElement>(null);
  const logoCard = useRef<HTMLDivElement>(null);
  const studentsCard = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const wrapper = stage.current;
    const surface = canvas.current;
    const media = video.current;
    const left = teacherCard.current;
    const center = logoCard.current;
    const right = studentsCard.current;
    const ctx = surface?.getContext("2d");
    if (!wrapper || !surface || !ctx || !left || !center || !right) return;

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let visible = false;
    let animationFrame = 0;
    let startedAt: number | undefined;
    let width = 0;
    let height = 0;
    let curves: Curve[] = [];

    const draw = (time?: number) => {
      ctx.clearRect(0, 0, width, height);
      curves.forEach((curve, index) => {
        const [start, controlA, controlB, end] = curve;
        ctx.beginPath();
        ctx.moveTo(start.x, start.y);
        ctx.bezierCurveTo(
          controlA.x,
          controlA.y,
          controlB.x,
          controlB.y,
          end.x,
          end.y,
        );
        ctx.strokeStyle = index % 2 ? "#7bbdff78" : "#f2ce8b80";
        ctx.stroke();
        if (time === undefined) return;

        const progress = (time / 2450 + index * 0.157) % 1;
        const { x, y } = pointAt(curve, progress);
        const gold = index % 2 === 0;
        const glow = ctx.createRadialGradient(x, y, 0, x, y, 10);
        glow.addColorStop(0, gold ? "#ffcf74be" : "#7fcafdbe");
        glow.addColorStop(1, gold ? "#ffcf7400" : "#7fcafd00");
        ctx.fillStyle = glow;
        ctx.fillRect(x - 10, y - 10, 20, 20);
        ctx.beginPath();
        ctx.arc(x, y, 2, 0, Math.PI * 2);
        ctx.fillStyle = gold ? "#fff0ce" : "#e5f4ff";
        ctx.fill();
      });
    };

    const tick = (time: number) => {
      startedAt ??= time;
      const elapsed = time - startedAt;
      if (elapsed >= 4800) {
        draw();
        return;
      }
      draw(elapsed);
      animationFrame = requestAnimationFrame(tick);
    };

    function syncVideo() {
      const shouldPlay = videoPreference.current ?? !motion.matches;
      if (visible && !document.hidden && shouldPlay)
        void media?.play().catch(() => {});
      else media?.pause();
    }

    function sync() {
      cancelAnimationFrame(animationFrame);
      draw();
      if (visible && !motion.matches)
        animationFrame = requestAnimationFrame(tick);
    }

    const measure = () => {
      width = wrapper.clientWidth;
      height = wrapper.clientHeight;
      const scale = Math.min(devicePixelRatio || 1, 1.5);
      surface.width = Math.round(width * scale);
      surface.height = Math.round(height * scale);
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      ctx.lineWidth = 1;
      const logoY = center.offsetTop;
      const connections = (group: HTMLDivElement, fromTeacher: boolean) => {
        const portraits = Array.from(
          group.querySelectorAll<HTMLElement>(".learning-connection-portrait"),
        );
        return portraits.map((portrait, index) => {
          const lane = index - (portraits.length - 1) / 2;
          const tile = {
            x: group.offsetLeft + portrait.offsetLeft,
            y: group.offsetTop + portrait.offsetTop,
          };
          const hub = {
            x:
              center.offsetLeft +
              center.offsetWidth * (fromTeacher ? -0.43 : 0.43),
            y: logoY + lane * center.offsetHeight * 0.09,
          };
          return connect(
            fromTeacher ? tile : hub,
            fromTeacher ? hub : tile,
            lane * height * 0.026,
          );
        });
      };
      curves = [...connections(left, true), ...connections(right, false)];
      sync();
    };

    const resize = new ResizeObserver(measure);
    resize.observe(wrapper);
    const intersection = new IntersectionObserver(([entry]) => {
      if (visible !== entry.isIntersecting) startedAt = undefined;
      visible = entry.isIntersecting;
      if (visible) wrapper.dataset.entered = "true";
      sync();
      syncVideo();
    });
    intersection.observe(wrapper);
    motion.addEventListener("change", sync);
    motion.addEventListener("change", syncVideo);
    document.addEventListener("visibilitychange", syncVideo);
    measure();

    return () => {
      resize.disconnect();
      intersection.disconnect();
      motion.removeEventListener("change", sync);
      motion.removeEventListener("change", syncVideo);
      document.removeEventListener("visibilitychange", syncVideo);
      media?.pause();
      cancelAnimationFrame(animationFrame);
    };
  }, []);

  return (
    <section ref={stage} className="learning-connections" aria-label={label}>
      <video
        ref={video}
        className="learning-connections-video"
        src="/images/learning-connections-background.mp4"
        poster="/images/learning-connections-poster.webp"
        muted
        loop
        playsInline
        preload="none"
        disablePictureInPicture
        aria-hidden="true"
        tabIndex={-1}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onError={() => setVideoFailed(true)}
      />
      <canvas
        ref={canvas}
        className="learning-connections-lines"
        aria-hidden="true"
      />
      <div
        ref={teacherCard}
        className="learning-connection-group learning-connection-teachers"
      >
        {teacherPortraits.map((portrait) => (
          <div className="learning-connection-portrait" key={portrait}>
            <img src={portrait} alt="" loading="lazy" />
          </div>
        ))}
        <span>{teacher}</span>
      </div>
      <div ref={logoCard} className="learning-connection-logo">
        <img
          src="/branding/symbol.png"
          width="157"
          height="192"
          alt="Motafawiq"
          loading="lazy"
        />
      </div>
      <div
        ref={studentsCard}
        className="learning-connection-group learning-connection-students"
      >
        {studentPhotos.map((photo) => (
          <div className="learning-connection-portrait" key={photo}>
            <img
              src={`/images/connections/${photo}.webp`}
              alt=""
              loading="lazy"
            />
          </div>
        ))}
        <span>{students}</span>
      </div>
      {!videoFailed && (
        <button
          type="button"
          className="learning-connections-playback"
          aria-label={playing ? pauseVideo : playVideo}
          onClick={() => {
            const media = video.current;
            if (!media) return;
            videoPreference.current = media.paused;
            if (media.paused) void media.play().catch(() => {});
            else media.pause();
          }}
        >
          {playing ? (
            <Pause size={15} aria-hidden="true" />
          ) : (
            <Play size={15} aria-hidden="true" />
          )}
        </button>
      )}
    </section>
  );
}
