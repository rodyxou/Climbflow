import { useEffect, useState } from "react";

// Přepínání dark/light módu
export const useDarkMode = () => {
  // Zkusíme přečíst z localStorage, jinak vezmeme systémový theme
  const [isDark, setIsDark] = useState(() => {
    const saved = localStorage.getItem("climbflow_dark_mode");
    if (saved !== null) {
      return saved === "true";
    }
    return window.matchMedia("(prefers-color-scheme: dark)").matches;
  });

  // Přidáme/odebereme třídu "dark" na html a uložíme volbu
  useEffect(() => {
    const root = window.document.documentElement;
    if (isDark) {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
    localStorage.setItem("climbflow_dark_mode", String(isDark));
  }, [isDark]);

  const toggleDarkMode = () => setIsDark(!isDark);

  return { isDark, toggleDarkMode };
};