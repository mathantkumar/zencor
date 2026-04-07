'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Home, Shield, Zap, Book, Box, BarChart3, 
  RefreshCw, Truck, CreditCard, Database, Users, Wallet, Play, Square, Menu
} from 'lucide-react';
// Removed logo import to simplify shell as requested

const SIDEBAR_MODULES = [
  { name: 'Executive Overview', icon: Home, href: '/' },
  { name: 'RTO Analytics', icon: Shield, href: '/command-center' },
  { name: 'Returns Management', icon: RefreshCw, href: '/returns' },
  { name: 'Shipping Intelligence', icon: Truck, href: '/shipping' },
  { name: 'Payments Orchestrator', icon: CreditCard, href: '/payments' },
  { name: 'Product Catalog', icon: Database, href: '/catalog' },
  { name: 'Customer DNA', icon: Users, href: '/customers' },
  { name: 'Finance & Recon', icon: Wallet, href: '/finance' },
  { name: 'AI Directives', icon: Zap, href: '/rules' },
  { name: 'API Reference', icon: Book, href: '/docs' },
  { name: 'Geography Heatmap', icon: BarChart3, href: '/geo' },
  { name: 'Warehouse Ops', icon: Box, href: '/warehouse' },
];

export function Shell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [demoActive, setDemoActive] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [latency, setLatency] = useState(42);

  // Simulate latency oscillation
  useEffect(() => {
    const interval = setInterval(() => {
      setLatency(38 + Math.floor(Math.random() * 12));
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  const toggleDemoMode = async () => {
    try {
      if (!demoActive) {
        setDemoActive(true);
        await fetch('http://localhost:8080/api/v1/simulator/start', { method: 'POST' });
      } else {
        setDemoActive(false);
      }
    } catch (err) {
      console.error("Simulator API error", err);
      setDemoActive(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F9FAFB] flex font-sans text-slate-900 overflow-hidden">
      
      {/* High-Fidelity Light Sidebar (#FFFFFF / Snow White) */}
      <motion.div 
        initial={false}
        animate={{ width: isCollapsed ? 80 : 280 }}
        transition={{ type: "spring", stiffness: 300, damping: 30 }}
        className="bg-white border-r border-[#E2E8F0] flex flex-col shrink-0 h-screen sticky top-0 z-50 shadow-sm whitespace-nowrap z-[100]"
      >
        
        {/* Header & Burger */}
        <div className={`p-5 border-b border-slate-100 flex items-center ${isCollapsed ? 'justify-center' : 'justify-between'} transition-all`}>
          <AnimatePresence>
            {!isCollapsed && (
              <motion.div 
                initial={{ opacity: 0, width: 0 }}
                animate={{ opacity: 1, width: 'auto' }}
                exit={{ opacity: 0, width: 0 }}
                transition={{ duration: 0.2 }}
                className="overflow-hidden shrink-0"
              >
                <span className="text-xl font-black tracking-tighter text-slate-900">zencor</span>
              </motion.div>
            )}
          </AnimatePresence>
          
          <button 
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="p-2 rounded-xl text-slate-400 hover:bg-slate-100 hover:text-slate-800 transition-all border border-transparent hover:border-slate-200 shrink-0 shadow-sm hover:shadow-md"
            title={isCollapsed ? "Expand Cockpit" : "Collapse Cockpit"}
          >
            <Menu className="w-5 h-5" />
          </button>
        </div>
        
        {/* Universal Navigation Array */}
        <div className="flex-1 py-6 overflow-y-auto overflow-x-visible scrollbar-hide">
          <AnimatePresence>
            {!isCollapsed && (
              <motion.div 
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.2 }}
                className="px-6 mb-3 text-[10px] font-bold uppercase tracking-widest text-slate-400 shrink-0 overflow-hidden"
              >
                Intelligent Modules
              </motion.div>
            )}
          </AnimatePresence>
          
          <nav className="space-y-1.5 px-3">
            {SIDEBAR_MODULES.map((mod) => {
              const active = pathname === mod.href || (pathname === '/' && mod.href === '/') || (pathname.startsWith(mod.href) && mod.href !== '/');
              return (
                <Link
                  key={mod.name}
                  href={mod.href}
                  className={`group relative flex items-center rounded-xl text-sm font-bold transition-all ${
                    active 
                      ? 'bg-blue-50 text-blue-700 shadow-[inset_0_1px_0_rgba(255,255,255,0.5),0_0_15px_rgba(37,99,235,0.15)] border border-blue-200/50' 
                      : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900 border border-transparent'
                  } ${isCollapsed ? 'justify-center py-3 px-0' : 'px-4 py-3'}`}
                >
                  {/* Subtle active glow bar */}
                  {active && (
                    <motion.div layoutId="active-indicator" className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-3/4 bg-blue-600 rounded-r-md" />
                  )}
                  
                  <mod.icon className={`w-5 h-5 shrink-0 transition-transform group-hover:scale-110 ${active ? 'text-blue-600' : 'text-slate-400'}`} />
                  
                  <AnimatePresence>
                    {!isCollapsed && (
                      <motion.span 
                        initial={{ opacity: 0, x: -10, width: 0 }}
                        animate={{ opacity: 1, x: 0, width: 'auto' }}
                        exit={{ opacity: 0, x: -10, width: 0 }}
                        transition={{ type: "spring", stiffness: 300, damping: 30 }}
                        className="ml-3 inline-block shrink-0 overflow-hidden"
                      >
                        {mod.name}
                      </motion.span>
                    )}
                  </AnimatePresence>

                  {/* Tooltip for collapsed mode */}
                  {isCollapsed && (
                    <div className="absolute left-full ml-4 px-3 py-1.5 bg-slate-800 text-white text-xs font-bold rounded-md opacity-0 pointer-events-none group-hover:opacity-100 group-hover:translate-x-1 transition-all z-50 whitespace-nowrap shadow-[0_4px_12px_rgba(0,0,0,0.1)]">
                      {mod.name}
                      {/* Tooltip Arrow */}
                      <div className="absolute top-1/2 -left-1 -translate-y-1/2 w-2 h-2 bg-slate-800 rotate-45 border-l border-b border-transparent"></div>
                    </div>
                  )}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Global Status Footer & Demo Toggle */}
        <div className="p-4 border-t border-slate-100 flex flex-col items-center justify-center bg-[#F9FAFB]/50 overflow-visible relative z-40">
          
          {/* Status Indicator (Terminal Style) */}
          <div className={`w-full flex items-center bg-black/95 border border-slate-800 rounded-lg p-2.5 mb-3 transition-all relative group ${isCollapsed ? 'justify-center' : 'justify-start space-x-3'}`}>
            <div className="relative flex shrink-0 justify-center">
              <span className="animate-ping absolute inline-flex h-2 w-2 rounded-full bg-[#10B981] opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-[#10B981] shadow-[0_0_8px_rgba(16,185,129,0.8)]"></span>
            </div>
            
            <AnimatePresence>
              {!isCollapsed && (
                <motion.div 
                  initial={{ opacity: 0, width: 0 }}
                  animate={{ opacity: 1, width: 'auto' }}
                  exit={{ opacity: 0, width: 0 }}
                  transition={{ duration: 0.2 }}
                  className="flex items-center space-x-2 font-mono text-[10px] tracking-wider shrink-0 overflow-hidden"
                >
                  <span className="text-slate-400">SYS:</span>
                  <span className="text-[#10B981] font-bold">AI LATENCY: {latency}ms</span>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Tooltip for collapsed status */}
            {isCollapsed && (
              <div className="absolute left-full ml-5 px-3 py-1.5 bg-slate-800 text-[#10B981] font-mono text-xs font-bold rounded-md opacity-0 pointer-events-none group-hover:opacity-100 group-hover:translate-x-1 transition-all z-50 whitespace-nowrap shadow-[0_4px_12px_rgba(0,0,0,0.1)]">
                AI LATENCY: {latency}ms
                {/* Tooltip Arrow */}
                <div className="absolute top-1/2 -left-1 -translate-y-1/2 w-2 h-2 bg-slate-800 rotate-45 border-l border-b border-transparent"></div>
              </div>
            )}
          </div>

          {/* Demo Mode Toggle Button */}
          <button 
            onClick={toggleDemoMode}
            className={`relative overflow-visible group flex items-center justify-center py-2.5 rounded-xl border transition-all duration-300 font-bold text-sm w-full shrink-0 ${
              demoActive 
                ? 'bg-rose-50 border-rose-200 text-rose-600 shadow-[0_0_15px_rgba(244,63,94,0.1)] hover:bg-rose-100' 
                : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-slate-900 hover:border-slate-300 shadow-sm'
            } ${isCollapsed ? 'px-0' : 'px-4'}`}
          >
            {demoActive ? (
              <div className="flex items-center justify-center w-full">
                <Square className={`w-4 h-4 fill-rose-500/20 shrink-0 ${!isCollapsed && 'mr-2'}`} />
                <AnimatePresence>
                  {!isCollapsed && (
                    <motion.span 
                      initial={{ opacity: 0, width: 0 }}
                      animate={{ opacity: 1, width: 'auto' }}
                      exit={{ opacity: 0, width: 0 }}
                      className="shrink-0 overflow-hidden"
                    >
                      Halt Demo
                    </motion.span>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <div className="flex items-center justify-center w-full">
                <Play className={`w-4 h-4 shrink-0 ${!isCollapsed && 'mr-2'}`} />
                <AnimatePresence>
                  {!isCollapsed && (
                    <motion.span 
                      initial={{ opacity: 0, width: 0 }}
                      animate={{ opacity: 1, width: 'auto' }}
                      exit={{ opacity: 0, width: 0 }}
                      className="shrink-0 overflow-hidden"
                    >
                      Start Simulation
                    </motion.span>
                  )}
                </AnimatePresence>
              </div>
            )}
            
            {/* Tooltip for collapsed demo button */}
            {isCollapsed && (
              <div className="absolute left-full ml-5 px-3 py-1.5 bg-slate-800 text-white text-xs font-bold rounded-md opacity-0 pointer-events-none group-hover:opacity-100 group-hover:translate-x-1 transition-all z-50 whitespace-nowrap shadow-[0_4px_12px_rgba(0,0,0,0.1)]">
                {demoActive ? 'Halt Demo' : 'Start Simulation'}
                <div className="absolute top-1/2 -left-1 -translate-y-1/2 w-2 h-2 bg-slate-800 rotate-45 border-l border-b border-transparent"></div>
              </div>
            )}
          </button>

        </div>

      </motion.div>

      {/* Main Content Pane */}
      <div className="flex-1 flex flex-col min-w-0 bg-[#F9FAFB] relative overflow-y-auto h-screen scrollbar-hide">
        {children}
      </div>

    </div>
  );
}
