"use client";

import { useEffect, useRef, useState } from "react";
import {
  Garment, PRINT_CFG, PrintFormat, Side, VIEW_H, VIEW_W, formatBox, garmentSvg, isDark
} from "@/lib/garment-art";

export type { PrintFormat, Side, Garment };

interface Props {
  garment: Garment;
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
  /** Зсув принта від початкового положення, у координатах макета. */
  offset: { x: number; y: number };
  onOffset: (o: { x: number; y: number }) => void;
}

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

export default function GarmentMockup({
  garment, side, colorHex, printed, format, imageUrl, text, fontFamily, fontWeight, textColor, offset, onOffset
}: Props) {
  const svgRef = useRef<SVGSVGElement>(null);
  const textRef = useRef<SVGTextElement>(null);
  const drag = useRef<{ sx: number; sy: number; ox: number; oy: number } | null>(null);
  const [bbox, setBbox] = useState<{ y: number; w: number; h: number } | null>(null);
  const [fontTick, setFontTick] = useState(0);

  const dark = isDark(colorHex);
  const ink = dark ? "#F2EEE8" : "#1a1a1a";
  const { w, h } = formatBox(garment, format);
  const cfg = PRINT_CFG[garment][side];

  // Межі руху: принт не виходить за тулуб (або за передню панель кепки).
  const room = Math.max(0, (cfg.x1 - cfg.x0 - w) / 2);
  const minY = cfg.y0;
  const maxY = Math.max(cfg.y0, cfg.y1 - h);
  const limit = (o: { x: number; y: number }) => ({
    x: clamp(o.x, -room, room),
    y: clamp(cfg.top + o.y, minY, maxY) - cfg.top
  });
  const x = 200 - w / 2 + clamp(offset.x, -room, room);
  const y = clamp(cfg.top + offset.y, minY, maxY);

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

  const scale = bbox ? Math.min((w * 0.94) / bbox.w, (h * 0.94) / bbox.h, 3) : 1;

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
      <g dangerouslySetInnerHTML={{ __html: garmentSvg({ garment, side, colorHex }, "gm") }} />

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
