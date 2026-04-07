'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';

interface Workflow {
  ID: string;
  MerchantID: string;
  Name: string;
  IsActive: boolean;
  GraphData: any; // The React Flow JSON blob
}

export default function WorkflowsDashboard() {
  const [workflows, setWorkflows] = useState<Workflow[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchWorkflows = async () => {
    try {
      setLoading(true);
      const resp = await fetch('http://localhost:8080/api/workflows');
      if (!resp.ok) throw new Error("Failed to fetch");
      const data = await resp.json();
      setWorkflows(data || []);
    } catch (err) {
      console.error('Failed to fetch workflows', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWorkflows();
  }, []);

  return (
    <div className="min-h-screen bg-gray-50 p-8 text-gray-900 font-sans">
      <div className="max-w-6xl mx-auto space-y-8">
        
        {/* Navigation & Header */}
        <div className="flex items-center justify-between border-b border-gray-200 pb-6">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight text-gray-900">Deployed Orchestration Workflows</h1>
            <p className="text-gray-500 mt-1">Monitor active Enterprise Directed Acyclic Graphs seamlessly.</p>
          </div>
          <Link href="/" className="text-sm font-medium text-blue-600 hover:text-blue-500 transition-colors bg-blue-50 hover:bg-blue-100 px-4 py-2 rounded-md shadow-sm">
            &larr; Return to Dashboard
          </Link>
        </div>

        <div className="flex flex-col space-y-8">
          
          <div className="space-y-6">
            <div className="flex justify-between items-center border-b border-gray-200 pb-2">
			  <h2 className="text-xl font-bold">Active Pipelines</h2>
              <Link href="/rules/canvas" className="bg-slate-900 text-white px-4 py-2 rounded-lg text-sm font-bold shadow hover:bg-slate-800 transition">
                + Launch Canvas
              </Link>
            </div>
            
            {loading ? (
              <div className="animate-pulse flex space-x-4"><div className="flex-1 space-y-4 py-1"><div className="h-5 bg-gray-200 rounded w-1/4"></div><div className="h-20 bg-gray-200 rounded w-full"></div></div></div>
            ) : workflows.length === 0 ? (
              <p className="text-gray-500 italic bg-white p-6 rounded-xl border border-gray-200">No active DAG workflows mapped. Enter the canvas to deploy one.</p>
            ) : (
              <div className="grid gap-4">
                {workflows.map((w) => (
                  <div key={w.ID} className={`bg-white p-6 rounded-xl border ${w.IsActive ? 'border-green-300' : 'border-gray-200'} shadow-sm flex flex-col sm:flex-row sm:items-center justify-between transition hover:shadow-md`}>
                    <div className="space-y-1">
                      <div className="flex items-center space-x-2">
                        {w.IsActive ? (
                           <span className="flex h-3 w-3 relative">
                             <span className="animate-ping absolute inline-flex h-3 w-3 rounded-full bg-green-400 opacity-75"></span>
                             <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span>
                           </span>
                        ) : (
                           <span className="flex h-3 w-3 bg-gray-400 rounded-full"></span>
                        )}
                        <h3 className="font-bold text-gray-900 text-lg">{w.Name}</h3>
                      </div>
                      <p className="text-sm text-gray-500 leading-relaxed pl-5 tracking-wide">
                        {w.IsActive ? 'LIVE • Handling routing' : 'ARCHIVED'}
                      </p>
                    </div>
                    
                    <div className="mt-4 sm:mt-0 flex flex-col items-start sm:items-end">
                      <div className="flex items-center space-x-2">
                        <span className="text-xs text-gray-500 font-bold tracking-wider">ENGINE ARCHITECTURE</span>
                        <div className="bg-slate-100 text-slate-700 px-3 py-1.5 rounded-md text-sm font-bold tracking-wide border border-slate-200">
                          DAG Pipeline
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>
      </div>
    </div>
  );
}
