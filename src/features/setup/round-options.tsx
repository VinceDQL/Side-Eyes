
import { AnimatePresence, motion } from "motion/react";

import { NumberStepper } from "@/components/ui/number-stepper";
import { SettingRow } from "@/components/ui/setting-row";
import { Switch } from "@/components/ui/switch";
import { SPRING, RISE } from "@/lib/motion";
import type { GameSetup } from "@/features/setup/use-game-setup";
import type { NumberPickerKind } from "@/features/setup/number-picker-sheet";

// Jester, fellow imposters, imposter hints and prank rounds.
function RoundOptions({
  setup,
  onPickNumber,
}: {
  setup: GameSetup;
  onPickNumber: (kind: NumberPickerKind) => void;
}) {
  const {
    canRevealFellows,
    revealFellowImposters,
    setRevealFellowImposters,
    prankProbability,
    setPrankProbability,
    enableJester,
    setEnableJester,
    imposterHintsCount,
    setImposterHintsCount,
    hideCategory,
    setHideCategory,
  } = setup;
  return (
    <motion.div
      variants={RISE}
      className="flex shrink-0 flex-col divide-y divide-border/70 rounded-[24px] bg-card pr-3 pl-[18px]"
    >
      <SettingRow
        id="enable-jester"
        title="Jester role"
        description="Knows the word, acts like the imposter. Voted out, they win."
      >
        <Switch
          id="enable-jester"
          checked={enableJester}
          onCheckedChange={setEnableJester}
        />
      </SettingRow>
      <SettingRow id="imposter-hints" title="Imposter hints">
        <NumberStepper
          id="imposter-hints"
          label="hints"
          size="sm"
          min={1}
          max={3}
          value={imposterHintsCount}
          onChange={setImposterHintsCount}
          onPick={() => onPickNumber("hints")}
        />
      </SettingRow>
      <SettingRow
        id="hide-category"
        title="Hide category for imposter"
        description="The category can give the word away"
      >
        <Switch
          id="hide-category"
          checked={hideCategory}
          onCheckedChange={setHideCategory}
        />
      </SettingRow>
      <AnimatePresence initial={false}>
        {canRevealFellows && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={SPRING}
            className="overflow-hidden"
          >
            <SettingRow id="fellow-imposters" title="Imposters know each other">
              <Switch
                id="fellow-imposters"
                checked={revealFellowImposters}
                onCheckedChange={setRevealFellowImposters}
              />
            </SettingRow>
          </motion.div>
        )}
      </AnimatePresence>
      <SettingRow id="prank-probability" title="Prank rounds">
        <NumberStepper
          id="prank-probability"
          label="prank chance"
          size="sm"
          min={0}
          max={100}
          value={prankProbability}
          onChange={setPrankProbability}
          onPick={() => onPickNumber("prank")}
          suffix="%"
        />
      </SettingRow>
    </motion.div>
  );
}

export { RoundOptions };
