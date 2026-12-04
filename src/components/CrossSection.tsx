"use client";
import { motion, AnimatePresence } from "framer-motion";
import { MATERIALS, type Layer } from "@/lib/materials";
import type { ReactNode } from "react";

/** Draws stacked material layers in SVG user units. Layers fade in/out; geometry is set as plain SVG attributes. */
export default function CrossSection(props: {
  layers: Layer[];
  width: number;
  height: number;
  children?: ReactNode;
  ariaLabel?: string;
  className?: string;
}) {
  return (
    <svg viewBox={`0 0 ${props.width} ${props.height}`} className={props.className ?? "h-auto w-full"} role="img" aria-label={props.ariaLabel}>
      <AnimatePresence initial={false}>
        {props.layers.map((l, i) => {
          const key = l.id ?? `${l.material}-${i}`;
          const common = {
            initial: { opacity: 0 },
            animate: { opacity: l.opacity ?? 1 },
            exit: { opacity: 0 },
            transition: { duration: 0.45 },
            fill: MATERIALS[l.material].fill,
            stroke: "rgba(0,0,0,0.18)",
            strokeWidth: 0.6,
          };
          return "path" in l ? (
            <motion.path key={key} {...common} d={l.path} />
          ) : (
            <motion.rect key={key} {...common} x={l.x} y={l.y} width={Math.max(0, l.w)} height={Math.max(0, l.h)} />
          );
        })}
      </AnimatePresence>
      {props.children}
    </svg>
  );
}
