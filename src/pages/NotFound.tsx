import { useLocation, Link } from "react-router-dom";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Home } from "lucide-react";

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    // Left empty or we can log silently without leaking details in production
  }, [location.pathname]);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-background text-foreground px-4">
      <div className="text-center max-w-md mx-auto space-y-6">
        <div className="relative">
          <div className="absolute -inset-2 bg-gradient-to-r from-purple-600 to-violet-600 rounded-2xl blur-xl opacity-40" />
          <h1 className="relative text-8xl font-extrabold tracking-tight bg-gradient-to-r from-purple-400 to-violet-400 bg-clip-text text-transparent">
            404
          </h1>
        </div>
        <div className="space-y-2">
          <h2 className="text-2xl font-bold tracking-tight">Oops! Page not found</h2>
          <p className="text-muted-foreground text-sm">
            We couldn't find the page you're looking for. It might have been moved or deleted.
          </p>
        </div>
        <Button asChild size="lg" className="rounded-xl bg-gradient-to-r from-purple-600 to-violet-600 hover:from-purple-500 hover:to-violet-500 border border-purple-500/30 text-white font-semibold">
          <Link to="/">
            <Home className="mr-2 h-4 w-4" />
            Return to Calendar
          </Link>
        </Button>
      </div>
    </div>
  );
};

export default NotFound;
