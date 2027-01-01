
import { useState } from "react";
import { motion } from "motion/react";
import { Eye, Lightbulb, VenetianMask } from "lucide-react";

import type { Category } from "@/game/categories";
import type { PlayerAssignment } from "@/game/round";
import { CARD_VARIANTS, FADE_OUT, RISE, STAGGER } from "@/lib/motion";
import { haptic } from "@/lib/native";
import { getPlayerNameFor } from "@/features/round/use-round";
import { FitWord } from "@/features/round/fit-word";
import { SwipeCard } from "@/features/round/swipe-card";

const HintList = ({ hints }: { hints: string[] }) =>
  hints.length > 0 ? (
    <div className="mx-auto flex max-w-xs flex-col gap-1.5">
      {hints.map((hint) => (
        <div
          key={hint}
          className="flex items-start gap-2 rounded-2xl bg-card px-3.5 py-2 text-[13px] font-semibold leading-snug"
        >
          <Lightbulb className="mt-0.5 size-3.5 shrink-0 text-pink" aria-hidden />
          <span>{hint}</span>
        </div>
      ))}
    </div>
  ) : null;

// A player's card: their word, or that they're the imposter or the jester. Hold the card
// itself to see it; let go and it hides again. Flick it away to pass the phone.
function RevealScreen({
  currentPlayer,
  playersCount,
  currentAssignment,
  activeCategoryInfo,
  fellowImposters,
  imposterHints,
  showCategoryChip,
  isDesktop,
  playerNames,
  onSwipe,
}: {
  currentPlayer: number;
  playersCount: number;
  currentAssignment: PlayerAssignment | undefined;
  activeCategoryInfo: Category | undefined;
  fellowImposters: number[];
  imposterHints: string[];
  showCategoryChip: boolean;
  isDesktop: boolean;
  playerNames?: Record<string, string>;
  onSwipe: (direction: 1 | -1) => void;
}) {
  const [holding, setHolding] = useState(false);
  const isJester = currentAssignment?.isJester ?? false;
  const isImposter = currentAssignment?.isImposter ?? false;

  return (
    <motion.div
      variants={STAGGER}
      initial="initial"
      animate="animate"
      exit="exit"
      className="flex min-h-0 flex-1 flex-col items-center justify-center gap-6 py-5"
    >
      <motion.div
        variants={CARD_VARIANTS}
        className="h-[min(420px,52dvh)] w-full max-w-[310px] lg:h-[min(400px,48dvh)] lg:max-w-[760px]"
      >
        <SwipeCard onSwipe={onSwipe}>
          <div
            className="relative h-full w-full touch-pan-y select-none"
            onContextMenu={(event) => event.preventDefault()}
            onPointerDown={(event) => {
              event.preventDefault();
              haptic.press();
              setHolding(true);
            }}
            onPointerUp={() => setHolding(false)}
            onPointerCancel={() => setHolding(false)}
            onPointerLeave={() => setHolding(false)}
          >
            <div
              className={`flex h-full flex-col justify-between transition-[filter,opacity] duration-150 ${
                holding ? "" : "pointer-events-none opacity-40 blur-lg select-none"
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-muted-foreground">
                  {isImposter ? "your role" : "your word"}
                </span>
                <VenetianMask className="size-6 text-pink" aria-hidden />
              </div>
              {isImposter ? (
                <div className="flex flex-col items-center gap-2 text-center">
                  <span className="text-base font-semibold lg:text-xl">
                    you are the
                  </span>
                  <p className="font-display text-[40px] font-extrabold leading-[1.05] tracking-[-0.03em] text-pink lg:text-8xl lg:tracking-[-0.045em]">
                    imposter
                  </p>
                  {imposterHints.length > 0 && (
                    <p className="mt-1 max-w-[240px] text-[13px] leading-snug text-muted-foreground lg:max-w-sm lg:text-sm">
                      {imposterHints[0]}
                    </p>
                  )}
                </div>
              ) : isJester ? (
                <div className="flex flex-col items-center gap-2 text-center">
                  <span className="text-base font-semibold lg:text-xl">
                    you are the
                  </span>
                  <p className="font-display text-[40px] font-extrabold leading-[1.05] tracking-[-0.03em] text-jester lg:text-8xl lg:tracking-[-0.045em]">
                    jester
                  </p>
                  <p className="mt-1 max-w-[240px] text-[13px] leading-snug text-muted-foreground lg:max-w-sm lg:text-sm">
                    you know the word. act like the imposter — get voted out to win.
                  </p>
                </div>
              ) : (
                <FitWord
                  word={currentAssignment?.word ?? "no word"}
                  scale={isDesktop ? 2.2 : 1}
                  className="text-center font-display font-extrabold leading-[1.05] tracking-[-0.03em] text-balance hyphens-none text-highlight"
                />
              )}
              <div className="flex items-center justify-between gap-3">
                {showCategoryChip ? (
                  <span className="truncate rounded-full bg-secondary px-3.5 py-2 text-sm font-bold lowercase">
                    {activeCategoryInfo?.label}
                  </span>
                ) : (
                  <span />
                )}
                <span className="shrink-0 text-[13px] text-muted-foreground">
                  {currentPlayer} / {playersCount}
                </span>
              </div>
            </div>
            {!holding && (
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                <span className="flex items-center gap-2 rounded-full bg-secondary px-4 py-2.5 text-sm font-bold">
                  <Eye className="size-4 text-pink" aria-hidden />
                  hold to peek
                </span>
              </div>
            )}
          </div>
        </SwipeCard>
      </motion.div>

      <motion.p
        variants={RISE}
        className="max-w-xs text-center text-[13px] font-semibold text-muted-foreground"
      >
        hold the card to reveal · flick it to pass
      </motion.p>

      {fellowImposters.length > 0 && (
        <motion.div
          variants={{ ...RISE, exit: FADE_OUT }}
          className="flex items-center gap-2 rounded-full bg-card px-4 py-2.5 text-sm font-semibold"
        >
          <span className="text-muted-foreground">
            {fellowImposters.length === 1
              ? "fellow imposter:"
              : "fellow imposters:"}
          </span>
          <span className="text-pink">
            {fellowImposters
              .map((number) => getPlayerNameFor(playerNames, number))
              .join(" · ")}
          </span>
        </motion.div>
      )}

      {isImposter && imposterHints.length > 1 && (
        <motion.div variants={{ ...RISE, exit: FADE_OUT }}>
          <HintList hints={imposterHints.slice(1)} />
        </motion.div>
      )}
    </motion.div>
  );
}

export { RevealScreen };
