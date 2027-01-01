
import { useState } from "react";
import { motion } from "motion/react";
import { Eye, Users, VenetianMask } from "lucide-react";

import { FADE_OUT, POP, RISE, STAGGER } from "@/lib/motion";
import { haptic } from "@/lib/native";
import type { PlayerAssignment } from "@/game/round";

// Everyone has seen their card: this is face-to-face play, so the phone goes down and the
// table talks. The group Reveal button lets anyone confirm-then-show all roles at once.
function EndScreen({
  playerAssignments,
  isDesktop,
  onReveal,
  onNewGame,
}: {
  playerAssignments: PlayerAssignment[];
  isDesktop: boolean;
  onReveal: () => void;
  onNewGame: () => void;
}) {
  const [confirming, setConfirming] = useState(false);
  const [revealed, setRevealed] = useState(false);

  const confirmReveal = () => {
    haptic.press();
    setConfirming(false);
    setRevealed(true);
    onReveal();
  };

  return (
    <motion.div
      variants={STAGGER}
      initial="initial"
      animate="animate"
      exit={FADE_OUT}
      className="flex min-h-0 flex-1 flex-col items-center justify-center gap-7 text-center"
    >
      {revealed ? (
        // The group confirmed: every role, out in the open.
        <motion.div
          variants={RISE}
          className="w-full max-w-[560px] rounded-[28px] bg-card p-6 shadow-[8px_8px_0_var(--pink)] lg:rounded-[32px] lg:p-8 lg:shadow-[12px_12px_0_var(--pink)]"
        >
          <div className="flex items-center justify-center gap-2">
            <Eye className="size-5 text-pink" aria-hidden />
            <h2 className="font-display text-2xl font-extrabold tracking-[-0.03em] lg:text-3xl">
              all roles
            </h2>
          </div>
          <div className="mt-4 flex flex-col divide-y divide-border">
            {playerAssignments.map((assignment, index) => (
              <div
                key={index}
                className="flex items-center justify-between gap-3 py-2.5 text-left"
              >
                <span className="truncate text-[15px] font-semibold">
                  player {index + 1}
                </span>
                <span className="flex shrink-0 items-center gap-2">
                  {assignment.isJester ? (
                    <span className="rounded-full bg-jester/20 px-2.5 py-1 text-xs font-bold text-jester">
                      jester
                    </span>
                  ) : assignment.isImposter ? (
                    <span className="rounded-full bg-pink/20 px-2.5 py-1 text-xs font-bold text-pink">
                      imposter
                    </span>
                  ) : (
                    <span className="rounded-full bg-secondary px-2.5 py-1 text-xs font-bold">
                      crewmate
                    </span>
                  )}
                  {assignment.word && !assignment.isImposter && (
                    <span className="text-[13px] text-muted-foreground">
                      {assignment.word}
                    </span>
                  )}
                </span>
              </div>
            ))}
          </div>
        </motion.div>
      ) : (
        <>
          {isDesktop ? (
            // Desktop: the headline, with reveal and new game side by side.
            <>
              <motion.h2
                variants={RISE}
                className="-rotate-2 font-display text-[112px] leading-[0.95] font-extrabold tracking-[-0.045em] [text-shadow:6px_6px_0_var(--pink)]"
              >
                all clear
              </motion.h2>
              <motion.div variants={RISE} className="flex gap-3">
                <button
                  type="button"
                  onClick={() => {
                    haptic.tap();
                    setConfirming(true);
                  }}
                  className="flex items-center gap-2.5 rounded-full bg-pink px-7 py-3.5 text-base font-bold text-white shadow-[6px_6px_0_var(--foreground)] transition-transform active:scale-95"
                >
                  <Users className="size-5" aria-hidden />
                  reveal everyone's roles
                </button>
                <button
                  type="button"
                  onClick={onNewGame}
                  className="flex items-center gap-2.5 rounded-full bg-secondary px-7 py-3.5 text-base font-bold shadow-[6px_6px_0_var(--foreground)] transition-transform active:scale-95"
                >
                  new game
                </button>
              </motion.div>
            </>
          ) : (
            <>
              <motion.span
                variants={POP}
                className="flex size-16 items-center justify-center rounded-full bg-card"
              >
                <VenetianMask className="size-8 text-pink" aria-hidden />
              </motion.span>
              <motion.div variants={RISE} className="flex flex-col gap-2">
                <h2 className="font-display text-4xl font-extrabold tracking-[-0.03em]">
                  all clear
                </h2>
                <p className="mx-auto max-w-xs text-[15px] text-muted-foreground">
                  everyone has seen their card. put the phone down and start
                  talking.
                </p>
              </motion.div>
              <motion.button
                variants={RISE}
                type="button"
                onClick={() => {
                  haptic.tap();
                  setConfirming(true);
                }}
                className="flex w-full max-w-xs items-center justify-center gap-2.5 rounded-full bg-pink py-4 text-base font-bold text-white shadow-[6px_6px_0_var(--foreground)] transition-transform active:scale-95"
              >
                <Users className="size-5" aria-hidden />
                reveal everyone's roles
              </motion.button>
              <motion.button
                variants={RISE}
                type="button"
                onClick={onNewGame}
                className="text-sm font-semibold text-muted-foreground underline decoration-border underline-offset-4"
              >
                new game
              </motion.button>
            </>
          )}
        </>
      )}

      {confirming && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 p-5 backdrop-blur-sm"
          onClick={() => setConfirming(false)}
        >
          <motion.div
            initial={{ scale: 0.95, y: 8 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.95, y: 8 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm rounded-[24px] bg-card p-6 text-center shadow-[8px_8px_0_var(--pink)]"
          >
            <span className="mx-auto flex size-14 items-center justify-center rounded-full bg-pink/15">
              <Eye className="size-7 text-pink" aria-hidden />
            </span>
            <h3 className="mt-3 font-display text-2xl font-extrabold tracking-[-0.03em]">
              reveal everyone's roles?
            </h3>
            <p className="mt-1.5 text-sm text-muted-foreground">
              no going back — the round ends here.
            </p>
            <div className="mt-5 flex gap-3">
              <button
                type="button"
                onClick={() => {
                  haptic.tap();
                  setConfirming(false);
                }}
                className="flex-1 rounded-full bg-secondary py-3 text-sm font-bold transition-transform active:scale-95"
              >
                not yet
              </button>
              <button
                type="button"
                onClick={confirmReveal}
                className="flex-1 rounded-full bg-pink py-3 text-sm font-bold text-white transition-transform active:scale-95"
              >
                reveal all
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </motion.div>
  );
}

export { EndScreen };
