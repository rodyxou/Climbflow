import js from "@eslint/js";
import globals from "globals";
import reactHooks from "eslint-plugin-react-hooks";
import reactRefresh from "eslint-plugin-react-refresh";
import tseslint from "typescript-eslint";

// Konfigurace ESLint - statická analýza kódu pro TypeScript a React
export default tseslint.config(
  { ignores: ["dist"] }, // Ignorujeme produkční build
  {
    // Základní pravidla - JS doporučená + TypeScript doporučená
    extends: [js.configs.recommended, ...tseslint.configs.recommended],
    files: ["**/*.{ts,tsx}"],
    languageOptions: {
      ecmaVersion: 2020,
      globals: globals.browser, // Prohlížečové globální proměnné (window, document...)
    },
    plugins: {
      "react-hooks": reactHooks,       // Kontrola správného použití React hooků
      "react-refresh": reactRefresh,   // Kontrola kompatibility s Hot Module Replacement
    },
    rules: {
      ...reactHooks.configs.recommended.rules,
      "react-refresh/only-export-components": ["warn", { allowConstantExport: true }],
      "@typescript-eslint/no-unused-vars": "warn", // Nepoužité proměnné jen jako varování
    },
  },
  {
    // Výjimka pro UI komponenty a useAuth - nemusí exportovat jen komponenty
    files: ["src/components/ui/**/*.{ts,tsx}", "src/hooks/useAuth.tsx"],
    rules: {
      "react-refresh/only-export-components": "off",
    },
  }
);
