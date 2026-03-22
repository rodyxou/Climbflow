// Časové konstanty
export const TIME = {
  TIMER_UPDATE_INTERVAL_MS: 1000,
  MIN_SESSION_DURATION_SECONDS: 60,
  SECONDS_IN_HOUR: 3600,
  SECONDS_IN_MINUTE: 60,
  MINUTES_IN_HOUR: 60,
  HOURS_IN_DAY: 24,
  DAYS_IN_WEEK: 7,
} as const;

// Body za hodinu pro každou aktivitu
export const POINTS = {
  STUDY: 100,
  WORK: 80,
  EXERCISE: 120,
  READING: 90,
  MEDITATION: 110,
  CODING: 100,
  MUSIC: 70,
  LANGUAGE: 95,
} as const;

// Kolik bodů je třeba na každou horu
export const MOUNTAIN_POINTS = {
  EVEREST: 10000,
  K2: 9500,
  KANGCHENJUNGA: 9000,
  LHOTSE: 8500,
  MAKALU: 8000,
  CHO_OYU: 7500,
  DHAULAGIRI: 7000,
  MANASLU: 6500,
  NANGA_PARBAT: 6000,
  ANNAPURNA: 5500,
  GASHERBRUM_I: 5000,
  BROAD_PEAK: 4500,
  GASHERBRUM_II: 4000,
  SHISHAPANGMA: 3500,
  MONT_BLANC: 3000,
  KILIMANJARO: 2500,
  DENALI: 2000,
  ELBRUS: 1500,
  ACONCAGUA: 1000,
  MATTERHORN: 500,
} as const;

// LocalStorage klíče
export const STORAGE_KEYS = {
  TIMER_STATE: "climbflow_timer_state",
  THEME: "theme",
  ONBOARDING_COMPLETED: "onboardingCompleted",
  SESSION_LOADED: "timerLoadedInSession",
} as const;

// Motivační hlášky
export const MOTIVATIONAL_MESSAGES = {
  SESSION_COMPLETE: [
    "Skvělá práce!",
    "Výborně!",
    "Pokračuj dál!",
    "Jsi šampion!",
    "Úžasné!",
  ],
  MOUNTAIN_COMPLETE: [
    "Zdolal jsi horu!",
    "Vrchol dosažen!",
    "Gratulujeme k výstupu!",
    "Další hora za tebou!",
  ],
  DAILY_GOAL_REACHED: [
    "Denní cíl splněn!",
    "Dnes jsi exceloval!",
    "100 procent splněno!",
  ],
  STREAK_MILESTONE: [
    "Máš skvělou sérii!",
    "Konzistence je klíč!",
    "Neuvěřitelná série!",
  ],
} as const;

// Kategorie aktivit
export const ACTIVITY_CATEGORIES = {
  EDUCATION: "Vzdělávání",
  PRODUCTIVITY: "Produktivita",
  HEALTH: "Zdraví",
  CREATIVITY: "Kreativita",
  HOUSEHOLD: "Domácnost",
} as const;

// Náhodná zpráva z pole
export function getRandomMessage(messages: readonly string[]): string {
  const randomIndex = Math.floor(Math.random() * messages.length);
  return messages[randomIndex];
}

// Spočítá body podle délky aktivity
export function calculatePoints(durationSeconds: number, pointsPerHour: number): number {
  const hours = durationSeconds / TIME.SECONDS_IN_HOUR;
  return Math.round(hours * pointsPerHour);
}
