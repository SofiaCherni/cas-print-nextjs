"use client";

import { useEffect, useRef, useState } from "react";
import { Garment, PrintFormat, Side, Variant, VIEW_H, VIEW_W, getLayout, isDark, liftDark } from "@/lib/garment-art";

export type { PrintFormat, Side, Garment, Variant };

interface Props {
  garment: Garment;
  variant: Variant;
  side: Side;
  colorHex: string;
  printed: boolean;
  format: PrintFormat;
  imageUrl: string | null;
  text: string;
  fontFamily: string;
  fontWeight: number;
  /** null = автоматичний колір напису. */
  textColor: string | null;
  /** Множник розміру напису: 1 = на всю область принта. */
  textScale: number;
  /** Зсув принта від початкового положення, у координатах макета. */
  offset: { x: number; y: number };
  onOffset: (o: { x: number; y: number }) => void;
}

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

export default function GarmentMockup({
  garment, variant, side, colorHex, printed, format, imageUrl, text, fontFamily, fontWeight, textColor, textScale, offset, onOffset
}: Props) {
  const svgRef = useRef<SVGSVGElement>(null);
  const textRef = useRef<SVGTextElement>(null);
  const drag = useRef<{ sx: number; sy: number; ox: number; oy: number } | null>(null);
  const [bbox, setBbox] = useState<{ y: number; w: number; h: number } | null>(null);
  const [fontTick, setFontTick] = useState(0);

  const dark = isDark(colorHex);
  const ink = dark ? "#F2EEE8" : "#1a1a1a";
  const L = getLayout(garment, variant, side, format);
  const { w, h } = L.box;
  const cfg = L.area;

  // Межі руху: принт не виходить за тулуб (або за передню панель кепки).
  const room = Math.max(0, (cfg.x1 - cfg.x0 - w) / 2);
  const minY = cfg.y0;
  const maxY = Math.max(cfg.y0, cfg.y1 - h);
  const limit = (o: { x: number; y: number }) => ({
    x: clamp(o.x, -room, room),
    y: clamp(cfg.top + o.y, minY, maxY) - cfg.top
  });
  const x = cfg.cx - w / 2 + clamp(offset.x, -room, room);
  const y = clamp(cfg.top + offset.y, minY, maxY);

  // Темні кольори світлішають слабше, щоб не втрачати глибину тканини.
  const shadeOpacity = dark ? 0.9 : 1;

  const lines = text.split("\n").slice(0, 3).map((l) => l.trim()).filter(Boolean);
  const hasText = !imageUrl && lines.length > 0;
  const empty = !imageUrl && !hasText;

  // Підтягуємо шрифт і міряємо готовий напис, щоб вписати його в область принта.
  useEffect(() => {
    if (!hasText || typeof document === "undefined" || !document.fonts) return;
    let alive = true;
    document.fonts.load(`${fontWeight} 40px ${fontFamily}`, lines.join(" ")).then(() => alive && setFontTick((t) => t + 1)).catch(() => {});
    return () => { alive = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fontFamily, fontWeight, text, hasText]);

  useEffect(() => {
    if (!hasText || !textRef.current) { setBbox(null); return; }
    const b = textRef.current.getBBox();
    if (b.width > 0 && b.height > 0) setBbox({ y: b.y, w: b.width, h: b.height });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text, fontFamily, fontWeight, fontTick, hasText]);

  const scale = bbox ? Math.min((w * 0.94) / bbox.w, (h * 0.94) / bbox.h, 3) * textScale : 1;

  function toSvg(e: React.PointerEvent) {
    const svg = svgRef.current!;
    const pt = svg.createSVGPoint();
    pt.x = e.clientX;
    pt.y = e.clientY;
    const p = pt.matrixTransform(svg.getScreenCTM()!.inverse());
    return { px: p.x, py: p.y };
  }

  return (
    <svg ref={svgRef} viewBox={`0 0 ${VIEW_W} ${VIEW_H}`} className="w-full h-full touch-none select-none" role="img" aria-label="Макет виробу">
      <defs>
        <filter id="gm-tint" x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
          <feFlood floodColor={liftDark(colorHex)} result="fill" />
          <feComposite in="fill" in2="SourceAlpha" operator="in" />
        </filter>
        <filter id="gm-soft" x="-20%" y="-200%" width="140%" height="500%"><feGaussianBlur stdDeviation="5" /></filter>
      </defs>
      <ellipse cx={L.shadow.cx} cy={L.shadow.cy} rx={L.shadow.rx} ry="7" fill="rgba(0,0,0,0.22)" filter="url(#gm-soft)" />
      {/* Біле фото × колір (multiply) зберігає складки й тіні тканини. Для чорного фото (шопер) — карта світлотіні. */}
      <g style={{ isolation: "isolate" }}>
        {L.mode === "photo" ? (
          <image href={L.src} x={L.image.x} y={L.image.y} width={L.image.w} height={L.image.h} />
        ) : L.mode === "multiply" ? (
          <>
            <image href={L.src} x={L.image.x} y={L.image.y} width={L.image.w} height={L.image.h} />
            <image
              href={L.src} x={L.image.x} y={L.image.y} width={L.image.w} height={L.image.h}
              filter="url(#gm-tint)" style={{ mixBlendMode: "multiply" }}
            />
          </>
        ) : (
          <>
            <image href={L.src} x={L.image.x} y={L.image.y} width={L.image.w} height={L.image.h} filter="url(#gm-tint)" />
            <image
              href={L.src} x={L.image.x} y={L.image.y} width={L.image.w} height={L.image.h}
              style={{ mixBlendMode: "hard-light" }} opacity={shadeOpacity}
            />
          </>
        )}
      </g>

      {printed && (
        <g
          style={{ cursor: "grab" }}
          onPointerDown={(e) => {
            (e.currentTarget as Element).setPointerCapture(e.pointerId);
            const p = toSvg(e);
            drag.current = { sx: p.px, sy: p.py, ox: offset.x, oy: offset.y };
          }}
          onPointerMove={(e) => {
            if (!drag.current) return;
            const p = toSvg(e);
            onOffset(limit({ x: drag.current.ox + (p.px - drag.current.sx), y: drag.current.oy + (p.py - drag.current.sy) }));
          }}
          onPointerUp={() => (drag.current = null)}
          onPointerCancel={() => (drag.current = null)}
        >
          <rect x={x} y={y} width={w} height={h} fill="transparent" />
          <clipPath id="gm-print-clip"><rect x={x} y={y} width={w} height={h} /></clipPath>
          {imageUrl && (
            <image href={imageUrl} x={x} y={y} width={w} height={h} preserveAspectRatio="xMidYMid meet" clipPath="url(#gm-print-clip)" />
          )}
          {hasText && (
            <g transform={`translate(${x + w / 2} ${y + h / 2}) scale(${scale}) translate(0 ${bbox ? -(bbox.y + bbox.h / 2) : 0})`} opacity={bbox ? 1 : 0}>
              <text
                ref={textRef}
                textAnchor="middle"
                fill={textColor ?? ink}
                style={{ fontFamily, fontWeight }}
                fontSize="40"
              >
                {lines.map((l, i) => (
                  <tspan key={i} x="0" dy={i === 0 ? 0 : "1.15em"}>{l}</tspan>
                ))}
              </text>
            </g>
          )}
          <rect x={x} y={y} width={w} height={h} fill="none" stroke={ink} strokeOpacity="0.55" strokeWidth="1.5" strokeDasharray="5 4" />
          {empty && (
            <text x={x + w / 2} y={y + h / 2} textAnchor="middle" fill={ink} fillOpacity="0.55" fontSize={w < 80 ? 9 : 11} fontFamily="sans-serif">
              <tspan x={x + w / 2} dy="-0.2em">{format}</tspan>
              <tspan x={x + w / 2} dy="1.3em">{w < 80 ? "принт" : "ваша картинка"}</tspan>
            </text>
          )}
        </g>
      )}
    </svg>
  );
}
