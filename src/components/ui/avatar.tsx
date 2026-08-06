import * as React from "react";
import { cn } from "@/lib/cn";

/* ============================================================================
   Avatars.

   People are shown as 3D emoji portraits rather than initials. Two letters in a
   coloured circle is the default every product reaches for, and it makes a team
   look like a spreadsheet. A face — even a stylised one — makes an avatar stack
   scannable at 18px and gives the product warmth that costs nothing.

   The art is Microsoft Fluent Emoji 3D (MIT). Apple's Color Emoji is
   proprietary and cannot be redistributed, so this is the closest set that can
   legally ship — same rounded, dimensional, soft-lit language.

   The portraits are deliberately job-agnostic (person, not "technologist" or
   "judge"): a profession glyph beside a real colleague's name asserts something
   about them that this product has no business asserting.
   ========================================================================== */

const FACES = [
  "person_default.png",
  "man_light.png",
  "woman_medium.png",
  "older_person_medium_dark.png",
  "person_beard_dark.png",
  "person_curly_hair_medium_light.png",
  "person_red_hair_default.png",
  "person_white_hair_light.png",
  "person_bald_medium.png",
  "person_with_skullcap_medium_dark.png",
  "person_wearing_turban_dark.png",
  "woman_with_headscarf_medium_light.png",
  "man_beard_default.png",
  "woman_curly_hair_light.png",
  "man_curly_hair_medium.png",
  "woman_red_hair_medium_dark.png",
];

/** Backing tints sampled off the ATCON ramp. The tint is what makes a stack of
 *  faces scannable — the same person is always the same colour everywhere. */
const TINTS = [
  "linear-gradient(145deg,#DCEAFA,#BFD9F5)",
  "linear-gradient(145deg,#D8F0F3,#B6E2E8)",
  "linear-gradient(145deg,#DBF2E6,#B8E5CE)",
  "linear-gradient(145deg,#ECF5D6,#DBEDB3)",
  "linear-gradient(145deg,#F6F8D4,#EAF0A8)",
  "linear-gradient(145deg,#E3EBF7,#C9DAEF)",
];
const TINTS_DARK = [
  "linear-gradient(145deg,#1B2F45,#16263A)",
  "linear-gradient(145deg,#153034,#11262A)",
  "linear-gradient(145deg,#163024,#12261C)",
  "linear-gradient(145deg,#28301A,#1E2614)",
  "linear-gradient(145deg,#2F3218,#242712)",
  "linear-gradient(145deg,#1E2838,#18202D)",
];

function hash(str: string) {
  let h = 0;
  for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) | 0;
  return Math.abs(h);
}

export function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

const sizeMap = {
  "2xs": { box: "h-[18px] w-[18px]", px: 18 },
  xs: { box: "h-5 w-5", px: 20 },
  sm: { box: "h-6 w-6", px: 24 },
  md: { box: "h-7 w-7", px: 28 },
  lg: { box: "h-9 w-9", px: 36 },
  xl: { box: "h-12 w-12", px: 48 },
  "2xl": { box: "h-16 w-16", px: 64 },
} as const;

export type AvatarSize = keyof typeof sizeMap;

export function Avatar({
  name,
  size = "sm",
  ring,
  className,
  status,
}: {
  name: string;
  size?: AvatarSize;
  ring?: boolean;
  className?: string;
  status?: "online" | "away" | "offline";
}) {
  const i = hash(name) % FACES.length;
  const t = hash(name) % TINTS.length;
  const { box, px } = sizeMap[size];

  return (
    <span className={cn("relative inline-flex shrink-0", className)}>
      <span
        title={name}
        className={cn(
          "relative inline-block overflow-hidden rounded-full",
          box,
          ring && "ring-2 ring-surface",
        )}
      >
        {/* The tint sits in a pseudo-layer so a single element can carry a
            light and a dark value without a second wrapper. */}
        <span
          aria-hidden
          className="absolute inset-0 dark:hidden"
          style={{ backgroundImage: TINTS[t] }}
        />
        <span
          aria-hidden
          className="absolute inset-0 hidden dark:block"
          style={{ backgroundImage: TINTS_DARK[t] }}
        />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={`/avatars/${FACES[i]}`}
          alt=""
          width={px}
          height={px}
          loading="lazy"
          decoding="async"
          aria-hidden
          // The art is a head-only portrait that fills its frame, so it is
          // contained rather than cropped — `object-cover` shaves the hairline.
          className="relative h-full w-full scale-[1.03] object-contain"
          draggable={false}
        />
      </span>
      {status && (
        <span
          className={cn(
            "absolute -bottom-px -right-px rounded-full ring-2 ring-surface",
            size === "lg" || size === "xl" || size === "2xl" ? "h-2.5 w-2.5" : "h-2 w-2",
            status === "online" && "bg-success",
            status === "away" && "bg-warning",
            status === "offline" && "bg-ink-faint",
          )}
        />
      )}
      <span className="sr-only">{name}</span>
    </span>
  );
}

export function AvatarStack({
  names,
  size = "sm",
  max = 4,
  className,
  addable,
  onAdd,
}: {
  names: string[];
  size?: AvatarSize;
  max?: number;
  className?: string;
  addable?: boolean;
  onAdd?: () => void;
}) {
  const shown = names.slice(0, max);
  const rest = names.length - shown.length;
  const overlap =
    size === "2xs" ? "-ml-1.5" : size === "xs" || size === "sm" ? "-ml-2" : "-ml-2.5";
  return (
    <div className={cn("flex items-center", className)}>
      {shown.map((n, i) => (
        <Avatar key={n + i} name={n} size={size} ring className={i > 0 ? overlap : undefined} />
      ))}
      {rest > 0 && (
        <span
          className={cn(
            "tnum inline-flex items-center justify-center rounded-full bg-surface-active font-semibold text-ink-muted ring-2 ring-surface",
            sizeMap[size].box,
            size === "2xs" || size === "xs" ? "text-[8px]" : "text-[10px]",
            overlap,
          )}
        >
          +{rest}
        </span>
      )}
      {addable && (
        <button
          type="button"
          onClick={onAdd}
          aria-label="Add people"
          className={cn(
            "inline-flex items-center justify-center rounded-full border border-dashed border-line-strong text-ink-faint transition-colors hover:border-accent hover:text-accent",
            sizeMap[size].box,
            names.length ? overlap : undefined,
            "bg-surface ring-2 ring-surface",
          )}
        >
          +
        </button>
      )}
    </div>
  );
}

/** Organisation mark. Stays a lettered squircle on the brand ramp — an
 *  organisation is not a person and should never look like one. */
const ORG_RAMP = [
  "linear-gradient(140deg,#4B94E0,#2F7DD1)",
  "linear-gradient(140deg,#5FBBD0,#3FA9BE)",
  "linear-gradient(140deg,#66C89A,#4FBA85)",
  "linear-gradient(140deg,#B4DA6B,#94C446)",
  "linear-gradient(140deg,#E3EE85,#C9DC5B)",
  "linear-gradient(140deg,#7FA8D8,#4C7FB8)",
];

export function OrgMark({
  name,
  size = "md",
  className,
}: {
  name: string;
  size?: "sm" | "md" | "lg" | "xl";
  className?: string;
}) {
  const i = hash(name) % ORG_RAMP.length;
  const dims = {
    sm: "h-6 w-6 rounded-md text-[10px]",
    md: "h-8 w-8 rounded-lg text-xs",
    lg: "h-10 w-10 rounded-xl text-sm",
    xl: "h-14 w-14 rounded-2xl text-lg",
  }[size];
  return (
    <span
      aria-hidden
      style={{ backgroundImage: ORG_RAMP[i] }}
      className={cn(
        "inline-flex shrink-0 items-center justify-center font-semibold text-white shadow-xs",
        dims,
        className,
      )}
    >
      {name.trim().slice(0, 2).toUpperCase()}
    </span>
  );
}
