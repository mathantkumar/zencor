'use client';

import React, { useState } from 'react';
import { 
  CreditCard, Truck, ShoppingBag, CheckCircle2, 
  ChevronRight, Plus, Filter, Search, 
  ArrowUpRight, LifeBuoy, Zap
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { ZencorLogo } from '@/components/ZencorLogo';
import { ConnectionWizard } from '@/components/ConnectionWizard';

const CATEGORIES = ['All', 'Payments', 'Logistics', 'Platform'];

const PROVIDERS = [
  { id: 'stripe', name: 'Stripe', category: 'Payments', type: 'Gateway', icon: CreditCard, color: 'bg-indigo-600', status: 'Healthy', description: 'Global payments and treasury infrastructure.' },
  { id: 'razorpay', name: 'Razorpay', category: 'Payments', type: 'Gateway', icon: CreditCard, color: 'bg-blue-600', status: 'Healthy', description: 'Institutional-grade processing for digital India.' },
  { id: 'cashfree', name: 'Cashfree', category: 'Payments', type: 'Payouts', icon: Zap, color: 'bg-sky-500', status: 'Inactive', description: 'Automated bank transfers and bulk payout orchestration.' },
  { id: 'shiprocket', name: 'Shiprocket', category: 'Logistics', type: 'Aggregator', icon: Truck, color: 'bg-purple-600', status: 'Healthy', description: 'Multi-carrier logistics and RTO risk management.' },
  { id: 'delhivery', name: 'Delhivery', category: 'Logistics', type: 'Courier', icon: Truck, color: 'bg-red-600', status: 'Degraded', description: 'Institutional courier and express delivery network.' },
  { id: 'shopify', name: 'Shopify', category: 'Platform', type: 'Storefront', icon: ShoppingBag, color: 'bg-emerald-600', status: 'Inactive', description: 'Direct catalog sync and order lifecycle tracking.' },
];

export default function ConnectionsMarketplace() {
  const [activeCategory, setActiveCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedProvider, setSelectedProvider] = useState<any>(null);
  const [isWizardOpen, setIsWizardOpen] = useState(false);

  const handleCustomConnect = () => {
    setSelectedProvider({
      id: 'custom',
      name: 'Custom Endpoint',
      type: 'Private',
      icon: Zap,
      color: 'bg-slate-900',
    });
    setIsWizardOpen(true);
  };

  const filteredProviders = PROVIDERS.filter(p => {
    const matchesCategory = activeCategory === 'All' || p.category === activeCategory;
    const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Healthy': return 'bg-emerald-500';
      case 'Degraded': return 'bg-amber-500';
      case 'Inactive': return 'bg-slate-300';
      default: return 'bg-slate-300';
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col font-sans">
      {/* Marketplace Header */}
      <header className="bg-white border-b border-slate-200 px-8 py-6 sticky top-0 z-40 shadow-sm">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-4">
             <div className="w-10 h-10 bg-[#004aad] rounded-xl flex items-center justify-center text-white shadow-lg shadow-blue-200">
                <ZencorLogo collapsed={true} className="w-6 h-6" />
             </div>
             <div>
                <h1 className="text-xl font-black text-slate-900 tracking-tight">Infrastructure Marketplace</h1>
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-0.5">Packet Orchestration Core</p>
             </div>
          </div>

          <div className="flex items-center space-x-3">
             <button className="flex items-center space-x-2 px-4 py-2 bg-white border border-slate-200 rounded-xl text-xs font-black text-slate-600 hover:bg-slate-50 transition-all">
                <LifeBuoy className="w-4 h-4 text-[#004aad]" />
                <span>Request Provider</span>
             </button>
             <button 
                onClick={handleCustomConnect}
                className="flex items-center space-x-2 px-4 py-2 bg-[#004aad] text-white rounded-xl text-xs font-black shadow-lg shadow-blue-100 hover:bg-[#003a8c] transition-all"
              >
                <Plus className="w-4 h-4" />
                <span>Custom Endpoint</span>
             </button>
          </div>
        </div>
      </header>

      {/* Control Bar */}
      <section className="bg-white border-b border-slate-200 px-8 py-4 sticky top-[89px] z-30">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-4">
           <div className="flex bg-slate-100 p-1 rounded-xl w-fit">
              {CATEGORIES.map(cat => (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className={`px-6 py-2 rounded-lg text-xs font-black transition-all ${
                    activeCategory === cat ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-400 hover:text-slate-600'
                  }`}
                >
                  {cat}
                </button>
              ))}
           </div>

           <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input 
                type="text"
                placeholder="Search integrations..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-11 pr-6 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold outline-none focus:ring-4 focus:ring-blue-50 focus:border-[#004aad] transition-all w-full md:w-80"
              />
           </div>
        </div>
      </section>

      {/* Integration Grid */}
      <main className="flex-1 p-8 overflow-auto">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredProviders.map((p) => (
              <motion.div
                key={p.id}
                layout
                whileHover={{ y: -4, transition: { duration: 0.2 } }}
                className="bg-white border border-slate-200 rounded-3xl p-8 hover:shadow-xl hover:shadow-blue-50 transition-all cursor-pointer group flex flex-col relative"
                onClick={() => {
                  setSelectedProvider(p);
                  setIsWizardOpen(true);
                }}
              >
                {/* Health Pulse Indicator */}
                <div className="absolute top-8 right-8 flex flex-col items-end">
                   <div className="relative flex items-center justify-center">
                      <div className={`absolute w-3 h-3 rounded-full animate-ping opacity-25 ${getStatusColor(p.status)}`}></div>
                      <div className={`relative w-2 h-2 rounded-full ${getStatusColor(p.status)}`}></div>
                   </div>
                   <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest mt-2">{p.status}</span>
                </div>

                <div className={`w-14 h-14 rounded-2xl ${p.color} text-white flex items-center justify-center mb-6 shadow-lg shadow-slate-100 group-hover:scale-110 transition-transform`}>
                  <p.icon className="w-7 h-7" />
                </div>

                <div className="flex-1">
                   <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1 italic opacity-60">Z-Integrated {p.type}</p>
                   <h3 className="text-xl font-black text-slate-900 tracking-tight mb-2 flex items-center group-hover:text-[#004aad] transition-colors">
                      {p.name}
                   </h3>
                   <p className="text-sm text-slate-500 font-medium leading-relaxed line-clamp-2">
                     {p.description}
                   </p>
                </div>

                <div className="mt-8 pt-6 border-t border-slate-50 flex items-center justify-between">
                   <div className="flex items-center space-x-2">
                      <div className="w-5 h-5 rounded-lg bg-emerald-50 flex items-center justify-center">
                         <CheckCircle2 className="w-3 h-3 text-emerald-500" />
                      </div>
                      <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">v{p.id === 'stripe' ? '3.1' : '1.8'} Ready</span>
                   </div>
                   <div className="flex items-center space-x-1 text-[#004aad] opacity-0 group-hover:opacity-100 translate-x-2 group-hover:translate-x-0 transition-all">
                      <span className="text-xs font-black uppercase tracking-widest">Connect</span>
                      <ArrowUpRight className="w-4 h-4" />
                   </div>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Empty State */}
          {filteredProviders.length === 0 && (
            <div className="py-20 flex flex-col items-center text-center">
               <div className="w-16 h-16 bg-slate-100 rounded-2xl flex items-center justify-center mb-6">
                  <Search className="w-8 h-8 text-slate-300" />
               </div>
               <h3 className="text-xl font-black text-slate-900 tracking-tight">No processing units found</h3>
               <p className="text-slate-500 text-sm mt-1 font-medium italic">Try adjusting your search criteria or request a new integration.</p>
               <button className="mt-8 px-6 py-3 bg-[#004aad] text-white rounded-xl text-xs font-black shadow-lg shadow-blue-100 hover:bg-[#003a8c] transition-all">
                 Request Provider Integration
               </button>
            </div>
          )}
        </div>
      </main>

      {/* Multi-Step Connection Wizard Modal */}
      <AnimatePresence>
        {isWizardOpen && (
          <ConnectionWizard 
            isOpen={isWizardOpen}
            onClose={() => setIsWizardOpen(false)}
            selectedProvider={selectedProvider}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
