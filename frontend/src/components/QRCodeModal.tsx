import React from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { X, Download, Copy, ExternalLink, Check } from 'lucide-react';

interface QRCodeModalProps {
  isOpen: boolean;
  onClose: () => void;
  deviceCode: string;
  qrDataUrl?: string;
}

export const QRCodeModal: React.FC<QRCodeModalProps> = ({
  isOpen,
  onClose,
  deviceCode,
  qrDataUrl
}) => {
  const [copied, setCopied] = React.useState(false);

  if (!isOpen) return null;

  const trackingUrl = `${window.location.origin}/track/${deviceCode}`;

  const handleCopy = () => {
    navigator.clipboard.writeText(trackingUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    // If qrDataUrl exists, download directly; otherwise generate svg download
    const link = document.createElement('a');
    link.download = `EcoLoop-${deviceCode}-QR.png`;
    link.href = qrDataUrl || '';
    if (qrDataUrl) {
      link.click();
    } else {
      window.print();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 animate-in fade-in duration-150">
      <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-100 relative">
        <button
          onClick={onClose}
          className="absolute right-4 top-4 p-2 text-slate-400 hover:text-slate-700 rounded-full hover:bg-slate-100"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="text-center mb-6">
          <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 bg-emerald-100 px-2.5 py-1 rounded-full">
            Official E-Waste Passport
          </span>
          <h3 className="text-xl font-bold text-slate-900 mt-2">
            Device Tracking QR
          </h3>
          <p className="text-xs text-slate-500 font-mono mt-1">{deviceCode}</p>
        </div>

        {/* QR Code Container */}
        <div className="flex flex-col items-center justify-center p-6 bg-slate-50 border-2 border-dashed border-emerald-500/30 rounded-2xl mb-6">
          {qrDataUrl ? (
            <img src={qrDataUrl} alt="Device QR Code" className="w-52 h-52 object-contain rounded-xl shadow-xs" />
          ) : (
            <QRCodeSVG
              value={trackingUrl}
              size={200}
              fgColor="#14532d"
              bgColor="#ffffff"
              level="H"
              includeMargin={true}
            />
          )}

          <p className="text-[11px] text-slate-500 mt-4 text-center max-w-xs">
            Affix this QR code to the electronic device enclosure before courier handover.
          </p>
        </div>

        {/* URL Link and Actions */}
        <div className="space-y-3">
          <div className="flex items-center gap-2 p-2 bg-slate-100 rounded-xl text-xs font-mono text-slate-600 truncate">
            <span className="truncate flex-1">{trackingUrl}</span>
            <button
              onClick={handleCopy}
              className="px-2.5 py-1.5 bg-white text-slate-700 hover:bg-slate-50 rounded-lg border border-slate-200 font-sans font-bold flex items-center gap-1 shadow-2xs"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? 'Copied' : 'Copy'}
            </button>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-2">
            {qrDataUrl && (
              <button
                onClick={handleDownload}
                className="w-full flex items-center justify-center gap-2 py-2.5 bg-forest-900 text-white rounded-xl font-bold text-xs shadow-md hover:bg-forest-950 transition-colors"
              >
                <Download className="w-4 h-4" />
                Download PNG
              </button>
            )}
            <a
              href={`/track/${deviceCode}`}
              target="_blank"
              rel="noreferrer"
              className="w-full flex items-center justify-center gap-2 py-2.5 bg-slate-100 text-slate-800 rounded-xl font-bold text-xs hover:bg-slate-200 transition-colors"
            >
              <ExternalLink className="w-4 h-4" />
              Open Live Page
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};
