import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Play, Pause, Square } from "lucide-react";
import { Activity } from "@/types/mountain";
import { defaultActivities } from "@/data/activities";
import { toast } from "sonner";
import { useTimerPersist } from "@/hooks/useTimerPersist";
import { TIME, calculatePoints, getRandomMessage, MOTIVATIONAL_MESSAGES } from "@/config/constants";

interface TimeTrackerProps {
  onSessionComplete: (activityId: string, duration: number, points: number) => void;
}

export const TimeTracker = ({ onSessionComplete }: TimeTrackerProps) => {
  const [selectedActivity, setSelectedActivity] = useState<Activity | null>(null);
  const [isRunning, setIsRunning] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [seconds, setSeconds] = useState(0);

  const { clearPersistedState } = useTimerPersist(
    selectedActivity?.id || null,
    seconds,
    isRunning,
    isPaused,
    setSeconds,
    (activity) => setSelectedActivity(activity as Activity | null),
    defaultActivities,
    setIsRunning,
    setIsPaused
  );

  useEffect(() => {
    let interval: NodeJS.Timeout;
    
    if (isRunning && !isPaused) {
      interval = setInterval(() => {
        setSeconds((prev) => prev + 1);
      }, TIME.TIMER_UPDATE_INTERVAL_MS);
    }
    
    return () => {
      if (interval) {
        clearInterval(interval);
      }
    }
  }, [isRunning, isPaused]);

  // Převede celkový počet sekund na formát HH:MM:SS
  const formatTime = (totalSeconds: number): string => {
    const hours = Math.floor(totalSeconds / TIME.SECONDS_IN_HOUR);
    const minutes = Math.floor((totalSeconds % TIME.SECONDS_IN_HOUR) / TIME.SECONDS_IN_MINUTE);
    const secs = totalSeconds % TIME.SECONDS_IN_MINUTE;

    const pad = (num: number) => num.toString().padStart(2, '0');

    return `${pad(hours)}:${pad(minutes)}:${pad(secs)}`;
  };

  // Spuštění časovače - vyžaduje vybranou aktivitu
  const handleStart = () => {
    if (!selectedActivity) {
      toast.error("Nejprve vyber aktivitu");
      return;
    }

    setIsRunning(true);
    setIsPaused(false);
    toast.success(`Začal jsi: ${selectedActivity.name}`);
  };

  // Pozastavení / obnovení běžícího časovače
  const handlePause = () => {
    setIsPaused(!isPaused);
    toast.info(isPaused ? "Pokračuješ" : "Pozastaveno");
  };

  // Zastavení časovače - ověří minimální délku, spočítá body a uloží relaci
  const handleStop = () => {
    if (!selectedActivity) return;

    // Minimální délka relace je 60 sekund
    if (seconds < TIME.MIN_SESSION_DURATION_SECONDS) {
      toast.error(`Časovač musí běžet alespoň ${TIME.MIN_SESSION_DURATION_SECONDS} sekund`);
      return;
    }

    // Výpočet bodů podle délky relace a bodové sazby aktivity
    const points = calculatePoints(seconds, selectedActivity.pointsPerHour);

    onSessionComplete(selectedActivity.id, seconds, points);

    // Vyčištění uloženého stavu v localStorage
    clearPersistedState();

    const motivationalMessage = getRandomMessage(MOTIVATIONAL_MESSAGES.SESSION_COMPLETE);
    toast.success(`${motivationalMessage} Získal jsi ${points} bodů`, {
      description: `${selectedActivity.name} - ${formatTime(seconds)}`,
    });

    setIsRunning(false);
    setIsPaused(false);
    setSeconds(0);
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Play className="w-5 h-5" />
          Časovač aktivit
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <Select
          value={selectedActivity?.id}
          onValueChange={(value) => {
            const activity = defaultActivities.find((a) => a.id === value);
            setSelectedActivity(activity || null);
          }}
          disabled={isRunning}
        >
          <SelectTrigger>
            <SelectValue placeholder="Vyber aktivitu" />
          </SelectTrigger>
          <SelectContent>
            {defaultActivities.map((activity) => (
              <SelectItem key={activity.id} value={activity.id}>
                <div className="flex items-center gap-2">
                  <div
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: activity.color }}
                  />
                  {activity.name}
                  <span className="text-xs text-muted-foreground ml-2">
                    ({activity.pointsPerHour} b/h)
                  </span>
                </div>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <div className="text-center py-8">
          <div className="text-6xl font-bold font-mono text-primary">
            {formatTime(seconds)}
          </div>
          {selectedActivity && (
            <p className="text-sm text-muted-foreground mt-2">
              {selectedActivity.category} •{" "}
              {Math.round((seconds / 3600) * selectedActivity.pointsPerHour)} bodů
            </p>
          )}
        </div>

        <div className="flex gap-3">
          {!isRunning ? (
            <Button onClick={handleStart} className="flex-1" size="lg">
              <Play className="w-5 h-5 mr-2" />
              Spustit
            </Button>
          ) : (
            <>
              <Button
                onClick={handlePause}
                variant="secondary"
                className="flex-1"
                size="lg"
              >
                {isPaused ? (
                  <Play className="w-5 h-5 mr-2" />
                ) : (
                  <Pause className="w-5 h-5 mr-2" />
                )}
                {isPaused ? "Pokračovat" : "Pauza"}
              </Button>
              <Button
                onClick={handleStop}
                variant="destructive"
                className="flex-1"
                size="lg"
              >
                <Square className="w-5 h-5 mr-2" />
                Zastavit
              </Button>
            </>
          )}
        </div>
      </CardContent>
    </Card>
  );
};
