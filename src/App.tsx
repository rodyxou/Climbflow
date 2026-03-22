// Importy UI a knihoven
import { Toaster as Sonner } from "@/components/ui/sonner";
import { BrowserRouter, Route, Routes } from "react-router-dom";

import { ErrorBoundary } from "@/components/ErrorBoundary";
import { FriendNotifications } from "@/components/friends/FriendNotifications";
import { Navbar } from "@/components/Navbar";
import { AuthProvider } from "@/hooks/useAuth";

// Stránky
import Auth from "@/pages/Auth";
import Calendar from "@/pages/Calendar";
import Dashboard from "@/pages/Dashboard";
import Friends from "@/pages/Friends";
import Landing from "@/pages/Landing";
import Leaderboard from "@/pages/Leaderboard";
import Mountains from "@/pages/Mountains";
import NotFound from "@/pages/NotFound";
import Profile from "@/pages/Profile";
import Stats from "@/pages/Stats";

// Hlavní komponenta - AuthProvider + Router
const App = () => {
  return (
    <>
      {/* Toasty pro notifikace */}
      <Sonner />
      <ErrorBoundary>
        <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
          <AuthProvider>
            {/* Real-time notifikace o žádostech o přátelství */}
            <FriendNotifications />
            <div className="min-h-screen flex flex-col">
              <Navbar />
              <main className="flex-1">
                {/* Definice všech rout aplikace */}
                <Routes>
                  <Route path="/" element={<Landing />} />
                  <Route path="/auth" element={<Auth />} />
                  <Route path="/dashboard" element={<Dashboard />} />
                  <Route path="/mountains" element={<Mountains />} />
                  <Route path="/stats" element={<Stats />} />
                  <Route path="/profile" element={<Profile />} />
                  <Route path="/leaderboard" element={<Leaderboard />} />
                  <Route path="/calendar" element={<Calendar />} />
                  <Route path="/friends" element={<Friends />} />
                  {/* Fallback pro neexistující stránky */}
                  <Route path="*" element={<NotFound />} />
                </Routes>
              </main>
            </div>
          </AuthProvider>
        </BrowserRouter>
      </ErrorBoundary>
    </>
  );
};

export default App;
