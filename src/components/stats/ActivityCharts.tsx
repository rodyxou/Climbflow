import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TimeSession } from "@/types/mountain";
import { defaultActivities } from "@/data/activities";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  Legend,
} from "recharts";
import { format, subDays, isSameDay } from "date-fns";
import { cs } from "date-fns/locale";

interface ActivityChartsProps {
  sessions: TimeSession[];
}

export const ActivityCharts = ({ sessions }: ActivityChartsProps) => {
  // Seskupení sessions podle kategorie aktivity (sport, učení, čtení...)
  // Pro každou kategorii sečteme celkový čas v hodinách a získané body
  const categoryData = sessions.reduce((acc, session) => {
    const activity = defaultActivities.find((a) => a.id === session.activity_id);
    if (!activity) return acc;

    const existing = acc.find((item) => item.name === activity.category);
    if (existing) {
      // Kategorie už existuje - přičteme hodiny a body
      existing.hours += session.duration / 3600;
      existing.points += session.points;
    } else {
      // Nová kategorie - vytvoříme záznam s barvou pro graf
      acc.push({
        name: activity.category,
        hours: session.duration / 3600,
        points: session.points,
        color: activity.color,
      });
    }
    return acc;
  }, [] as { name: string; hours: number; points: number; color: string }[]);

  // Příprava dat pro liniový graf - posledních 7 dní
  // Pro každý den spočítáme hodiny, body a počet sessions
  const last7Days = Array.from({ length: 7 }).map((_, i) => {
    const date = subDays(new Date(), 6 - i);
    // Filtrujeme sessions které patří do tohoto dne
    const daySessions = sessions.filter((s) =>
      isSameDay(new Date(s.created_at), date)
    );
    return {
      date: format(date, "EEE", { locale: cs }), // Český název dne (Po, Út...)
      hours: daySessions.reduce((acc, s) => acc + s.duration / 3600, 0),
      points: daySessions.reduce((acc, s) => acc + s.points, 0),
      sessions: daySessions.length,
    };
  });

  // Seskupení sessions podle konkrétní aktivity (ne kategorie) pro koláčový graf
  // Ukazuje poměr času stráveného na jednotlivých aktivitách
  const activityData = sessions.reduce((acc, session) => {
    const activity = defaultActivities.find((a) => a.id === session.activity_id);
    if (!activity) return acc;

    const existing = acc.find((item) => item.name === activity.name);
    if (existing) {
      existing.value += session.duration / 3600;
    } else {
      acc.push({
        name: activity.name,
        value: session.duration / 3600,
        color: activity.color,
      });
    }
    return acc;
  }, [] as { name: string; value: number; color: string }[]);

  // Vykreslení tří grafů v responzivní mřížce (2 sloupce na desktopu)
  return (
    <div className="grid gap-6 md:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>Čas podle kategorií</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={categoryData}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
              <XAxis dataKey="name" tick={{ fill: "hsl(var(--muted-foreground))" }} />
              <YAxis tick={{ fill: "hsl(var(--muted-foreground))" }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: "hsl(var(--card))", // Pozadí tooltipu - CSS proměnná pro dark mode
                  border: "1px solid hsl(var(--border))", // Ohraničení tooltipu
                  borderRadius: "var(--radius)", // Zaoblení rohů
                }}
                formatter={(value: number) => `${value.toFixed(1)}h`} // Formát: jedno desetinné místo + "h"
              />
              <Bar dataKey="hours" radius={[8, 8, 0, 0]}>
                {categoryData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} /> // Barva sloupce podle kategorie
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Tuto část kódu jsem trochu zkrátil (natlačil jsem to na sebe), aby se vlezla do ukázky kódu */}

      {/* Koláčový graf - poměr času stráveného na jednotlivých aktivitách */}
      <Card>
        <CardHeader>
          <CardTitle>Rozložení aktivit</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              {/* Pie s vlastními labely - zobrazí název aktivity a procenta */}
              <Pie
                data={activityData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) =>
                  `${name} ${(percent * 100).toFixed(0)}%`
                }
                outerRadius={80}
                fill="hsl(var(--primary))"
                dataKey="value"
              >
                {/* Každý výsek dostane barvu přiřazenou aktivitě */}
                {activityData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  backgroundColor: "hsl(var(--card))",
                  border: "1px solid hsl(var(--border))",
                  borderRadius: "var(--radius)",
                }}
                formatter={(value: number) => `${value.toFixed(1)}h`}
              />
            </PieChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Liniový graf - trend hodin a bodů za posledních 7 dní */}
      {/* Zabírá celou šířku mřížky (2 sloupce) */}
      <Card className="md:col-span-2">
        <CardHeader>
          <CardTitle>Pokrok za posledních 7 dní</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={last7Days}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
              <XAxis
                dataKey="date"
                className="text-xs"
                tick={{ fill: "hsl(var(--muted-foreground))" }}
              />
              {/* Dvě osy Y - levá pro hodiny, pravá pro body */}
              <YAxis
                yAxisId="left"
                className="text-xs"
                tick={{ fill: "hsl(var(--muted-foreground))" }}
              />
              <YAxis
                yAxisId="right"
                orientation="right"
                className="text-xs"
                tick={{ fill: "hsl(var(--muted-foreground))" }}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "hsl(var(--card))",
                  border: "1px solid hsl(var(--border))",
                  borderRadius: "var(--radius)",
                }}
              />
              <Legend />
              {/* Linie hodin - primární barva, navázaná na levou osu */}
              <Line
                yAxisId="left"
                type="monotone"
                dataKey="hours"
                stroke="hsl(var(--primary))"
                strokeWidth={2}
                name="Hodiny"
                dot={{ fill: "hsl(var(--primary))" }}
              />
              {/* Linie bodů - sekundární barva, navázaná na pravou osu */}
              <Line
                yAxisId="right"
                type="monotone"
                dataKey="points"
                stroke="hsl(var(--secondary))"
                strokeWidth={2}
                name="Body"
                dot={{ fill: "hsl(var(--secondary))" }}
              />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  );
};
