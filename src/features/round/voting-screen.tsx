
import { useState } from "react";
import { motion } from "motion/react";
import { Vote } from "lucide-react";

import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { RISE, STAGGER } from "@/lib/motion";
import { haptic } from "@/lib/native";
import { getPlayerNameFor } from "@/features/round/use-round";

// Discussion is over: the group taps the player they're voting out (or nobody).
function VotingScreen({
  playersCount,
  hasJester,
  playerNames,
  isDesktop,
  onEliminate,
}: {
  playersCount: number;
  hasJester: boolean;
  playerNames: Record<string, string>;
  isDesktop: boolean;
  onEliminate: (playerNumber: number | null) => void;
}) {
  const [pendingVote, setPendingVote] = useState<number | null>(null);

  const requestVote = (playerNumber: number) => {
    haptic.tap();
    setPendingVote(playerNumber);
  };

  const confirmVote = () => {
    if (pendingVote === null) return;
    onEliminate(pendingVote);
    setPendingVote(null);
  };

  return (
    <motion.div
      variants={STAGGER}
      initial="initial"
      animate="animate"
      exit={{ opacity: 0, transition: { duration: 0.1 } }}
      className="flex min-h-0 flex-1 flex-col items-center justify-center gap-7 text-center"
    >
      <motion.div variants={RISE} className="flex flex-col items-center gap-2">
        <span className="flex size-16 items-center justify-center rounded-full bg-card">
          <Vote className="size-8 text-pink" aria-hidden />
        </span>
        <h2 className="font-display text-4xl font-extrabold tracking-[-0.03em]">
          who is it?
        </h2>
        <p className="mx-auto max-w-xs text-[15px] text-muted-foreground">
          {hasJester
            ? "vote out whoever you think is the imposter. but are you sure it isn't the jester?"
            : "discuss, then vote out whoever you think the imposter is."}
        </p>
      </motion.div>

      <motion.div
        variants={RISE}
        className={
          isDesktop
            ? "grid w-full max-w-[560px] grid-cols-4 gap-3"
            : "grid w-full grid-cols-3 gap-2.5"
        }
      >
        {Array.from({ length: playersCount }, (_, index) => index + 1).map(
          (number) => (
            <button
              key={number}
              type="button"
              onClick={() => requestVote(number)}
              className="flex h-16 flex-col items-center justify-center rounded-[18px] bg-card px-1 text-center shadow-[4px_4px_0_var(--pink)] transition-transform active:scale-95 lg:h-20"
            >
              <span className="max-w-full truncate font-display text-2xl font-extrabold tracking-[-0.03em] text-highlight lg:text-3xl">
                {getPlayerNameFor(playerNames, number)}
              </span>
              <span className="text-[11px] font-semibold text-muted-foreground">
                player {number}
              </span>
            </button>
          ),
        )}
      </motion.div>

      <motion.button
        variants={RISE}
        type="button"
        onClick={() => {
          haptic.tap();
          onEliminate(null);
        }}
        className="text-sm font-semibold text-muted-foreground underline decoration-border underline-offset-4"
      >
        skip the vote — nobody is out
      </motion.button>

      <ConfirmDialog
        open={pendingVote !== null}
        predictive={false}
        icon={<Vote className="size-7" aria-hidden />}
        title={`vote out ${getPlayerNameFor(playerNames, pendingVote ?? 0)}?`}
        confirmLabel="vote out"
        cancelLabel="never mind"
        onConfirm={confirmVote}
        onCancel={() => {
          haptic.tap();
          setPendingVote(null);
        }}
      />
    </motion.div>
  );
}

export { VotingScreen };
