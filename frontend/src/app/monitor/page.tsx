'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Terminal, Shield, ArrowRight, Zap, Database, Activity, Code, ServerCrash } from 'lucide-react';

interface ZencorEvent {
  event_id: string;
  timestamp: string;
  merchant_id: string;
  event_type: string;
  directive_cmd: string;
  directive_log: string;
  transaction_id: string;
}

export default function VisualMonitor() {
  const [events, setEvents] = useState<ZencorEvent[]>([]);
  const [status, setStatus] = useState<'connecting' | 'connected' | 'error'>('connecting');

  useEffect(() => {
    // Connect directly to the Go Headless Orchestrator SSE Broadcast stream
    const eventSource = new EventSource('http://localhost:8080/api/stream');

    eventSource.onopen = () => setStatus('connected');
    eventSource.onerror = () => setStatus('error');
    
    eventSource.onmessage = (e) => {
      try {
        const newEvent = JSON.parse(e.data);
        setEvents((prev) => [newEvent, ...prev].slice(0, 15)); // Keep last 15 live events in memory
      } catch (err) {
        console.error("SSE Parse Error:", err);
      }
    };

    return () => eventSource.close();
  }, []);

  const latestEvent = events[0] || null;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans p-6 overflow-hidden relative selection:bg-cyan-500/30">
      
      {/* Background Grid Pattern */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px] pointer-events-none"></div>

      <div className="max-w-7xl mx-auto space-y-6 relative z-10">
        
        {/* Header & Status Bar */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between border-b border-slate-800/80 pb-6 bg-slate-950/80 backdrop-blur top-0 sticky z-20 pt-2">
          <div>
            <h1 className="text-3xl font-black tracking-tight text-white flex items-center shadow-black drop-shadow-md">
              <Terminal className="w-8 h-8 mr-3 text-cyan-400" />
              Headless Visual Monitor
            </h1>
            <div className="flex items-center mt-2 space-x-3">
              <div className="flex items-center text-xs font-bold tracking-widest uppercase text-slate-400 bg-slate-900 border border-slate-800 px-3 py-1 rounded">
                Server-Sent Events 
                {status === 'connected' ? (
                  <span className="ml-2 flex h-2 w-2 relative">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-cyan-500 shadow-[0_0_10px_#06b6d4]"></span>
                  </span>
                ) : status === 'error' ? (
                  <ServerCrash className="w-3 h-3 ml-2 text-red-500" />
                ) : (
                  <Activity className="w-3 h-3 ml-2 text-yellow-500 animate-spin" />
                )}
              </div>
              <span className="text-slate-500 text-xs font-mono uppercase">WSS:// API.ZENCOR.IO /v1/stream</span>
            </div>
          </div>
          
          <Link href="/" className="mt-4 sm:mt-0 bg-slate-900 hover:bg-slate-800 text-slate-300 font-bold py-2 px-5 rounded-md border border-slate-700 shadow-lg tracking-wide transition-all hover:text-white flex items-center hover:border-cyan-500/50">
            &larr; Abort to Dashboard
          </Link>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 items-start">
          
          {/* Main Feed Lane */}
          <div className="xl:col-span-2 space-y-4">
            <h2 className="text-sm font-bold text-slate-400 tracking-widest uppercase mb-4 flex items-center">
              <Zap className="w-4 h-4 mr-2" /> Live Orchestration Feed
            </h2>
            
            <div className="space-y-4">
              {events.length === 0 ? (
                <div className="bg-slate-900/50 border border-slate-800 border-dashed rounded-xl p-12 text-center text-slate-500 font-mono text-sm max-w-2xl mx-auto flex flex-col items-center justify-center">
                  <Activity className="w-8 h-8 text-slate-700 mb-3 animate-pulse" />
                  Listening on generic ZencorEvent SSE broadcast channel...
                  <br/>Execute a webhook to trigger the AI Directive Engine.
                </div>
              ) : (
                events.map((ev, index) => (
                  <div 
                    key={ev.event_id} 
                    className={`flex flex-col md:flex-row items-stretch border rounded-xl overflow-hidden shadow-2xl transition-all duration-700
                      ${index === 0 ? 'border-cyan-500/50 shadow-[0_0_30px_rgba(6,182,212,0.15)] animate-[slideIn_0.5s_ease-out_forwards]' : 'border-slate-800 bg-slate-900/50 opacity-60 scale-[0.98]'}
                    `}
                    style={{ animation: index === 0 ? 'slideIn 0.4s cubic-bezier(0.16, 1, 0.3, 1)' : 'none' }}
                  >
                    
                    {/* Left: Raw Input */}
                    <div className="md:w-5/12 bg-slate-950 p-5 border-b md:border-b-0 md:border-r border-slate-800/80">
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-xs font-bold text-slate-500 tracking-widest uppercase flex items-center"><Database className="w-3 h-3 mr-1.5" /> Payload Intercept</span>
                        <span className="text-[10px] text-slate-600 font-mono">{ev.timestamp.split('T')[1]?.split('Z')[0] || ev.timestamp}</span>
                      </div>
                      
                      <div className="font-mono text-xs text-emerald-400 bg-emerald-950/20 p-3 rounded border border-emerald-900/30 overflow-x-auto">
                        <div className="text-slate-400">Merchant: <span className="text-white">{ev.merchant_id}</span></div>
                        <div className="text-slate-400">Event:<span className="text-emerald-300 ml-2">"{ev.event_type}"</span></div>
                        <div className="mt-2 text-slate-500 border-t border-slate-800/50 pt-2 flex items-center">
                          <Activity className="w-3 h-3 mr-1.5 animate-pulse text-emerald-600" />
                          Parsed to unified ZencorEvent schema 
                        </div>
                      </div>
                    </div>

                    {/* Middle: Connection Arrow */}
                    <div className="hidden md:flex w-12 bg-slate-900 items-center justify-center border-r border-slate-800/80 flex-shrink-0 relative">
                      <div className="absolute inset-0 bg-gradient-to-r from-transparent to-cyan-500/5"></div>
                      <ArrowRight className={`w-5 h-5 ${index === 0 ? 'text-cyan-400 animate-pulse' : 'text-slate-600'}`} />
                    </div>

                    {/* Right: AI Directive Execution */}
                    <div className="md:w-7/12 bg-slate-900 p-5 relative overflow-hidden">
                      <div className="absolute top-0 right-0 p-12 opacity-5 pointer-events-none">
                        <Shield className="w-32 h-32 text-cyan-400" />
                      </div>
                      
                      <div className="flex items-center justify-between mb-4 relative z-10">
                        <span className="text-xs font-bold text-cyan-500 tracking-widest uppercase flex items-center"><Shield className="w-3 h-3 mr-1.5" /> AI Engine Directive</span>
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-800 text-slate-400 border border-slate-700">TX: {ev.transaction_id.substring(0,8)}</span>
                      </div>

                      <div className="relative z-10">
                        <span className={`inline-block px-3 py-1 rounded text-sm font-black tracking-wide border shadow-sm mb-3
                          ${ev.directive_cmd === 'BLOCK_COD' ? 'bg-red-500/10 text-red-400 border-red-500/30' : 
                            ev.directive_cmd === 'AUTO_REFUND' ? 'bg-orange-500/10 text-orange-400 border-orange-500/30' : 
                            ev.directive_cmd === 'ROUTE_TO_BACKUP' ? 'bg-yellow-500/10 text-yellow-400 border-yellow-500/30' : 
                            'bg-green-500/10 text-green-400 border-green-500/30'}
                        `}>
                          {ev.directive_cmd}
                        </span>
                        
                        <p className="text-sm font-medium text-slate-300 leading-relaxed border-l-2 border-slate-700 pl-3 italic">
                          "{ev.directive_log}"
                        </p>
                      </div>
                    </div>

                  </div>
                ))
              )}
            </div>
          </div>

          {/* Side Panel: Universal API Context */}
          <div className="xl:col-span-1 space-y-6">
            
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl sticky top-28">
              <h2 className="text-sm font-bold text-slate-400 tracking-widest uppercase mb-4 flex items-center border-b border-slate-800 pb-3">
                <Code className="w-4 h-4 mr-2" /> Direct API Access
              </h2>
              
              <p className="text-xs text-slate-500 leading-relaxed mb-4">
                The Headless AI Orchestrator accepts universally formatted JSON representations at the generic structural <code className="text-cyan-400 bg-cyan-950/30 px-1 rounded">/v1/event</code> injection port endpoint directly bypassing webhook limits.
              </p>

              <div className="bg-black rounded-lg border border-slate-800 overflow-hidden group">
                <div className="flex items-center px-4 py-2 bg-slate-900 border-b border-slate-800">
                  <div className="flex space-x-1.5">
                    <div className="w-2.5 h-2.5 rounded-full bg-red-500/50"></div>
                    <div className="w-2.5 h-2.5 rounded-full bg-yellow-500/50"></div>
                    <div className="w-2.5 h-2.5 rounded-full bg-green-500/50"></div>
                  </div>
                  <span className="ml-3 text-[10px] text-slate-500 font-mono">cURL Injection Terminal</span>
                </div>
                <div className="p-4 overflow-x-auto text-[11px] font-mono leading-relaxed max-h-96">
                  {latestEvent ? (
                    <pre className="text-slate-300">
                      <span className="text-pink-400">curl</span> <span className="text-cyan-300">-X POST</span> https://api.zencor.io/v1/event \<br/>
                      <span className="text-cyan-300">-H</span> <span className="text-yellow-200">"Content-Type: application/json"</span> \<br/>
                      <span className="text-cyan-300">-d</span> <span className="text-yellow-200">'{'{'}</span><br/>
                      <span className="text-white">  "merchant_id"</span>: <span className="text-yellow-200">"{latestEvent.merchant_id}"</span>,<br/>
                      <span className="text-white">  "event_type"</span>: <span className="text-yellow-200">"{latestEvent.event_type}"</span>,<br/>
                      <span className="text-white">  "payload"</span>: {'{'}<br/>
                      <span className="text-slate-500">    // Generic map reflecting event contents natively attached.</span><br/>
                      {'  }'},<br/>
                      <span className="text-white">  "metadata"</span>: {'{}'}<br/>
                      <span className="text-yellow-200">{'}'}'</span>
                    </pre>
                  ) : (
                    <pre className="text-slate-300">
                      <span className="text-pink-400">curl</span> <span className="text-cyan-300">-X POST</span> https://api.zencor.io/v1/event \<br/>
                      <span className="text-cyan-300">-H</span> <span className="text-yellow-200">"Content-Type: application/json"</span> \<br/>
                      <span className="text-cyan-300">-d</span> <span className="text-yellow-200">'{'{'}</span><br/>
                      <span className="text-white">  "merchant_id"</span>: <span className="text-yellow-200">"brand_demo_123"</span>,<br/>
                      <span className="text-white">  "event_type"</span>: <span className="text-yellow-200">"shiprocket_rto"</span>,<br/>
                      <span className="text-white">  "payload"</span>: {'{'}<br/>
                      <span className="text-white">    "status"</span>: <span className="text-yellow-200">"RTO"</span>,<br/>
                      <span className="text-white">    "reason"</span>: <span className="text-yellow-200">"DAMAGE"</span><br/>
                      {'  }'},<br/>
                      <span className="text-white">  "metadata"</span>: {'{}'}<br/>
                      <span className="text-yellow-200">{'}'}'</span>
                    </pre>
                  )}
                </div>
              </div>
            </div>

          </div>
        </div>
      </div>
      
      {/* Required Keyframes for sleek slide-in anim */}
      <style dangerouslySetInnerHTML={{__html: `
        @keyframes slideIn {
          from {
            opacity: 0;
            transform: translateY(-20px) scale(0.95);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }
      `}} />
    </div>
  );
}
