import { useEffect, useRef } from "react";
import { ArrowRight, Check } from "lucide-react";

export function TrackBadge({
  label,
  selected = false,
}: {
  label: string;
  selected?: boolean;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || window.matchMedia("(forced-colors: active)").matches) return;

    let active = true;
    let unmount: (() => void) | undefined;
    void import("./trackBadgeScene")
      .then(({ mountTrackBadge }) => {
        if (active) unmount = mountTrackBadge(canvas, label, selected);
      })
      .catch(() => {
        // The HTML badge stays available if the 3D preview cannot load.
      });

    return () => {
      active = false;
      unmount?.();
    };
  }, [label, selected]);

  return (
    <>
      <canvas
        ref={canvasRef}
        className="track-badge-canvas"
        aria-hidden="true"
      />
      <span className="track-badge-face">
        <strong>{label}</strong>
        <img src="/branding/symbol.png" alt="" width="36" height="36" />
        {selected ? (
          <Check aria-hidden="true" size={17} />
        ) : (
          <ArrowRight aria-hidden="true" size={17} />
        )}
      </span>
    </>
  );
}
