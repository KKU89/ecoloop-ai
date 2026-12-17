import React from 'react';
import { 
  CheckCircle2, 
  Clock, 
  Sparkles, 
  Truck, 
  Building2, 
  Cpu, 
  Recycle, 
  RefreshCw 
} from 'lucide-react';

interface Props {
  status: string;
  size?: 'sm' | 'md' | 'lg';
}

export const StatusBadge: React.FC<Props> = ({ status, size = 'md' }) => {
  let bg = 'bg-slate-100 text-slate-700 border-slate-200';
  let icon = <Clock className="w-3.5 h-3.5" />;

  switch (status) {
    case 'Registered':
      bg = 'bg-sky-50 text-sky-700 border-sky-200';
      icon = <Clock className="w-3.5 h-3.5 text-sky-600" />;
      break;
    case 'AI Analysed':
      bg = 'bg-purple-50 text-purple-700 border-purple-200';
      icon = <Sparkles className="w-3.5 h-3.5 text-purple-600" />;
      break;
    case 'Pickup Requested':
    case 'Requested':
      bg = 'bg-amber-50 text-amber-700 border-amber-200';
      icon = <Truck className="w-3.5 h-3.5 text-amber-600" />;
      break;
    case 'Scheduled':
    case 'In Transit':
    case 'Collected':
      bg = 'bg-blue-50 text-blue-700 border-blue-200';
      icon = <Truck className="w-3.5 h-3.5 text-blue-600" />;
      break;
    case 'At Recycling Centre':
    case 'Delivered':
      bg = 'bg-indigo-50 text-indigo-700 border-indigo-200';
      icon = <Building2 className="w-3.5 h-3.5 text-indigo-600" />;
      break;
    case 'Under Processing':
      bg = 'bg-teal-50 text-teal-700 border-teal-200';
      icon = <Cpu className="w-3.5 h-3.5 text-teal-600" />;
      break;
    case 'Recycled':
      bg = 'bg-emerald-50 text-emerald-700 border-emerald-200';
      icon = <Recycle className="w-3.5 h-3.5 text-emerald-600" />;
      break;
    case 'Reused':
      bg = 'bg-green-50 text-green-700 border-green-200';
      icon = <RefreshCw className="w-3.5 h-3.5 text-green-600" />;
      break;
    default:
      bg = 'bg-slate-50 text-slate-700 border-slate-200';
      icon = <CheckCircle2 className="w-3.5 h-3.5 text-slate-500" />;
  }

  const sizeClasses = {
    sm: 'text-xs px-2 py-0.5 gap-1',
    md: 'text-xs font-semibold px-2.5 py-1 gap-1.5',
    lg: 'text-sm font-semibold px-3 py-1.5 gap-2',
  }[size];

  return (
    <span className={`inline-flex items-center rounded-full border shadow-sm ${sizeClasses} ${bg}`}>
      {icon}
      <span>{status}</span>
    </span>
  );
};
