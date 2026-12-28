
import { useEffect, useState } from "react";

import { DEFAULT_CATEGORY, getUniqueCategoryWords } from "@/game/categories";
import { pickRandom, randomPlayerNumber } from "@/game/random";
import { dealRound } from "@/game/round";
import type { PlayerAssignment } from "@/game/round";
import { haptic, setKeepAwake } from "@/lib/native";
import { sound } from "@/lib/sound";
import type { GameSetup } from "@/features/setup/use-game-setup";

export type GameState = "setup" | "pass" | "reveal" | "end" | "voting" | "results";

// Who won the round. "jester": the group voted out the Jester. "innocents": they voted
// out a real imposter. "imposters": they voted out an innocent (or nobody) and the
// imposter got away with it.
export type GameOutcome = "jester" | "innocents" | "imposters";

export const getPlayerNameFor = (
  names: Record<string, string> | undefined,
  playerNumber: number,
) => names?.[`${playerNumber - 1}`] || `player ${playerNumber}`;

// A round: the phone goes around ("pass"), each player peeks at their card ("reveal"),
// once everyone has seen theirs it's time to talk ("end"), then the group votes someone
// out ("voting") and the result is shown ("results").
export function useRound(setup: GameSetup) {
  const {
    allCategories,
    allCategoryKeys,
    isInPool,
    playersCount,
    impostersCount,
    selectedCategory,
    selectedDifficulty,
    randomizeStarter,
    prankProbability,
    revealFellowImposters,
    enableJester,
  } = setup;
  const [gameState, setGameState] = useState<GameState>("setup");
  const [prankActive, setPrankActive] = useState<boolean>(false);
  const [playerAssignments, setPlayerAssignments] = useState<
    PlayerAssignment[]
  >([]);
  const [activeCategory, setActiveCategory] = useState<string>(
    DEFAULT_CATEGORY === "random" ? "" : DEFAULT_CATEGORY,
  );
  const [currentPlayer, setCurrentPlayer] = useState<number>(1);
  const [startingPlayer, setStartingPlayer] = useState<number | null>(null);
  // Which way the last card was flicked, so it flies off that side.
  const [swipeDirection, setSwipeDirection] = useState<1 | -1>(-1);
  const [showEndConfirm, setShowEndConfirm] = useState<boolean>(false);
  const [eliminatedPlayer, setEliminatedPlayer] = useState<number | null>(null);
  const [outcome, setOutcome] = useState<GameOutcome | null>(null);

  // Keep the screen on while the phone is passed around.
  useEffect(() => {
    setKeepAwake(gameState !== "setup");
  }, [gameState]);

  const startGame = () => {
    if (playersCount < 3) return; // Need at least 3 players

    const availableCategories =
      selectedCategory === "random"
        ? allCategoryKeys.filter(
            (key) =>
              isInPool(key) &&
              getUniqueCategoryWords(allCategories[key], selectedDifficulty)
                .length > 0,
          )
        : allCategoryKeys.includes(selectedCategory)
          ? [selectedCategory]
          : [];

    if (availableCategories.length === 0) return;

    const chosenCategory = pickRandom(availableCategories);
    const categoryWords = getUniqueCategoryWords(
      allCategories[chosenCategory],
      selectedDifficulty,
    );

    if (categoryWords.length === 0) return;

    const { assignments, prankActive: isPrank } = dealRound({
      playersCount,
      impostersCount,
      prankProbability,
      revealFellowImposters,
      enableJester,
      categoryWords,
    });

    setPlayerAssignments(assignments);
    setActiveCategory(chosenCategory);
    setCurrentPlayer(1);
    setPrankActive(isPrank);
    setEliminatedPlayer(null);
    setOutcome(null);

    if (randomizeStarter) {
      setStartingPlayer(randomPlayerNumber(playersCount));
    } else {
      setStartingPlayer(null);
    }

    haptic.press();
    setGameState("pass");
  };

  const nextTurn = () => {
    if (currentPlayer < playersCount) {
      haptic.tap();
      setCurrentPlayer(currentPlayer + 1);
      setGameState("pass");
    } else {
      haptic.success();
      setGameState("end");
    }
  };

  const revealRole = () => {
    if (playerAssignments[currentPlayer - 1]?.isImposter) {
      haptic.thud();
      sound.tension();
    } else {
      haptic.press();
    }
    setGameState("reveal");
  };

  const passWithButton = () => {
    setSwipeDirection(-1);
    nextTurn();
  };

  const passWithSwipe = (direction: 1 | -1) => {
    setSwipeDirection(direction);
    nextTurn();
  };

  // The group voted this player out. Work out who won:
  // - voted out the Jester -> Jester wins
  // - voted out a real imposter -> innocents win
  // - voted out an innocent (or skipped) -> imposters win (and the Jester loses,
  //   unless the Jester was the one wrongly voted out)
  const eliminatePlayer = (playerNumber: number | null) => {
    if (playerNumber === null) {
      // Nobody was voted out; the imposter (if any) got away with it.
      setEliminatedPlayer(null);
      setOutcome("imposters");
    } else {
      const eliminated = playerAssignments[playerNumber - 1];
      setEliminatedPlayer(playerNumber);
      if (!eliminated) {
        setOutcome("imposters");
      } else if (eliminated.isJester && !prankActive) {
        setOutcome("jester");
      } else if (eliminated.isImposter && !prankActive) {
        setOutcome("innocents");
      } else {
        setOutcome("imposters");
      }
    }
    haptic.press();
    sound.win();
    setGameState("results");
  };

  const resetToSetup = () => {
    setGameState("setup");
  };

  const endGame = () => {
    haptic.tap();
    setShowEndConfirm(true);
  };

  const startVoting = () => {
    haptic.success();
    sound.drumroll();
    setGameState("voting");
  };

  const confirmEndGame = () => {
    haptic.press();
    setShowEndConfirm(false);
    resetToSetup();
  };

  // Back with nothing open: mid-round it asks to end the round, after it goes home.
  const goBack = () => {
    if (gameState === "pass" || gameState === "reveal") {
      haptic.tap();
      setShowEndConfirm(true);
    } else if (gameState === "end") {
      setGameState("voting");
    } else if (gameState === "voting") {
      setGameState("setup");
    } else if (gameState === "results") {
      setGameState("setup");
    }
  };

  const isInRound = gameState === "pass" || gameState === "reveal";
  const hasJester =
    !prankActive && playerAssignments.some((assignment) => assignment.isJester);
  const panelKey = isInRound ? `${gameState}-${currentPlayer}` : gameState;
  const currentAssignment = playerAssignments[currentPlayer - 1];
  const getPlayerName = (playerNumber: number) =>
    getPlayerNameFor(setup.playerNames, playerNumber);
  const activeCategoryInfo = allCategories[activeCategory];

  // With "imposters know each other" on, an imposter's card names the others.
  const imposterNumbers = playerAssignments
    .map((assignment, index) => (assignment.isImposter ? index + 1 : null))
    .filter((value): value is number => value !== null);
  const showFellowImposters =
    revealFellowImposters &&
    !prankActive &&
    (currentAssignment?.isImposter ?? false) &&
    imposterNumbers.length >= 2;
  const fellowImposters = showFellowImposters
    ? imposterNumbers.filter((number) => number !== currentPlayer)
    : [];
  // The imposter's only clue: a nudge about the word everyone else got, so they can bluff.
  const secretWord =
    playerAssignments.find(
      (assignment) => !assignment.isImposter && assignment.word,
    )?.word ?? null;
  const imposterHint =
    (currentAssignment?.isImposter ?? false) && secretWord
      ? `the word has ${secretWord.length} letters and starts with "${secretWord[0].toUpperCase()}"`
      : null;

  return {
    gameState,
    isInRound,
    panelKey,
    currentPlayer,
    currentAssignment,
    activeCategoryInfo,
    startingPlayer,
    swipeDirection,
    fellowImposters,
    imposterHint,
    playerAssignments,
    eliminatedPlayer,
    outcome,
    hasJester,
    prankActive,
    startGame,
    revealRole,
    passWithButton,
    passWithSwipe,
    eliminatePlayer,
    startVoting,
    resetToSetup,
    endGame,
    confirmEndGame,
    showEndConfirm,
    setShowEndConfirm,
    goBack,
    // Helper to get player name (custom or default)
    getPlayerName,
  };
}

export type Round = ReturnType<typeof useRound>;
