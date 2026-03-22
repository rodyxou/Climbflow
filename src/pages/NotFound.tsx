import { useLocation, Link } from "react-router-dom";
import { useEffect } from "react";
import { logger } from "@/lib/logger";

// 404 stránka
const NotFound = () => {
  const location = useLocation();

  // Zalogujeme neplatnou URL
  useEffect(() => {
    logger.error("Uživatel zkusil otevřít neexistující stránku:", location.pathname);
  }, [location.pathname]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background">
      <div className="text-center">
        <h1 className="mb-4 text-4xl font-bold">404</h1>
        <p className="mb-4 text-xl text-muted-foreground">Stránka nenalezena</p>
        <Link to="/" className="text-primary underline hover:opacity-80">
          Zpět na hlavní stránku
        </Link>
      </div>
    </div>
  );
};

export default NotFound;
