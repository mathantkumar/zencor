'use client';

import { useState, useEffect, useMemo } from 'react';
import {
  TrendingUp, TrendingDown, DollarSign, ShieldCheck,
  Activity, Zap, RefreshCw, Layers, LayoutDashboard,
  CreditCard, Truck, Database, Users, ChevronRight
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { ZencorLogo } from '@/components/ZencorLogo';

// Import newly created tab components
import { PaymentPulse } from '@/components/tabs/PaymentPulse';
import { LogisticsHub } from '@/components/tabs/LogisticsHub';
import { ProductDNA } from '@/components/tabs/ProductDNA';
import { CustomerLedger } from '@/components/tabs/CustomerLedger';
import { Connections } from '@/components/tabs/Connections';

// ─── Types ─────────────────────────────────────────────────────────────────────
interface ZencorDecision {
  id: string;
  pincode: string;
  amount: number;
  gatewayFee: number;
  shipCost: number;
  rtoCost: number;
  netMargin: number;
  decision: string;
  timestamp: string;
  isBlock: boolean;
  sku: string;
  source: string;
  logisticsStatus: string;
}

const TABS = [
  { id: 'payments', label: 'Payment Pulse', icon: CreditCard },
  { id: 'logistics', label: 'Logistics Hub', icon: Truck },
  { id: 'product', label: 'Product DNA', icon: Database },
  { id: 'customers', label: 'Customer Ledger', icon: Users },
  { id: 'connections', label: 'Connections', icon: Layers },
];

export default function Home() {
  const [activeTab, setActiveTab] = useState('payments');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Financial State (Simulated initialization)
  const [tcv, setTcv] = useState(68_420_000);
  const [recognized, setRecognized] = useState(45_200_000);
  const [revenueSaved, setRevenueSaved] = useState(1_484_100);
  const [gatewaySuccess, setGatewaySuccess] = useState(94.8);
  const [rtoPropensity, setRtoPropensity] = useState(12.4);

  // Live stream integration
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
          setRevenueSaved(prev => prev + (amount * 0.3)); // 30% of order value saved on RTO block
          setRtoPropensity(prev => Math.max(8, prev - 0.05));
        } else {
          setTcv(prev => prev + amount);
          setRecognized(prev => prev + (amount * 0.95)); // Recognizing 95% of successful orders
          setGatewaySuccess(prev => Math.min(99.9, prev + 0.01));
        }

        setLiveDecisions(prev => [
          { id: Date.now().toString(), isBlock, amount, timestamp: new Date().toLocaleTimeString() } as any,
          ...prev
        ].slice(0, 5));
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
    if (val >= 1_000_000) return `$${(val / 1_000_000).toFixed(2)}M`;
    if (val >= 1_000) return `$${(val / 1_000).toFixed(1)}k`;
    return `$${val.toFixed(2)}`;
  };

  return (
    <div className="flex-1 flex flex-col h-screen overflow-y-auto bg-[#F9FAFB] font-sans selection:bg-purple-100">

      {/* ─── Header ─────────────────────────────────────────────────────── */}
      <header className="bg-white border-b border-[#E5E7EB] px-8 py-5 flex items-center justify-between sticky top-0 z-30 shadow-[0_1px_3px_0_rgba(0,0,0,0.05)]">
        <div className="flex items-center space-x-6">
          <div className="flex flex-col">
            <h1 className="text-xl font-black text-slate-900 tracking-tight flex items-center">
              Insights Overview
              <span className="ml-3 px-2 py-0.5 bg-slate-100 text-slate-600 text-[10px] font-black uppercase rounded tracking-widest border border-slate-200">
                v2.1
              </span>
            </h1>
            <div className="flex items-center space-x-2 mt-1">
              <div className="flex h-1.5 w-1.5 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#059669] opacity-75"></span>
                <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-[#059669]"></span>
              </div>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest font-[family-name:var(--font-mono)]">
                system nominal
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center space-x-4">
          <div className="hidden lg:flex items-center bg-slate-50 border border-slate-100 rounded-lg p-1.5 space-x-4 px-4">
            <div className="flex flex-col">
              <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">engine_latency</span>
              <span className="text-xs font-black text-slate-600 font-[family-name:var(--font-mono)]">18ms</span>
            </div>
            <div className="h-6 w-px bg-slate-200"></div>
            <div className="flex flex-col">
              <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">packet_flow</span>
              <span className="text-xs font-black text-slate-600 font-[family-name:var(--font-mono)]">4,821/s</span>
            </div>
          </div>
          <button
            onClick={handleRefresh}
            className="p-2.5 bg-white border border-slate-200 text-slate-400 rounded-xl hover:bg-slate-50 hover:text-slate-900 transition-all shadow-sm group"
          >
            <RefreshCw className={`w-5 h-5 ${refreshing ? 'animate-spin text-[#004aad]' : 'group-hover:rotate-180 transition-transform duration-500'}`} />
          </button>
        </div>
      </header>

      {/* ─── Main Content ───────────────────────────────────────────────── */}
      <main className="flex-1 p-6 lg:p-10 space-y-8 max-w-[120rem] mx-auto w-full">

        {loading ? (
          <div className="flex h-[60vh] items-center justify-center">
            <div className="flex flex-col items-center space-y-6">
              <div className="w-16 h-16 border-[5px] border-slate-100 border-t-[#004aad] rounded-full animate-spin"></div>
              <div className="text-center">
                <p className="text-slate-900 font-black tracking-widest uppercase text-sm font-[family-name:var(--font-mono)]">Calibrating Decision Nexus</p>
                <p className="text-slate-400 text-xs mt-1 font-bold">Synchronizing institutional ledgers...</p>
              </div>
            </div>
          </div>
        ) : (
          <>
            {/* Phase 1: Institutional KPI Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {[
                { label: 'Recognized Revenue', value: formatCurrency(recognized), delta: '+12.4%', accent: 'bg-[#004aad]', icon: DollarSign },
                { label: 'RTO Propensity', value: `${rtoPropensity.toFixed(2)}%`, delta: '-2.1%', accent: 'bg-slate-400', icon: TrendingDown },
                { label: 'Gateway Success', value: `${gatewaySuccess.toFixed(2)}%`, delta: '+0.8%', accent: 'bg-[#004aad]', icon: Zap },
                { label: 'Total Revenue Saved', value: formatCurrency(revenueSaved), delta: '+$18k', accent: 'bg-slate-300', icon: ShieldCheck },
              ].map((card, i) => (
                <motion.div
                  key={card.label}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="bg-white rounded-xl p-6 shadow-sm border border-[#E5E7EB] relative overflow-hidden group hover:border-[#004aad]/20 transition-all duration-300"
                >
                  <div className={`absolute top-0 left-0 w-1 h-full ${card.accent}`}></div>
                  <div className="flex justify-between items-start mb-4">
                    <div className="p-2 bg-slate-50 rounded-lg group-hover:bg-slate-100 transition-colors">
                      <card.icon className={`w-5 h-5 text-slate-400 ${card.label === 'Recognized Revenue' ? 'group-hover:text-[#004aad]' : 'group-hover:text-slate-600'}`} />
                    </div>
                    <span className={`text-[10px] font-black font-[family-name:var(--font-mono)] px-2 py-0.5 rounded border ${card.delta.startsWith('+') ? 'bg-emerald-50 text-[#059669] border-emerald-100' : 'bg-slate-50 text-slate-600 border-slate-100'}`}>
                      {card.delta}
                    </span>
                  </div>
                  <div className="space-y-0.5">
                    <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{card.label}</h3>
                    <div className="text-2xl font-black text-slate-900 font-[family-name:var(--font-mono)] tracking-tight">
                      {card.value}
                    </div>
                  </div>
                </motion.div>
              ))}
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
                      className={`group relative py-4 flex items-center space-x-3 transition-all ${activeTab === tab.id ? 'text-[#004aad]' : 'text-slate-400 hover:text-slate-600'
                        }`}
                    >
                      <tab.icon className={`w-5 h-5 transition-transform group-hover:scale-105 ${activeTab === tab.id ? 'text-[#004aad]' : 'text-slate-300'}`} />
                      <span className={`text-sm tracking-tight lg:text-base font-black ${activeTab === tab.id ? 'text-slate-900' : 'text-slate-400'}`}>
                        {tab.label}
                      </span>
                      {activeTab === tab.id && (
                        <motion.div
                          layoutId="active-tab-line"
                          className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#004aad]"
                        />
                      )}
                    </button>
                  ))}
                </div>
                <div className="hidden lg:flex items-center space-x-3 pb-2">
                  <div className="text-right">
                    <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Global Risk Index</p>
                    <p className="text-xs font-black text-[#059669] font-[family-name:var(--font-mono)]">Safety Level: Ultra-Low (1.2%)</p>
                  </div>
                  <div className="w-10 h-10 rounded-full bg-emerald-50 border border-emerald-100 flex items-center justify-center">
                    <Activity className="w-5 h-5 text-[#059669]" />
                  </div>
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
              <div className="flex items-center space-x-6">
                <div className="flex items-center space-x-2">
                  <span className="w-2 h-2 rounded-full bg-[#059669]"></span>
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest font-[family-name:var(--font-mono)]">Auth Layer: 99.98% uptime</span>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="w-2 h-2 rounded-full bg-slate-400"></span>
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest font-[family-name:var(--font-mono)]">AI Agent: Z-Gamma Active</span>
                </div>
              </div>
              <div className="flex items-center space-x-4 text-[10px] font-bold text-slate-300 uppercase tracking-widest">
                <span>© 2026 zencor Labs</span>
                <ChevronRight className="w-3 h-3" />
                <span>Privacy Policy</span>
                <ChevronRight className="w-3 h-3" />
                <span>Institutional Docs</span>
              </div>
            </div>
          </>
        )}
      </main>
    </div>
  );
}
