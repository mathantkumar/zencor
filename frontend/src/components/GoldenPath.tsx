'use client';

import { useEffect, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Server, BrainCircuit, CreditCard, XCircle, CheckCircle2, Zap } from 'lucide-react';

interface GoldenPathProps {
  latestDecision?: {
    id: string;
    isBlock: boolean;
  };
}

export function GoldenPath({ latestDecision }: GoldenPathProps) {
  const [pulses, setPulses] = useState<Array<{ id: string; isBlock: boolean }>>([]);
  const [aiFlash, setAiFlash] = useState<'idle' | 'block' | 'allow'>('idle');

  useEffect(() => {
    if (latestDecision) {
      setPulses((prev) => [...prev, latestDecision].slice(-6));
      setAiFlash(latestDecision.isBlock ? 'block' : 'allow');
      const timer = setTimeout(() => setAiFlash('idle'), 600);
      return () => clearTimeout(timer);
    }
  }, [latestDecision]);

  const removePulse = useCallback((id: string) => {
    setPulses((p) => p.filter(x => x.id !== id));
  }, []);

  return (
    <div className="relative w-full h-full bg-white border border-[#E2E8F0] rounded-xl shadow-[0_4px_24px_rgba(0,0,0,0.02)] overflow-hidden flex flex-col">
      
      {/* Top accent line */}
      <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-[#7C3AED]/30 to-transparent"></div>
      
      {/* Card Header */}
      <div className="p-5 border-b border-[#E2E8F0] bg-slate-50/50 flex items-center justify-between shrink-0">
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-white rounded-lg shadow-sm border border-[#E2E8F0]">
            <Zap className="w-4 h-4 text-[#7C3AED]" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-slate-800 uppercase tracking-wide">The Golden Path</h2>
            <p className="text-[10px] font-medium text-slate-400 uppercase tracking-widest mt-0.5">T-Zero Packet Flow Analytics</p>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          <span className="flex h-2 w-2 relative">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-purple-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-[#7C3AED]"></span>
          </span>
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest font-[family-name:var(--font-mono)]">LIVE</span>
        </div>
      </div>

      {/* Flow Diagram Area */}
      <div className="flex-1 flex items-center justify-center px-10 py-8 relative min-h-[10rem]">
        
        {/* Track / Pathway Background */}
        <div className="absolute left-[12%] right-[12%] top-1/2 -translate-y-1/2 h-[2px]">
          <div className="w-full h-full bg-slate-100 rounded-full relative overflow-hidden">
            <div className="w-full h-full bg-[repeating-linear-gradient(90deg,transparent,transparent_8px,#CBD5E1_8px,#CBD5E1_14px)] opacity-40"></div>
          </div>
          {/* Direction Arrows */}
          <div className="absolute top-1/2 left-[30%] -translate-y-1/2 w-0 h-0 border-l-[5px] border-l-slate-200 border-t-[3px] border-t-transparent border-b-[3px] border-b-transparent"></div>
          <div className="absolute top-1/2 left-[60%] -translate-y-1/2 w-0 h-0 border-l-[5px] border-l-slate-200 border-t-[3px] border-t-transparent border-b-[3px] border-b-transparent"></div>
          <div className="absolute top-1/2 left-[80%] -translate-y-1/2 w-0 h-0 border-l-[5px] border-l-slate-200 border-t-[3px] border-t-transparent border-b-[3px] border-b-transparent"></div>
        </div>

        {/* 4-Node Layout */}
        <div className="flex items-center justify-between w-full relative z-10">
          
          {/* Node 1: Ingest */}
          <div className="flex flex-col items-center">
            <div className="w-14 h-14 rounded-xl bg-white border border-[#E2E8F0] shadow-[0_2px_8px_rgba(0,0,0,0.04)] flex items-center justify-center hover:shadow-md transition-shadow">
              <Server className="w-6 h-6 text-slate-700" />
            </div>
            <span className="mt-3 text-[9px] font-bold text-slate-500 uppercase tracking-widest text-center font-[family-name:var(--font-mono)]">Ingest</span>
          </div>

          {/* Node 2: zencor AI */}
          <div className="flex flex-col items-center">
            <div className={`w-[4.5rem] h-[4.5rem] rounded-xl border flex items-center justify-center relative transition-all duration-300 ${
              aiFlash === 'block' 
                ? 'bg-red-950 border-red-500/60 shadow-[0_0_30px_rgba(239,68,68,0.4)]' 
                : aiFlash === 'allow'
                  ? 'bg-slate-900 border-emerald-500/40 shadow-[0_0_25px_rgba(16,185,129,0.3)]'
                  : 'bg-slate-900 border-purple-500/30 shadow-[0_0_20px_rgba(124,58,237,0.15)]'
            }`}>
              <div className={`absolute inset-0 rounded-xl transition-colors duration-300 ${
                aiFlash === 'block' ? 'bg-red-500/10' : 'bg-purple-500/5'
              } animate-pulse`}></div>
              <div className="absolute inset-2 border border-purple-500/15 rounded-lg" style={{ borderStyle: 'dashed' }}></div>
              <BrainCircuit className={`w-7 h-7 transition-colors duration-300 ${
                aiFlash === 'block' ? 'text-red-400' : 'text-purple-400'
              }`} />
            </div>
            <span className="mt-3 text-[9px] font-bold text-[#7C3AED] uppercase tracking-widest text-center font-[family-name:var(--font-mono)]">zencor AI</span>
          </div>

          {/* Node 3: Decision Hub */}
          <div className="flex flex-col items-center">
            <div className="w-14 h-14 rounded-xl bg-white border border-[#E2E8F0] shadow-[0_2px_8px_rgba(0,0,0,0.04)] flex items-center justify-center hover:shadow-md transition-shadow">
              <Zap className="w-6 h-6 text-amber-500" />
            </div>
            <span className="mt-3 text-[9px] font-bold text-slate-500 uppercase tracking-widest text-center font-[family-name:var(--font-mono)]">Decision</span>
          </div>

          {/* Node 4: Gateway / Courier */}
          <div className="flex flex-col items-center">
            <div className="w-14 h-14 rounded-xl bg-white border border-[#E2E8F0] shadow-[0_2px_8px_rgba(0,0,0,0.04)] flex items-center justify-center hover:shadow-md transition-shadow">
              <CreditCard className="w-6 h-6 text-slate-700" />
            </div>
            <span className="mt-3 text-[9px] font-bold text-slate-500 uppercase tracking-widest text-center font-[family-name:var(--font-mono)]">Gateway</span>
          </div>
        </div>

        {/* Pulses Overlay */}
        <AnimatePresence>
          {pulses.map((pulse) => (
            <PulseAnimation 
              key={pulse.id} 
              isBlock={pulse.isBlock} 
              onComplete={() => removePulse(pulse.id)} 
            />
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}

function PulseAnimation({ isBlock, onComplete }: { isBlock: boolean; onComplete: () => void }) {
  // BLOCK: Travels to AI node (38%), flashes red, dissolves
  // ALLOW: Travels through AI -> Decision -> Gateway (12% -> 88%)
  return (
    <motion.div
      initial={{ left: '12%', opacity: 0, scale: 0 }}
      animate={
        isBlock
          ? {
              left: ['12%', '40%', '42%'],
              opacity: [0, 1, 0],
              scale: [0, 1.3, 2],
              backgroundColor: ['#A78BFA', '#EF4444', '#EF4444'],
              boxShadow: [
                '0 0 12px rgba(124,58,237,0.6)',
                '0 0 35px rgba(239,68,68,0.9)',
                '0 0 0px rgba(239,68,68,0)'
              ]
            }
          : {
              left: ['12%', '40%', '62%', '88%'],
              opacity: [0, 1, 1, 0],
              scale: [0, 1.1, 1.1, 0],
              backgroundColor: ['#A78BFA', '#10B981', '#10B981', '#10B981'],
              boxShadow: [
                '0 0 12px rgba(124,58,237,0.6)',
                '0 0 20px rgba(16,185,129,0.6)',
                '0 0 20px rgba(16,185,129,0.6)',
                '0 0 0px rgba(16,185,129,0)'
              ]
            }
      }
      transition={{ 
        duration: isBlock ? 0.65 : 1.3, 
        ease: isBlock ? "easeOut" : "easeInOut",
        times: isBlock ? [0, 0.8, 1] : [0, 0.35, 0.65, 1]
      }}
      onAnimationComplete={onComplete}
      className="absolute top-1/2 -translate-y-1/2 w-3.5 h-3.5 rounded-full z-20 pointer-events-none"
    >
      {isBlock && (
        <motion.div
           initial={{ opacity: 0, scale: 0.5 }}
           animate={{ opacity: [0, 1, 0], scale: [0.5, 1.8, 2.5] }}
           transition={{ delay: 0.5, duration: 0.2 }}
           className="absolute inset-0 flex items-center justify-center"
        >
          <XCircle className="w-8 h-8 text-red-500 drop-shadow-[0_0_8px_rgba(239,68,68,0.8)] bg-white rounded-full" />
        </motion.div>
      )}
      {!isBlock && (
        <motion.div
           initial={{ opacity: 0, scale: 0.5 }}
           animate={{ opacity: [0, 1], scale: [0.5, 1.5] }}
           transition={{ delay: 1.15, duration: 0.15 }}
           className="absolute inset-0 flex items-center justify-center"
        >
          <CheckCircle2 className="w-7 h-7 text-[#10B981] drop-shadow-[0_0_6px_rgba(16,185,129,0.5)] bg-white rounded-full" />
        </motion.div>
      )}
    </motion.div>
  );
}
