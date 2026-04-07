'use client';

import { motion } from 'framer-motion';
import { Package, TrendingDown, ShieldAlert, BarChart3, ArrowRight, Database, DollarSign, Percent, Lock } from 'lucide-react';
import { useState } from 'react';

const WALL_OF_SHAME = [
  { name: 'Elite Wireless Pro', returnRate: 24.5, impact: '-$12,400', risk: 'Critical' },
  { name: 'zencor Lite Mini', returnRate: 19.8, impact: '-$8,200', risk: 'High' },
  { name: 'Max Performance Hub', returnRate: 16.2, impact: '-$5,100', risk: 'Medium' },
];

const UNIT_ECONOMICS = [
  { sku: 'ZEN-PRO-001', price: 499, costs: 42, rtoBurden: 122, profit: 335, margin: 67, rule: false },
  { sku: 'ZEN-LITE-042', price: 129, costs: 18, rtoBurden: 45, profit: 66, margin: 51, rule: true },
  { sku: 'ZEN-MAX-018', price: 899, costs: 85, rtoBurden: 780, profit: 34, margin: 3.8, rule: false },
  { sku: 'ZEN-AIR-099', price: 199, costs: 22, rtoBurden: 38, profit: 139, margin: 69, rule: true },
  { sku: 'ZEN-CORE-X', price: 299, costs: 35, rtoBurden: 245, profit: 19, margin: 6.3, rule: false },
];

export function ProductDNA() {
  const [activeRules, setActiveRules] = useState<Record<string, boolean>>({
    'ZEN-LITE-042': true,
    'ZEN-AIR-099': true,
  });

  const toggleRule = (sku: string) => {
    setActiveRules(prev => ({ ...prev, [sku]: !prev[sku] }));
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
      
      {/* Block A: The Wall of Shame (High Return SKUs) */}
      <div className="lg:col-span-2 bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm flex flex-col h-full">
        <div className="px-5 py-4 border-b border-slate-100 bg-slate-50/50">
          <div className="flex items-center space-x-2">
            <ShieldAlert className="w-4 h-4 text-[#DC2626]" />
            <span className="text-xs font-bold text-slate-800 uppercase tracking-widest">The Wall of Shame</span>
          </div>
          <p className="text-[10px] text-slate-400 mt-1 font-mono">Top loss-making SKU clusters by returns</p>
        </div>
        <div className="p-4 flex-1 space-y-4">
          {WALL_OF_SHAME.map((product, i) => (
            <motion.div 
              key={product.name}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="bg-red-50/30 border border-red-100 rounded-xl p-4 relative overflow-hidden"
            >
              <div className="absolute right-0 top-0 bottom-0 w-1 bg-red-400" />
              <div className="flex justify-between items-start mb-3">
                <div className="flex flex-col">
                  <span className="text-sm font-black text-slate-900">{product.name}</span>
                  <span className={`text-[9px] font-black uppercase px-2 py-0.5 rounded-full border mt-1.5 inline-block w-fit ${
                    product.risk === 'Critical' ? 'bg-red-100 text-red-700 border-red-200' : 'bg-orange-100 text-orange-700 border-orange-200'
                  }`}>
                    {product.risk} Risk
                  </span>
                </div>
                <div className="text-right">
                  <div className="text-xl font-black text-red-600 font-mono">{product.returnRate}%</div>
                  <div className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Return/Damage Rate</div>
                </div>
              </div>
              <div className="bg-white border border-red-50 rounded-lg p-2.5 flex items-center justify-between">
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Net Margin Impact</span>
                <span className="text-sm font-black text-red-600 font-mono">{product.impact}</span>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Block B & C: Unit Economics Ledger & Directives */}
      <div className="lg:col-span-3 bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm flex flex-col h-full">
        <div className="px-5 py-4 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
          <div className="flex items-center space-x-2">
            <BarChart3 className="w-4 h-4 text-[#0066FF]" />
            <span className="text-xs font-bold text-slate-800 uppercase tracking-widest">Unit Economics Ledger</span>
          </div>
          <p className="text-[10px] text-slate-400 font-mono">Realized profit after RTO-leakage</p>
        </div>
        <div className="p-4 flex-1 overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="text-[10px] font-bold text-slate-400 uppercase tracking-widest border-b border-slate-100 text-center">
                <th className="pb-3 text-left pl-2">SKU Profile</th>
                <th className="pb-3 px-2">Base Price</th>
                <th className="pb-3 px-2">Direct Costs</th>
                <th className="pb-3 px-2">RTO Burden</th>
                <th className="pb-3 px-2">Realized Profit</th>
                <th className="pb-3 text-right pr-2">Command</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {UNIT_ECONOMICS.map((sku) => (
                <tr key={sku.sku} className="group hover:bg-slate-50/50 transition-all border-b last:border-0 border-slate-50">
                  <td className="py-4 pl-2">
                    <div className="flex flex-col">
                      <span className="text-xs font-black text-slate-800 font-mono tracking-tighter">{sku.sku}</span>
                      <span className={`text-[9px] font-black uppercase inline-block mt-0.5 ${sku.margin < 10 ? 'text-[#DC2626]' : 'text-slate-400'}`}>
                        {sku.margin}% REALIZED MARGIN
                      </span>
                    </div>
                  </td>
                  <td className="py-4 text-center">
                    <span className="text-xs font-bold text-slate-600 font-mono">${sku.price}</span>
                  </td>
                  <td className="py-4 text-center">
                    <span className="text-xs font-bold text-slate-500 font-mono">${sku.costs}</span>
                  </td>
                  <td className="py-4 text-center">
                    <span className={`text-xs font-black font-mono ${sku.rtoBurden > 100 ? 'text-orange-500' : 'text-slate-400'}`}>
                      ${sku.rtoBurden}
                    </span>
                  </td>
                  <td className="py-4 text-center">
                    <span className={`text-sm font-black font-mono p-1 rounded ${sku.margin < 10 ? 'bg-red-50 text-[#DC2626]' : 'text-[#10B981]'}`}>
                      ${sku.profit}
                    </span>
                  </td>
                  <td className="py-4 text-right pr-2">
                    <button 
                      onClick={() => toggleRule(sku.sku)}
                      className={`flex items-center ml-auto px-2.5 py-1.5 rounded-lg border text-[9px] font-black uppercase tracking-tighter transition-all ${
                        activeRules[sku.sku] 
                          ? 'bg-[#10B981] border-[#10B981] text-white shadow-[0_2px_8px_rgba(16,185,129,0.2)]'
                          : 'bg-white border-slate-200 text-slate-500 hover:border-slate-400 hover:text-slate-800'
                      }`}
                    >
                      {activeRules[sku.sku] ? (
                        <><Lock className="w-2.5 h-2.5 mr-1" /> Prepaid Only</>
                      ) : (
                        "Apply Auto-Prepaid"
                      )}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="p-4 border-t border-slate-100 bg-slate-50/30">
          <div className="flex items-center space-x-3">
             <div className="p-2 bg-blue-100 text-[#0066FF] rounded-lg">
                <Database className="w-4 h-4" />
             </div>
             <p className="text-[11px] font-bold text-slate-600 leading-snug">
               Zencor Alpha Directive: SKUs with margins <span className="text-[#DC2626] font-black">&lt;10%</span> are automatically prioritized for <span className="text-slate-900 font-black">Voice-AI NDR verification</span> and restricted COD availability.
             </p>
          </div>
        </div>
      </div>

    </div>
  );
}
