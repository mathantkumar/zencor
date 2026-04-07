'use client';

import { motion } from 'framer-motion';
import { Truck, RotateCcw, AlertTriangle } from 'lucide-react';

const COURIER_ROI = [
  { courier: 'BlueDart', spend: 450000, successRate: 94.2 },
  { courier: 'Delhivery', spend: 320000, successRate: 88.5 },
  { courier: 'XpressBees', spend: 180000, successRate: 82.1 },
  { courier: 'Ecom Express', spend: 95000, successRate: 76.4 },
];

export function LogisticsHub() {
  const formatCurrency = (val: number) => {
    if (val >= 100000) return `₹${(val / 100000).toFixed(2)}L`;
    return `₹${val.toLocaleString()}`;
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
      
      {/* Block A: Courier ROI */}
      <div className="md:col-span-8 bg-white border border-slate-200 rounded-2xl p-8 shadow-sm">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center space-x-3">
            <div className="p-2.5 bg-slate-50 text-slate-600 rounded-xl">
              <Truck className="w-5 h-5" />
            </div>
            <div>
               <h2 className="text-xl font-bold text-slate-900 tracking-tight">Courier ROI Ledger</h2>
               <p className="text-sm font-medium text-slate-500 mt-1">Capital expenditure vs. successful delivery yield.</p>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
           <table className="w-full text-left">
              <thead>
                 <tr className="border-b border-slate-100">
                    <th className="pb-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest px-4">Courier</th>
                    <th className="pb-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest text-right px-4">Spend Total</th>
                    <th className="pb-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest text-right px-4">Delivery Success %</th>
                 </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                 {COURIER_ROI.map((c, i) => (
                    <motion.tr 
                       key={c.courier}
                       initial={{ opacity: 0, y: 5 }}
                       animate={{ opacity: 1, y: 0 }}
                       transition={{ delay: i * 0.05 }}
                       className="hover:bg-slate-50 transition-colors"
                    >
                       <td className="py-4 px-4 font-bold text-slate-800 text-sm">
                          {c.courier}
                       </td>
                       <td className="py-4 px-4 text-right">
                          <span className="text-base font-black text-slate-900 font-mono">{formatCurrency(c.spend)}</span>
                       </td>
                       <td className="py-4 px-4 text-right flex items-center justify-end space-x-2">
                          <span className={`text-sm font-bold font-mono ${c.successRate > 90 ? 'text-emerald-600' : c.successRate > 85 ? 'text-amber-500' : 'text-red-500'}`}>
                              {c.successRate}%
                          </span>
                       </td>
                    </motion.tr>
                 ))}
              </tbody>
           </table>
        </div>
      </div>

      {/* Block B: The RTO Drain */}
      <div className="md:col-span-4 space-y-6">
        <div className="bg-red-50 border border-red-100 rounded-2xl p-6 shadow-sm overflow-hidden relative">
           {/* Background Graphic */}
           <RotateCcw className="absolute -bottom-4 -right-4 w-32 h-32 text-red-500 opacity-5" />

           <div className="flex items-center space-x-2 mb-4 relative z-10">
              <AlertTriangle className="w-4 h-4 text-red-500" />
              <span className="text-xs font-bold text-red-500 uppercase tracking-widest">The RTO Drain</span>
           </div>
           
           <div className="text-4xl font-black text-red-600 font-mono tracking-tighter mb-4 relative z-10">
              ₹18,500
           </div>

           <p className="text-sm text-red-800/80 font-medium leading-relaxed relative z-10">
              Absolute loss recognized this week due to RTO Refunds and Forward+Reverse Shipping liabilities.
           </p>

           <div className="mt-6 pt-4 border-t border-red-200/50 flex justify-between items-center relative z-10">
              <span className="text-[10px] font-bold text-red-700 uppercase tracking-widest">Bleed Delta</span>
              <span className="text-xs font-black text-red-600 font-mono bg-red-100 px-2 py-0.5 rounded">+1.2% this week</span>
           </div>
        </div>
      </div>

    </div>
  );
}
