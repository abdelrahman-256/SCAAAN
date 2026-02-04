import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Navigation } from "@/components/Navigation";
import NotFound from "@/pages/not-found";

import Dashboard from "@/pages/Dashboard";
import Scanner from "@/pages/Scanner";
import DataManagement from "@/pages/DataManagement";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Dashboard} />
      <Route path="/scanner" component={Scanner} />
      <Route path="/data" component={DataManagement} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <div className="flex flex-col md:flex-row min-h-screen bg-background text-foreground font-sans overflow-hidden selection:bg-primary/30">
          <Navigation />
          <main className="flex-1 relative overflow-y-auto h-screen scrollbar-thin scrollbar-thumb-muted scrollbar-track-transparent">
            {/* Background grid effect */}
            <div className="fixed inset-0 pointer-events-none z-[-1] opacity-20"
              style={{
                backgroundImage: 'radial-gradient(circle at 50% 50%, rgba(56, 189, 248, 0.1) 0%, transparent 50%)'
              }}
            />
            <Router />
          </main>
          <Toaster />
        </div>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
