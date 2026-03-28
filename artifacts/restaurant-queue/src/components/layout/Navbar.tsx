import { Link, useLocation } from "wouter";
import { Utensils, LayoutDashboard, MonitorPlay } from "lucide-react";
import { cn } from "@/lib/utils";

export function Navbar() {
  const [location] = useLocation();

  return (
    <header className="sticky top-0 z-40 w-full border-b bg-background/80 backdrop-blur-md">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 transition-transform hover:scale-105 active:scale-95">
          <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center shadow-lg shadow-primary/20">
            <Utensils className="w-5 h-5 text-primary-foreground" />
          </div>
          <span className="font-display font-bold text-xl tracking-tight">TableQ</span>
        </Link>
        
        <nav className="flex items-center gap-1 sm:gap-2">
          <Link 
            href="/" 
            className={cn(
              "px-3 py-2 sm:px-4 rounded-lg text-sm font-medium transition-colors hover:bg-accent",
              location === "/" ? "bg-accent/50 text-foreground" : "text-muted-foreground"
            )}
          >
            Queue
          </Link>
          <Link 
            href="/admin" 
            className={cn(
              "flex items-center gap-2 px-3 py-2 sm:px-4 rounded-lg text-sm font-medium transition-colors hover:bg-accent",
              location === "/admin" ? "bg-accent/50 text-foreground" : "text-muted-foreground"
            )}
          >
            <LayoutDashboard className="w-4 h-4" />
            <span className="hidden sm:inline">Admin</span>
          </Link>
          <Link 
            href="/display" 
            className={cn(
              "flex items-center gap-2 px-3 py-2 sm:px-4 rounded-lg text-sm font-medium transition-colors hover:bg-accent",
              location === "/display" ? "bg-accent/50 text-foreground" : "text-muted-foreground"
            )}
          >
            <MonitorPlay className="w-4 h-4" />
            <span className="hidden sm:inline">TV Mode</span>
          </Link>
        </nav>
      </div>
    </header>
  );
}
