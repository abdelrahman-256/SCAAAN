import { Link, useLocation } from "wouter";
import { LayoutDashboard, QrCode, Database, Activity } from "lucide-react";
import { cn } from "@/lib/utils";

export function Navigation() {
  const [location] = useLocation();

  const navItems = [
    { href: "/", icon: LayoutDashboard, label: "Overview" },
    { href: "/scanner", icon: QrCode, label: "Live Scan" },
    { href: "/data", icon: Database, label: "Data Import" },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 md:relative md:w-64 md:h-screen md:flex-shrink-0 bg-card border-t md:border-t-0 md:border-r border-border backdrop-blur-xl">
      <div className="h-full flex flex-col">
        {/* Logo Area - Hidden on mobile, visible on desktop */}
        <div className="hidden md:flex flex-col items-center justify-center h-24 border-b border-border/50 bg-background/50">
          <div className="flex items-center space-x-2">
            <Activity className="w-8 h-8 text-primary animate-pulse" />
            <span className="text-2xl font-bold font-display text-transparent bg-clip-text bg-gradient-to-r from-primary to-accent">
              SCAN.OPS
            </span>
          </div>
          <div className="text-[10px] text-muted-foreground uppercase tracking-[0.2em] mt-1">
            System V.2.0
          </div>
        </div>

        {/* Links */}
        <div className="flex md:flex-col justify-around md:justify-start md:p-4 md:space-y-2">
          {navItems.map((item) => {
            const isActive = location === item.href;
            return (
              <Link key={item.href} href={item.href}>
                <button
                  className={cn(
                    "flex flex-col md:flex-row items-center md:space-x-3 p-3 md:px-4 md:py-3 rounded-xl transition-all duration-200 w-full group",
                    isActive 
                      ? "text-primary bg-primary/10 shadow-[0_0_15px_-5px_rgba(255,0,255,0.3)] border border-primary/20" 
                      : "text-muted-foreground hover:text-foreground hover:bg-white/5"
                  )}
                >
                  <item.icon className={cn("w-6 h-6 md:w-5 md:h-5 transition-transform group-hover:scale-110", isActive && "animate-pulse")} />
                  <span className={cn("text-[10px] md:text-sm font-medium mt-1 md:mt-0 font-mono uppercase", isActive && "font-bold")}>
                    {item.label}
                  </span>
                  
                  {/* Active Indicator for Desktop */}
                  {isActive && (
                    <div className="hidden md:block ml-auto w-1.5 h-1.5 rounded-full bg-primary shadow-[0_0_8px_2px_rgba(255,0,255,0.6)]" />
                  )}
                </button>
              </Link>
            );
          })}
        </div>

        {/* System Status - Desktop Footer */}
        <div className="hidden md:block mt-auto p-6 border-t border-border/50">
          <div className="space-y-2">
            <div className="flex justify-between text-xs text-muted-foreground font-mono">
              <span>SYSTEM</span>
              <span className="text-green-500">ONLINE</span>
            </div>
            <div className="w-full bg-muted/50 h-1 rounded-full overflow-hidden">
              <div className="bg-primary h-full w-[85%] animate-[pulse_3s_ease-in-out_infinite]" />
            </div>
            <div className="flex justify-between text-[10px] text-muted-foreground/50 font-mono">
              <span>CPU: 34%</span>
              <span>MEM: 128TB</span>
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
}
