import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { logger } from "@/lib/logger";
import { useAuth } from "@/hooks/useAuth";
import { mountains } from "@/data/mountains";
import { TimeSession } from "@/types/mountain";
import { getFriendlyErrorMessage } from "@/types/errors";
import { TimeTracker } from "@/components/dashboard/TimeTracker";
import { StatsOverview } from "@/components/dashboard/StatsOverview";
import { DailyGoals } from "@/components/dashboard/DailyGoals";
import { OnboardingTutorial } from "@/components/dashboard/OnboardingTutorial";
import { MountainGallery } from "@/components/mountains/MountainGallery";
import { AchievementsList } from "@/components/AchievementsList";

interface UserProgress {
  user_id: string;
  total_points: number;
  current_mountain_id: string;
  current_mountain_points: number;
  completed_mountains: string[];
  mountain_progress: Record<string, number>;
}

const Dashboard = () => {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [progress, setProgress] = useState<UserProgress | null>(null);
  const [sessions, setSessions] = useState<TimeSession[]>([]);

  useEffect(() => {
    if (!authLoading && !user) navigate("/auth");
  }, [authLoading, user, navigate]);

  const loadUserData = useCallback(async () => {
    if (!user) return;

    try {
      const { data: progressData, error: progressError } = await supabase
        .from("user_progress")
        .select("*")
        .eq("user_id", user.id)
        .single();

      if (progressError) throw progressError;

      const safeProgress: UserProgress = {
        ...progressData,
        current_mountain_points: progressData.current_mountain_points ?? 0,
        mountain_progress: progressData.mountain_progress ?? {},
      };

      const { data: sessionsData, error: sessionsError } = await supabase
        .from("time_sessions")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

      if (sessionsError) throw sessionsError;

      setProgress(safeProgress);
      setSessions(sessionsData || []);
    } catch (error) {
      logger.error("Chyba při načítání dat:", error);
      toast.error(getFriendlyErrorMessage(error));
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (user) loadUserData();
  }, [user, loadUserData]);

  // Uloží dokončenou session do databáze
  const saveSession = async (activityId: string, duration: number, points: number) => {
    if (!user) return;
    const now = new Date();
    const start = new Date(now.getTime() - duration * 1000);

    const { error } = await supabase.from("time_sessions").insert({
      user_id: user.id,
      activity_id: activityId,
      start_time: start.toISOString(),
      end_time: now.toISOString(),
      duration,
      points,
    });

    if (error) throw error;
  };

  // Vypočítá nový stav progressu na základě získaných bodů
  const calculateProgress = (points: number) => {
    const sorted = [...mountains].sort((a, b) => a.pointsRequired - b.pointsRequired);
    const originalCurrentId = progress!.current_mountain_id;
    const firstUncompleted = sorted.find((m) => !progress!.completed_mountains.includes(m.id));
    const currentId =
      progress!.completed_mountains.includes(originalCurrentId) && firstUncompleted
        ? firstUncompleted.id
        : originalCurrentId;

    const basePoints =
      currentId === originalCurrentId
        ? progress!.current_mountain_points
        : (progress!.mountain_progress[currentId] ?? 0);
    let remainingPoints = basePoints + points;

    let newCurrentMountainId = currentId;
    const newCompleted = [...progress!.completed_mountains];
    const newMountainProgress = { ...progress!.mountain_progress };

    // Zjistíme obtížnost aktuální hory pro omezení auto-přepnutí
    const currentMountainData = mountains.find((m) => m.id === currentId);
    const currentDifficulty = currentMountainData?.difficulty ?? "easy";
    const diffOrder = ["easy", "medium", "hard", "extreme"];
    const currentDiffIdx = diffOrder.indexOf(currentDifficulty);

    // Smyčka: dokud máme dost bodů na zdolání aktuální hory, pokračujeme
    let mountainCompleted = true;
    while (mountainCompleted) {
      mountainCompleted = false;
      const mountain = mountains.find((m) => m.id === newCurrentMountainId);
      if (!mountain) break;

      if (remainingPoints >= mountain.pointsRequired && !newCompleted.includes(mountain.id)) {
        // Hora zdolána
        newCompleted.push(mountain.id);
        newMountainProgress[mountain.id] = mountain.pointsRequired;
        toast.success(`Zdolal jsi ${mountain.name}!`);
        remainingPoints -= mountain.pointsRequired;

        // Najdi další horu, ale POUZE ve stejné nebo nižší obtížnosti
        const i = sorted.findIndex((m) => m.id === mountain.id);
        const next = sorted.slice(i + 1).find((m) => {
          if (newCompleted.includes(m.id)) return false;
          const nextDiffIdx = diffOrder.indexOf(m.difficulty);
          return nextDiffIdx <= currentDiffIdx;
        });

        if (next) {
          newCurrentMountainId = next.id;
          mountainCompleted = true; // pokračuj ve smyčce pro případ dalšího přeskočení
        } else {
          // Žádná další hora ve stejné obtížnosti – zůstaň na zdolané
          remainingPoints = 0;
        }
      }
    }

    // Zapiš finální body do mountain_progress pro aktuální horu
    newMountainProgress[newCurrentMountainId] = remainingPoints;

    return {
      newCurrentMountainId,
      newCurrentMountainPoints: remainingPoints,
      newCompleted,
      newMountainProgress,
    };
  };

  // Uloží přepočítaný progress do databáze
  const saveMountainProgress = async (points: number) => {
    if (!user || !progress) return;
    const newTotal = progress.total_points + points;
    const { newCurrentMountainId, newCurrentMountainPoints, newCompleted, newMountainProgress } =
      calculateProgress(points);

    const { error } = await supabase
      .from("user_progress")
      .update({
        total_points: newTotal,
        current_mountain_id: newCurrentMountainId,
        current_mountain_points: newCurrentMountainPoints,
        completed_mountains: newCompleted,
        mountain_progress: newMountainProgress,
      })
      .eq("user_id", user.id);

    if (error) throw error;
  };

  // Hlavní callback po dokončení aktivity - uloží session a přepočítá hory
  const handleSessionComplete = async (activityId: string, duration: number, points: number) => {
    if (!user || !progress) return;

    try {
      await saveSession(activityId, duration, points);
      await saveMountainProgress(points);
      toast.success("Body byly uloženy.");
      await loadUserData();
    } catch (error) {
      logger.error("Chyba při ukládání session:", error);
      toast.error(getFriendlyErrorMessage(error));
    }
  };

  const handleSelectMountain = async (mountainId: string) => {
    if (!user || !progress) return;
    if (progress.completed_mountains.includes(mountainId)) {
      toast.error("Tuhle horu už máš zdolanou.");
      return;
    }

    try {
      const currentId = progress.current_mountain_id;
      const currentPoints = progress.current_mountain_points;

      const newMountainProgress = {
        ...progress.mountain_progress,
        [currentId]: currentPoints,
      };

      const restoredPoints = newMountainProgress[mountainId] ?? 0;

      const { error } = await supabase
        .from("user_progress")
        .update({
          current_mountain_id: mountainId,
          current_mountain_points: restoredPoints,
          mountain_progress: newMountainProgress,
        })
        .eq("user_id", user.id);

      if (error) throw error;

      toast.success("Hora byla změněna.");
      await loadUserData();
    } catch (error) {
      logger.error("Chyba při změně hory:", error);
      toast.error(getFriendlyErrorMessage(error));
    }
  };

  if (authLoading || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!progress) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-muted-foreground">Načítání...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/20">
      <OnboardingTutorial />

      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2">Dashboard</h1>
          <p className="text-muted-foreground">Tvůj pokrok a statistiky</p>
        </div>

        <div className="mb-8">
          <StatsOverview sessions={sessions} totalPoints={progress.total_points} />
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <div className="grid md:grid-cols-2 gap-6">
              <TimeTracker onSessionComplete={handleSessionComplete} />
              <DailyGoals sessions={sessions} />
            </div>

            <MountainGallery
              currentMountainId={progress.current_mountain_id}
              completedMountains={progress.completed_mountains}
              totalPoints={progress.total_points}
              currentMountainPoints={progress.current_mountain_points}
              mountainProgress={progress.mountain_progress}
              onSelectMountain={handleSelectMountain}
            />
          </div>

          <div>
            <AchievementsList
              sessions={sessions}
              totalPoints={progress.total_points}
              completedMountains={progress.completed_mountains}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
