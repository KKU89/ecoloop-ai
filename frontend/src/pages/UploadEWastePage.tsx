import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Sidebar } from '../components/Sidebar';
import { api } from '../services/api';
import {
  UploadCloud,
  Sparkles,
  Camera,
  Image as ImageIcon,
  AlertCircle,
  CheckCircle2,
  Cpu,
  ArrowRight
} from 'lucide-react';

export const UploadEWastePage: React.FC = () => {
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string>('');
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setSelectedFile(file);
      setPreviewUrl(URL.createObjectURL(file));
      setError(null);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      setSelectedFile(file);
      setPreviewUrl(URL.createObjectURL(file));
      setError(null);
    }
  };

  const handleAnalyze = async () => {
    if (!selectedFile) {
      setError('Please select or capture an e-waste photograph first.');
      return;
    }

    setAnalyzing(true);
    setError(null);
    setStatusMessage('Transmitting image to Gemini Vision API...');

    const timer1 = setTimeout(() => {
      setStatusMessage('Extracting device category & visible exterior condition...');
    }, 1200);

    const timer2 = setTimeout(() => {
      setStatusMessage('Calculating circular reuse, repair & material recovery path...');
    }, 2500);

    try {
      const res = await api.analyzeImage(selectedFile);
      clearTimeout(timer1);
      clearTimeout(timer2);

      // Store analysis result in sessionStorage for the analysis-result page
      sessionStorage.setItem('ecoloop_latest_analysis', JSON.stringify(res.analysis));
      navigate('/analysis-result');
    } catch (err: any) {
      clearTimeout(timer1);
      clearTimeout(timer2);
      setError(err.message || 'AI Image analysis failed. Please try a clearer picture.');
    } finally {
      setAnalyzing(false);
    }
  };

  // Supported categories guide
  const acceptedCategories = [
    '💻 Laptops & Desktops',
    '📱 Smartphones & Tablets',
    '⚡ Circuit Boards & PCBs',
    '🔋 Lithium Battery Packs',
    '🖥️ Monitors & Displays',
    '🔌 Chargers & Peripherals'
  ];

  return (
    <div className="flex bg-slate-50 min-h-[calc(100vh-5rem)]">
      <Sidebar currentRole="user" />

      <main className="flex-1 p-6 sm:p-8 lg:p-10 max-w-5xl overflow-y-auto">
        <div className="mb-8">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold uppercase tracking-wider mb-2">
            <Sparkles className="w-3.5 h-3.5" />
            Gemini Multimodal Computer Vision
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 font-['Space_Grotesk']">
            Analyze E-Waste with AI
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1 max-w-2xl leading-relaxed">
            Upload a photo of your electronic item. Our Gemini Vision model will evaluate its external integrity, estimate carbon savings, and generate an official circular disposition strategy.
          </p>
        </div>

        {error && (
          <div className="mb-6 p-4 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Main Upload Box */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-xs mb-8">
          <div
            onDragOver={(e) => e.preventDefault()}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className={`border-2 border-dashed rounded-3xl p-8 sm:p-12 text-center cursor-pointer transition-all ${
              previewUrl
                ? 'border-emerald-500/50 bg-emerald-50/20'
                : 'border-slate-300 hover:border-emerald-500 hover:bg-slate-50'
            }`}
          >
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              accept="image/jpeg,image/png,image/webp"
              className="hidden"
            />

            {previewUrl ? (
              <div className="flex flex-col items-center justify-center">
                <div className="relative w-64 h-64 rounded-2xl overflow-hidden shadow-md border-2 border-emerald-500/40 mb-4 bg-slate-950">
                  <img
                    src={previewUrl}
                    alt="Uploaded E-Waste Preview"
                    className="w-full h-full object-contain"
                  />
                  <div className="absolute top-2 right-2 px-2 py-1 bg-forest-900/90 text-white rounded-md text-[10px] font-bold">
                    Ready for AI
                  </div>
                </div>
                <p className="text-xs font-bold text-slate-800">
                  {selectedFile?.name || 'Selected Photograph'}
                </p>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  Click or drag another file to replace
                </p>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center">
                <div className="w-16 h-16 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center mb-4 shadow-2xs">
                  <UploadCloud className="w-8 h-8" />
                </div>
                <h3 className="text-base font-bold text-slate-900">
                  Click to browse or drag and drop your device photo
                </h3>
                <p className="text-xs text-slate-400 mt-1 max-w-sm">
                  Supports JPG, PNG, and WebP (up to 15MB). Ensure decent lighting and clear focus on the device.
                </p>
                <div className="mt-4 flex items-center gap-2">
                  <span className="inline-flex items-center gap-1 px-3 py-1 bg-slate-100 rounded-full text-[11px] font-semibold text-slate-600">
                    <Camera className="w-3.5 h-3.5" /> Mobile Photos OK
                  </span>
                  <span className="inline-flex items-center gap-1 px-3 py-1 bg-slate-100 rounded-full text-[11px] font-semibold text-slate-600">
                    <Cpu className="w-3.5 h-3.5" /> Components & Cables OK
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Accepted E-Waste Categories */}
          <div className="mt-6 pt-6 border-t border-slate-100">
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">
              Supported Electronic Equipment Categories:
            </p>
            <div className="flex flex-wrap gap-2">
              {acceptedCategories.map((label) => (
                <span
                  key={label}
                  className="py-1.5 px-3 bg-slate-50 text-slate-700 rounded-xl border border-slate-200 text-xs font-semibold"
                >
                  {label}
                </span>
              ))}
            </div>
          </div>

          {/* Action CTA */}
          <div className="mt-8 flex justify-end">
            <button
              onClick={handleAnalyze}
              disabled={!selectedFile || analyzing}
              className="w-full sm:w-auto px-8 py-3.5 bg-forest-900 hover:bg-forest-950 text-white rounded-2xl font-bold text-xs shadow-lg shadow-forest-950/20 hover:shadow-xl transition-all flex items-center justify-center gap-2 disabled:opacity-40"
            >
              {analyzing ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  <span>{statusMessage}</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 text-emerald-400" />
                  <span>Run Gemini Vision Diagnostics</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </div>
        </div>

        {/* Safety & Vision Guidance */}
        <div className="bg-emerald-50/70 border border-emerald-200/80 rounded-2xl p-5">
          <h4 className="text-xs font-bold text-emerald-900 uppercase tracking-wider mb-2 flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-700" />
            AI Diagnostics Scope & Safety Protocol
          </h4>
          <p className="text-xs text-emerald-800 leading-relaxed">
            Our vision model analyzes structural intactness, enclosure cosmetic condition, and visible ports. In compliance with circular economy safety standards, the AI explicitly does not claim to diagnose internal silicon functioning without physical testing. If a battery is swollen or leaking, handle with protective gloves and note it in pickup instructions.
          </p>
        </div>
      </main>
    </div>
  );
};
