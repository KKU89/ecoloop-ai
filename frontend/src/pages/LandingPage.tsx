import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Recycle,
  Truck,
  Leaf,
  Cpu,
  QrCode,
  Globe2,
  Award,
  CheckCircle2,
  TrendingUp,
  Building2
} from 'lucide-react';
import { api } from '../services/api';
import { EnvironmentalImpactData } from '../types';

export const LandingPage: React.FC = () => {
  const [impact, setImpact] = useState<EnvironmentalImpactData | null>(null);

  useEffect(() => {
    api.getImpact()
      .then(setImpact)
      .catch((err) => console.warn('Could not load impact metrics for landing:', err));
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">
      {/* Hero Section */}
      <section className="relative overflow-hidden pt-12 pb-20 lg:pt-20 lg:pb-28 bg-gradient-to-b from-emerald-950 via-forest-900 to-forest-950 text-white">
        {/* Glow backdrop effects */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[450px] bg-emerald-500/15 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute top-0 right-0 w-96 h-96 bg-lime-400/10 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center max-w-3xl mx-auto">
            {/* Pill */}
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-400/25 text-emerald-300 text-xs font-bold tracking-wide uppercase mb-6 shadow-xs animate-in fade-in duration-300">
              <Sparkles className="w-4 h-4 text-emerald-400" />
              <span>Next-Gen Gemini Vision E-Waste Intelligence</span>
            </div>

            {/* Heading */}
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-[1.1] font-['Space_Grotesk']">
              Turn Electronic Waste into{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 via-teal-300 to-lime-300">
                Circular Capital
              </span>
            </h1>

            {/* Subheading */}
            <p className="mt-6 text-lg sm:text-xl text-emerald-100/90 leading-relaxed font-normal">
              EcoLoop AI uses Google Gemini multimodal vision to instantly identify outdated devices, assess component health, schedule certified doorstep pickup, and track material lifecycle with verifiable QR passports.
            </p>

            {/* Hero CTAs */}
            <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link
                to="/upload"
                className="w-full sm:w-auto px-8 py-4 bg-emerald-500 hover:bg-emerald-400 text-forest-950 font-extrabold text-base rounded-2xl shadow-xl shadow-emerald-500/25 hover:shadow-emerald-400/30 transition-all flex items-center justify-center gap-2 group"
              >
                <Sparkles className="w-5 h-5 group-hover:scale-110 transition-transform" />
                <span>Scan Your Device with AI</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Link>

              <Link
                to="/register"
                className="w-full sm:w-auto px-8 py-4 bg-white/10 hover:bg-white/15 border border-white/20 text-white font-bold text-base rounded-2xl backdrop-blur-sm transition-all flex items-center justify-center gap-2"
              >
                <span>Create Free Account</span>
              </Link>
            </div>

            {/* Trust features row */}
            <div className="mt-14 pt-8 border-t border-emerald-800/60 grid grid-cols-2 md:grid-cols-4 gap-4 text-left">
              <div className="flex items-center gap-3">
                <ShieldCheck className="w-6 h-6 text-emerald-400 shrink-0" />
                <div>
                  <p className="text-xs font-bold text-white">EPA Certified</p>
                  <p className="text-[11px] text-emerald-200">Licensed Recyclers</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <QrCode className="w-6 h-6 text-emerald-400 shrink-0" />
                <div>
                  <p className="text-xs font-bold text-white">Digital Passports</p>
                  <p className="text-[11px] text-emerald-200">End-to-End QR Audit</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <Leaf className="w-6 h-6 text-emerald-400 shrink-0" />
                <div>
                  <p className="text-xs font-bold text-white">Carbon Offsets</p>
                  <p className="text-[11px] text-emerald-200">CO2 & Metals Tracked</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <Award className="w-6 h-6 text-emerald-400 shrink-0" />
                <div>
                  <p className="text-xs font-bold text-white">Green Certificates</p>
                  <p className="text-[11px] text-emerald-200">Proof of Destruction</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Live Impact Counters Section */}
      <section className="relative -mt-8 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 z-20">
        <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-xl border border-slate-200/90 grid grid-cols-2 md:grid-cols-4 gap-6">
          <div className="text-center p-4 rounded-2xl bg-slate-50 border border-slate-100">
            <p className="text-3xl sm:text-4xl font-black text-forest-900 font-['Space_Grotesk']">
              {impact?.impact_metrics?.total_devices_diverted ?? '—'}
            </p>
            <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mt-1">
              Devices Diverted
            </p>
          </div>

          <div className="text-center p-4 rounded-2xl bg-slate-50 border border-slate-100">
            <p className="text-3xl sm:text-4xl font-black text-emerald-600 font-['Space_Grotesk']">
              {impact?.impact_metrics?.co2_emissions_avoided_kg ?? '—'} kg
            </p>
            <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mt-1">
              CO₂ Emissions Saved
            </p>
          </div>

          <div className="text-center p-4 rounded-2xl bg-slate-50 border border-slate-100">
            <p className="text-3xl sm:text-4xl font-black text-teal-600 font-['Space_Grotesk']">
              {impact?.impact_metrics?.precious_metals_reclaimed_g ?? '—'} g
            </p>
            <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mt-1">
              Gold & Copper Recovered
            </p>
          </div>

          <div className="text-center p-4 rounded-2xl bg-slate-50 border border-slate-100">
            <p className="text-3xl sm:text-4xl font-black text-lime-600 font-['Space_Grotesk']">
              100%
            </p>
            <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mt-1">
              Landfill Diversion
            </p>
          </div>
        </div>
      </section>

      {/* How it Works Workflow */}
      <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <span className="text-xs font-extrabold uppercase tracking-wider text-emerald-700 bg-emerald-100 px-3 py-1 rounded-full">
            Transparent Circular Lifecycle
          </span>
          <h2 className="text-3xl sm:text-4xl font-black text-slate-900 mt-3 font-['Space_Grotesk']">
            How EcoLoop AI Works
          </h2>
          <p className="text-slate-600 mt-3 text-sm sm:text-base leading-relaxed">
            From your junk drawer to verified second-life hardware and raw elemental refinement in four simple steps.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Step 1 */}
          <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs hover:shadow-lg transition-all group">
            <div className="w-14 h-14 rounded-2xl bg-emerald-100 text-emerald-800 flex items-center justify-center font-black text-xl mb-6 group-hover:scale-110 transition-transform">
              1
            </div>
            <h3 className="text-lg font-bold text-slate-900 mb-2">Snap & Upload</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Take a photo of any broken or obsolete gadget—laptops, smartphones, circuit boards, or batteries.
            </p>
          </div>

          {/* Step 2 */}
          <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs hover:shadow-lg transition-all group">
            <div className="w-14 h-14 rounded-2xl bg-teal-100 text-teal-800 flex items-center justify-center font-black text-xl mb-6 group-hover:scale-110 transition-transform">
              2
            </div>
            <h3 className="text-lg font-bold text-slate-900 mb-2">AI Diagnostics</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Gemini Vision classifies category, inspects physical integrity, and formulates Reuse vs. Repair vs. Material Recovery paths.
            </p>
          </div>

          {/* Step 3 */}
          <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs hover:shadow-lg transition-all group">
            <div className="w-14 h-14 rounded-2xl bg-amber-100 text-amber-800 flex items-center justify-center font-black text-xl mb-6 group-hover:scale-110 transition-transform">
              3
            </div>
            <h3 className="text-lg font-bold text-slate-900 mb-2">QR Code & Pickup</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              A unique digital passport QR code is generated. Schedule free doorstep collection at your convenient date and time.
            </p>
          </div>

          {/* Step 4 */}
          <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs hover:shadow-lg transition-all group">
            <div className="w-14 h-14 rounded-2xl bg-forest-100 text-forest-900 flex items-center justify-center font-black text-xl mb-6 group-hover:scale-110 transition-transform">
              4
            </div>
            <h3 className="text-lg font-bold text-slate-900 mb-2">Track & Certify</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Watch real-time chain-of-custody updates through facility sorting and receive an official Green Recycling Certificate.
            </p>
          </div>
        </div>
      </section>

      {/* AI Features Spotlight */}
      <section className="py-16 bg-slate-100/60 border-y border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <span className="text-xs font-extrabold uppercase tracking-wider text-emerald-700 bg-emerald-100 px-3 py-1 rounded-full">
                Multimodal Computer Vision
              </span>
              <h2 className="text-3xl sm:text-4xl font-black text-slate-900 mt-4 font-['Space_Grotesk'] leading-tight">
                No Manual Specs Entry. Just Show the Lens.
              </h2>
              <p className="mt-4 text-slate-600 text-sm sm:text-base leading-relaxed">
                Traditional recycling forms require looking up complex serials and model numbers. EcoLoop uses advanced vision intelligence to categorize hardware, assess housing damage, and evaluate toxic substance risks automatically.
              </p>

              <div className="mt-6 space-y-3">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                  <p className="text-xs text-slate-700">
                    <strong className="text-slate-900">Physical Exterior Analysis:</strong> Distinguishes surface blemishes from cracked LCD panels and chassis breaks.
                  </p>
                </div>
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                  <p className="text-xs text-slate-700">
                    <strong className="text-slate-900">Hazard & Battery Safety:</strong> Flags swollen lithium cells, mercury backlights, and capacitor leakage risks.
                  </p>
                </div>
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                  <p className="text-xs text-slate-700">
                    <strong className="text-slate-900">Honest Diagnostic Guardrails:</strong> Transparently states when internal electronics cannot be determined without disassembly.
                  </p>
                </div>
              </div>

              <div className="mt-8">
                <Link
                  to="/upload"
                  className="inline-flex items-center gap-2 px-6 py-3.5 bg-forest-900 hover:bg-forest-950 text-white rounded-xl font-bold text-sm shadow-md transition-all"
                >
                  <Sparkles className="w-4 h-4 text-emerald-400" />
                  Try AI Scanner Now
                </Link>
              </div>
            </div>

            {/* Visual Card Mock */}
            <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-xl border border-slate-200/90 relative">
              <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-red-400" />
                  <div className="w-3 h-3 rounded-full bg-amber-400" />
                  <div className="w-3 h-3 rounded-full bg-emerald-400" />
                </div>
                <span className="text-xs font-mono text-slate-400">Gemini-Vision-Engine</span>
              </div>

              <div className="mt-6 space-y-4">
                <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-100">
                  <p className="text-[11px] font-bold uppercase text-emerald-800">Identified Category</p>
                  <p className="text-base font-bold text-forest-950 mt-0.5">Computing & IT Equipment (Dell Latitude 7490)</p>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                    <p className="text-[10px] font-bold text-slate-400 uppercase">Confidence</p>
                    <p className="text-lg font-bold text-emerald-700">94.5%</p>
                  </div>
                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                    <p className="text-[10px] font-bold text-slate-400 uppercase">CO₂ Offset</p>
                    <p className="text-lg font-bold text-teal-700">18.4 kg</p>
                  </div>
                </div>

                <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 text-xs text-slate-600">
                  <strong className="text-slate-800">Recommendation:</strong> Chassis intact. Suitable for SSD wipe and student donation. Segregate internal lithium battery before shredding.
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Recycler Network Showcase */}
      <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="text-xs font-extrabold uppercase tracking-wider text-emerald-700 bg-emerald-100 px-3 py-1 rounded-full">
            Certified Logistics & Refining
          </span>
          <h2 className="text-3xl font-black text-slate-900 mt-3 font-['Space_Grotesk']">
            Our Certified Circular Partners
          </h2>
          <p className="text-slate-600 text-sm mt-2">
            Every e-waste item is picked up by licensed logistics handlers and processed by EPA-authorized recyclers.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xs">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold">
                <Building2 className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-slate-900">GreenCycle Technologies</h4>
                <p className="text-xs text-slate-400">Austin, TX • EPA-TX-9981</p>
              </div>
            </div>
            <p className="text-xs text-slate-600 mb-3">
              Specialized in high-density electronics, PCB reclamation, and clean room data sanitation.
            </p>
            <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md">
              Rating: 4.95 ★★★★★
            </span>
          </div>

          <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xs">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-xl bg-teal-100 text-teal-800 flex items-center justify-center font-bold">
                <Building2 className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-slate-900">EcoMetals Refining</h4>
                <p className="text-xs text-slate-400">San Jose, CA • CAL-EPA-5021</p>
              </div>
            </div>
            <p className="text-xs text-slate-600 mb-3">
              Hydrometallurgical extraction of gold, copper, and rare-earth neodymium magnets.
            </p>
            <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md">
              Rating: 4.88 ★★★★★
            </span>
          </div>

          <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xs">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-xl bg-forest-100 text-forest-900 flex items-center justify-center font-bold">
                <Building2 className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-slate-900">ReLoop Solutions</h4>
                <p className="text-xs text-slate-400">Chicago, IL • IL-RCR-4100</p>
              </div>
            </div>
            <p className="text-xs text-slate-600 mb-3">
              High-volume cathode ray and display panel recycling with closed-loop plastic granulators.
            </p>
            <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md">
              Rating: 4.79 ★★★★★
            </span>
          </div>
        </div>
      </section>

      {/* Call to Action Banner */}
      <section className="py-16 bg-forest-950 text-white text-center relative overflow-hidden">
        <div className="max-w-4xl mx-auto px-4 relative z-10">
          <h2 className="text-3xl sm:text-4xl font-black font-['Space_Grotesk']">
            Ready to responsibly recycle your old electronics?
          </h2>
          <p className="mt-4 text-emerald-200 text-sm sm:text-base max-w-xl mx-auto">
            Take a picture now, view AI circular diagnostics in 3 seconds, and receive an instant QR passport.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <Link
              to="/upload"
              className="px-8 py-3.5 bg-emerald-500 hover:bg-emerald-400 text-forest-950 font-extrabold text-sm rounded-xl shadow-lg transition-all"
            >
              Analyze Your E-Waste
            </Link>
            <Link
              to="/register"
              className="px-8 py-3.5 bg-white/10 hover:bg-white/20 border border-white/20 text-white font-bold text-sm rounded-xl transition-all"
            >
              Create Account
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-400 py-12 border-t border-slate-800 text-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-4 gap-8">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <div className="w-8 h-8 rounded-lg overflow-hidden border border-emerald-500/30">
                <img src="/logo.jpg" alt="Logo" className="w-full h-full object-cover" />
              </div>
              <span className="text-base font-black text-white font-['Space_Grotesk']">
                Eco<span className="text-emerald-400">Loop</span> AI
              </span>
            </div>
            <p className="text-slate-500 leading-relaxed">
              AI-Powered E-Waste Intelligence, Tracking & Circular Economy Platform.
            </p>
          </div>

          <div>
            <p className="font-bold text-white mb-3 uppercase tracking-wider text-[11px]">Platform</p>
            <ul className="space-y-2">
              <li><Link to="/upload" className="hover:text-emerald-400">AI Scanner</Link></li>
              <li><Link to="/impact" className="hover:text-emerald-400">Impact Dashboard</Link></li>
              <li><Link to="/my-devices" className="hover:text-emerald-400">Device Tracking</Link></li>
            </ul>
          </div>

          <div>
            <p className="font-bold text-white mb-3 uppercase tracking-wider text-[11px]">Compliance</p>
            <ul className="space-y-2">
              <li>UN SDG 12: Responsible Consumption</li>
              <li>EPA R2 E-Waste Stewardship</li>
              <li>WEEE Directive Alignment</li>
              <li>End-to-End Cryptographic Audit</li>
            </ul>
          </div>

          <div>
            <p className="font-bold text-white mb-3 uppercase tracking-wider text-[11px]">Infrastructure</p>
            <p className="text-slate-500 leading-relaxed">
              Connected with Supabase PostgreSQL, Supabase Storage & Google Gemini Vision API.
            </p>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-12 pt-6 border-t border-slate-800 text-center text-slate-500">
          © {new Date().getFullYear()} EcoLoop AI Platform. All rights reserved.
        </div>
      </footer>
    </div>
  );
};
