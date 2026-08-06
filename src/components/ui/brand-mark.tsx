import * as React from "react";
import { cn } from "@/lib/cn";

/* ============================================================================
   Partner brand marks.

   Identifying an integration by its own logo is how every integrations
   directory works, and it is what makes the page scannable — nobody reads
   "Microsoft Outlook" when the envelope is right there.

   The art is Simple Icons (CC0): single-path, monochrome marks rendered in each
   brand's official colour. Monochrome-on-tint is a deliberate choice over full-
   colour logos: at 20px a four-colour mark turns to mud, and a directory of
   thirty different colour treatments has no visual system at all.
   ========================================================================== */

export const BRAND_COLOR: Record<string, string> = {
  gmail: "#EA4335",
  microsoftoutlook: "#0078D4",
  microsoftteams: "#6264A7",
  microsoftsharepoint: "#038387",
  microsoftonedrive: "#0078D4",
  microsoftazure: "#0078D4",
  microsoftexcel: "#217346",
  microsoft: "#5E5E5E",
  slack: "#4A154B",
  discord: "#5865F2",
  whatsapp: "#25D366",
  telegram: "#26A5E4",
  linkedin: "#0A66C2",
  googlecalendar: "#4285F4",
  googledrive: "#4285F4",
  googlemeet: "#00897B",
  docusign: "#D8262C",
  openai: "#412991",
  dropbox: "#0061FF",
  zoom: "#0B5CFF",
  xero: "#13B5EA",
  hubspot: "#FF7A59",
  salesforce: "#00A1E0",
  notion: "#0F0F0F",
  asana: "#F06A6A",
  jira: "#0052CC",
  trello: "#0052CC",
  stripe: "#635BFF",
  twilio: "#F22F46",
  zapier: "#FF4F00",
  github: "#181717",
};

const SIZES = {
  sm: { box: "h-7 w-7 rounded-lg", img: 15 },
  md: { box: "h-9 w-9 rounded-xl", img: 19 },
  lg: { box: "h-11 w-11 rounded-2xl", img: 23 },
} as const;

export function BrandMark({
  slug,
  name,
  size = "md",
  className,
}: {
  slug: string;
  name: string;
  size?: keyof typeof SIZES;
  className?: string;
}) {
  const color = BRAND_COLOR[slug] ?? "#7A8798";
  const { box, img } = SIZES[size];
  return (
    <span
      className={cn(
        "relative grid shrink-0 place-items-center border border-line bg-surface shadow-xs",
        box,
        className,
      )}
      title={name}
    >
      {/* A wash of the brand colour behind the mark, so the tile carries the
          brand without the mark having to be full-colour. */}
      <span
        aria-hidden
        className="absolute inset-0 rounded-[inherit] opacity-[0.07]"
        style={{ background: color }}
      />
      <span
        aria-hidden
        className="relative"
        style={{
          width: img,
          height: img,
          backgroundColor: color,
          WebkitMaskImage: `url(/brands/${slug}.svg)`,
          maskImage: `url(/brands/${slug}.svg)`,
          WebkitMaskRepeat: "no-repeat",
          maskRepeat: "no-repeat",
          WebkitMaskSize: "contain",
          maskSize: "contain",
          WebkitMaskPosition: "center",
          maskPosition: "center",
        }}
      />
      <span className="sr-only">{name}</span>
    </span>
  );
}
