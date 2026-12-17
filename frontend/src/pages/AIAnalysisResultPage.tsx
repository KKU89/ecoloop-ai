import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Sidebar } from '../components/Sidebar';
import { api } from '../services/api';
import { AIAnalysisResult, Device } from '../types';
import confetti from 'canvas-confetti';
import {
  Sparkles,
  CheckCircle2,
  Recycle,
  Wrench,
  Repeat,
  Leaf,
  DollarSign,
  QrCode,
  ArrowRight,
  AlertCircle,
  Truck,
  RotateCcw
} from 'lucide-react';

export const AIAnalysisResultPage: React.FC = () => {
  const navigate = useNavigate();
  const [analysis, setAnalysis] = useState<AIAnalysisResult | null>(null);
  const [registering, setRegistering] = useState(false);
  const [registeredDevice, setRegisteredDevice] = useState<Device | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const raw = sessionStorage.getItem('ecoloop_latest_analysis');
    if (!raw) {
      navigate('/upload');
      return;
    }
    try {
      setAnalysis(JSON.parse(raw));
    } catch {
      navigate('/upload');
    }
  }, [navigate]);

  if (!analysis) {
    return null;
  }

  const handleRegisterDevice = async () => {
    setRegistering(true);
    setError(null);

    try {
      const device = await api.createDevice({
        image_url: analysis.image_url,
        device_category: analysis.device_category,
        device_type: analysis.possible_device_type,
        brand_model: analysis.possible_device_type,
        physical_condition: analysis.visible_physical_condition,
        reuse_recommendation: analysis.reuse_recommendation,
        repair_recommendation: analysis.repair_recommendation,
        recycling_recommendation: analysis.recycling_recommendation,
        confidence_score: analysis.confidence_level,
        estimated_co2_saved_kg: analysis.estimated_co2_kg,
        estimated_material_value: analysis.estimated_value_usd,
        notes: analysis.is_unclear
          ? `Flagged for manual verification (${analysis.analyzed_by_model || 'Gemini Vision'})`
          : `AI Analyzed by ${analysis.analyzed_by_model || 'Gemini Vision'}`
      });

      setRegisteredDevice(device);
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 }
      });
    } catch (err: any) {
      setError(err.message || 'Failed to register device. Please try again.');
    } finally {
      setRegistering(false);
    }
  };

  return (
    <div className="flex bg-slate-50 min-h-[calc(100vh-5rem)]">
      <Sidebar currentRole="user" />

      <main className="flex-1 p-6 sm:p-8 lg:p-10 max-w-6xl overflow-y-auto">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold uppercase tracking-wider mb-2">
              <Sparkles className="w-3.5 h-3.5" />
              Intelligence Result Verified
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 font-['Space_Grotesk']">
              AI Circular Assessment Report
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Engine: <span className="font-mono text-slate-700">{analysis.analyzed_by_model || 'Gemini Multimodal Vision'}</span>
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Link
              to="/upload"
              className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold text-xs flex items-center gap-1.5 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Scan Another
            </Link>
          </div>
        </div>

        {error && (
          <div className="mb-6 p-4 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* If image was flagged as unclear */}
        {analysis.is_unclear && (
          <div className="mb-8 p-6 rounded-3xl bg-amber-50 border border-amber-200 text-amber-900">
            <h4 className="text-sm font-bold flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-amber-600" />
              Notice: Device Photograph Unclear or Ambiguous
            </h4>
            <p className="text-xs text-amber-800 mt-1">
              {analysis.unclear_message || 'The uploaded photo was too dark or blurry to guarantee high confidence identification. You may still proceed with registration for manual technician verification.'}
            </p>
          </div>
        )}

        {/* Top Summary Banner */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-xs mb-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left: Device Image Preview */}
          <div className="flex flex-col items-center justify-center">
            <div className="w-full max-w-xs h-64 rounded-2xl overflow-hidden shadow-md border-2 border-emerald-500/30 bg-slate-950 flex items-center justify-center">
              <img
                src={analysis.image_url}
                alt="Analyzed Device"
                className="w-full h-full object-contain"
                onError={(e) => {
                  (e.target as HTMLElement).style.display = 'none';
                }}
              />
            </div>
            <div className="mt-4 flex items-center gap-2">
              <span className="text-xs font-bold text-slate-500">Confidence Score:</span>
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-extrabold text-xs">
                {analysis.confidence_level}%
              </span>
            </div>
          </div>

          {/* Right: Primary Identification Details */}
          <div className="lg:col-span-2 space-y-4">
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                Device Classification
              </span>
              <h2 className="text-xl sm:text-2xl font-black text-slate-900 font-['Space_Grotesk'] mt-0.5">
                {analysis.possible_device_type}
              </h2>
              <span className="inline-block mt-1 text-xs font-bold text-emerald-700 bg-emerald-100 px-2.5 py-0.5 rounded-md">
                Category: {analysis.device_category}
              </span>
            </div>

            {/* Condition Box */}
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                Visible Physical Condition
              </span>
              <p className="text-xs text-slate-700 mt-1 leading-relaxed">
                {analysis.visible_physical_condition}
              </p>
            </div>

            {/* Environmental & Value Forecast */}
            <div className="grid grid-cols-2 gap-3 pt-2">
              <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-100 flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center font-bold shrink-0">
                  <Leaf className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-[11px] font-bold text-slate-500 uppercase">Estimated CO₂ Avoided</p>
                  <p className="text-xl font-black text-emerald-800 font-['Space_Grotesk']">
                    +{analysis.estimated_co2_kg} kg
                  </p>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-teal-50/70 border border-teal-100 flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-teal-600 text-white flex items-center justify-center font-bold shrink-0">
                  <DollarSign className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-[11px] font-bold text-slate-500 uppercase">Recoverable Scrap Value</p>
                  <p className="text-xl font-black text-teal-800 font-['Space_Grotesk']">
                    ~${analysis.estimated_value_usd}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Circular Recommendations Matrix */}
        <h3 className="text-lg font-bold text-slate-900 mb-4 font-['Space_Grotesk']">
          Tri-Pathway Circular Recommendations
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {/* 1. Reuse */}
          <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs flex flex-col justify-between">
            <div>
              <div className="w-10 h-10 rounded-2xl bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold mb-4">
                <Repeat className="w-5 h-5" />
              </div>
              <h4 className="text-sm font-bold text-slate-900 mb-1">1. Reuse & Donation</h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                {analysis.reuse_recommendation}
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-slate-100 text-[11px] font-bold text-emerald-700">
              Highest Circular Priority
            </div>
          </div>

          {/* 2. Repair */}
          <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs flex flex-col justify-between">
            <div>
              <div className="w-10 h-10 rounded-2xl bg-amber-100 text-amber-800 flex items-center justify-center font-bold mb-4">
                <Wrench className="w-5 h-5" />
              </div>
              <h4 className="text-sm font-bold text-slate-900 mb-1">2. Refurbish & Repair</h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                {analysis.repair_recommendation}
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-slate-100 text-[11px] font-bold text-amber-700">
              Component Modular Recovery
            </div>
          </div>

          {/* 3. Recycling */}
          <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs flex flex-col justify-between">
            <div>
              <div className="w-10 h-10 rounded-2xl bg-teal-100 text-teal-800 flex items-center justify-center font-bold mb-4">
                <Recycle className="w-5 h-5" />
              </div>
              <h4 className="text-sm font-bold text-slate-900 mb-1">3. Chemical & Metal Recycling</h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                {analysis.recycling_recommendation}
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-slate-100 text-[11px] font-bold text-teal-700">
              Zero Landfill Guarantee
            </div>
          </div>
        </div>

        {/* Registration CTA / Success Panel */}
        {registeredDevice ? (
          <div className="bg-white rounded-3xl p-8 border-2 border-emerald-500 shadow-xl text-center">
            <div className="w-16 h-16 rounded-3xl bg-emerald-100 text-emerald-800 flex items-center justify-center mx-auto mb-4">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full">
              Passport Created Successfully
            </span>
            <h2 className="text-2xl font-black text-slate-900 font-['Space_Grotesk'] mt-2">
              Device Registered in Circular Registry
            </h2>
            <p className="text-xs text-slate-500 font-mono mt-1">
              Unique ID: <strong className="text-forest-900 font-black">{registeredDevice.device_code}</strong>
            </p>

            {registeredDevice.qr_code_url && (
              <div className="mt-4 flex flex-col items-center">
                <img
                  src={registeredDevice.qr_code_url}
                  alt="Generated Device QR Code"
                  className="w-36 h-36 rounded-xl border border-emerald-200 p-1.5 bg-white shadow-xs"
                />
              </div>
            )}

            <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-3">
              <Link
                to={`/track/${registeredDevice.device_code}`}
                className="w-full sm:w-auto px-6 py-3 bg-slate-900 hover:bg-slate-950 text-white rounded-xl font-bold text-xs flex items-center justify-center gap-2 shadow-xs"
              >
                <QrCode className="w-4 h-4 text-emerald-400" />
                <span>View QR Tracking Passport</span>
              </Link>

              <Link
                to={`/request-pickup?deviceId=${registeredDevice.id}`}
                className="w-full sm:w-auto px-6 py-3 bg-emerald-500 hover:bg-emerald-400 text-forest-950 rounded-xl font-extrabold text-xs flex items-center justify-center gap-2 shadow-md shadow-emerald-500/20"
              >
                <Truck className="w-4 h-4" />
                <span>Schedule Free Doorstep Pickup</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        ) : (
          <div className="bg-forest-950 rounded-3xl p-8 text-white flex flex-col sm:flex-row items-center justify-between gap-6 shadow-xl">
            <div>
              <h3 className="text-xl font-bold font-['Space_Grotesk']">
                Ready to confirm this device registration?
              </h3>
              <p className="text-xs text-emerald-200 mt-1 max-w-lg leading-relaxed">
                Locking in this AI diagnostic creates an immutable device ID and official QR passport, allowing you to track its journey to licensed recyclers.
              </p>
            </div>

            <button
              onClick={handleRegisterDevice}
              disabled={registering}
              className="shrink-0 px-8 py-4 bg-emerald-500 hover:bg-emerald-400 text-forest-950 font-black text-xs rounded-2xl shadow-lg shadow-emerald-500/30 hover:shadow-xl transition-all flex items-center gap-2 disabled:opacity-50"
            >
              {registering ? (
                <>
                  <div className="w-4 h-4 border-2 border-forest-950 border-t-transparent rounded-full animate-spin"></div>
                  <span>Generating QR Passport...</span>
                </>
              ) : (
                <>
                  <QrCode className="w-4 h-4" />
                  <span>{analysis.is_unclear ? 'Register for Manual Verification & QR' : 'Register Device & Generate QR Code'}</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </div>
        )}
      </main>
    </div>
  );
};
