import React from 'react';
import { TrackingEvent } from '../types';
import { Check, Clock, MapPin } from 'lucide-react';

interface Props {
  events: TrackingEvent[];
  currentStatus: string;
}

const STAGES = [
  'Registered',
  'AI Analysed',
  'Pickup Requested',
  'Collected',
  'At Recycling Centre',
  'Under Processing',
  'Recycled'
];

export const Timeline: React.FC<Props> = ({ events = [], currentStatus }) => {
  // Determine current stage index
  let activeIndex = STAGES.indexOf(currentStatus);
  if (currentStatus === 'Reused') activeIndex = 6;
  if (activeIndex === -1) activeIndex = 1;

  return (
    <div className="space-y-8">
      {/* Visual Stepper Bar */}
      <div className="hidden md:block">
        <div className="flex items-center justify-between relative">
          <div className="absolute top-1/2 left-0 right-0 h-1 bg-slate-200 -translate-y-1/2 z-0" />
          <div 
            className="absolute top-1/2 left-0 h-1 bg-emerald-600 -translate-y-1/2 z-0 transition-all duration-500" 
            style={{ width: `${(activeIndex / (STAGES.length - 1)) * 100}%` }}
          />

          {STAGES.map((stage, idx) => {
            const isCompleted = idx <= activeIndex;
            const isCurrent = idx === activeIndex;

            return (
              <div key={stage} className="relative z-10 flex flex-col items-center">
                <div
                  className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-xs transition-all shadow-md ${
                    isCurrent
                      ? 'bg-emerald-600 text-white ring-4 ring-emerald-100 scale-110'
                      : isCompleted
                      ? 'bg-emerald-700 text-white'
                      : 'bg-white text-slate-400 border-2 border-slate-300'
                  }`}
                >
                  {isCompleted ? <Check className="w-4 h-4 stroke-[3]" /> : idx + 1}
                </div>
                <span
                  className={`mt-2 text-xs font-medium text-center max-w-[90px] ${
                    isCurrent ? 'text-emerald-900 font-bold' : isCompleted ? 'text-slate-800' : 'text-slate-400'
                  }`}
                >
                  {stage}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Detailed Chronological History Log */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
        <h4 className="text-sm font-bold uppercase tracking-wider text-slate-500 mb-6 flex items-center gap-2">
          <Clock className="w-4 h-4 text-emerald-600" />
          Verification & Tracking History Log
        </h4>

        {events.length === 0 ? (
          <p className="text-sm text-slate-500 italic">No tracking events recorded yet.</p>
        ) : (
          <div className="relative pl-6 space-y-6 before:content-[''] before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-emerald-100">
            {events.map((evt) => (
              <div key={evt.id} className="relative group">
                <div className="absolute -left-6 top-1 w-3 h-3 rounded-full bg-emerald-600 ring-4 ring-emerald-50" />
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1">
                  <span className="text-sm font-bold text-slate-900">{evt.status}</span>
                  <span className="text-xs text-slate-400">
                    {evt.event_time ? new Date(evt.event_time).toLocaleString() : 'Recent'}
                  </span>
                </div>
                {evt.location && (
                  <p className="text-xs text-emerald-700 flex items-center gap-1 mt-1 font-medium">
                    <MapPin className="w-3 h-3" />
                    {evt.location}
                  </p>
                )}
                {evt.notes && (
                  <p className="text-xs text-slate-600 mt-1 bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                    {evt.notes}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
