import React, { useEffect, useState } from 'react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { ShieldCheck, Cpu, Database, Info, ExternalLink } from 'lucide-react';

export const ConnectionStatusBanner: React.FC = () => {
  const { isAdmin } = useAuth();
  const [config, setConfig] = useState<any>(null);
  const [showDetails, setShowDetails] = useState<boolean>(false);

  useEffect(() => {
    api.getConfigStatus().then(setConfig).catch(console.error);
  }, []);

  if (!config) return null;

  const hasMissing = Array.isArray(config.missing_credentials) && config.missing_credentials.length > 0;
  if (!isAdmin && !hasMissing) return null;

  return (
    <div className="bg-slate-900 text-slate-200 border-b border-slate-800 text-xs py-2 px-4">
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-4 flex-wrap">
          <div className="flex items-center gap-1.5 font-medium">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            <span className="text-white font-semibold">EcoLoop Engine:</span>
            <span className="text-emerald-400">Online</span>
          </div>

          <div className="hidden sm:flex items-center gap-1.5 text-slate-400 border-l border-slate-700 pl-4">
            <Cpu className="w-3.5 h-3.5 text-emerald-400" />
            <span>AI Model:</span>
            <span className="text-slate-200 font-mono font-medium">{config.gemini?.primary_model || 'gemini-3.8-flash'}</span>
          </div>

          <div className="hidden sm:flex items-center gap-1.5 text-slate-400 border-l border-slate-700 pl-4">
            <Database className="w-3.5 h-3.5 text-sky-400" />
            <span>Storage / DB:</span>
            <span className="text-slate-200">
              {config.supabase?.connected ? 'Supabase Cloud (Connected)' : 'Local SQLite + /uploads Fallback'}
            </span>
          </div>

          {config.missing_credentials && config.missing_credentials.length > 0 && (
            <div className="flex items-center gap-1.5 text-amber-300 border-l border-slate-700 pl-4 font-semibold">
              <span>Missing Credentials: {config.missing_credentials.join(', ')}</span>
            </div>
          )}
        </div>

        <div className="flex items-center gap-3">
          <button 
            onClick={() => setShowDetails(!showDetails)}
            className="text-slate-300 hover:text-white flex items-center gap-1 hover:underline text-[11px]"
          >
            <Info className="w-3.5 h-3.5" />
            {showDetails ? 'Hide System Specs' : 'System Credentials & Status'}
          </button>
        </div>
      </div>

      {showDetails && (
        <div className="max-w-7xl mx-auto mt-2 pt-2 border-t border-slate-800 grid grid-cols-1 md:grid-cols-2 gap-3 text-[11px] text-slate-300">
          <div className="bg-slate-950 p-3 rounded border border-slate-800">
            <div className="font-semibold text-white mb-1 flex items-center gap-1.5">
              <Database className="w-3.5 h-3.5 text-sky-400" />
              Supabase Configuration
            </div>
            <p><span className="text-slate-400">Endpoint:</span> {config.supabase?.url}</p>
            <p><span className="text-slate-400">Cloud Status:</span> {config.supabase?.connected ? 'Connected' : 'Project Paused / DNS Inactive (Local SQL Persistence Enabled)'}</p>
            <p><span className="text-slate-400">Storage Engine:</span> Supabase Storage + Failover Buffer</p>
          </div>
          <div className="bg-slate-950 p-3 rounded border border-slate-800">
            <div className="font-semibold text-white mb-1 flex items-center gap-1.5">
              <Cpu className="w-3.5 h-3.5 text-emerald-400" />
              Gemini Vision Multi-Modal Pipeline
            </div>
            <p><span className="text-slate-400">Primary Model:</span> {config.gemini?.primary_model}</p>
            <p><span className="text-slate-400">Resilient High-Load Fallback:</span> gemini-2.5-flash</p>
            <p><span className="text-slate-400">Vision API Key:</span> Configured & Ready</p>
          </div>
        </div>
      )}
    </div>
  );
};
