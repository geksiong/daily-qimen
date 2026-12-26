import { BRANCH_INFO, type Branch } from "@/engine/glossary";

const SPRITE = `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/zodiac-seals.svg`;
const SIZES = { sm: "h-8 w-8", md: "h-10 w-10", lg: "h-14 w-14" } as const;

/** 生肖印: the animal of a branch as a carved cinnabar seal (UI §0.5). Decorative: always place it beside the animal's name. */
export function ZodiacSeal({ branch, size = "md", className = "" }: { branch: Branch; size?: keyof typeof SIZES; className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 48 48" className={`block shrink-0 text-cinnabar-ink [--seal:var(--cinnabar)] ${SIZES[size]} ${className}`}>
      <use href={`${SPRITE}#seal-${BRANCH_INFO[branch].animal.toLowerCase()}`} />
    </svg>
  );
}
