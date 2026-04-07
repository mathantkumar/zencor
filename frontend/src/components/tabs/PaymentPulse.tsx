'use client';

import { motion } from 'framer-motion';
import { Activity, ShieldAlert, CreditCard, TrendingDown } from 'lucide-react';

const DAILY_REVENUE_MATRIX = [
  { provider: 'Stripe', revenue: 1420500, successRate: 99.8, status: 'Optimal' },
  { provider: 'Razorpay', revenue: 840200, successRate: 99.5, status: 'Optimal' },
  { provider: 'Cashfree', revenue: 120500, successRate: 92.4, status: 'Degraded' },
  { provider: 'PayU', revenue: 45000, successRate: 88.1, status: 'Warning' },
];

const LEAKAGE_LIST = [
  "₹42,000 lost today due to Payment Failures on Cashfree.",
  "₹18,500 locked in unresolved disputes via PayU.",
  "₹9,200 dropped at checkout due to latency spikes."
];

export function PaymentPulse() {
  const formatCurrency = (val: number) => {
    if (val >= 100000) return `₹${(val / 100000).toFixed(2)}L`;
    return `₹${val.toLocaleString()}`;
  };

  const getStatusRing = (status: string) => {
    if (status === 'Optimal') return 'text-emerald-500 bg-emerald-50';
    if (status === 'Degraded') return 'text-amber-500 bg-amber-50';
    return 'text-red-500 bg-red-50';
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
      
      {/* Block A: Daily Revenue Matrix */}
      <div className="md:col-span-8 bg-white border border-slate-200 rounded-2xl p-8 shadow-sm">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center space-x-3">
            <div className="p-2.5 bg-slate-50 text-slate-600 rounded-xl">
              <Activity className="w-5 h-5" />
            </div>
            <div>
               <h2 className="text-xl font-bold text-slate-900 tracking-tight">Daily Revenue Matrix</h2>
               <p className="text-sm font-medium text-slate-500 mt-1">Gross volume passing through the gateway layer today.</p>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
           <table className="w-full text-left">
              <thead>
                 <tr className="border-b border-slate-100">
                    <th className="pb-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest px-4">Gateway</th>
                    <th className="pb-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest text-right px-4">Daily Revenue</th>
                    <th className="pb-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest text-right px-4">Success %</th>
                 </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                 {DAILY_REVENUE_MATRIX.map((gw, i) => (
                    <motion.tr 
                       key={gw.provider}
                       initial={{ opacity: 0, y: 5 }}
                       animate={{ opacity: 1, y: 0 }}
                       transition={{ delay: i * 0.05 }}
                       className="hover:bg-slate-50 transition-colors"
                    >
                       <td className="py-4 px-4 flex items-center space-x-3">
                          <div className={`p-1.5 rounded-md ${getStatusRing(gw.status)}`}>
                             <div className="w-2 h-2 rounded-full currentColor bg-current"></div>
                          </div>
                          <span className="text-sm font-bold text-slate-800">{gw.provider}</span>
                       </td>
                       <td className="py-4 px-4 text-right">
                          <span className="text-base font-black text-slate-900 font-mono">{formatCurrency(gw.revenue)}</span>
                       </td>
                       <td className="py-4 px-4 text-right">
                          <span className="text-sm font-bold text-slate-600 font-mono">{gw.successRate}%</span>
                       </td>
                    </motion.tr>
                 ))}
              </tbody>
           </table>
        </div>
      </div>

      <div className="md:col-span-4 space-y-6 flex flex-col">
        {/* Block C: EMI Intelligence */}
        <div className="bg-gradient-to-br from-[#7C3AED]/5 to-transparent border border-[#7C3AED]/20 rounded-2xl p-6 shadow-sm">
           <div className="flex items-center space-x-2 mb-4">
              <CreditCard className="w-4 h-4 text-[#7C3AED]" />
              <span className="text-xs font-bold text-[#7C3AED] uppercase tracking-widest">EMI Intelligence</span>
           </div>
           
           <p className="text-sm text-slate-700 font-medium leading-relaxed mb-4">
              CC EMI resulted in <span className="font-mono font-black text-slate-900">₹1.2L</span> Sales, but cost <span className="font-mono font-black text-red-500">₹8,400</span> in subvention fees.
           </p>

           <div className="pt-4 border-t border-[#7C3AED]/10 flex justify-between items-end">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">Net EMI Gain</span>
              <span className="text-2xl font-black text-[#7C3AED] font-mono tracking-tight">₹1.11L</span>
           </div>
        </div>

        {/* Block B: Leakage List */}
        <div className="flex-1 bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
           <div className="flex items-center space-x-2 mb-4">
              <TrendingDown className="w-4 h-4 text-amber-500" />
              <span className="text-xs font-bold text-amber-500 uppercase tracking-widest">Active Leakage</span>
           </div>
           
           <ul className="space-y-4 mt-2">
              {LEAKAGE_LIST.map((leak, idx) => (
                 <li key={idx} className="flex items-start space-x-3">
                    <ShieldAlert className="w-4 h-4 text-red-400 mt-0.5 shrink-0" />
                    <span className="text-sm text-slate-600 font-medium leading-snug">{leak}</span>
                 </li>
              ))}
           </ul>
        </div>
      </div>

    </div>
  );
}
