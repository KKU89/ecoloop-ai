import React, { useEffect, useState } from 'react';
import { api } from '../services/api';
import { EnvironmentalImpactData } from '../types';
import {
  Leaf,
  Globe2,
  TreeDeciduous,
  Droplets,
  ShieldCheck,
  Award,
  Sparkles,
  ArrowRight,
  TrendingUp,
  AlertTriangle,
  Cpu,
  Share2
} from 'lucide-react';
import { Link } from 'react-router-dom';

export const EnvironmentalImpactPage: React.FC = () => {
  const [impact, setImpact] = useState<EnvironmentalImpactData | null>(null);
  const [loading, setLoading] = useState(true);

  // Interactive Simulator
  const [calcQty, setCalcQty] = useState(3);
  const [calcType, setCalcType] = useState('laptop');

  useEffect(() => {
    api.getImpact()
      .then(setImpact)
      .catch((err) => console.warn(err))
      .finally(() => setLoading(false));
  }, []);

  const calculateOffsets = () => {
    const multipliers: Record<string, { co2: number; metals: number; lead: number }> = {
      laptop: { co2: 18.5, metals: 280, lead: 0.65 },
      smartphone: { co2: 8.2, metals: 65, lead: 0.15 },
      pcb: { co2: 24.0, metals: 420, lead: 1.2 },
      battery: { co2: 14.5, metals: 190, lead: 0.8 },
      monitor: { co2: 32.0, metals: 350, lead: 2.1 }
    };
    const m = multipliers[calcType] || multipliers.laptop;
    return {
      co2: (m.co2 * calcQty).toFixed(1),
      metals: (m.metals * calcQty).toFixed(0),
      lead: (m.lead * calcQty).toFixed(2),
      trees: ((m.co2 * calcQty) / 21.77).toFixed(1)
    };
  };

  const simResult = calculateOffsets();

  return (
    <div className="min-h-screen bg-slate-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-12">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold uppercase tracking-wider mb-3">
            <Globe2 className="w-3.5 h-3.5" />
            Global Circular Metrics & Ecological Ledger
          </div>
          <h1 className="text-3xl sm:text-5xl font-black text-slate-900 font-['Space_Grotesk'] tracking-tight">
            Our Planetary Environmental Impact
          </h1>
          <p className="mt-4 text-sm sm:text-base text-slate-600 leading-relaxed">
            Every electronic device repurposed or refined via EcoLoop directly mitigates greenhouse gas emissions, halts heavy toxic metal leeching, and preserves scarce geological minerals.
          </p>
        </div>

        {/* Big Impact Numbers Banner */}
        <div className="bg-gradient-to-br from-emerald-950 via-forest-900 to-forest-950 text-white rounded-3xl p-8 sm:p-12 shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none"></div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6 relative z-10 text-center">
            {/* 1. Devices */}
            <div className="p-4 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-xs">
              <span className="text-[10px] font-bold uppercase text-emerald-300">Diverted Hardware</span>
              <p className="text-3xl sm:text-4xl font-black font-['Space_Grotesk'] text-white mt-1">
                {loading ? '—' : impact?.impact_metrics?.total_devices_diverted ?? 0}
              </p>
              <p className="text-[10px] text-emerald-200 mt-1">Units from landfills</p>
            </div>

            {/* 2. CO2 Avoided */}
            <div className="p-4 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-xs">
              <span className="text-[10px] font-bold uppercase text-emerald-300">CO₂ Avoided</span>
              <p className="text-3xl sm:text-4xl font-black font-['Space_Grotesk'] text-emerald-400 mt-1">
                {loading ? '—' : impact?.impact_metrics?.co2_emissions_avoided_kg ?? 0} <span className="text-xs">kg</span>
              </p>
              <p className="text-[10px] text-emerald-200 mt-1">Net greenhouse offset</p>
            </div>

            {/* 3. Trees */}
            <div className="p-4 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-xs">
              <span className="text-[10px] font-bold uppercase text-emerald-300">Trees Equiv.</span>
              <p className="text-3xl sm:text-4xl font-black font-['Space_Grotesk'] text-lime-300 mt-1">
                {loading ? '—' : impact?.impact_metrics?.equivalent_trees_planted ?? 0}
              </p>
              <p className="text-[10px] text-emerald-200 mt-1">Annual tree absorption</p>
            </div>

            {/* 4. Water Saved */}
            <div className="p-4 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-xs">
              <span className="text-[10px] font-bold uppercase text-emerald-300">Water Preserved</span>
              <p className="text-3xl sm:text-4xl font-black font-['Space_Grotesk'] text-teal-300 mt-1">
                {loading ? '—' : impact?.impact_metrics?.water_preserved_liters ?? 0} <span className="text-xs">L</span>
              </p>
              <p className="text-[10px] text-emerald-200 mt-1">Manufacturing savings</p>
            </div>

            {/* 5. Toxic Metals */}
            <div className="p-4 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-xs">
              <span className="text-[10px] font-bold uppercase text-emerald-300">Toxic Lead Blocked</span>
              <p className="text-3xl sm:text-4xl font-black font-['Space_Grotesk'] text-amber-300 mt-1">
                {loading ? '—' : impact?.impact_metrics?.toxic_lead_diverted_kg ?? 0} <span className="text-xs">kg</span>
              </p>
              <p className="text-[10px] text-emerald-200 mt-1">Prevented soil leaching</p>
            </div>

            {/* 6. Gold/Copper */}
            <div className="p-4 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-xs">
              <span className="text-[10px] font-bold uppercase text-emerald-300">Precious Elements</span>
              <p className="text-3xl sm:text-4xl font-black font-['Space_Grotesk'] text-yellow-300 mt-1">
                {loading ? '—' : impact?.impact_metrics?.precious_metals_reclaimed_g ?? 0} <span className="text-xs">g</span>
              </p>
              <p className="text-[10px] text-emerald-200 mt-1">Gold, Silver & Copper</p>
            </div>
          </div>
        </div>

        {/* Interactive Impact Calculator Simulator */}
        <div className="bg-white rounded-3xl p-8 sm:p-10 border border-slate-200/90 shadow-lg">
          <div className="max-w-2xl mx-auto text-center mb-8">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-700 bg-emerald-100 px-3 py-1 rounded-full">
              Interactive Estimator
            </span>
            <h2 className="text-2xl font-black text-slate-900 mt-2 font-['Space_Grotesk']">
              Simulate Your Household / Enterprise E-Waste Offset
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              Select your obsolete hardware to discover tangible environmental returns prior to collection.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
            {/* Form Controls */}
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Select Electronic Class</label>
                <select
                  value={calcType}
                  onChange={(e) => setCalcType(e.target.value)}
                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-hidden focus:ring-2 focus:ring-emerald-500/20"
                >
                  <option value="laptop">Laptops & Workstations (~18.5 kg CO₂)</option>
                  <option value="smartphone">Smartphones & Handhelds (~8.2 kg CO₂)</option>
                  <option value="pcb">Circuit Boards & Motherboards (~24.0 kg CO₂)</option>
                  <option value="battery">Lithium Battery Packs (~14.5 kg CO₂)</option>
                  <option value="monitor">Monitors & Display Panels (~32.0 kg CO₂)</option>
                </select>
              </div>

              <div>
                <div className="flex items-center justify-between text-xs font-bold text-slate-700 mb-1">
                  <span>Number of Units: {calcQty}</span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={50}
                  value={calcQty}
                  onChange={(e) => setCalcQty(parseInt(e.target.value))}
                  className="w-full accent-emerald-600 cursor-pointer"
                />
              </div>

              <Link
                to="/upload"
                className="inline-flex items-center justify-center w-full py-3 bg-forest-900 hover:bg-forest-950 text-white font-bold text-xs rounded-xl shadow-xs transition-colors gap-2 mt-4"
              >
                <Sparkles className="w-4 h-4 text-emerald-400" />
                Upload & Register These Devices Now
              </Link>
            </div>

            {/* Calculated Results Box */}
            <div className="bg-slate-50 p-6 rounded-3xl border border-slate-200 space-y-4">
              <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                Projected Ecological Yield
              </h4>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="p-3 bg-white rounded-2xl border border-slate-200/80 shadow-2xs">
                  <span className="text-[10px] text-slate-400 font-bold uppercase">Avoided Carbon</span>
                  <p className="text-xl font-black text-emerald-700 font-['Space_Grotesk'] mt-0.5">
                    {simResult.co2} kg CO₂
                  </p>
                </div>

                <div className="p-3 bg-white rounded-2xl border border-slate-200/80 shadow-2xs">
                  <span className="text-[10px] text-slate-400 font-bold uppercase">Precious Metals</span>
                  <p className="text-xl font-black text-teal-700 font-['Space_Grotesk'] mt-0.5">
                    {simResult.metals} g
                  </p>
                </div>

                <div className="p-3 bg-white rounded-2xl border border-slate-200/80 shadow-2xs">
                  <span className="text-[10px] text-slate-400 font-bold uppercase">Toxic Leaching Halted</span>
                  <p className="text-xl font-black text-amber-700 font-['Space_Grotesk'] mt-0.5">
                    {simResult.lead} kg Lead
                  </p>
                </div>

                <div className="p-3 bg-white rounded-2xl border border-slate-200/80 shadow-2xs">
                  <span className="text-[10px] text-slate-400 font-bold uppercase">Equivalent Trees</span>
                  <p className="text-xl font-black text-lime-700 font-['Space_Grotesk'] mt-0.5">
                    {simResult.trees} Trees/Yr
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* UN Sustainable Development Goals Alignment */}
        <div className="bg-white rounded-3xl p-8 border border-slate-200/80 shadow-xs">
          <div className="text-center max-w-xl mx-auto mb-8">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-700 bg-emerald-100 px-3 py-1 rounded-full">
              Global Standards
            </span>
            <h3 className="text-xl font-bold text-slate-900 mt-2 font-['Space_Grotesk']">
              United Nations Sustainable Development Goals
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              EcoLoop operations conform directly with internationally certified SDG frameworks.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-5 rounded-2xl bg-amber-50/70 border border-amber-200">
              <span className="text-xs font-bold text-amber-800 bg-amber-100 px-2 py-0.5 rounded">
                SDG 12
              </span>
              <h4 className="text-sm font-bold text-amber-950 mt-2">Responsible Consumption</h4>
              <p className="text-xs text-amber-800 mt-1 leading-relaxed">
                Transitioning hardware consumption from linear take-make-waste to circular secondary reuse.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-emerald-50/70 border border-emerald-200">
              <span className="text-xs font-bold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded">
                SDG 13
              </span>
              <h4 className="text-sm font-bold text-emerald-950 mt-2">Climate Action</h4>
              <p className="text-xs text-emerald-800 mt-1 leading-relaxed">
                Directly reducing virgin mining extraction emissions by recycling copper, gold and rare earths.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-teal-50/70 border border-teal-200">
              <span className="text-xs font-bold text-teal-800 bg-teal-100 px-2 py-0.5 rounded">
                SDG 11
              </span>
              <h4 className="text-sm font-bold text-teal-950 mt-2">Sustainable Communities</h4>
              <p className="text-xs text-teal-800 mt-1 leading-relaxed">
                Removing toxic municipal solid waste from local drainage systems and community dumps.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-blue-50/70 border border-blue-200">
              <span className="text-xs font-bold text-blue-800 bg-blue-100 px-2 py-0.5 rounded">
                SDG 9
              </span>
              <h4 className="text-sm font-bold text-blue-950 mt-2">Clean Innovation</h4>
              <p className="text-xs text-blue-800 mt-1 leading-relaxed">
                Applying artificial intelligence and cryptographic traceability to modernize environmental logistics.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
