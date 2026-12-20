"use client";

import { useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { ChevronLeft, ChevronRight, MoveHorizontal, RotateCw } from "lucide-react";
import { SmartImage } from "@/components/ui/SmartImage";

interface Product360ViewerProps {
  images: string[];
  fallback: string;
  name: string;
}

const PIXELS_PER_FRAME = 16;
const DEGREES_PER_PIXEL = 0.7;
const AUTO_FRAME_COUNT = 12;
const AUTO_STEP = 360 / AUTO_FRAME_COUNT;

export function Product360Viewer({ images, fallback, name }: Product360ViewerProps) {
  const frames = images.filter(Boolean);
  const multiFrame = frames.length > 1;
  const baseImage = frames[0] || fallback;
  const can360 = Boolean(baseImage);

  const [mode, setMode] = useState<"photo" | "360">(can360 ? "360" : "photo");
  const [index, setIndex] = useState(0);
  const [angle, setAngle] = useState(0);
  const dragging = useRef(false);
  const lastX = useRef(0);

  const normalizedAngle = ((angle % 360) + 360) % 360;
  const facing = Math.cos((normalizedAngle * Math.PI) / 180);
  const brightness = (0.72 + 0.28 * Math.abs(facing)).toFixed(2);
  const autoFrame = (Math.round(normalizedAngle / AUTO_STEP) % AUTO_FRAME_COUNT) + 1;
  const activeImage = multiFrame ? frames[index] : baseImage;
  const showing360 = can360 && mode === "360";

  const rotate = (direction: -1 | 1) => {
    if (!can360) return;
    setMode("360");
    if (multiFrame) {
      setIndex((current) => (current + direction + frames.length) % frames.length);
    } else {
      setAngle((current) => current + direction * AUTO_STEP);
    }
  };

  const onPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!can360) return;
    dragging.current = true;
    lastX.current = event.clientX;
    try {
      event.currentTarget.setPointerCapture(event.pointerId);
    } catch {
      // Pointer capture is not supported for this event source.
    }
  };

  const onPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!dragging.current || !can360) return;
    const delta = event.clientX - lastX.current;

    if (multiFrame) {
      if (Math.abs(delta) < PIXELS_PER_FRAME) return;
      const steps = Math.trunc(delta / PIXELS_PER_FRAME);
      setMode("360");
      setIndex((current) => (current + steps + frames.length * 100) % frames.length);
      lastX.current += steps * PIXELS_PER_FRAME;
    } else {
      setMode("360");
      setAngle(
        (current) =>
          Math.round((current + delta * DEGREES_PER_PIXEL) / AUTO_STEP) * AUTO_STEP
      );
      lastX.current = event.clientX;
    }
  };

  const endDrag = () => {
    dragging.current = false;
  };

  return (
    <div>
      <div
        role="img"
        aria-label={`${name}, 360 degree view`}
        tabIndex={can360 ? 0 : -1}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onKeyDown={(event) => {
          if (event.key === "ArrowLeft") rotate(-1);
          if (event.key === "ArrowRight") rotate(1);
        }}
        className={`relative aspect-square touch-pan-y select-none overflow-hidden rounded-2xl border border-navy/10 bg-mist outline-none focus-visible:ring-2 focus-visible:ring-accent ${
          can360 ? "cursor-grab active:cursor-grabbing" : ""
        }`}
      >
        {showing360 && !multiFrame ? (
          <div
            className="flex h-full w-full items-center justify-center p-6"
            style={{ perspective: "1100px" }}
          >
            <div
              className="relative h-full w-full"
              style={{
                transform: `rotateY(${angle}deg)`,
                transformStyle: "preserve-3d",
                filter: `brightness(${brightness})`,
                transition: "transform 140ms ease-out",
              }}
            >
              <SmartImage
                src={activeImage}
                alt={name}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="pointer-events-none object-contain"
              />
            </div>
          </div>
        ) : (
          <SmartImage
            src={activeImage}
            alt={name}
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="pointer-events-none object-contain p-6"
          />
        )}

        {can360 && (
          <>
            <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-navy shadow-soft">
              <RotateCw className="h-3 w-3 text-accent" />
              360° {multiFrame ? "view" : "auto"}
            </span>
            {showing360 && (
              <span className="absolute bottom-3 left-1/2 inline-flex -translate-x-1/2 items-center gap-1.5 rounded-full bg-navy/85 px-3 py-1.5 text-[10px] font-semibold text-white backdrop-blur">
                <MoveHorizontal className="h-3 w-3" /> Drag to rotate
              </span>
            )}
            <div className="absolute right-3 top-3 flex overflow-hidden rounded-full border border-navy/10 bg-white text-[10px] font-bold text-navy shadow-soft">
              <button
                type="button"
                onClick={() => setMode("photo")}
                className={`px-3 py-1.5 transition ${mode === "photo" ? "bg-navy text-white" : "hover:bg-mist"}`}
              >
                Photo
              </button>
              <button
                type="button"
                onClick={() => setMode("360")}
                className={`px-3 py-1.5 transition ${mode === "360" ? "bg-navy text-white" : "hover:bg-mist"}`}
              >
                360°
              </button>
            </div>
          </>
        )}
      </div>

      {can360 && (
        <div className="mt-3 flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => rotate(-1)}
            className="flex h-8 w-8 items-center justify-center rounded-full border border-navy/15 bg-white text-navy transition hover:bg-mist"
            aria-label="Rotate left"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>

          {multiFrame ? (
            <div className="flex items-center gap-1" aria-hidden="true">
              {frames.map((_, frameIndex) => (
                <span
                  key={frameIndex}
                  className={`h-1.5 rounded-full transition-all ${
                    frameIndex === index ? "w-5 bg-navy" : "w-1.5 bg-navy/20"
                  }`}
                />
              ))}
            </div>
          ) : (
            <span className="min-w-[110px] text-center text-[10px] font-semibold uppercase tracking-wider text-slate-400">
              Auto 360 · {autoFrame}/{AUTO_FRAME_COUNT}
            </span>
          )}

          <button
            type="button"
            onClick={() => rotate(1)}
            className="flex h-8 w-8 items-center justify-center rounded-full border border-navy/15 bg-white text-navy transition hover:bg-mist"
            aria-label="Rotate right"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );
}
