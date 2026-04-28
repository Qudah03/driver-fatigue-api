import { motion } from 'framer-motion';
import { Eye, Activity, AlertTriangle } from 'lucide-react';

export default function MetricsPanel({ stats }: { stats: any }) {
  const getRiskColor = (score: number) => {
    if (score < 30) return 'text-green-400';
    if (score < 70) return 'text-yellow-400';
    return 'text-red-500';
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 w-full">
      <MetricCard 
        icon={<Eye />} 
        label="Eye Aspect Ratio (EAR)" 
        value={stats?.ear?.toFixed(2) || '0.00'} 
      />
      <MetricCard 
        icon={<Activity />} 
        label="Blink Rate" 
        value={`${stats?.blink_rate || 0} /min`} 
      />
      <MetricCard 
        icon={<AlertTriangle />} 
        label="Risk Score" 
        value={stats?.risk_score || 0}
        valueClass={getRiskColor(stats?.risk_score || 0)}
      />
    </div>
  );
}

function MetricCard({ icon, label, value, valueClass = "text-white" }: any) {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-slate-900 border border-slate-800 p-6 rounded-2xl shadow-xl"
    >
      <div className="flex items-center gap-3 text-slate-400 mb-2">
        {icon}
        <span className="text-xs font-semibold uppercase tracking-wider">{label}</span>
      </div>
      <div className={`text-3xl font-bold ${valueClass}`}>{value}</div>
    </motion.div>
  );
}