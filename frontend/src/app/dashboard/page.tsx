'use client';

import { useState, useEffect } from 'react';
import {
  TrendingUp, AlertTriangle, ShieldCheck, Activity, 
  RefreshCw, Layers, CreditCard, Truck, Database, Users, ChevronRight
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

// Import newly created tab components
import { PaymentPulse } from '@/components/tabs/PaymentPulse';
import { LogisticsHub } from '@/components/tabs/LogisticsHub';
import { ProductDNA } from '@/components/tabs/ProductDNA';
import { CustomerLedger } from '@/components/tabs/CustomerLedger';
import { Connections } from '@/components/tabs/Connections';

// ─── Types ─────────────────────────────────────────────────────────────────────
interface ZencorDecision {
  id: string;
  isBlock: boolean;
  amount: number;
  timestamp: string;
}

const TABS = [
  { id: 'payments', label: 'Checkout Health', icon: CreditCard },
  { id: 'logistics', label: 'Logistics Hub', icon: Truck },
  { id: 'product', label: 'Product DNA', icon: Database },
  { id: 'customers', label: 'Customer Ledger', icon: Users },
  { id: 'connections', label: 'Connections', icon: Layers },
];

const OMNICHANNEL_REVENUE_SPLIT = [
  { platform: 'SHOPIFY', share: 58.4, color: 'bg-[#95BF47]', text: 'text-[#95BF47]' },
  { platform: 'AMAZON', share: 22.1, color: 'bg-[#FF9900]', text: 'text-[#FF9900]' },
  { platform: 'MYNTRA', share: 11.5, color: 'bg-[#FF3F6C]', text: 'text-[#FF3F6C]' },
  { platform: 'NYKAA', share: 5.2, color: 'bg-[#FC2779]', text: 'text-[#FC2779]' },
  { platform: 'FLIPKART', share: 2.8, color: 'bg-[#2874F0]', text: 'text-[#2874F0]' },
];

export default function ProfitProtectionDashboard() {
  const [activeTab, setActiveTab] = useState('payments');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Profit Protection Metrics
  const [netMargin, setNetMargin] = useState(14_280_500);
  const [activeLeakage, setActiveLeakage] = useState(84_500);
  const [recoveryUplift, setRecoveryUplift] = useState(1_484_100);

  // Live stream capability (kept minimal for architectural integration)
  const [liveDecisions, setLiveDecisions] = useState<ZencorDecision[]>([]);

  useEffect(() => {
    // Initial load simulation
    const timer = setTimeout(() => setLoading(false), 800);

    // SSE Stream
    const source = new EventSource('http://localhost:8080/api/stream');
    source.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        if (!data.amount) return;

        const isBlock = data.directive_cmd?.includes('BLOCK') ?? false;
        const amount = data.amount;

        if (isBlock) {
          setRecoveryUplift(prev => prev + (amount * 0.3));
        } else {
          setNetMargin(prev => prev + (amount * 0.22)); // Simulated 22% margin addition
        }
      } catch (e) {
        console.error("SSE parse error", e);
      }
    };

    return () => {
      clearTimeout(timer);
      source.close();
    };
  }, []);

  const handleRefresh = () => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 1000);
  };

  const formatCurrency = (val: number) => {
    if (val >= 1_000_000) return `\$${(val / 1_000_000).toFixed(2)}M`;
    if (val >= 1_000) return `\$${(val / 1_000).toFixed(1)}k`;
    return `\$${val.toFixed(2)}`;
  };

  return (
    <div className="flex-1 flex flex-col h-screen overflow-y-auto bg-[#F9FAFB] font-sans selection:bg-purple-100">

      {/* ─── Header ─────────────────────────────────────────────────────── */}
      <header className="bg-white border-b border-[#E5E7EB] px-8 py-5 flex items-center justify-between sticky top-0 z-30 shadow-[0_1px_3px_0_rgba(0,0,0,0.05)]">
        <div className="flex items-center space-x-6">
          <div className="flex flex-col">
            <h1 className="text-xl font-black text-slate-900 tracking-tight flex items-center">
              Profit Protection Hub
            </h1>
            <div className="flex items-center space-x-2 mt-1">
              <div className="flex h-1.5 w-1.5 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#10B981] opacity-75"></span>
                <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-[#10B981]"></span>
              </div>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                D2C Subledger Sync Active
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center space-x-4">
          <button
            onClick={handleRefresh}
            className="p-2.5 bg-white border border-[#E5E7EB] text-slate-600 rounded-xl hover:bg-slate-50 hover:text-[#7C3AED] transition-all shadow-sm group"
          >
            <RefreshCw className={`w-5 h-5 ${refreshing ? 'animate-spin text-[#7C3AED]' : 'group-hover:rotate-180 transition-transform duration-500'}`} />
          </button>
        </div>
      </header>

      {/* ─── Main Content ───────────────────────────────────────────────── */}
      <main className="flex-1 p-6 lg:p-10 space-y-8 max-w-[120rem] mx-auto w-full">

        {loading ? (
          <div className="flex h-[60vh] items-center justify-center">
            <div className="flex flex-col items-center space-y-6">
              <div className="w-16 h-16 border-[5px] border-slate-100 border-t-[#7C3AED] rounded-full animate-spin"></div>
              <div className="text-center">
                <p className="text-slate-900 font-black tracking-widest uppercase text-sm">Aggregating Cross-Platform Data</p>
                <p className="text-slate-400 text-xs mt-1 font-bold">Calculating true net subledger margins...</p>
              </div>
            </div>
          </div>
        ) : (
          <>
            {/* Phase 1: Profit Protection Hero Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                { label: 'Realized Net Margin', value: formatCurrency(netMargin), delta: 'Excludes MDR & Logistics', accent: 'bg-[#7C3AED]', textHighlight: 'text-[#7C3AED]', borderFocus: 'hover:border-[#7C3AED]/30', icon: TrendingUp },
                { label: 'Revenue at Risk', value: formatCurrency(activeLeakage), delta: 'Unresolved RTOs & Dips', accent: 'bg-[#F59E0B]', textHighlight: 'text-[#F59E0B]', borderFocus: 'hover:border-[#F59E0B]/30', icon: AlertTriangle },
                { label: 'Recovery Uplift', value: formatCurrency(recoveryUplift), delta: 'Direct Zencor ROI', accent: 'bg-[#10B981]', textHighlight: 'text-[#10B981]', borderFocus: 'hover:border-[#10B981]/30', icon: ShieldCheck },
              ].map((card, i) => (
                <motion.div
                  key={card.label}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className={`bg-white rounded-2xl p-8 shadow-sm border border-slate-200 relative overflow-hidden group ${card.borderFocus} transition-all duration-300`}
                >
                  <div className={`absolute top-0 left-0 w-1.5 h-full ${card.accent}`}></div>
                  <div className="flex justify-between items-start mb-6">
                    <div className="p-3 bg-slate-50 rounded-xl group-hover:scale-110 transition-transform">
                      <card.icon className={`w-6 h-6 ${card.textHighlight}`} />
                    </div>
                    <span className="text-[10px] font-bold text-slate-500 bg-slate-50 px-2.5 py-1 rounded-md border border-slate-100 uppercase tracking-widest">
                      {card.delta}
                    </span>
                  </div>
                  <div className="space-y-1">
                    <h3 className="text-sm font-bold text-slate-400">{card.label}</h3>
                    <div className="text-4xl font-black text-slate-900 font-mono tracking-tighter">
                      {card.value}
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>

            {/* Omnichannel Platform Distribution Bar */}
            <div className="bg-white border border-slate-200 rounded-2xl p-8 shadow-sm">
               <div className="flex items-center justify-between mb-5">
                   <div>
                      <h3 className="text-base font-black text-slate-900 tracking-tight">Platform Distribution</h3>
                      <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-0.5">Aggregated Omni-Channel Volume</p>
                   </div>
               </div>
               
               {/* Horizontal Stacked Bar */}
               <div className="h-6 w-full rounded-full overflow-hidden flex shadow-inner bg-slate-100">
                  {OMNICHANNEL_REVENUE_SPLIT.map((item, idx) => (
                      <motion.div 
                        key={item.platform}
                        initial={{ width: 0 }}
                        animate={{ width: \`\${item.share}%\` }}
                        transition={{ duration: 1, delay: idx * 0.1 }}
                        className={`h-full ${item.color} border-l border-white/20 first:border-0 hover:opacity-90 transition-opacity cursor-pointer`}
                        title={\`\${item.platform}: \${item.share}%\`}
                      />
                  ))}
               </div>

               {/* Legend Grid */}
               <div className="grid grid-cols-5 gap-4 mt-6">
                  {OMNICHANNEL_REVENUE_SPLIT.map((item) => (
                      <div key={item.platform} className="flex flex-col space-y-1">
                         <div className="flex items-center space-x-1.5">
                            <span className={`w-2.5 h-2.5 rounded-full ${item.color}`}></span>
                            <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{item.platform}</span>
                         </div>
                         <span className="text-xl font-black text-slate-800 font-mono pl-4">{item.share}%</span>
                      </div>
                  ))}
               </div>
            </div>

            {/* Phase 2: Intelligence Tabs Container */}
            <div className="space-y-6 pt-2">
              {/* Tab Navigation */}
              <div className="flex items-center justify-between border-b border-slate-200">
                <div className="flex items-center space-x-1 lg:space-x-8">
                  {TABS.map((tab) => (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      className={`group relative py-4 flex items-center space-x-3 transition-all ${activeTab === tab.id ? 'text-[#7C3AED]' : 'text-slate-400 hover:text-slate-600'
                        }`}
                    >
                      <tab.icon className={`w-5 h-5 transition-transform group-hover:scale-110 ${activeTab === tab.id ? 'text-[#7C3AED]' : 'text-slate-300'}`} />
                      <span className={`text-sm tracking-tight lg:text-base font-black ${activeTab === tab.id ? 'text-slate-900' : 'text-slate-400'}`}>
                        {tab.label}
                      </span>
                      {activeTab === tab.id && (
                         <motion.div
                           layoutId="active-tab-line"
                           className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#7C3AED]"
                         />
                      )}
                    </button>
                  ))}
                </div>
              </div>

              {/* Phase 3: Tab Content Implementation */}
              <div className="min-h-[400px]">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeTab}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    transition={{ duration: 0.3, ease: 'easeOut' }}
                  >
                    {activeTab === 'payments' && <PaymentPulse />}
                    {activeTab === 'logistics' && <LogisticsHub />}
                    {activeTab === 'product' && <ProductDNA />}
                    {activeTab === 'customers' && <CustomerLedger />}
                    {activeTab === 'connections' && <Connections />}
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>

            {/* Footer Status Bar */}
            <div className="pt-8 border-t border-slate-200 flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
              <div className="flex items-center space-x-4 text-[10px] font-bold text-slate-300 uppercase tracking-widest">
                <span>© 2026 zencor Labs</span>
                <ChevronRight className="w-3 h-3" />
                <span>Privacy Policy</span>
              </div>
            </div>
          </>
        )}
      </main>
    </div>
  );
}
