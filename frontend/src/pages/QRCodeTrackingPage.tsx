import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { TrackingTimeline } from '../components/TrackingTimeline';
import { QRCodeSVG } from 'qrcode.react';
import { Device, TrackingEvent, RecyclingCertificate } from '../types';
import {
  ShieldCheck,
  QrCode,
  Leaf,
  CheckCircle2,
  AlertCircle,
  Award,
  Share2,
  Printer,
  Compass,
  ArrowLeft,
  Search
} from 'lucide-react';

export const QRCodeTrackingPage: React.FC = () => {
  const { deviceCode } = useParams<{ deviceCode: string }>();
  const navigate = useNavigate();

  const [lookupCode, setLookupCode] = useState(deviceCode || '');
  const [device, setDevice] = useState<Device | null>(null);
  const [events, setEvents] = useState<TrackingEvent[]>([]);
  const [certificate, setCertificate] = useState<RecyclingCertificate | null>(null);
  const [loading, setLoading] = useState(Boolean(deviceCode));
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!deviceCode) {
      setLoading(false);
      setDevice(null);
      setError(null);
      return;
    }
    setLookupCode(deviceCode);
    setLoading(true);
    setError(null);
    api.getTracking(deviceCode)
      .then((res) => {
        setDevice(res.device);
        setEvents(res.events || (res as any).timeline || (res.device as any)?.timeline || []);
        if (res.certificate) {
          setCertificate(res.certificate);
        }
      })
      .catch((err) => {
        setError(err.message || 'Device tracking passport not found in circular registry.');
      })
      .finally(() => {
        setLoading(false);
      });
  }, [deviceCode]);

  const handleLookupSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = lookupCode.trim();
    if (cleaned) {
      navigate(`/track/${encodeURIComponent(cleaned)}`);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: `EcoLoop Tracking Passport: ${deviceCode}`,
        url: window.location.href
      }).catch(() => {});
    } else {
      navigator.clipboard.writeText(window.location.href);
      alert('Tracking passport link copied to clipboard!');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4">
        <div className="w-10 h-10 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin"></div>
        <p className="text-xs text-slate-500 mt-3 font-medium">Verifying cryptographic device passport...</p>
      </div>
    );
  }

  if (!deviceCode) {
    return (
      <div className="min-h-[calc(100vh-5rem)] bg-slate-50 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-3xl p-8 border border-slate-200/90 shadow-xl text-center">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-emerald-100 text-emerald-800 mb-4">
            <QrCode className="w-7 h-7" />
          </div>
          <h1 className="text-2xl font-black text-slate-900 font-['Space_Grotesk']">
            Track E-Waste Device Passport
          </h1>
          <p className="text-xs text-slate-500 mt-1.5 mb-6">
            Enter your unique EcoLoop Device ID (for example, <span className="font-mono font-bold text-slate-700">ECL-2026-94812</span>) or scan its QR code to view chain-of-custody history.
          </p>
          <form onSubmit={handleLookupSubmit} className="space-y-3">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3 pointer-events-none" />
              <input
                type="text"
                required
                value={lookupCode}
                onChange={(e) => setLookupCode(e.target.value)}
                placeholder="Enter Device Code (e.g. ECL-2026-94812)"
                className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono font-semibold focus:outline-hidden focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
              />
            </div>
            <button
              type="submit"
              className="w-full py-3 bg-forest-900 hover:bg-forest-950 text-white rounded-xl text-xs font-bold shadow-md transition-colors"
            >
              Track Device
            </button>
          </form>
        </div>
      </div>
    );
  }

  if (error || !device) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4 text-center">
        <AlertCircle className="w-12 h-12 text-red-500 mb-3" />
        <h2 className="text-xl font-bold text-slate-900 font-['Space_Grotesk']">
          Tracking Record Not Found
        </h2>
        <p className="text-xs text-slate-500 mt-1 max-w-sm">
          {error || `No verified device corresponds to code "${deviceCode}". Please verify QR code integrity.`}
        </p>
        <div className="mt-6 flex items-center gap-3">
          <Link
            to="/track"
            className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-800 rounded-xl text-xs font-bold"
          >
            Search Another ID
          </Link>
          <Link
            to="/"
            className="px-4 py-2 bg-forest-900 text-white rounded-xl text-xs font-bold shadow-xs"
          >
            Return to EcoLoop Home
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Top Header Card */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-md">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-100">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-forest-900 text-white flex items-center justify-center font-bold shadow-md shadow-forest-950/20">
                <ShieldCheck className="w-6 h-6 text-emerald-400" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-extrabold uppercase tracking-wider text-emerald-700 bg-emerald-100 px-2.5 py-0.5 rounded-full">
                    Official Digital Passport
                  </span>
                  <span className="text-[11px] font-mono text-slate-400">Public Audit</span>
                </div>
                <h1 className="text-2xl font-black text-slate-900 font-['Space_Grotesk'] mt-0.5">
                  {device.device_type}
                </h1>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={handleShare}
                className="p-2 text-slate-500 hover:text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors"
              >
                <Share2 className="w-4 h-4" /> Share
              </button>
              <button
                onClick={handlePrint}
                className="p-2 text-slate-500 hover:text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors"
              >
                <Printer className="w-4 h-4" /> Print
              </button>
            </div>
          </div>

          {/* Quick Passport Details */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-6">
            <div className="flex flex-col items-center justify-center p-4 bg-slate-50 rounded-2xl border border-slate-100">
              <QRCodeSVG
                value={window.location.href}
                size={130}
                fgColor="#14532d"
                level="M"
              />
              <p className="text-[10px] font-mono text-slate-400 mt-2 font-bold">{device.device_code}</p>
            </div>

            <div className="sm:col-span-2 space-y-3">
              <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl">
                <span className="text-xs text-slate-400 font-bold uppercase">Current Status</span>
                <span className="px-3 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800">
                  {device.current_status}
                </span>
              </div>

              <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl">
                <span className="text-xs text-slate-400 font-bold uppercase">Category</span>
                <span className="text-xs font-bold text-slate-800">{device.device_category}</span>
              </div>

              <div className="flex items-center justify-between p-3 bg-emerald-50/70 border border-emerald-100 rounded-xl">
                <span className="text-xs text-emerald-800 font-bold uppercase flex items-center gap-1">
                  <Leaf className="w-3.5 h-3.5" /> Environmental Impact
                </span>
                <span className="text-sm font-black text-emerald-800 font-['Space_Grotesk']">
                  +{device.estimated_co2_saved_kg} kg CO₂ Saved
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Verification Certificate if available */}
        {certificate && (
          <div className="bg-gradient-to-br from-emerald-900 to-forest-950 text-white rounded-3xl p-6 sm:p-8 shadow-xl relative overflow-hidden">
            <div className="absolute right-0 top-0 w-64 h-64 bg-emerald-500/10 rounded-full blur-2xl pointer-events-none"></div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Award className="w-6 h-6 text-amber-400" />
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-300">
                  Certified Proof of Responsible Circular Recycling
                </span>
              </div>
              <span className="text-xs font-mono bg-white/10 px-2.5 py-1 rounded-lg">
                {certificate.certificate_code}
              </span>
            </div>

            <h3 className="text-xl font-black font-['Space_Grotesk'] mb-2">
              Circular Recycling & Zero-Landfill Certificate
            </h3>
            <p className="text-xs text-emerald-100/90 leading-relaxed mb-6">
              This confirms that device <strong className="text-white">{device.device_code}</strong> has successfully completed chemical and physical material disassembly under licensed stewardship guidelines.
            </p>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 p-4 bg-white/10 rounded-2xl backdrop-blur-sm text-xs">
              <div>
                <p className="text-emerald-300 font-bold uppercase text-[10px]">Net CO₂ Reduction</p>
                <p className="text-lg font-bold text-white mt-0.5">{certificate.co2_reduction_kg} kg</p>
              </div>
              <div>
                <p className="text-emerald-300 font-bold uppercase text-[10px]">Precious Metals Extracted</p>
                <p className="text-lg font-bold text-white mt-0.5">{certificate.metals_recovered_g} g</p>
              </div>
              <div className="col-span-2 sm:col-span-1">
                <p className="text-emerald-300 font-bold uppercase text-[10px]">Cryptographic Hash</p>
                <p className="text-[10px] font-mono text-emerald-200 mt-0.5 truncate">
                  {certificate.verification_hash}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Interactive Tracking Timeline */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-md">
          <h2 className="text-lg font-bold text-slate-900 mb-6 font-['Space_Grotesk']">
            Chain-of-Custody Tracking History
          </h2>
          <TrackingTimeline currentStatus={device.current_status} events={events} />
        </div>

        {/* Footer Nav */}
        <div className="text-center">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-emerald-800 transition-colors"
          >
            <Compass className="w-4 h-4" /> EcoLoop Circular Network Home
          </Link>
        </div>
      </div>
    </div>
  );
};
