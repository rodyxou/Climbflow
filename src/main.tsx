// Vstupní bod aplikace
import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";

// Nastavíme češtinu a zakážeme automatický překlad v prohlížeči
document.documentElement.lang = "cs";
document.documentElement.setAttribute("translate", "no");
document.documentElement.classList.add("notranslate");
document.body.setAttribute("translate", "no");
document.body.classList.add("notranslate");

// Renderujeme aplikaci do #root
createRoot(document.getElementById("root")!).render(<App />);
