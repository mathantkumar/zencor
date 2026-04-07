'use client';

import { motion } from 'framer-motion';
import { Users, ShieldCheck, UserMinus, ShieldAlert, CheckCircle2, XCircle } from 'lucide-react';

const RECENT_INTERVENTIONS = [
  { user: 'User_8842', action: 'Blocked COD', reason: 'High RTO History (4/5)', status: 'active', time: '2 mins ago' },
  { user: 'User_9120', action: 'Flagged for Verify', reason: 'High-Value SKU + New Account', status: 'pending', time: '12 mins ago' },
  { user: 'User_7731', action: 'Approved Prepaid', reason: 'VIP (LTV > $2k)', status: 'success', time: '45 mins ago' },
  { user: 'User_6620', action: 'Blocked Order', reason: 'Serial Returner (Delhi NCR)', status: 'active', time: '1 hr ago' },
];

const SEGMENT_HEALTH = [
  { name: 'VIP Champions', health: 98, count: 1240, rto: 1.2, churn: 0.5 },
  { name: 'Regular Shoppers', health: 85, count: 5800, rto: 4.8, churn: 2.1 },
  { name: 'At-Risk Newbies', health: 42, count: 2100, rto: 18.4, churn: 12.5 },
  { name: 'Win-back Cohort', health: 68, count: 950, rto: 12.1, churn: 8.4 },
];

export function CustomerLedger() {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Recent Interventions */}
      <div className="bg-white border border-[#E5E7EB] rounded-xl overflow-hidden shadow-sm">
        <div className="px-5 py-4 border-b border-[#E5E7EB] bg-slate-50/50">
          <div className="flex items-center space-x-2">
            <ShieldCheck className="w-4 h-4 text-[#7C3AED]" />
            <span className="text-xs font-bold text-slate-800 uppercase tracking-wide">Recent Interventions</span>
          </div>
          <p className="text-[10px] text-slate-400 mt-0.5 font-[family-name:var(--font-mono)]">Real-time risk mitigation logs</p>
        </div>
        <div className="p-4 space-y-3">
          {RECENT_INTERVENTIONS.map((log, i) => (
            <motion.div 
              key={i}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.1 }}
              className="flex items-center justify-between p-3 bg-[#F9FAFB] border border-[#E5E7EB] rounded-lg hover:border-purple-200 transition-colors"
            >
              <div className="flex items-center space-x-3">
                <div className={`p-1.5 rounded-md ${log.status === 'active' ? 'bg-red-50 text-red-500' : log.status === 'pending' ? 'bg-amber-50 text-amber-500' : 'bg-emerald-50 text-emerald-500'}`}>
                  {log.status === 'active' ? <UserMinus className="w-4 h-4" /> : log.status === 'pending' ? <ShieldAlert className="w-4 h-4" /> : <CheckCircle2 className="w-4 h-4" />}
                </div>
                <div>
                  <div className="text-xs font-bold text-slate-800">{log.user}</div>
                  <div className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">{log.action}</div>
                </div>
              </div>
              <div className="text-right">
                <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">{log.time}</div>
                <div className="text-[10px] font-bold text-slate-600 bg-white px-2 py-0.5 rounded border border-slate-200 inline-block font-[family-name:var(--font-mono)]">
                  {log.reason}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Segment Health */}
      <div className="bg-white border border-[#E5E7EB] rounded-xl overflow-hidden shadow-sm">
        <div className="px-5 py-4 border-b border-[#E5E7EB] bg-slate-50/50">
          <div className="flex items-center space-x-2">
            <Users className="w-4 h-4 text-[#0066FF]" />
            <span className="text-xs font-bold text-slate-800 uppercase tracking-wide">Customer Segment Health</span>
          </div>
          <p className="text-[10px] text-slate-400 mt-0.5 font-[family-name:var(--font-mono)]">Risk distribution by Tier</p>
        </div>
        <div className="p-4 space-y-4">
          {SEGMENT_HEALTH.map((segment, i) => (
            <div key={segment.name} className="space-y-2">
              <div className="flex justify-between items-end">
                <div>
                  <span className="text-xs font-bold text-slate-700">{segment.name}</span>
                  <span className="ml-2 text-[10px] font-bold text-slate-400 font-[family-name:var(--font-mono)]">({segment.count.toLocaleString()})</span>
                </div>
                <div className="flex items-center space-x-3 text-[10px] font-bold uppercase tracking-widest">
                  <span className="text-red-500">RTO: {segment.rto}%</span>
                  <span className="text-slate-400">Churn: {segment.churn}%</span>
                  <span className={`text-sm font-black font-[family-name:var(--font-mono)] ${segment.health > 90 ? 'text-[#10B981]' : segment.health > 70 ? 'text-amber-500' : 'text-red-500'}`}>
                    {segment.health}%
                  </span>
                </div>
              </div>
              <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden border border-slate-200">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${segment.health}%` }}
                  transition={{ duration: 1, delay: i * 0.1 }}
                  className={`h-full rounded-full ${segment.health > 90 ? 'bg-[#10B981]' : segment.health > 70 ? 'bg-amber-400' : 'bg-red-500'}`}
                />
              </div>
            </div>
          ))}
          
          <div className="mt-4 pt-4 border-t border-dashed border-slate-200 grid grid-cols-2 gap-4">
            <div className="p-3 bg-purple-50 rounded-xl border border-purple-100 text-center">
              <div className="text-[9px] font-bold text-purple-400 uppercase tracking-widest mb-1">Avg VIP LTV</div>
              <div className="text-lg font-black text-[#7C3AED] font-[family-name:var(--font-mono)]">$4,821.50</div>
            </div>
            <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-100 text-center">
              <div className="text-[9px] font-bold text-emerald-400 uppercase tracking-widest mb-1">Total Interventions</div>
              <div className="text-lg font-black text-[#10B981] font-[family-name:var(--font-mono)]">15,240</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
