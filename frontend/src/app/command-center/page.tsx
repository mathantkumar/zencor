'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { 
  BarChart3, BrainCircuit, CreditCard, Crosshair, Database, 
  MapPin, Package, Shield, Truck, RefreshCw, 
  Users, Wallet, LayoutGrid, ArrowLeft, ArrowUpRight, ArrowDownRight, Zap
} from 'lucide-react';

const SIDEBAR_MODULES = [
  { name: 'Overview', icon: LayoutGrid, active: true },
  { name: 'RTO Prevention', icon: Shield, active: false },
  { name: 'Returns Mgmt', icon: RefreshCw, active: false },
  { name: 'Shipping Intelligence', icon: Truck, active: false },
  { name: 'Payments Orchestration', icon: CreditCard, active: false },
  { name: 'Product Catalog', icon: Database, active: false },
  { name: 'Customer DNA', icon: Users, active: false },
  { name: 'Finance & Recon', icon: Wallet, active: false },
  { name: 'AI Directives', icon: BrainCircuit, active: false },
  { name: 'Marketing Context', icon: Crosshair, active: false },
  { name: 'Geography Heatmap', icon: MapPin, active: false },
  { name: 'Warehouse Ops', icon: Package, active: false },
];

export default function CommandCenter() {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<any>(null);

  useEffect(() => {
    // In production, this would pull from the backend analytics API
    // Simulating API load for the Dashboard components.
    setTimeout(() => {
      setData({
        kpis: {
          revenueLeakage: 38400,
          revenueLeakagePct: 3.2,
          netMargin: 1245000,
          netMarginPct: 15.6,
          aiInterventions: 1420,
          aiSavedAmount: 84000
        },
        pincodes: [
          { pin: '400062', region: 'Mumbai Suburbs', bleed: 4200, rto: '14.2%' },
          { pin: '110059', region: 'Delhi South West', bleed: 3950, rto: '12.8%' },
          { pin: '700032', region: 'Kolkata Central', bleed: 2800, rto: '9.5%' },
          { pin: '600028', region: 'Chennai East', bleed: 2100, rto: '8.1%' },
          { pin: '500081', region: 'Hyderabad Tech Park', bleed: 1950, rto: '7.4%' }
        ],
        couriers: [
          { name: 'BlueDart Air', type: 'Premium', success: '98.5%', cost: '$4.50', rto: '1.2%' },
          { name: 'Delhivery Surface', type: 'Economy', success: '92.1%', cost: '$1.80', rto: '4.8%' },
          { name: 'Shiprocket Pro', type: 'Aggregator', success: '95.4%', cost: '$2.50', rto: '3.1%' },
          { name: 'Ecom Express', type: 'Standard', success: '89.7%', cost: '$1.40', rto: '6.5%' }
        ]
      });
      setLoading(false);
    }, 800);
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 flex text-slate-800 font-sans overflow-hidden">

      {/* Main Dashboard Content */}
      <div className="flex-1 flex flex-col h-screen overflow-y-auto bg-[#FAFAFA]">
        
        {/* Header */}
        <header className="bg-white border-b border-slate-200 px-8 py-5 flex items-center justify-between shadow-sm sticky top-0 z-10">
          <div>
            <h1 className="text-2xl font-black text-slate-800">Overview command</h1>
            <p className="text-sm text-slate-500 font-medium mt-1">Real-time Level 3 orchestration telemetries mapping all 12 modules.</p>
          </div>
          <div className="flex items-center space-x-4">
            <div className="flex items-center px-3 py-1.5 bg-indigo-50 text-indigo-700 rounded-full border border-indigo-100 text-xs font-bold">
              <span className="w-2 h-2 rounded-full bg-indigo-500 mr-2 animate-pulse"></span>
              Live Sync Active
            </div>
            <div className="w-10 h-10 rounded-full bg-slate-200 border-2 border-white shadow-sm"></div>
          </div>
        </header>

        {/* Dynamic Metric Canvas */}
        <main className="flex-1 p-8">
          {loading ? (
            <div className="flex h-64 items-center justify-center text-slate-400 font-bold animate-pulse">
              Loading Enterprise Tri-Vector Matrices...
            </div>
          ) : (
            <div className="max-w-7xl mx-auto space-y-8 animate-[slideUp_0.4s_ease-out]">
              
              {/* Massive KPI Row */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                
                {/* KPI 1: Net Margin */}
                <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-[0_4px_20px_rgba(0,0,0,0.03)] relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-50 rounded-bl-full -z-10 opacity-50"></div>
                  <div className="text-sm font-bold text-slate-500 uppercase tracking-widest mb-1 items-center flex">
                    Realized Net Margin <ArrowUpRight className="w-4 h-4 text-emerald-500 ml-2" />
                  </div>
                  <div className="text-4xl font-black text-slate-900 mt-2 tracking-tight">
                    ${(data.kpis.netMargin / 1000).toFixed(1)}k
                  </div>
                  <div className="mt-4 flex items-center">
                    <span className="text-xs font-bold px-2 py-1 bg-emerald-100 text-emerald-700 rounded-md">+{data.kpis.netMarginPct}% YTD</span>
                    <span className="text-xs text-slate-400 ml-3 font-medium">After all RTO & Gateway Fees</span>
                  </div>
                </div>

                {/* KPI 2: Revenue Leakage */}
                <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-[0_4px_20px_rgba(0,0,0,0.03)] relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-rose-50 rounded-bl-full -z-10 opacity-50"></div>
                  <div className="text-sm font-bold text-slate-500 uppercase tracking-widest mb-1 items-center flex">
                    Total Revenue Leakage <ArrowDownRight className="w-4 h-4 text-rose-500 ml-2" />
                  </div>
                  <div className="text-4xl font-black text-slate-900 mt-2 tracking-tight">
                    ${(data.kpis.revenueLeakage / 1000).toFixed(1)}k
                  </div>
                  <div className="mt-4 flex flex-col space-y-2 w-full">
                    <div className="flex justify-between items-center text-xs">
                      <span className="text-slate-500 font-bold">Bleed Ratio</span>
                      <span className="text-rose-600 font-bold">{data.kpis.revenueLeakagePct}%</span>
                    </div>
                    <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                      <div className="h-full bg-rose-500 rounded-full" style={{ width: `${data.kpis.revenueLeakagePct * 5}%` }}></div>
                    </div>
                  </div>
                </div>

                {/* KPI 3: AI Interventions */}
                <div className="bg-slate-900 text-white rounded-2xl p-6 border border-slate-800 shadow-xl relative overflow-hidden">
                  <div className="absolute -top-4 -right-4 text-cyan-500/20">
                    <Zap className="w-32 h-32" />
                  </div>
                  <div className="text-sm font-bold text-cyan-400 uppercase tracking-widest mb-1 flex items-center z-10 relative">
                    AI Interventions <BrainCircuit className="w-4 h-4 text-cyan-400 ml-2" />
                  </div>
                  <div className="text-4xl font-black text-white mt-2 tracking-tight z-10 relative">
                    {data.kpis.aiInterventions.toLocaleString()}
                  </div>
                  <div className="mt-4 flex items-center z-10 relative">
                    <span className="text-xs font-bold px-2 py-1 bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 rounded-md">
                      ${(data.kpis.aiSavedAmount / 1000).toFixed(1)}k Saved
                    </span>
                    <span className="text-xs text-slate-400 ml-3 font-medium">Orders dynamically rerouted/blocked</span>
                  </div>
                </div>
              </div>

              {/* Data Tables Row */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                
                {/* Heatmap */}
                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
                  <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                    <div>
                      <h3 className="text-lg font-black text-slate-800">Geography Heatmap</h3>
                      <p className="text-xs text-slate-500 font-medium">Top 5 absolute high-bleed pincode sectors targeting RTO</p>
                    </div>
                    <MapPin className="w-5 h-5 text-slate-400" />
                  </div>
                  <div className="overflow-x-auto flex-1 p-2">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                          <th className="px-4 py-3">Pincode</th>
                          <th className="px-4 py-3">Macro-Region</th>
                          <th className="px-4 py-3 text-right">RTO %</th>
                          <th className="px-4 py-3 text-right">Lost Shipping</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {data.pincodes.map((pin: any) => (
                          <tr key={pin.pin} className="hover:bg-slate-50 transition-colors">
                            <td className="px-4 py-3">
                              <span className="font-mono text-sm font-bold text-slate-700 bg-slate-100 px-2 py-0.5 rounded border border-slate-200">{pin.pin}</span>
                            </td>
                            <td className="px-4 py-3 text-sm font-medium text-slate-600">{pin.region}</td>
                            <td className="px-4 py-3 text-sm text-right">
                              <span className="font-bold text-rose-600 bg-rose-50 px-2 py-0.5 rounded">{pin.rto}</span>
                            </td>
                            <td className="px-4 py-3 text-sm font-bold text-slate-700 text-right font-mono">${pin.bleed}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Courier Leaderboard */}
                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
                  <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                    <div>
                      <h3 className="text-lg font-black text-slate-800">Courier Leaderboard</h3>
                      <p className="text-xs text-slate-500 font-medium">Logistic performance matrix measured against cost per order</p>
                    </div>
                    <Truck className="w-5 h-5 text-slate-400" />
                  </div>
                  <div className="overflow-x-auto flex-1 p-2">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                          <th className="px-4 py-3">Partner Network</th>
                          <th className="px-4 py-3">Tier</th>
                          <th className="px-4 py-3 text-center">Success Rate</th>
                          <th className="px-4 py-3 text-right">Avg Cost</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {data.couriers.map((courier: any) => {
                          const isPremium = courier.type === 'Premium';
                          return (
                            <tr key={courier.name} className="hover:bg-slate-50 transition-colors">
                              <td className="px-4 py-3">
                                <div className="text-sm font-black text-slate-800">{courier.name}</div>
                                <div className="text-xs text-rose-500 font-medium">{courier.rto} RTO factor</div>
                              </td>
                              <td className="px-4 py-3">
                                <span className={`text-[10px] font-bold uppercase tracking-widest px-2 py-0.5 rounded-full border ${
                                  isPremium ? 'bg-indigo-50 text-indigo-600 border-indigo-200' : 'bg-slate-100 text-slate-600 border-slate-200'
                                }`}>
                                  {courier.type}
                                </span>
                              </td>
                              <td className="px-4 py-3 text-center">
                                <span className="text-sm font-bold text-emerald-600">{courier.success}</span>
                              </td>
                              <td className="px-4 py-3 text-sm font-bold text-slate-700 text-right font-mono">{courier.cost}</td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>

              </div>

            </div>
          )}
        </main>
      </div>

      <style dangerouslySetInnerHTML={{__html: `
        @keyframes slideUp {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}} />
    </div>
  );
}
