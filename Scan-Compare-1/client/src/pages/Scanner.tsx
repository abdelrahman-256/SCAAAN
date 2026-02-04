import { useState, useEffect, useRef } from "react";
import { Html5QrcodeScanner } from "html5-qrcode";
import { useAddScan, useScans } from "@/hooks/use-scans";
import { CyberCard } from "@/components/CyberCard";
import { useToast } from "@/hooks/use-toast";
import { ScanLine, RefreshCw, Volume2, VolumeX, List, Trash2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function Scanner() {
  const [lastScanned, setLastScanned] = useState<string | null>(null);
  const [isSoundEnabled, setIsSoundEnabled] = useState(true);
  const { mutate: addScan, isPending } = useAddScan();
  const { data: recentScans } = useScans();
  const { toast } = useToast();
  
  // Ref to hold the scanner instance to clear it on unmount
  const scannerRef = useRef<Html5QrcodeScanner | null>(null);

  useEffect(() => {
    // Initialize scanner
    // We wrap in a timeout to ensure the DOM element exists
    const timer = setTimeout(() => {
      if (!document.getElementById("reader")) return;

      // Clean up previous instance if any (strict mode double render protection)
      if (scannerRef.current) {
        scannerRef.current.clear().catch(console.error);
      }

      const scanner = new Html5QrcodeScanner(
        "reader",
        { 
          fps: 10, 
          qrbox: { width: 250, height: 250 },
          aspectRatio: 1.0,
        },
        false // verbose
      );
      
      scannerRef.current = scanner;

      scanner.render(
        (decodedText) => {
          handleScan(decodedText);
        },
        (errorMessage) => {
          // ignore scan errors, they happen constantly when no code is in view
        }
      );
    }, 100);

    return () => {
      clearTimeout(timer);
      if (scannerRef.current) {
        scannerRef.current.clear().catch(console.error);
      }
    };
  }, []); // Empty dependency array = run once on mount

  const handleScan = (barcode: string) => {
    // Prevent duplicate rapid scans of same code (debounce)
    if (barcode === lastScanned) return;
    
    // Play sound
    if (isSoundEnabled) {
      const audio = new Audio("https://assets.mixkit.co/sfx/preview/mixkit-sci-fi-confirmation-914.mp3");
      audio.volume = 0.5;
      audio.play().catch(() => {});
    }

    setLastScanned(barcode);
    
    // Immediately clear "last scanned" after 2 seconds to allow re-scanning same item
    setTimeout(() => setLastScanned(null), 2000);

    addScan({ barcode }, {
      onSuccess: () => {
        toast({
          title: "SCAN LOGGED",
          description: `Barcode: ${barcode}`,
          className: "bg-primary border-primary text-primary-foreground font-mono",
        });
      },
      onError: (err) => {
        toast({
          variant: "destructive",
          title: "SCAN FAILED",
          description: err.message,
        });
      }
    });
  };

  return (
    <div className="p-4 md:p-8 max-w-7xl mx-auto pb-24 md:pb-8 grid grid-cols-1 lg:grid-cols-3 gap-8 h-[calc(100vh-80px)]">
      
      {/* Left Column: Scanner Interface */}
      <div className="lg:col-span-2 space-y-6">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex justify-between items-center"
        >
          <div>
            <h1 className="text-3xl md:text-4xl glitch-text text-accent">OPTICAL SENSOR</h1>
            <p className="text-muted-foreground font-mono text-sm">ACTIVE INPUT STREAM</p>
          </div>
          
          <button 
            onClick={() => setIsSoundEnabled(!isSoundEnabled)}
            className="p-3 rounded-full border border-border bg-card hover:border-accent hover:text-accent transition-colors"
          >
            {isSoundEnabled ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />}
          </button>
        </motion.div>

        <CyberCard variant="neon" className="p-0 overflow-hidden bg-black border-2 border-accent relative aspect-video md:aspect-auto md:h-[500px] flex flex-col justify-center items-center">
           {/* Scanner Container */}
           <div id="reader" className="w-full h-full [&>div]:!shadow-none [&>div]:!border-none" />
           
           {/* Overlay UI */}
           <div className="absolute inset-0 pointer-events-none border-[20px] border-black/50 z-10">
             <div className="absolute inset-0 border-2 border-accent/30 opacity-50" />
             <div className="absolute top-1/2 left-0 right-0 h-0.5 bg-red-500 animate-[scan_2s_linear_infinite] opacity-70 shadow-[0_0_10px_red]" />
             
             {/* Reticle Corners */}
             <div className="absolute top-4 left-4 w-8 h-8 border-t-4 border-l-4 border-accent" />
             <div className="absolute top-4 right-4 w-8 h-8 border-t-4 border-r-4 border-accent" />
             <div className="absolute bottom-4 left-4 w-8 h-8 border-b-4 border-l-4 border-accent" />
             <div className="absolute bottom-4 right-4 w-8 h-8 border-b-4 border-r-4 border-accent" />
           </div>

           {/* Last Scanned Overlay */}
           <AnimatePresence>
             {lastScanned && (
               <motion.div 
                 initial={{ opacity: 0, scale: 0.5 }}
                 animate={{ opacity: 1, scale: 1 }}
                 exit={{ opacity: 0, scale: 1.5 }}
                 className="absolute inset-0 flex items-center justify-center z-50 bg-black/60 backdrop-blur-sm"
               >
                 <div className="text-center">
                   <h2 className="text-4xl font-display text-accent mb-2 tracking-widest">CAPTURED</h2>
                   <p className="text-xl font-mono text-white bg-accent/20 px-4 py-2 rounded border border-accent">
                     {lastScanned}
                   </p>
                 </div>
               </motion.div>
             )}
           </AnimatePresence>
        </CyberCard>

        <div className="flex gap-4">
          <CyberCard className="flex-1 flex items-center justify-center p-4 bg-primary/10 border-primary/40">
            <ScanLine className="w-6 h-6 mr-3 text-primary animate-pulse" />
            <span className="font-mono text-primary font-bold">READY TO SCAN</span>
          </CyberCard>
        </div>
      </div>

      {/* Right Column: Recent Activity */}
      <div className="space-y-6 flex flex-col h-full overflow-hidden">
        <h2 className="text-xl font-display flex items-center text-muted-foreground">
          <List className="w-5 h-5 mr-2" /> RECENT INPUTS
        </h2>
        
        <div className="flex-1 overflow-y-auto space-y-2 pr-2 scrollbar-thin">
          <AnimatePresence mode="popLayout">
            {recentScans?.slice().reverse().map((scan) => (
              <motion.div
                key={scan.id}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="group"
              >
                <div className="bg-card border border-border p-3 rounded flex justify-between items-center hover:border-accent transition-colors">
                  <div>
                    <p className="font-mono text-foreground font-bold">{scan.barcode}</p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(scan.scannedAt || "").toLocaleTimeString()}
                    </p>
                  </div>
                  <div className="w-2 h-2 rounded-full bg-accent shadow-[0_0_8px_var(--accent)]" />
                </div>
              </motion.div>
            ))}
            
            {(!recentScans || recentScans.length === 0) && (
              <div className="text-center text-muted-foreground py-8 border border-dashed border-border rounded">
                NO DATA LOGGED
              </div>
            )}
          </AnimatePresence>
        </div>

        <CyberCard className="mt-auto">
          <div className="flex justify-between items-center text-sm font-mono text-muted-foreground">
            <span>SESSION COUNT</span>
            <span className="text-xl font-bold text-foreground">{recentScans?.length || 0}</span>
          </div>
        </CyberCard>
      </div>
    </div>
  );
}
