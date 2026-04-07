'use client';

import React, { useState } from 'react';
import { 
  X, Check, ChevronRight, ShieldCheck, 
  Loader2, Lock, Copy, CheckCircle2, 
  AlertCircle, ArrowLeft, Zap, Globe
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface Provider {
  id: string;
  name: string;
  type: string;
  icon: any;
  color: string;
}

interface ConnectionWizardProps {
  isOpen: boolean;
  onClose: () => void;
  selectedProvider: Provider | null;
}

export function ConnectionWizard({ isOpen, onClose, selectedProvider }: ConnectionWizardProps) {
  const [step, setStep] = useState(1);
  const [verifying, setVerifying] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  
  // Form State
  const [apiKey, setApiKey] = useState("");
  const [secret, setSecret] = useState("");
  const [merchantId, setMerchantId] = useState("");

  const handleTestConnection = async () => {
    setVerifying(true);
    setError(null);
    
    try {
      const response = await fetch('http://localhost:8080/v1/connections/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          provider: selectedProvider?.id,
          api_key: apiKey,
          secret: secret,
          merchant_id: merchantId
        }),
      });

      const data = await response.json();
      if (response.ok) {
        setStep(3);
      } else {
        setError(data.error || "Handshake failed. Pulse check returned 401.");
      }
    } catch (err) {
      setError("Network error: Handshake timeout");
    } finally {
      setVerifying(false);
    }
  };

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (!isOpen || !selectedProvider) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
      />

      <motion.div 
        initial={{ scale: 0.95, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.95, opacity: 0, y: 20 }}
        className="relative bg-white w-full max-w-2xl rounded-[2rem] overflow-hidden shadow-2xl flex flex-col md:flex-row h-[550px]"
      >
        {/* Left Progress Sidebar */}
        <div className="w-full md:w-1/3 bg-slate-50 p-8 border-r border-slate-100 flex flex-col">
          <div className={`w-12 h-12 rounded-2xl ${selectedProvider.color} text-white flex items-center justify-center mb-8 shadow-lg`}>
            <selectedProvider.icon className="w-6 h-6" />
          </div>
          
          <div className="flex-1 space-y-8">
            {[
              { s: 1, t: 'Identify', d: 'Secure Identity' },
              { s: 2, t: 'Verify', d: 'Handshake Test' },
              { s: 3, t: 'Success', d: 'Webhook Sync' }
            ].map((item) => (
              <div key={item.s} className="flex space-x-4">
                <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center text-[10px] font-black transition-all ${
                  step > item.s ? 'bg-[#004aad] border-[#004aad] text-white' : 
                  step === item.s ? 'border-[#004aad] text-[#004aad]' : 'border-slate-200 text-slate-300'
                }`}>
                  {step > item.s ? <Check className="w-3 h-3" /> : item.s}
                </div>
                <div>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{item.t}</p>
                  <p className="text-xs font-bold text-slate-900 mt-0.5">{item.d}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="pt-8 mt-auto border-t border-slate-200">
             <div className="flex items-center space-x-2">
                <Lock className="w-3 h-3 text-[#10B981]" />
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest italic">AES-256 Encrypted</span>
             </div>
          </div>
        </div>

        {/* Right Content Area */}
        <div className="flex-1 p-8 flex flex-col relative">
          <button 
            onClick={onClose}
            className="absolute top-6 right-6 p-2 hover:bg-slate-100 rounded-full transition-colors z-20"
          >
            <X className="w-5 h-5 text-slate-400" />
          </button>

          <AnimatePresence mode="wait">
            {/* Step 1: Input API Credentials */}
            {step === 1 && (
              <motion.div 
                key="step1"
                initial={{ x: 20, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                exit={{ x: -20, opacity: 0 }}
                className="flex-1 flex flex-col pt-4"
              >
                <div className="flex items-center space-x-2 text-[#0066FF] mb-2 font-black text-[10px] uppercase tracking-widest">
                  <ShieldCheck className="w-4 h-4" />
                  <span>Phase 01: Secure Entry</span>
                </div>
                <h3 className="text-2xl font-black text-slate-900 tracking-tighter mb-8">Provider Credentials</h3>

                <div className="space-y-5 flex-1">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">API Secret Key</label>
                    <input 
                      type="password"
                      value={apiKey}
                      onChange={(e) => setApiKey(e.target.value)}
                      placeholder={`${selectedProvider.name.toLowerCase()}_sk_...`}
                      className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-4 text-sm focus:ring-4 focus:ring-blue-50/50 focus:border-[#004aad] outline-none transition-all font-mono"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Public Token / Secret</label>
                    <input 
                      type="password"
                      value={secret}
                      onChange={(e) => setSecret(e.target.value)}
                      placeholder="••••••••••••••••"
                      className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-4 text-sm focus:ring-4 focus:ring-blue-50/50 focus:border-[#004aad] outline-none transition-all font-mono"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Merchant ID</label>
                    <input 
                      type="text"
                      value={merchantId}
                      onChange={(e) => setMerchantId(e.target.value)}
                      placeholder="8901234..."
                      className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-4 text-sm focus:ring-4 focus:ring-blue-50/50 focus:border-[#004aad] outline-none transition-all font-mono"
                    />
                  </div>
                </div>

                <button 
                  onClick={() => setStep(2)}
                  disabled={!apiKey || !merchantId}
                  className="w-full mt-6 bg-[#004aad] text-white py-4 rounded-2xl text-sm font-black shadow-lg shadow-blue-100 hover:bg-[#003a8c] transition-all flex items-center justify-center space-x-2 disabled:opacity-50"
                >
                  <span>Lock Protocol & Next</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </motion.div>
            )}

            {/* Step 2: Test Connection */}
            {step === 2 && (
              <motion.div 
                key="step2"
                initial={{ x: 20, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                exit={{ x: -20, opacity: 0 }}
                className="flex-1 flex flex-col justify-center items-center text-center px-4"
              >
                <div className={`p-10 rounded-full mb-8 transition-all ${error ? 'bg-red-50' : 'bg-[#004aad]/5 animate-pulse'}`}>
                  {verifying ? (
                    <Loader2 className="w-12 h-12 text-[#004aad] animate-spin" />
                  ) : error ? (
                    <AlertCircle className="w-12 h-12 text-red-500" />
                  ) : (
                    <Zap className="w-12 h-12 text-[#004aad]" />
                  )}
                </div>

                <h3 className="text-2xl font-black text-slate-900 tracking-tighter mb-2"> Handshake Test</h3>
                <p className="text-slate-500 text-sm max-w-xs mb-10 font-medium">
                  {verifying ? `Zencor is pinging ${selectedProvider.name} APIs to verify credential validity...` : 
                   error ? error : `Executing a lightweight account check to confirm your link with ${selectedProvider.name}.`}
                </p>

                <div className="flex flex-col w-full space-y-4">
                  <button 
                    onClick={handleTestConnection}
                    disabled={verifying}
                    className="w-full py-5 rounded-2xl bg-[#004aad] text-white text-sm font-black shadow-lg shadow-blue-100 hover:bg-[#003a8c] transition-all disabled:opacity-50"
                  >
                    {verifying ? "Executing Pulse Check..." : "Initiate Live Handshake"}
                  </button>
                  <button onClick={() => setStep(1)} className="text-xs font-bold text-slate-400 uppercase tracking-widest hover:text-slate-600">
                    Edit Credentials
                  </button>
                </div>
              </motion.div>
            )}

            {/* Step 3: Success & Webhook Display */}
            {step === 3 && (
              <motion.div 
                key="step3"
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="flex-1 flex flex-col pt-4"
              >
                <div className="flex items-center space-x-2 text-[#10B981] mb-2 font-black text-[10px] uppercase tracking-widest">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Success: Handshake Verified</span>
                </div>
                <h3 className="text-3xl font-black text-slate-900 tracking-tighter mb-8">Webhook Matrix</h3>

                <p className="text-slate-500 text-sm mb-6 font-medium leading-relaxed italic border-l-2 border-[#10B981] pl-4">
                  Paste this mirror URL into your **{selectedProvider.name} Dashboard** to begin routing live transaction metadata.
                </p>

                <div className="bg-slate-50 border border-slate-200 rounded-2xl p-6 relative group mb-10">
                   <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 italic">Mirror Endpoint</div>
                   <code className="text-xs text-slate-800 font-mono break-all block pr-12">
                     https://api.zencor.io/v1/event/{selectedProvider.id}
                   </code>
                   <button 
                    onClick={() => handleCopy(`https://api.zencor.io/v1/event/${selectedProvider.id}`)}
                    className={`absolute right-4 bottom-4 p-3 rounded-xl transition-all shadow-sm ${
                      copied ? 'bg-[#10B981] text-white' : 'bg-white text-slate-900 border border-slate-200 hover:bg-slate-50'
                    }`}
                   >
                     {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                   </button>
                </div>

                <div className="flex items-center justify-between p-4 bg-emerald-50 rounded-2xl border border-emerald-100">
                   <div className="flex items-center space-x-3">
                      <Globe className="w-5 h-5 text-[#10B981]" />
                      <div className="flex flex-col">
                        <span className="text-[10px] font-black text-[#10B981] uppercase tracking-widest italic">Connection Status</span>
                        <span className="text-xs font-bold text-emerald-900 leading-none">Healthy & Optimized</span>
                      </div>
                   </div>
                </div>

                <button 
                  onClick={onClose}
                  className="mt-auto w-full bg-slate-900 text-white py-5 rounded-2xl text-sm font-black shadow-lg hover:bg-black transition-all"
                >
                  Enter Marketplace Hub
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
}
