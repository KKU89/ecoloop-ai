import React from 'react';
import { Link } from 'react-router-dom';
import { Recycle, Heart, ShieldCheck, Leaf } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-slate-950 text-slate-400 border-t border-slate-900 pt-12 pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          
          <div className="space-y-4 md:col-span-1">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg overflow-hidden bg-emerald-900 flex items-center justify-center">
                <img src="/logo.jpg" alt="EcoLoop" className="w-full h-full object-cover" />
              </div>
              <span className="text-lg font-bold text-white tracking-tight">
                Eco<span className="text-emerald-500">Loop</span> AI
              </span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              AI-Powered E-Waste Intelligence, QR Lifecycle Tracking & Circular Economy Matching Platform.
            </p>
            <div className="flex items-center gap-2 text-xs text-emerald-400 font-medium">
              <Leaf className="w-3.5 h-3.5" />
              Zero Landfill Tech Initiative
            </div>
          </div>

          <div>
            <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-3">Platform</h4>
            <ul className="space-y-2 text-xs">
              <li><Link to="/upload" className="hover:text-emerald-400 transition-colors">AI E-Waste Diagnostics</Link></li>
              <li><Link to="/track/ECL-2026-94812" className="hover:text-emerald-400 transition-colors">QR Code Lifecycle Tracking</Link></li>
              <li><Link to="/request-pickup" className="hover:text-emerald-400 transition-colors">Doorstep Collection Request</Link></li>
              <li><Link to="/impact" className="hover:text-emerald-400 transition-colors">Environmental Impact Dashboard</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-3">Circular Network</h4>
            <ul className="space-y-2 text-xs">
              <li><span className="text-slate-300">Certified Recyclers: EPA & R2 Standard</span></li>
              <li><span className="text-slate-300">Critical Rare Earth Extraction</span></li>
              <li><span className="text-slate-300">Battery Lithium Segregation</span></li>
              <li><span className="text-slate-300">Refurbished Device Redistribution</span></li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-3">Powered By</h4>
            <div className="space-y-2 text-xs">
              <p className="text-slate-300 font-medium">Google Gemini Vision API</p>
              <p className="text-slate-400">Model: gemini-3.8-flash (Multi-modal)</p>
              <p className="text-slate-300 font-medium mt-2">Supabase PostgreSQL</p>
              <p className="text-slate-400">Row Level Security & Encrypted Storage</p>
            </div>
          </div>

        </div>

        <div className="border-t border-slate-900 pt-6 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500">
          <p>© {new Date().getFullYear()} EcoLoop AI Platform. All rights reserved.</p>
          <p className="flex items-center gap-1 mt-2 sm:mt-0">
            Engineered for Sustainable Future with <Heart className="w-3 h-3 text-emerald-500 fill-emerald-500" />
          </p>
        </div>
      </div>
    </footer>
  );
};
