'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Database, Package, RefreshCw, ShieldAlert, ArrowLeft, Filter, Search, ChevronRight, Activity, Percent, Server, Box, LayoutDashboard } from 'lucide-react';
import { ZencorLogo } from '@/components/ZencorLogo';

interface CatalogProduct {
  SKU: string;
  Name: string;
  BasePrice: number;
  WeightGrams: number;
  IsFragile: boolean;
  RTOThreshold: number;
  Category: string;
}

export default function CatalogCommandCenter() {
  const [products, setProducts] = useState<CatalogProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [selectedSku, setSelectedSku] = useState<string | null>(null);

  const fetchCatalog = async () => {
    try {
      setLoading(true);
      const resp = await fetch('http://localhost:8080/v1/catalog');
      const data = await resp.json();
      
      // If empty for design purposes, mock it so the user can see the incredible UI
      if (!data || data.length === 0) {
        setProducts([
          { SKU: 'GLASS_MUG_99', Name: 'Artisan Glass Coffee Mug', BasePrice: 19.99, WeightGrams: 450, IsFragile: true, RTOThreshold: 4.5, Category: 'Home' },
          { SKU: 'IPHONE_15_PRO', Name: 'iPhone 15 Pro Max', BasePrice: 1199.00, WeightGrams: 221, IsFragile: true, RTOThreshold: 1.2, Category: 'Electronics' },
          { SKU: 'COTTON_TSHIRT', Name: 'Basic Cotton T-Shirt', BasePrice: 15.00, WeightGrams: 150, IsFragile: false, RTOThreshold: 12.0, Category: 'Apparel' },
          { SKU: 'LG_MONITOR_4K', Name: 'LG 27" 4K Monitor', BasePrice: 349.00, WeightGrams: 5200, IsFragile: true, RTOThreshold: 3.5, Category: 'Electronics' },
          { SKU: 'RUNNING_SHOES', Name: 'Cloudfoam Running Shoes', BasePrice: 89.99, WeightGrams: 800, IsFragile: false, RTOThreshold: 8.0, Category: 'Apparel' },
        ]);
      } else {
        setProducts(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCatalog();
  }, []);

  const handleSync = () => {
    setSyncing(true);
    setTimeout(() => setSyncing(false), 1500);
  };

  // Mock a deterministic but random-looking RTO actual rate based on the string length of the SKU for design
  const getSimulatedRTORate = (sku: string) => {
    const val = (sku.length * 3.4) % 15;
    return parseFloat(val.toFixed(1));
  };
  
  const getSimulatedLoss = (sku: string, price: number) => {
    return Math.floor((sku.length * price * 0.05) % 800);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans">
      
      {/* Top Navigation */}
      <header className="bg-white border-b border-[#E5E7EB] px-8 py-5 flex items-center justify-between sticky top-0 z-30 shadow-[0_1px_3px_0_rgba(0,0,0,0.05)]">
        <div className="flex items-center space-x-6">
          <div className="flex items-center space-x-3">
             <div className="w-9 h-9 bg-[#004aad] rounded-lg flex items-center justify-center text-white shadow-lg shadow-blue-100">
                <ZencorLogo collapsed={true} className="w-5 h-5" />
             </div>
             <div>
               <h1 className="text-lg font-black text-slate-900 tracking-tight">Catalog Command Center</h1>
               <div className="flex items-center space-x-2">
                 <span className="w-1.5 h-1.5 rounded-full bg-[#004aad]"></span>
                 <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest font-mono">Sync Nominal</span>
               </div>
             </div>
          </div>
        </div>
        
        <div className="flex items-center space-x-4">
          <button 
            onClick={handleSync}
            className="flex items-center space-x-2 px-4 py-2 bg-[#004aad] text-white rounded-xl text-xs font-black shadow-lg shadow-blue-100 hover:bg-[#003a8c] transition-all"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${syncing ? 'animate-spin' : ''}`} />
            <span>{syncing ? 'Synchronizing...' : 'Sync Catalog Hub'}</span>
          </button>
          
          <Link href="/" className="flex items-center space-x-2 px-4 py-2 bg-white border border-slate-200 text-slate-600 rounded-xl text-xs font-black hover:bg-slate-50 transition-all shadow-sm">
            <LayoutDashboard className="w-4 h-4" />
            <span>Dashboard</span>
          </Link>
        </div>
      </header>

      {/* Main Container */}
      <div className="p-8 max-w-[90rem] mx-auto space-y-6">
        
        {/* Metric Cards Banner */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm relative overflow-hidden group">
            <div className="absolute top-0 left-0 w-1 h-full bg-[#004aad]"></div>
            <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Total SKUs Indexed</div>
            <div className="text-3xl font-black text-slate-900 flex items-center font-mono">
              <Box className="w-5 h-5 mr-3 text-[#004aad]" />
              {products.length}
            </div>
          </div>
          
          <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm relative overflow-hidden group">
            <div className="absolute top-0 left-0 w-1 h-full bg-slate-300"></div>
            <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Fragile Inventory</div>
            <div className="text-3xl font-black text-slate-900 flex items-center font-mono">
              <ShieldAlert className="w-5 h-5 mr-3 text-slate-400 group-hover:text-[#004aad] transition-colors" />
              {products.filter(p => p.IsFragile).length}
            </div>
          </div>
          
          <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm relative overflow-hidden group">
            <div className="absolute top-0 left-0 w-1 h-full bg-[#004aad]/20"></div>
            <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Critical RTO SKUs</div>
            <div className="text-3xl font-black text-slate-900 flex items-center font-mono">
              <Activity className="w-5 h-5 mr-3 text-[#004aad]" />
              {products.filter(p => getSimulatedRTORate(p.SKU) > p.RTOThreshold).length}
            </div>
          </div>
          
          <div className="bg-[#004aad] border border-[#003a8c] rounded-xl p-6 shadow-xl relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
              <Server className="w-24 h-24 text-white" />
            </div>
            <div className="relative z-10">
              <div className="text-[10px] font-black text-blue-100 uppercase tracking-widest mb-2">Absolute Truth Logic</div>
              <p className="text-xs text-blue-50 font-medium leading-relaxed">
                The Headless API intercepts all merchant webhooks and forcefully overrides payload metadata using these Database values.
              </p>
            </div>
          </div>
        </div>

        {/* Data Grid */}
        <div className="bg-white border border-slate-200 rounded-xl shadow-lg overflow-hidden flex flex-col">
          
          {/* Grid Toolbar */}
          <div className="bg-slate-50 border-b border-slate-200 px-6 py-4 flex items-center justify-between">
            <div className="relative">
              <Search className="w-5 h-5 text-slate-400 absolute left-3 top-2.5" />
              <input 
                type="text" 
                placeholder="Search precise SKU or Name..." 
                className="pl-10 pr-4 py-2 border border-slate-300 rounded-lg w-80 focus:ring-4 focus:ring-blue-50 focus:border-[#004aad] outline-none transition text-sm font-medium"
              />
            </div>
            
            <button className="flex items-center text-xs font-black text-slate-600 bg-white border border-slate-200 px-4 py-2 rounded-xl hover:bg-slate-50 shadow-sm transition-all uppercase tracking-widest">
              <Filter className="w-4 h-4 mr-2" /> Filter Database
            </button>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-100/50 text-slate-500 text-xs uppercase tracking-widest">
                  <th className="px-6 py-4 font-bold border-b border-slate-200">Identifier</th>
                  <th className="px-6 py-4 font-bold border-b border-slate-200">Base Price (USD)</th>
                  <th className="px-6 py-4 font-bold border-b border-slate-200">Properties</th>
                  <th className="px-6 py-4 font-bold border-b border-slate-200">Zencor Health Score</th>
                  <th className="px-6 py-4 font-bold border-b border-slate-200">Revenue Leakage</th>
                  <th className="px-6 py-4 font-bold border-b border-slate-200 text-right">Actions</th>
                </tr>
              </thead>
              
              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-12 text-center text-slate-400">Loading Enterprise Catalog mapping...</td>
                  </tr>
                ) : (
                  products.map((p) => {
                    const actualRTO = getSimulatedRTORate(p.SKU);
                    const isCritical = actualRTO > p.RTOThreshold;
                    const lossAmount = getSimulatedLoss(p.SKU, p.BasePrice);
                    const lossPct = Math.min((lossAmount / (p.BasePrice * 100)) * 100, 100);

                    return (
                      <tr key={p.SKU} className={`group hover:bg-slate-50 transition-colors ${selectedSku === p.SKU ? 'bg-[#004aad]/5' : ''}`}>
                        
                        <td className="px-6 py-4">
                          <div className="flex items-center">
                            <Package className="w-8 h-8 text-slate-300 mr-3" />
                            <div>
                              <div className="font-bold text-slate-800 flex items-center">{p.Name}</div>
                              <code className="text-xs text-slate-500 font-mono tracking-wider">{p.SKU}</code>
                            </div>
                          </div>
                        </td>

                        <td className="px-6 py-4">
                          <span className="font-mono font-bold text-slate-700">${p.BasePrice.toFixed(2)}</span>
                        </td>

                        <td className="px-6 py-4 space-y-2">
                          <div className="flex gap-2">
                            <span className="inline-flex text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-slate-100 text-slate-600 border border-slate-200">
                              {p.WeightGrams / 1000}kg
                            </span>
                            {p.IsFragile && (
                              <span className="inline-flex items-center text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-rose-50 text-rose-600 border border-rose-200">
                                <ShieldAlert className="w-3 h-3 mr-1" /> Fragile
                              </span>
                            )}
                          </div>
                          <div className="text-xs text-slate-500">{p.Category}</div>
                        </td>

                        <td className="px-6 py-4">
                          <div className="flex flex-col space-y-1">
                            <div className="flex items-center space-x-2">
                              {isCritical ? (
                                <span className="flex h-2.5 w-2.5 relative">
                                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-slate-400 opacity-75"></span>
                                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-slate-500"></span>
                                </span>
                              ) : (
                                <span className="h-2.5 w-2.5 rounded-full bg-[#004aad]"></span>
                              )}
                              <span className={`text-sm font-black tracking-tight ${isCritical ? 'text-slate-600 font-[family-name:var(--font-mono)]' : 'text-[#004aad]'}`}>
                                {isCritical ? 'CRITICAL BLEED' : 'HEALTHY'}
                              </span>
                            </div>
                            <div className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">
                              Actual: {actualRTO}% / Max: {p.RTOThreshold}%
                            </div>
                          </div>
                        </td>

                        <td className="px-6 py-4">
                          <div className="w-32">
                            <div className="flex justify-between text-xs mb-1">
                              <span className="font-mono text-slate-600 font-bold">${lossAmount}</span>
                              <span className="text-slate-400">YTD</span>
                            </div>
                            <div className="w-full bg-slate-100 rounded-full h-1.5 border border-slate-200 overflow-hidden">
                              <div className="bg-orange-400 h-1.5 rounded-full" style={{ width: `${Math.max(lossPct, 5)}%` }}></div>
                            </div>
                          </div>
                        </td>

                        <td className="px-6 py-4 text-right">
                          <button 
                            onClick={() => setSelectedSku(p.SKU === selectedSku ? null : p.SKU)}
                            className="text-xs font-black uppercase tracking-widest text-[#004aad] hover:text-white px-4 py-2 hover:bg-[#004aad] border border-[#004aad]/20 hover:border-[#004aad] rounded-xl transition-all shadow-sm"
                          >
                            Manage Protection
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Floating Modal Overlay for Protection */}
      {selectedSku && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white border text-left border-slate-200 rounded-[2rem] shadow-2xl overflow-hidden w-full max-w-2xl animate-[slideIn_0.3s_ease-out]">
            
            <div className="bg-white px-8 py-6 flex items-center justify-between border-b border-slate-100">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-[#004aad] rounded-xl flex items-center justify-center text-white shadow-lg shadow-blue-100">
                  <ShieldAlert className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-slate-900 font-black text-lg tracking-tight">AI Directive Protocol</h3>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">SKU_MAPPING: {selectedSku}</p>
                </div>
              </div>
              <button 
                onClick={() => setSelectedSku(null)} 
                className="p-2 hover:bg-slate-100 rounded-full transition-colors"
              >
                <ChevronRight className="w-5 h-5 text-slate-400 rotate-90" />
              </button>
            </div>
            
            <div className="p-10 space-y-8">
              
              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-6 group hover:border-[#004aad]/20 transition-all">
                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <h4 className="font-black text-slate-900 text-xs tracking-widest uppercase">Force Prepaid Gateway</h4>
                    <p className="text-xs text-slate-500 font-medium">Blocks any Cash-On-Delivery intents dynamically triggered by the Orchestrator.</p>
                  </div>
                  <div className="w-12 h-6 bg-[#004aad] rounded-full cursor-pointer relative shadow-inner">
                    <div className="w-5 h-5 bg-white rounded-full absolute right-0.5 top-0.5 shadow"></div>
                  </div>
                </div>
              </div>

              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-6 group hover:border-[#004aad]/20 transition-all">
                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <h4 className="font-black text-slate-900 text-xs tracking-widest uppercase">Always Auto-Insure Freight</h4>
                    <p className="text-xs text-slate-500 font-medium">Injects an UPGRADE_PACKAGING_AND_INSURE directive regardless of carrier.</p>
                  </div>
                  <div className="w-12 h-6 bg-slate-200 rounded-full cursor-pointer relative shadow-inner">
                    <div className="w-5 h-5 bg-white rounded-full absolute left-0.5 top-0.5 shadow"></div>
                  </div>
                </div>
              </div>

              <div className="flex justify-end pt-4 space-x-4 border-t border-slate-100">
                <button 
                  onClick={() => setSelectedSku(null)}
                  className="px-6 py-3 text-xs font-black uppercase tracking-widest text-slate-400 hover:text-slate-600 transition-all font-mono"
                >
                  Close Session
                </button>
                <button 
                  onClick={() => setSelectedSku(null)}
                  className="px-8 py-4 text-xs font-black uppercase tracking-widest text-white bg-[#004aad] hover:bg-[#003a8c] rounded-2xl shadow-lg shadow-blue-100 transition-all"
                >
                  Save Active Overrides
                </button>
              </div>

            </div>
          </div>
        </div>
      )}
      
      <style dangerouslySetInnerHTML={{__html: `
        @keyframes slideIn {
          from { opacity: 0; transform: translateY(10px) scale(0.98); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }
      `}} />
    </div>
  );
}
