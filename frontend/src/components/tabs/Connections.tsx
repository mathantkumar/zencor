'use client';

import React, { useState } from 'react';
import {
  CreditCard, Truck, ShoppingBag, CheckCircle2,
  ChevronRight, Search, Plus, Zap, Filter, 
  ShieldCheck, Globe, Clock
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { ConnectionWizard } from '../ConnectionWizard';

const MARKETPLACE_PROVIDERS = [
  { id: 'stripe', name: 'Stripe', type: 'Payments', icon: CreditCard, color: 'bg-indigo-600', status: 'Connected', lastSync: '2m ago' },
  { id: 'razorpay', name: 'Razorpay', type: 'Payments', icon: CreditCard, color: 'bg-blue-600', status: 'Connected', lastSync: '14m ago' },
  { id: 'cashfree', name: 'Cashfree', type: 'Payments', icon: CreditCard, color: 'bg-sky-600', status: 'Not Connected', lastSync: '--' },
  { id: 'shiprocket', name: 'Shiprocket', type: 'Logistics', icon: Truck, color: 'bg-purple-600', status: 'Connected', lastSync: '5m ago' },
  { id: 'delhivery', name: 'Delhivery', type: 'Logistics', icon: Truck, color: 'bg-red-600', status: 'Not Connected', lastSync: '--' },
  { id: 'shopify', name: 'Shopify', type: 'Platform', icon: ShoppingBag, color: 'bg-emerald-600', status: 'Not Connected', lastSync: '--' },
  { id: 'adyen', name: 'Adyen', type: 'Payments', icon: CreditCard, color: 'bg-slate-900', status: 'Not Connected', lastSync: '--' },
  { id: 'dtdc', name: 'DTDC', type: 'Logistics', icon: Truck, color: 'bg-blue-800', status: 'Not Connected', lastSync: '--' },
];

export function Connections() {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [selectedProvider, setSelectedProvider] = useState<any>(null);
  const [wizardOpen, setWizardOpen] = useState(false);

  const filtered = MARKETPLACE_PROVIDERS.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(search.toLowerCase());
    const matchesFilter = filter === "All" || p.type === filter;
    return matchesSearch && matchesFilter;
  });

  const handleOpenWizard = (p: any) => {
    setSelectedProvider(p);
    setWizardOpen(true);
  };

  return (
    <div className="space-y-8">
      {/* Marketplace Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-1">
          <h2 className="text-3xl font-black text-slate-900 tracking-tighter">Marketplace Hub</h2>
          <p className="text-sm font-medium text-slate-400 max-w-md leading-relaxed italic">
            Search and integrate institutional-grade payment and logistics pipelines into the Zencor active-control plane.
          </p>
        </div>
        <div className="flex items-center space-x-3 bg-[#004aad]/5 border border-[#004aad]/10 p-2 rounded-2xl">
           <Zap className="w-4 h-4 text-[#004aad]" />
           <span className="text-xs font-black text-[#004aad] uppercase tracking-widest italic pr-2">2 Active Handshakes</span>
        </div>
      </div>

      {/* Search & Filter Bar */}
      <div className="flex flex-col md:flex-row gap-4">
        <div className="flex-1 relative group">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-hover:text-[#004aad] transition-colors" />
          <input 
            type="text"
            placeholder="Search providers (Stripe, Shiprocket...)"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-11 pr-4 py-4 bg-white border border-slate-200 rounded-2xl text-sm font-bold focus:outline-none focus:ring-4 focus:ring-blue-50 focus:border-[#004aad] transition-all"
          />
        </div>
        <div className="flex items-center space-x-2 bg-white border border-slate-200 rounded-2xl p-2 shrink-0">
          {["All", "Payments", "Logistics", "Platform"].map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${
                filter === f ? 'bg-slate-900 text-white shadow-lg' : 'text-slate-400 hover:bg-slate-50'
              }`}
            >
              {f}
            </button>
          ))}
        </div>
        <button className="bg-white border border-slate-200 p-4 rounded-2xl hover:bg-slate-50 text-slate-400 transition-all">
          <Filter className="w-4 h-4" />
        </button>
      </div>

      {/* Searchable Marketplace Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        <AnimatePresence>
          {filtered.map((p, i) => (
            <motion.div
              layout
              key={p.id}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ delay: i * 0.05 }}
              className="group relative bg-white border border-slate-200 rounded-2xl p-5 shadow-sm hover:shadow-xl hover:translate-y-[-4px] transition-all cursor-pointer overflow-hidden"
              onClick={() => handleOpenWizard(p)}
            >
              {/* Dynamic Logo Background Glow */}
              <div className={`absolute top-0 right-0 w-20 h-20 opacity-5 -translate-y-10 translate-x-10 rounded-full ${p.color}`}></div>

              <div className="flex justify-between items-start mb-6">
                <div className={`p-3 rounded-xl ${p.color} text-white shadow-lg shadow-${p.color.split('-')[1]}-100 transition-transform group-hover:scale-110`}>
                  <p.icon className="w-5 h-5" />
                </div>
                <div className="flex flex-col items-end">
                   {p.status === 'Connected' ? (
                     <div className="flex items-center space-x-1 py-1 px-2.5 bg-emerald-50 border border-emerald-100 rounded-full">
                        <ShieldCheck className="w-3 h-3 text-[#10B981]" />
                        <span className="text-[9px] font-black text-[#10B981] uppercase tracking-widest">Verified</span>
                     </div>
                   ) : (
                     <div className="flex items-center space-x-1 py-1 px-2.5 bg-slate-50 border border-slate-100 rounded-full opacity-60">
                        <Globe className="w-3 h-3 text-slate-400" />
                        <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Available</span>
                     </div>
                   )}
                </div>
              </div>

              <h3 className="text-base font-black text-slate-900 tracking-tight">{p.name}</h3>
              <div className="flex items-center mt-1 space-x-2">
                 <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{p.type} Integration</span>
                 {p.status === 'Connected' && (
                   <div className="flex items-center text-[9px] font-bold text-slate-300">
                      <Clock className="w-2.5 h-2.5 mr-1" /> {p.lastSync}
                   </div>
                 )}
              </div>

              <div className="mt-6 flex items-center justify-between">
                <button className={`p-2 rounded-lg transition-all ${
                  p.status === 'Connected' ? 'bg-slate-50 text-slate-400' : 'bg-slate-900 text-white shadow-lg hover:shadow-black/20'
                }`}>
                  {p.status === 'Connected' ? <Plus className="w-4 h-4 rotate-45" /> : <ChevronRight className="w-4 h-4" />}
                </button>
                <span className="text-[9px] font-black text-[#004aad] uppercase tracking-[2px] opacity-0 group-hover:opacity-100 transition-opacity">
                  Active Link
                </span>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {/* Request New Provider Card */}
        <motion.div 
          layout
          className="group relative bg-[#F9FAFB] border-2 border-dashed border-slate-200 rounded-2xl p-5 flex flex-col items-center justify-center text-center hover:border-[#004aad] transition-all cursor-pointer"
        >
          <div className="w-12 h-12 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-slate-400 mb-4 shadow-sm group-hover:bg-[#004aad] group-hover:text-white transition-all">
             <Plus className="w-6 h-6" />
          </div>
          <h4 className="text-sm font-black text-slate-900 tracking-tighter">Request Integration</h4>
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Platform not listed?</span>
        </motion.div>
      </div>

      <ConnectionWizard 
        isOpen={wizardOpen} 
        onClose={() => setWizardOpen(false)} 
        selectedProvider={selectedProvider} 
      />
    </div>
  );
}
