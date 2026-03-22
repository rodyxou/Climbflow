import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";

// Konfigurace Vite - build tool a vývojový server
export default defineConfig(() => ({
  server: {
    host: "::",       // Naslouchá na všech síťových rozhraních (IPv4 i IPv6)
    port: 5173,       // Výchozí port vývojového serveru
  },
  plugins: [react()], // Plugin pro React s SWC kompilátorem (rychlejší než Babel)
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"), // Alias @ → src/ pro přehlednější importy
    },
  },
  esbuild: {
    legalComments: 'none' as const, // Odstranění licenčních komentářů z produkčního buildu
  },
}));