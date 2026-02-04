import { useComparison } from "@/hooks/use-comparison";
import { CyberCard } from "@/components/CyberCard";
import { StatCard } from "@/components/StatCard";
import { 
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, PieChart, Pie 
} from "recharts";
import { 
  CheckCircle2, AlertTriangle, AlertOctagon, PackageSearch, Activity, Loader2 
} from "lucide-react";
import { motion } from "framer-motion";

export default function Dashboard() {
  const { data: stats, isLoading, isError } = useComparison();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full min-h-[50vh]">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="w-12 h-12 text-primary animate-spin" />
          <p className="text-primary font-mono animate-pulse">INITIALIZING DASHBOARD...</p>
        </div>
      </div>
    );
  }

  if (isError || !stats) {
    return (
      <div className="flex items-center justify-center h-full text-destructive">
        <AlertOctagon className="w-12 h-12 mr-4" />
        <h2 className="text-2xl font-display">SYSTEM ERROR: FAILED TO LOAD METRICS</h2>
      </div>
    );
  }

  const chartData = [
    { name: 'Matched', value: stats.matchRate, color: '#06b6d4' }, // Cyan
    { name: 'Missing', value: stats.missingCount, color: '#f43f5e' }, // Red
    { name: 'Extra', value: stats.extraCount, color: '#eab308' }, // Yellow
  ];

  return (
    <div className="p-4 md:p-8 space-y-8 max-w-7xl mx-auto pb-24 md:pb-8">
      {/* Header */}
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 border-b border-border/50 pb-6"
      >
        <div>
          <h1 className="text-4xl md:text-5xl mb-2 glitch-text">OVERVIEW</h1>
          <p className="text-muted-foreground font-mono">
            REAL-TIME DATA COMPARISON MATRIX
          </p>
        </div>
        <div className="flex items-center space-x-2 bg-card/50 px-4 py-2 rounded-full border border-primary/20">
          <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
          <span className="text-xs font-mono text-green-500">LIVE FEED ACTIVE</span>
        </div>
      </motion.div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.1 }}>
          <StatCard 
            title="Match Rate" 
            value={`${stats.matchRate}%`} 
            icon={CheckCircle2} 
            color="accent"
            trend="Efficiency optimal"
          />
        </motion.div>
        
        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.2 }}>
          <StatCard 
            title="Total Expected" 
            value={stats.totalExpected} 
            icon={PackageSearch} 
            color="secondary"
            trend="Imported database items"
          />
        </motion.div>

        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.3 }}>
          <StatCard 
            title="Missing Items" 
            value={stats.missingCount} 
            icon={AlertTriangle} 
            color="destructive"
            trend="Requires immediate attention"
          />
        </motion.div>

        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.4 }}>
          <StatCard 
            title="Extra Scans" 
            value={stats.extraCount} 
            icon={Activity} 
            color="primary"
            trend="Unregistered items detected"
          />
        </motion.div>
      </div>

      {/* Main Charts Area */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Comparison Chart */}
        <motion.div 
          initial={{ opacity: 0, x: -20 }} 
          animate={{ opacity: 1, x: 0 }} 
          transition={{ delay: 0.5 }}
          className="lg:col-span-2"
        >
          <CyberCard className="h-[400px] flex flex-col">
            <h3 className="text-xl mb-6 font-display text-accent">Discrepancy Analysis</h3>
            <div className="flex-1 w-full min-h-0">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} layout="vertical" margin={{ left: 20 }}>
                  <XAxis type="number" stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis type="category" dataKey="name" stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} width={80} />
                  <Tooltip 
                    cursor={{fill: 'rgba(255,255,255,0.05)'}}
                    contentStyle={{ backgroundColor: '#09090b', borderColor: '#3f3f46', borderRadius: '8px' }}
                    itemStyle={{ color: '#fff', fontFamily: 'monospace' }}
                  />
                  <Bar dataKey="value" radius={[0, 4, 4, 0]} barSize={30}>
                    {chartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CyberCard>
        </motion.div>

        {/* Circular Metric */}
        <motion.div 
          initial={{ opacity: 0, x: 20 }} 
          animate={{ opacity: 1, x: 0 }} 
          transition={{ delay: 0.6 }}
        >
          <CyberCard className="h-[400px] flex flex-col items-center justify-center relative overflow-hidden group">
            <div className="absolute inset-0 bg-accent/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
            <h3 className="text-xl font-display text-center mb-4 absolute top-6 left-0 right-0 z-10">Compliance Ratio</h3>
            
            <div className="relative w-64 h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={[{ value: stats.matchRate }, { value: 100 - stats.matchRate }]}
                    innerRadius={80}
                    outerRadius={100}
                    paddingAngle={5}
                    dataKey="value"
                    stroke="none"
                  >
                    <Cell fill="var(--accent)" />
                    <Cell fill="var(--muted)" />
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
              
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-5xl font-bold font-display text-accent tracking-tighter">
                  {stats.matchRate}%
                </span>
                <span className="text-xs text-muted-foreground uppercase tracking-widest mt-2">Accuracy</span>
              </div>
            </div>
          </CyberCard>
        </motion.div>
      </div>

      {/* Detailed Matches Table */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.7 }}
      >
        <CyberCard className="overflow-hidden">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-display text-primary">Live Data Stream</h3>
            <div className="text-xs font-mono text-muted-foreground">
              {stats.matches.length} ENTRIES FOUND
            </div>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-border/50 text-xs text-muted-foreground font-mono uppercase tracking-wider">
                  <th className="p-4">Status</th>
                  <th className="p-4">Barcode ID</th>
                  <th className="p-4">Product Name</th>
                  <th className="p-4 text-center">Expected</th>
                  <th className="p-4 text-center">Scanned</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/30">
                {stats.matches.map((item, idx) => (
                  <tr key={item.barcode + idx} className="hover:bg-white/5 transition-colors font-mono text-sm group">
                    <td className="p-4">
                      {item.status === 'matched' && <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-bold bg-accent/10 text-accent border border-accent/20 shadow-[0_0_10px_-3px_var(--accent)]">MATCH</span>}
                      {item.status === 'missing' && <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-bold bg-destructive/10 text-destructive border border-destructive/20 shadow-[0_0_10px_-3px_var(--destructive)]">MISSING</span>}
                      {item.status === 'extra' && <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-bold bg-primary/10 text-primary border border-primary/20 shadow-[0_0_10px_-3px_var(--primary)]">EXTRA</span>}
                      {item.status === 'partial' && <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-bold bg-yellow-500/10 text-yellow-500 border border-yellow-500/20">PARTIAL</span>}
                    </td>
                    <td className="p-4 text-foreground/80 font-bold group-hover:text-foreground transition-colors">{item.barcode}</td>
                    <td className="p-4 text-muted-foreground group-hover:text-foreground/90 transition-colors">{item.name || "Unknown Item"}</td>
                    <td className="p-4 text-center text-muted-foreground">{item.expected}</td>
                    <td className="p-4 text-center font-bold text-foreground">{item.scanned}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CyberCard>
      </motion.div>
    </div>
  );
}
