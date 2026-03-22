import { useEffect, useRef } from "react";
import { logger } from "@/lib/logger";
import { STORAGE_KEYS } from "@/config/constants";

// Co ukládáme o timeru do localStorage
interface TimerState {
  activityId: string | null;
  seconds: number;
  isRunning: boolean;
  isPaused: boolean;
  lastSavedTime: number;
}

interface PersistedActivityBase {
  id: string;
  name?: string;
}

const STORAGE_KEY = STORAGE_KEYS.TIMER_STATE;

// Ukládá timer do localStorage, aby přežil refresh stránky
export const useTimerPersist = <TActivity extends PersistedActivityBase>(
  activityId: string | null,
  seconds: number,
  isRunning: boolean,
  isPaused: boolean,
  setSeconds: (seconds: number) => void,
  setSelectedActivity?: (activity: TActivity | null) => void,
  activities?: TActivity[],
  setIsRunning?: (running: boolean) => void,
  setIsPaused?: (paused: boolean) => void
) => {
  // Ať se stav načte jen jednou
  const loaded = useRef(false);

  // Při prvním renderováni zkusíme obnovit stav
  useEffect(() => {
    if (loaded.current) return;

    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      loaded.current = true;
      return;
    }

    try {
      const state: TimerState = JSON.parse(raw);

      // Najdeme aktivitu co běžela před refreshem
      if (state.activityId && setSelectedActivity && activities) {
        const found = activities.find((a) => a.id === state.activityId);
        if (found) setSelectedActivity(found);
      }

      if (setIsRunning) setIsRunning(state.isRunning);
      if (setIsPaused) setIsPaused(state.isPaused);

      // Když timer běžel, připočteme čas co uběhl od zavření
      if (state.isRunning && !state.isPaused && state.lastSavedTime) {
        const elapsed = Math.floor((Date.now() - state.lastSavedTime) / 1000);
        setSeconds(state.seconds + elapsed);
      } else {
        setSeconds(state.seconds);
      }

      loaded.current = true;
    } catch (error) {
      logger.error("Chyba při obnově stavu časovače:", error);
      loaded.current = true;
    }
  }, [activities, setIsPaused, setIsRunning, setSeconds, setSelectedActivity]);

  // Při každé změně uložíme stav
  useEffect(() => {
    if (!loaded.current) return;

    if (isRunning || seconds > 0) {
      const state: TimerState = {
        activityId,
        seconds,
        isRunning,
        isPaused,
        lastSavedTime: Date.now(),
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } else {
      localStorage.removeItem(STORAGE_KEY);
    }
  }, [activityId, seconds, isRunning, isPaused]);

  // Smaže uložený stav po ukončení aktivity
  const clearPersistedState = () => {
    localStorage.removeItem(STORAGE_KEY);
    loaded.current = false;
  };

  return { clearPersistedState };
};
