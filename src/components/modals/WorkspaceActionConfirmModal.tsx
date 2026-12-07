import React from 'react';
import { Calendar, Table2, ShieldAlert, X, RefreshCw, CheckCircle2 } from 'lucide-react';

export interface WorkspaceConfirmConfig {
  kind: 'calendar' | 'sheets';
  title: string;
  description: string;
  details: Array<{ label: string; value: string }>;
  confirmLabel: string;
}

interface WorkspaceActionConfirmModalProps {
  isOpen: boolean;
  config: WorkspaceConfirmConfig | null;
  isBusy: boolean;
  errorMsg?: string | null;
  onConfirm: () => void;
  onCancel: () => void;
}

export const WorkspaceActionConfirmModal: React.FC<WorkspaceActionConfirmModalProps> = ({
  isOpen,
  config,
  isBusy,
  errorMsg,
  onConfirm,
  onCancel,
}) => {
  if (!isOpen || !config) return null;

  const isCalendar = config.kind === 'calendar';

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
      dir="rtl"
    >
      <div className="bg-[#0e1017] border border-white/15 rounded-xl max-w-lg w-full overflow-hidden shadow-2xl">
        {/* Header */}
        <div className="px-5 py-4 border-b border-white/10 bg-[#131622] flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div
              className={`w-9 h-9 rounded-lg flex items-center justify-center border ${
                isCalendar
                  ? 'bg-blue-500/15 border-blue-500/30 text-blue-400'
                  : 'bg-emerald-500/15 border-emerald-500/30 text-emerald-400'
              }`}
            >
              {isCalendar ? <Calendar className="w-4 h-4" /> : <Table2 className="w-4 h-4" />}
            </div>
            <h3 className="text-sm font-bold text-white">{config.title}</h3>
          </div>
          <button
            type="button"
            disabled={isBusy}
            onClick={onCancel}
            className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white cursor-pointer disabled:opacity-40"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 space-y-4 text-xs">
          <div className="p-3 rounded-lg bg-amber-500/10 border border-amber-500/25 flex items-start gap-2.5 text-amber-200">
            <ShieldAlert className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
            <p className="leading-relaxed">{config.description}</p>
          </div>

          <div className="rounded-lg border border-white/10 bg-[#090b10] divide-y divide-white/[0.06]">
            {config.details.map((row) => (
              <div key={row.label} className="px-3.5 py-2.5 flex items-center justify-between gap-3">
                <span className="text-slate-400">{row.label}</span>
                <span className="text-slate-100 font-semibold text-left truncate max-w-[260px]">
                  {row.value}
                </span>
              </div>
            ))}
          </div>

          {errorMsg && (
            <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-300">
              {errorMsg}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-5 py-3.5 border-t border-white/10 bg-[#131622] flex items-center justify-end gap-2">
          <button
            type="button"
            disabled={isBusy}
            onClick={onCancel}
            className="px-4 py-2 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300 text-xs font-semibold cursor-pointer disabled:opacity-50"
          >
            إلغاء
          </button>
          <button
            type="button"
            disabled={isBusy}
            onClick={onConfirm}
            className={`px-4 py-2 rounded-lg text-white text-xs font-bold inline-flex items-center gap-2 cursor-pointer disabled:opacity-50 ${
              isCalendar ? 'bg-blue-600 hover:bg-blue-500' : 'bg-emerald-600 hover:bg-emerald-500'
            }`}
          >
            {isBusy ? (
              <RefreshCw className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <CheckCircle2 className="w-3.5 h-3.5" />
            )}
            <span>{config.confirmLabel}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
