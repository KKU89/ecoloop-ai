import React from 'react';
import { DeviceStatus, TrackingEvent } from '../types';
import {
  CheckCircle2,
  Clock,
  Sparkles,
  Truck,
  Building,
  Cpu,
  Recycle,
  Repeat,
  AlertCircle
} from 'lucide-react';

interface TrackingTimelineProps {
  currentStatus: DeviceStatus;
  events?: TrackingEvent[];
}

const ORDERED_STEPS: { status: DeviceStatus; label: string; icon: any; desc: string }[] = [
  { status: 'Registered', label: 'Registered', icon: CheckCircle2, desc: 'Logged into circular registry' },
  { status: 'AI Analysed', label: 'AI Analysed', icon: Sparkles, desc: 'Condition & composition certified' },
  { status: 'Pickup Requested', label: 'Pickup Requested', icon: Clock, desc: 'Door-step collection scheduled' },
  { status: 'Collected', label: 'Collected', icon: Truck, desc: 'Picked up by EcoLoop courier' },
  { status: 'At Recycling Centre', label: 'At Centre', icon: Building, desc: 'Intake at certified facility' },
  { status: 'Under Processing', label: 'Processing', icon: Cpu, desc: 'Sorting, shredding & recovery' },
  { status: 'Recycled', label: 'Recycled / Reused', icon: Recycle, desc: 'Materials recovered into new lifecycle' },
];

export const TrackingTimeline: React.FC<TrackingTimelineProps> = ({ currentStatus, events = [] }) => {
  // Determine the index of the current status
  const getStepIndex = (status: DeviceStatus): number => {
    if (status === 'Reused') return 6;
    const idx = ORDERED_STEPS.findIndex(s => s.status === status);
    return idx === -1 ? 0 : idx;
  };

  const currentIndex = getStepIndex(currentStatus);

  return (
    <div className="w-full">
      {/* Horizontal step indicator for desktop */}
      <div className="hidden lg:grid grid-cols-7 gap-2 mb-8">
        {ORDERED_STEPS.map((step, idx) => {
          const isCompleted = idx <= currentIndex;
          const isCurrent = idx === currentIndex;
          const Icon = step.icon;

          return (
            <div key={step.status} className="flex flex-col items-center text-center relative">
              {/* Connector line */}
              {idx < ORDERED_STEPS.length - 1 && (
                <div
                  className={`absolute top-5 left-1/2 w-full h-1 -z-0 transition-colors ${
                    idx < currentIndex ? 'bg-emerald-600' : 'bg-slate-200'
                  }`}
                />
              )}

              {/* Step Circle */}
              <div
                className={`relative z-10 w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm transition-all duration-200 shadow-sm ${
                  isCompleted
                    ? 'bg-emerald-600 text-white ring-4 ring-emerald-100'
                    : 'bg-white text-slate-400 border-2 border-slate-300'
                } ${isCurrent ? 'ring-emerald-400 scale-110 shadow-emerald-600/30' : ''}`}
              >
                <Icon className="w-5 h-5" />
              </div>

              {/* Label */}
              <p
                className={`mt-2.5 text-xs font-bold leading-tight ${
                  isCompleted ? 'text-slate-900' : 'text-slate-400'
                }`}
              >
                {step.label}
              </p>
              <p className="text-[10px] text-slate-500 mt-0.5 line-clamp-1">{step.desc}</p>
            </div>
          );
        })}
      </div>

      {/* Vertical Detailed Timeline of Events */}
      <div className="bg-slate-50/70 border border-slate-200/80 rounded-2xl p-6">
        <h4 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-4 flex items-center gap-2">
          <Clock className="w-4 h-4 text-emerald-600" />
          Status History & Chain-of-Custody Log
        </h4>

        {events && events.length > 0 ? (
          <div className="relative pl-6 space-y-6 before:content-[''] before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-emerald-300">
            {events.map((evt, i) => (
              <div key={evt.id || i} className="relative group">
                {/* Dot */}
                <div className="absolute -left-6 top-1 w-5 h-5 rounded-full bg-white border-2 border-emerald-600 flex items-center justify-center shadow-xs">
                  <div className="w-2 h-2 rounded-full bg-emerald-600"></div>
                </div>

                <div className="bg-white border border-slate-200/90 rounded-xl p-3.5 shadow-xs hover:shadow-md transition-shadow">
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800">
                      {evt.status}
                    </span>
                    <span className="text-xs text-slate-400 font-mono">
                      {evt.event_time ? new Date(evt.event_time).toLocaleString() : 'Recent'}
                    </span>
                  </div>

                  <p className="text-xs font-semibold text-slate-700 mb-0.5">
                    Location: <span className="font-medium text-slate-600">{evt.location}</span>
                  </p>
                  {evt.notes && (
                    <p className="text-xs text-slate-500 leading-relaxed italic bg-slate-50 p-2 rounded-lg mt-2 border border-slate-100">
                      "{evt.notes}"
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-6 text-slate-500 text-xs">
            <AlertCircle className="w-6 h-6 text-slate-300 mx-auto mb-2" />
            No prior tracking events recorded yet.
          </div>
        )}
      </div>
    </div>
  );
};
