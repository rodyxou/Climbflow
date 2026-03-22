import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

// Spojování Tailwind tříd (řeší konflikty)
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
