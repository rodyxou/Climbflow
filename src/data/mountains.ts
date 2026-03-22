import { Mountain } from "@/types/mountain";
import { MOUNTAIN_POINTS } from "@/config/constants";

// Pořadí obtížnosti
export const difficultyOrder = ["easy", "medium", "hard", "extreme"] as const;

// Může si vybrat horu? Ne když už ji má, je na ni, nebo je moc těžká
export function canSelectMountain(
  target: Mountain,
  currentMountainId: string,
  completedMountains: string[],
  allMountains: Mountain[]
): boolean {
  if (target.id === currentMountainId) return false;
  if (completedMountains.includes(target.id)) return false;
  const current = allMountains.find((m) => m.id === currentMountainId);
  if (!current) return false;
  const currentIdx = difficultyOrder.indexOf(current.difficulty);
  const targetIdx = difficultyOrder.indexOf(target.difficulty);
  return targetIdx <= currentIdx;
}

// Všechny hory od nejtěžší po nejlehčí
export const mountains: Mountain[] = [
  {
    id: "everest",
    name: "Mount Everest",
    height: 8849,
    country: "Nepal/China",
    pointsRequired: MOUNTAIN_POINTS.EVEREST,
    difficulty: "extreme",
  },
  {
    id: "k2",
    name: "K2",
    height: 8611,
    country: "Pakistan/China",
    pointsRequired: MOUNTAIN_POINTS.K2,
    difficulty: "extreme",
  },
  {
    id: "kangchenjunga",
    name: "Kangchenjunga",
    height: 8586,
    country: "Nepal/India",
    pointsRequired: MOUNTAIN_POINTS.KANGCHENJUNGA,
    difficulty: "extreme",
  },
  {
    id: "lhotse",
    name: "Lhotse",
    height: 8516,
    country: "Nepal/China",
    pointsRequired: MOUNTAIN_POINTS.LHOTSE,
    difficulty: "extreme",
  },
  {
    id: "makalu",
    name: "Makalu",
    height: 8485,
    country: "Nepal/China",
    pointsRequired: MOUNTAIN_POINTS.MAKALU,
    difficulty: "extreme",
  },
  {
    id: "cho-oyu",
    name: "Cho Oyu",
    height: 8188,
    country: "Nepal/China",
    pointsRequired: MOUNTAIN_POINTS.CHO_OYU,
    difficulty: "hard",
  },
  {
    id: "dhaulagiri",
    name: "Dhaulagiri I",
    height: 8167,
    country: "Nepal",
    pointsRequired: MOUNTAIN_POINTS.DHAULAGIRI,
    difficulty: "hard",
  },
  {
    id: "manaslu",
    name: "Manaslu",
    height: 8163,
    country: "Nepal",
    pointsRequired: MOUNTAIN_POINTS.MANASLU,
    difficulty: "hard",
  },
  {
    id: "nanga-parbat",
    name: "Nanga Parbat",
    height: 8126,
    country: "Pakistan",
    pointsRequired: MOUNTAIN_POINTS.NANGA_PARBAT,
    difficulty: "hard",
  },
  {
    id: "annapurna",
    name: "Annapurna I",
    height: 8091,
    country: "Nepal",
    pointsRequired: MOUNTAIN_POINTS.ANNAPURNA,
    difficulty: "hard",
  },
  {
    id: "gasherbrum-i",
    name: "Gasherbrum I",
    height: 8080,
    country: "Pakistan/China",
    pointsRequired: MOUNTAIN_POINTS.GASHERBRUM_I,
    difficulty: "hard",
  },
  {
    id: "broad-peak",
    name: "Broad Peak",
    height: 8051,
    country: "Pakistan/China",
    pointsRequired: MOUNTAIN_POINTS.BROAD_PEAK,
    difficulty: "medium",
  },
  {
    id: "gasherbrum-ii",
    name: "Gasherbrum II",
    height: 8035,
    country: "Pakistan/China",
    pointsRequired: MOUNTAIN_POINTS.GASHERBRUM_II,
    difficulty: "medium",
  },
  {
    id: "shishapangma",
    name: "Shishapangma",
    height: 8027,
    country: "China",
    pointsRequired: MOUNTAIN_POINTS.SHISHAPANGMA,
    difficulty: "medium",
  },
  {
    id: "mont-blanc",
    name: "Mont Blanc",
    height: 4809,
    country: "France/Italy",
    pointsRequired: MOUNTAIN_POINTS.MONT_BLANC,
    difficulty: "medium",
  },
  {
    id: "kilimanjaro",
    name: "Mount Kilimanjaro",
    height: 5895,
    country: "Tanzania",
    pointsRequired: MOUNTAIN_POINTS.KILIMANJARO,
    difficulty: "medium",
  },
  {
    id: "denali",
    name: "Denali",
    height: 6190,
    country: "USA",
    pointsRequired: MOUNTAIN_POINTS.DENALI,
    difficulty: "easy",
  },
  {
    id: "elbrus",
    name: "Mount Elbrus",
    height: 5642,
    country: "Russia",
    pointsRequired: MOUNTAIN_POINTS.ELBRUS,
    difficulty: "easy",
  },
  {
    id: "aconcagua",
    name: "Aconcagua",
    height: 6961,
    country: "Argentina",
    pointsRequired: MOUNTAIN_POINTS.ACONCAGUA,
    difficulty: "easy",
  },
  {
    id: "matterhorn",
    name: "Matterhorn",
    height: 4478,
    country: "Switzerland/Italy",
    pointsRequired: MOUNTAIN_POINTS.MATTERHORN,
    difficulty: "easy",
  },
];
