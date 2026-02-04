import { useState, useRef } from "react";
import { useUploadExcel, useClearItems, useImportedItems } from "@/hooks/use-items";
import { useClearScans } from "@/hooks/use-scans";
import { CyberCard } from "@/components/CyberCard";
import { useToast } from "@/hooks/use-toast";
import { 
  Upload, Trash2, Database, AlertTriangle, FileSpreadsheet, CheckCircle, Loader2 
} from "lucide-react";
import { motion } from "framer-motion";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

export default function DataManagement() {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [dragActive, setDragActive] = useState(false);
  
  const { mutate: uploadFile, isPending: isUploading } = useUploadExcel();
  const { mutate: clearItems, isPending: isClearingItems } = useClearItems();
  const { mutate: clearScans, isPending: isClearingScans } = useClearScans();
  const { data: items } = useImportedItems();
  const { toast } = useToast();

  const handleFile = (file: File) => {
    if (!file.name.match(/\.(xlsx|xls)$/)) {
      toast({
        variant: "destructive",
        title: "INVALID FORMAT",
        description: "Only .xlsx or .xls Excel files are supported.",
      });
      return;
    }

    const formData = new FormData();
    formData.append("file", file);

    uploadFile(formData, {
      onSuccess: (data) => {
        toast({
          title: "IMPORT SUCCESSFUL",
          description: `Processed ${data.count} items from ${file.name}`,
          className: "bg-green-600 border-green-700 text-white",
        });
      },
      onError: (error) => {
        toast({
          variant: "destructive",
          title: "IMPORT FAILED",
          description: error.message,
        });
      }
    });
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  return (
    <div className="p-4 md:p-8 max-w-7xl mx-auto pb-24 md:pb-8 space-y-8">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className="text-4xl glitch-text mb-2 text-secondary">DATA MANAGEMENT</h1>
        <p className="text-muted-foreground font-mono">IMPORT / PURGE SYSTEM RECORDS</p>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Import Section */}
        <section className="space-y-6">
          <div className="flex items-center space-x-2 text-accent">
            <Database className="w-6 h-6" />
            <h2 className="text-2xl font-display">IMPORT DATABASE</h2>
          </div>

          <motion.div
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.99 }}
          >
            <div 
              className={`
                relative h-64 rounded-xl border-2 border-dashed transition-all duration-300
                flex flex-col items-center justify-center cursor-pointer overflow-hidden
                ${dragActive 
                  ? "border-accent bg-accent/10 shadow-[0_0_30px_-5px_var(--accent)]" 
                  : "border-border bg-card hover:border-accent/50 hover:bg-card/80"
                }
              `}
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
            >
              <input 
                ref={fileInputRef}
                type="file" 
                className="hidden" 
                accept=".xlsx, .xls"
                onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
              />
              
              {isUploading ? (
                <div className="flex flex-col items-center">
                  <Loader2 className="w-12 h-12 text-accent animate-spin mb-4" />
                  <p className="text-accent font-mono animate-pulse">UPLOADING & PARSING...</p>
                </div>
              ) : (
                <>
                  <div className="w-16 h-16 rounded-full bg-background border border-border flex items-center justify-center mb-4 group-hover:border-accent transition-colors">
                    <Upload className="w-8 h-8 text-muted-foreground group-hover:text-accent transition-colors" />
                  </div>
                  <p className="text-lg font-bold text-foreground mb-2">
                    DRAG EXCEL FILE HERE
                  </p>
                  <p className="text-sm text-muted-foreground font-mono">
                    OR CLICK TO BROWSE
                  </p>
                  <div className="mt-4 px-3 py-1 bg-background/50 rounded text-xs text-muted-foreground font-mono border border-border">
                    SUPPORTED: .XLSX, .XLS
                  </div>
                </>
              )}
              
              {/* Decorative corner accents */}
              <div className="absolute top-0 left-0 w-4 h-4 border-t-2 border-l-2 border-accent opacity-0 group-hover:opacity-100 transition-opacity" />
              <div className="absolute bottom-0 right-0 w-4 h-4 border-b-2 border-r-2 border-accent opacity-0 group-hover:opacity-100 transition-opacity" />
            </div>
          </motion.div>

          <CyberCard>
            <h3 className="text-lg font-bold mb-4 flex items-center">
              <FileSpreadsheet className="w-5 h-5 mr-2 text-primary" />
              Expected Format
            </h3>
            <ul className="space-y-2 text-sm text-muted-foreground font-mono">
              <li className="flex items-start">
                <span className="text-primary mr-2">01.</span>
                <span>Column A: <strong className="text-foreground">Barcode</strong> (Required)</span>
              </li>
              <li className="flex items-start">
                <span className="text-primary mr-2">02.</span>
                <span>Column B: <strong className="text-foreground">Product Name</strong> (Optional)</span>
              </li>
              <li className="flex items-start">
                <span className="text-primary mr-2">03.</span>
                <span>Column C: <strong className="text-foreground">Quantity</strong> (Default: 1)</span>
              </li>
            </ul>
          </CyberCard>
        </section>

        {/* Danger Zone */}
        <section className="space-y-6">
          <div className="flex items-center space-x-2 text-destructive">
            <AlertTriangle className="w-6 h-6" />
            <h2 className="text-2xl font-display">SYSTEM PURGE</h2>
          </div>

          <CyberCard variant="danger" className="space-y-6">
            <div className="flex items-center justify-between p-4 bg-background/40 rounded border border-destructive/20">
              <div>
                <h3 className="font-bold text-foreground">Clear Imported Data</h3>
                <p className="text-xs text-muted-foreground mt-1">
                  Removes all expected items ({items?.length || 0} records).
                </p>
              </div>
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <button 
                    disabled={isClearingItems}
                    className="px-4 py-2 bg-destructive/10 hover:bg-destructive/20 text-destructive border border-destructive/30 rounded font-mono text-sm transition-all flex items-center"
                  >
                    {isClearingItems ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4 mr-2" />}
                    PURGE DB
                  </button>
                </AlertDialogTrigger>
                <AlertDialogContent className="border-destructive/30 bg-black/90 backdrop-blur-xl">
                  <AlertDialogHeader>
                    <AlertDialogTitle className="text-destructive font-display">CONFIRM DELETION</AlertDialogTitle>
                    <AlertDialogDescription>
                      This action cannot be undone. This will permanently delete all imported items from the comparison database.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel className="bg-transparent border-border hover:bg-white/5">CANCEL</AlertDialogCancel>
                    <AlertDialogAction 
                      onClick={() => clearItems()}
                      className="bg-destructive hover:bg-destructive/80 text-destructive-foreground border-none"
                    >
                      CONFIRM PURGE
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>

            <div className="flex items-center justify-between p-4 bg-background/40 rounded border border-destructive/20">
              <div>
                <h3 className="font-bold text-foreground">Clear Scan Logs</h3>
                <p className="text-xs text-muted-foreground mt-1">
                  Removes all user scanned history.
                </p>
              </div>
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <button 
                    disabled={isClearingScans}
                    className="px-4 py-2 bg-destructive/10 hover:bg-destructive/20 text-destructive border border-destructive/30 rounded font-mono text-sm transition-all flex items-center"
                  >
                    {isClearingScans ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4 mr-2" />}
                    PURGE LOGS
                  </button>
                </AlertDialogTrigger>
                <AlertDialogContent className="border-destructive/30 bg-black/90 backdrop-blur-xl">
                  <AlertDialogHeader>
                    <AlertDialogTitle className="text-destructive font-display">CONFIRM DELETION</AlertDialogTitle>
                    <AlertDialogDescription>
                      This action cannot be undone. This will permanently delete all local scan records.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel className="bg-transparent border-border hover:bg-white/5">CANCEL</AlertDialogCancel>
                    <AlertDialogAction 
                      onClick={() => clearScans()}
                      className="bg-destructive hover:bg-destructive/80 text-destructive-foreground border-none"
                    >
                      CONFIRM PURGE
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
          </CyberCard>
          
          <div className="flex items-start space-x-3 text-xs text-muted-foreground p-4 bg-muted/20 rounded">
            <CheckCircle className="w-4 h-4 text-green-500 mt-0.5" />
            <p>
              System automatically creates backups before major purge operations. 
              (Simulation only - no actual backup in this demo).
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
