'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Book, Copy, Check, Terminal, Shield, Zap, CircleSlash, ArrowLeft, ArrowRight, Server } from 'lucide-react';

const Badge = ({ children, type }: { children: React.ReactNode, type: 'type' | 'req' }) => (
  <span className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider font-mono
    ${type === 'type' ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20' : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'}`}>
    {children}
  </span>
);

export default function DocsPage() {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText('curl -X POST https://api.zencor.io/v1/event \\\n-H "Authorization: Bearer <API_KEY>"');
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen bg-[#0a0f1c] text-slate-300 font-sans selection:bg-cyan-500/30">
      
      {/* Navbar */}
      <nav className="sticky top-0 z-50 bg-[#0a0f1c]/90 backdrop-blur border-b border-slate-800/80 px-8 py-4 flex items-center justify-between">
        <div className="flex items-center space-x-3 text-white">
          <Book className="w-6 h-6 text-cyan-400" />
          <span className="text-xl font-bold tracking-tight">Zencor API</span>
          <span className="text-xs font-mono px-2 py-1 bg-slate-800 rounded text-slate-400 scale-90 origin-left">v1.0 (Level 3)</span>
        </div>
        <Link href="/" className="text-sm font-medium text-slate-400 hover:text-white flex items-center transition-colors">
          <ArrowLeft className="w-4 h-4 mr-2" /> Back to App
        </Link>
      </nav>

      {/* Two-Column Stripe-style Layout */}
      <div className="max-w-[90rem] mx-auto grid grid-cols-1 lg:grid-cols-2">
        
        {/* Left Column: Documentation Text */}
        <div className="p-8 lg:p-12 xl:p-20 space-y-16 lg:border-r border-slate-800/50">
          
          <section id="introduction">
            <h1 className="text-4xl font-black text-white tracking-tight mb-6">Level 3 Ingestion API</h1>
            <p className="text-lg text-slate-400 leading-relaxed mb-8">
              Zencor operates exclusively as an API-First Headless Orchestrator. 
              Drop our unified endpoint into your webhook chain to instantly leverage our AI Directives engine.
              Our Level 3 architecture aggressively scales against Enterprise friction utilizing <strong className="text-cyan-400 font-medium">Customer Histories</strong>, <strong className="text-cyan-400 font-medium">Logistics Topographies</strong>, and <strong className="text-cyan-400 font-medium">Line Item granularity</strong>.
            </p>

            <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-lg flex items-center justify-between group">
              <div className="space-y-1">
                <div className="text-xs font-bold text-slate-500 tracking-widest uppercase">Base URL</div>
                <code className="text-sm font-mono text-white">https://api.zencor.io/v1/event</code>
              </div>
              <button 
                onClick={handleCopy}
                className="p-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition-all border border-slate-700"
              >
                {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
              </button>
            </div>
          </section>

          <section id="authentication">
            <h2 className="text-2xl font-bold text-white mb-4 border-b border-slate-800 pb-2">Authentication</h2>
            <p className="text-slate-400 leading-relaxed">
              Authenticate your requests by explicitly mapping your <code className="text-cyan-400">Bearer Token</code> in the Authorization header.
              Ensure all requests are tunneled exclusively over <strong className="text-white">HTTPS</strong>. Unencrypted payloads are strictly rejected by the Go firewall.
            </p>
          </section>

          <section id="schema">
            <h2 className="text-2xl font-bold text-white mb-6 border-b border-slate-800 pb-2">The Event Object</h2>
            
            <div className="space-y-8">
              {/* Core Attributes */}
              <div className="space-y-4">
                <div className="flex items-center justify-between border-b border-slate-800/50 pb-2">
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-cyan-300">merchant_id</span>
                    <Badge type="type">string</Badge>
                    <Badge type="req">required</Badge>
                  </div>
                </div>
                <p className="text-sm text-slate-400 block pb-4">The strictly verified unique identifier mapping to your Zencor tenant.</p>
                
                <div className="flex items-center justify-between border-b border-slate-800/50 pb-2">
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-cyan-300">event_type</span>
                    <Badge type="type">string</Badge>
                    <Badge type="req">required</Badge>
                  </div>
                </div>
                <p className="text-sm text-slate-400 block pb-4">The event trigger string. Common values: <code className="text-slate-300">stripe_payment</code>, <code className="text-slate-300">shiprocket_update</code>.</p>
              </div>

              {/* L3 Customer Context */}
              <div className="bg-slate-900 rounded-xl p-6 border border-slate-800 relative shadow-inner overflow-hidden">
                <div className="absolute top-0 right-0 py-2 px-3 text-[10px] font-mono tracking-widest text-emerald-500 bg-emerald-500/10 border-b border-l border-emerald-500/20 rounded-bl-lg font-bold">L3 OBJECT</div>
                <h3 className="text-sm tracking-widest uppercase font-bold text-white mb-5 flex items-center">
                  <Shield className="w-4 h-4 mr-2 text-cyan-500" /> Customer Context
                </h3>
                
                <div className="space-y-5">
                  <div>
                    <div className="flex items-center gap-3 mb-1">
                      <span className="font-mono text-[13px] text-cyan-300">customer.fingerprint_id</span>
                      <Badge type="type">string</Badge>
                    </div>
                    <p className="text-xs text-slate-400">Allows Zencor to scan Go Data tables historically to block strict abusers natively before AI computation.</p>
                  </div>

                  <div>
                    <div className="flex items-center gap-3 mb-1">
                      <span className="font-mono text-[13px] text-cyan-300">customer.is_vip</span>
                      <Badge type="type">boolean</Badge>
                    </div>
                    <p className="text-xs text-slate-400">Natively signals the LangGraph pipeline to override heuristic RTO risk models to protect intense loyalty vectors.</p>
                  </div>
                </div>
              </div>

              {/* L3 Line Items Context */}
              <div className="bg-slate-900 rounded-xl p-6 border border-slate-800 relative shadow-inner overflow-hidden">
                <div className="absolute top-0 right-0 py-2 px-3 text-[10px] font-mono tracking-widest text-emerald-500 bg-emerald-500/10 border-b border-l border-emerald-500/20 rounded-bl-lg font-bold">L3 ARRAY</div>
                <h3 className="text-sm tracking-widest uppercase font-bold text-white mb-5 flex items-center">
                  <Server className="w-4 h-4 mr-2 text-cyan-500" /> Items Interface
                </h3>
                
                <div className="space-y-5">
                  <div>
                    <div className="flex items-center gap-3 mb-1">
                      <span className="font-mono text-[13px] text-cyan-300">items[].sku</span>
                      <Badge type="type">string</Badge>
                    </div>
                  </div>
                  <div>
                    <div className="flex items-center gap-3 mb-1">
                      <span className="font-mono text-[13px] text-cyan-300">items[].is_fragile</span>
                      <Badge type="type">boolean</Badge>
                    </div>
                    <p className="text-xs text-slate-400">If True, AI Engine cross-references against Carrier transit damage metrics automatically upgrading packaging.</p>
                  </div>
                </div>
              </div>
              
               {/* L3 Logistics Context */}
               <div className="bg-slate-900 rounded-xl p-6 border border-slate-800 relative shadow-inner overflow-hidden">
                <h3 className="text-sm tracking-widest uppercase font-bold text-white mb-5 flex items-center">
                  <Zap className="w-4 h-4 mr-2 text-cyan-500" /> Logistics Intelligence
                </h3>
                
                <div className="space-y-5">
                  <div>
                    <div className="flex items-center gap-3 mb-1">
                      <span className="font-mono text-[13px] text-cyan-300">logistics.carrier_slug</span>
                      <Badge type="type">string</Badge>
                    </div>
                    <p className="text-xs text-slate-400">e.g. `shiprocket`, `delhivery`. Used to calculate network downtime routing and damage prediction vectors.</p>
                  </div>
                </div>
              </div>

            </div>
          </section>

        </div>

        {/* Right Column: Code Playgrounds */}
        <div className="bg-[#0f172a] p-8 lg:p-12 xl:p-16 border-l border-slate-800 relative h-full">
          <div className="sticky top-28 space-y-8">
            
            {/* Snippet 1 */}
            <div className="bg-[#0a0f1c] rounded-xl border border-slate-700 shadow-2xl overflow-hidden group">
              <div className="flex items-center justify-between px-4 py-3 bg-slate-900 border-b border-slate-800">
                <span className="text-xs font-mono text-emerald-400 font-bold uppercase tracking-wider">Example: High Value Webhook</span>
                <Terminal className="w-4 h-4 text-slate-500 group-hover:text-emerald-400 transition-colors" />
              </div>
              <div className="p-5 font-mono text-xs leading-loose overflow-x-auto text-slate-300">
                <pre>
<span className="text-rose-400">POST</span> <span className="text-cyan-400">/v1/event</span>
<span className="text-slate-500">{"{"}</span>
  <span className="text-white">"merchant_id"</span>: <span className="text-amber-300">"brand_demo_123"</span>,
  <span className="text-white">"event_type"</span>: <span className="text-amber-300">"stripe_payment"</span>,
  <span className="text-white">"customer"</span>: <span className="text-slate-500">{"{"}</span>
    <span className="text-white">"fingerprint_id"</span>: <span className="text-amber-300">"dev_928nx_aa"</span>,
    <span className="text-white">"is_vip"</span>: <span className="text-fuchsia-400">true</span>,
    <span className="text-white">"total_orders_count"</span>: <span className="text-fuchsia-400">14</span>
  <span className="text-slate-500">{"}"}</span>,
  <span className="text-white">"items"</span>: <span className="text-slate-500">[</span>
    <span className="text-slate-500">{"{"}</span>
      <span className="text-white">"sku"</span>: <span className="text-amber-300">"FRAGILE_GLASS_99"</span>,
      <span className="text-white">"is_fragile"</span>: <span className="text-fuchsia-400">true</span>,
      <span className="text-white">"unit_price"</span>: <span className="text-fuchsia-400">599.00</span>
    <span className="text-slate-500">{"}"}</span>
  <span className="text-slate-500">]</span>,
  <span className="text-white">"logistics"</span>: <span className="text-slate-500">{"{"}</span>
    <span className="text-white">"carrier_slug"</span>: <span className="text-amber-300">"shiprocket"</span>
  <span className="text-slate-500">{"}"}</span>,
  <span className="text-white">"payload"</span>: <span className="text-slate-500">{"{"}</span>
    <span className="text-white">"amount"</span>: <span className="text-fuchsia-400">599.00</span>,
    <span className="text-white">"payment_method"</span>: <span className="text-amber-300">"COD"</span>
  <span className="text-slate-500">{"}"}</span>
<span className="text-slate-500">{"}"}</span>
                </pre>
              </div>
            </div>

            {/* AI Return Snippet */}
            <div className="bg-[#0a0f1c] rounded-xl border border-cyan-500/30 shadow-[0_0_30px_rgba(6,182,212,0.1)] overflow-hidden">
              <div className="flex items-center justify-between px-4 py-3 bg-slate-900 border-b border-cyan-500/20">
                <span className="text-xs font-mono text-cyan-400 font-bold uppercase tracking-wider flex items-center">
                  <ArrowRight className="w-3 h-3 mr-2" /> Server Response
                </span>
                <Shield className="w-4 h-4 text-cyan-500" />
              </div>
              <div className="p-5 font-mono text-xs leading-loose overflow-x-auto text-slate-300">
                <pre>
<span className="text-emerald-400">HTTP/1.1 200 OK</span>
<span className="text-slate-500">{"{"}</span>
  <span className="text-white">"event_id"</span>: <span className="text-amber-300">"dbfd-482..."</span>,
  <span className="text-white">"status"</span>: <span className="text-amber-300">"orchestrated"</span>,
  <span className="text-white">"directive"</span>: <span className="text-amber-300">"UPGRADE_PACKAGING, INSURE_SHIPMENT"</span>,
  <span className="text-white">"execution_log"</span>: <span className="text-amber-300">"High-density fragile items queued over shiprocket (a statistically high-damage transit vector)..."</span>
<span className="text-slate-500">{"}"}</span>
                </pre>
              </div>
            </div>

          </div>
        </div>

      </div>
    </div>
  );
}
