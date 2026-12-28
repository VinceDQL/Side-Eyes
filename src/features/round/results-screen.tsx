
import { motion } from "motion/react";
import { Crown, Frown, PartyPopper, VenetianMask } from "lucide-react";

import { type GameOutcome, getPlayerNameFor } from "@/features/round/use-round";
import type { PlayerAssignment } from "@/game/round";
import { DROP_CARD, RISE, STAGGER } from "@/lib/motion";

const OUTCOME_TEXT: Record<
  GameOutcome,
  { title: string; blurb: string; Icon: typeof Crown }
> = {
  jester: {
    title: "the jester wins!",
    blurb: "you voted out the jester. exactly what they wanted.",
    Icon: Frown,
  },
  innocents: {
    title: "innocents win!",
    blurb: "you caught the imposter. the jester went unnoticed.",
    Icon: PartyPopper,
  },
  imposters: {
    title: "imposter wins!",
    blurb: "the wrong player was voted out. the imposter gets away.",
    Icon: VenetianMask,
  },
};

const roleBadge = (assignment: PlayerAssignment, prankActive: boolean) => {
  if (prankActive) return "prank";
  if (assignment.isImposter) return "imposter";
  if (assignment.isJester) return "jester";
  return "innocent";
};

// After the vote: who was eliminated, everyone's real role, and who won.
function ResultsScreen({
  playerAssignments,
  eliminatedPlayer,
  outcome,
  prankActive,
  isDesktop,
  playerNames,
}: {
  playerAssignments: PlayerAssignment[];
  eliminatedPlayer: number | null;
  outcome: GameOutcome | null;
  prankActive: boolean;
  isDesktop: boolean;
  playerNames?: Record<string, string>;
}) {
  const info = outcome ? OUTCOME_TEXT[outcome] : OUTCOME_TEXT.imposters;
  const { Icon } = info;
  const jesterNumber = playerAssignments.findIndex(
    (assignment) => assignment.isJester,
  );

  return (
    <motion.div
      variants={STAGGER}
      initial="initial"
      animate="animate"
      exit={{ opacity: 0, transition: { duration: 0.1 } }}
      className={`flex min-h-0 flex-1 flex-col items-center justify-center gap-6 text-center ${isDesktop ? "" : "overflow-y-auto py-2"}`}
    >
      <motion.div variants={RISE} className="flex flex-col items-center gap-2">
        <span className="flex size-16 items-center justify-center rounded-full bg-card">
          <Icon className="size-8 text-pink" aria-hidden />
        </span>
        <h2 className="font-display text-4xl font-extrabold tracking-[-0.03em]">
          {info.title}
        </h2>
        <p className="mx-auto max-w-xs text-[15px] text-muted-foreground">
          {info.blurb}
        </p>
      </motion.div>

      {eliminatedPlayer !== null && (
        <motion.div
          variants={DROP_CARD}
          className="w-full max-w-xs rounded-[28px] bg-card p-5 shadow-[8px_8px_0_var(--pink)]"
        >
          <span className="text-sm font-semibold text-muted-foreground">
            voted out
          </span>
          <span className="font-display text-4xl font-extrabold tracking-[-0.03em] text-highlight">
            {getPlayerNameFor(playerNames, eliminatedPlayer)}
          </span>
          <p className="mt-1 text-[13px] text-muted-foreground">
            {prankActive
              ? "this round was a prank — nobody was who they seemed."
              : roleBadge(
                  playerAssignments[eliminatedPlayer - 1] ?? {
                    isImposter: false,
                    isJester: false,
                    word: null,
                  },
                  prankActive,
                ) === "imposter"
                ? "they were the imposter."
                : roleBadge(
                    playerAssignments[eliminatedPlayer - 1] ?? {
                      isImposter: false,
                      isJester: false,
                      word: null,
                    },
                    prankActive,
                  ) === "jester"
                  ? "they were the jester!"
                  : "they were innocent."}
          </p>
        </motion.div>
      )}

      <motion.div
        variants={RISE}
        className={`grid w-full gap-2 ${isDesktop ? "max-w-[560px] grid-cols-4" : "max-w-md grid-cols-3"}`}
      >
        {playerAssignments.map((assignment, index) => (
          <div
            key={index}
            className="flex flex-col items-center justify-center gap-0.5 rounded-[18px] bg-card px-2 py-3"
          >
            <span className="text-[11px] font-semibold text-muted-foreground">
              {getPlayerNameFor(playerNames, index + 1)}
            </span>
            <span
              className={`text-sm font-bold ${
                assignment.isImposter && !prankActive
                  ? "text-pink"
                  : assignment.isJester && !prankActive
                    ? "text-highlight"
                    : ""
              }`}
            >
              {roleBadge(assignment, prankActive)}
            </span>
          </div>
        ))}
      </motion.div>

      {jesterNumber >= 0 && !prankActive && (
        <motion.p
          variants={RISE}
          className="max-w-xs text-[13px] text-muted-foreground"
        >
          the jester was {getPlayerNameFor(playerNames, jesterNumber + 1)}.
        </motion.p>
      )}
    </motion.div>
  );
}

export { ResultsScreen };
