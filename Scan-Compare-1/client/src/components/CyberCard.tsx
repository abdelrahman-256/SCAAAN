import { cn } from "@/lib/utils";

interface CyberCardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  variant?: "default" | "neon" | "danger";
  hoverEffect?: boolean;
}

export function CyberCard({ 
  children, 
  className, 
  variant = "default",
  hoverEffect = false,
  ...props 
}: CyberCardProps) {
  const variantStyles = {
    default: "border-primary/30 shadow-[0_0_15px_-5px_rgba(255,0,255,0.1)]",
    neon: "border-accent/50 shadow-[0_0_20px_-5px_rgba(0,255,255,0.2)] bg-accent/5",
    danger: "border-destructive/50 shadow-[0_0_20px_-5px_rgba(255,0,0,0.2)] bg-destructive/5",
  };

  return (
    <div 
      className={cn(
        "relative p-6 bg-card/80 backdrop-blur-md border rounded-sm overflow-hidden transition-all duration-300",
        variantStyles[variant],
        hoverEffect && "hover:scale-[1.01] hover:shadow-[0_0_25px_-5px_rgba(255,0,255,0.3)]",
        className
      )}
      {...props}
    >
      {/* Corner accents */}
      <div className="absolute top-0 left-0 w-2 h-2 border-t-2 border-l-2 border-current opacity-70" />
      <div className="absolute top-0 right-0 w-2 h-2 border-t-2 border-r-2 border-current opacity-70" />
      <div className="absolute bottom-0 left-0 w-2 h-2 border-b-2 border-l-2 border-current opacity-70" />
      <div className="absolute bottom-0 right-0 w-2 h-2 border-b-2 border-r-2 border-current opacity-70" />
      
      {/* Scanline background effect (subtle) */}
      <div className="absolute inset-0 bg-[linear-gradient(rgba(18,16,19,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] bg-[length:100%_2px,3px_100%] pointer-events-none opacity-20" />

      <div className="relative z-10">
        {children}
      </div>
    </div>
  );
}
