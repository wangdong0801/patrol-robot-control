import React from 'react';

const StatusWidget: React.FC = () => {
  return (
    <div className="bg-panel-light dark:bg-panel-dark rounded-xl border border-border-light dark:border-border-dark p-2.5 sm:p-3 h-[168px] shrink-0 flex flex-col justify-between shadow-sm transition-all">
      {/* Title Bar */}
      <div className="flex items-center justify-between">
        <h3 className="font-bold text-xs text-text-light dark:text-white tracking-wide">
          系统状态监测
        </h3>
      </div>

      {/* Battery Status Card - Compact Proportion + High Intensity Charging Animations */}
      <div className="bg-slate-900/80 dark:bg-[#0c1322] px-2.5 sm:px-3 py-2 rounded-xl border border-emerald-500/40 dark:border-emerald-500/50 flex flex-col gap-1.5 relative overflow-hidden shadow-[0_0_15px_rgba(16,185,129,0.15)]">
        {/* Ambient Charging Glow Pulse */}
        <div className="absolute -right-6 -top-6 w-20 h-20 bg-emerald-500/20 rounded-full blur-xl pointer-events-none animate-pulse"></div>

        {/* Top Info Row: Battery Icon + Level Text (Left) & Charging Capsule (Right) */}
        <div className="flex items-center justify-between z-10">
          <div className="flex items-center gap-2">
            {/* Battery Icon with Pinging Indicator Dot */}
            <div className="relative w-5.5 h-5.5 sm:w-6 sm:h-6 rounded-lg bg-emerald-500/15 border border-emerald-500/40 flex items-center justify-center shrink-0 shadow-[0_0_8px_rgba(16,185,129,0.2)]">
              <span className="material-icons-outlined text-xs text-emerald-300 drop-shadow-[0_0_6px_rgba(52,211,153,0.9)] animate-bounce" style={{ animationDuration: '1.2s' }}>
                bolt
              </span>
              <span className="absolute -top-0.5 -right-0.5 flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-80"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-300 shadow-[0_0_6px_#34d399]"></span>
              </span>
            </div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-[11px] text-slate-300 font-medium">电量</span>
              <span className="font-extrabold text-white font-mono text-xs sm:text-sm tracking-tight drop-shadow-[0_0_6px_rgba(16,185,129,0.4)]">
                82%
              </span>
            </div>
          </div>

          {/* Charging Pill with High-Intensity Ping Animation */}
          <div className="flex items-center gap-1.5 bg-emerald-500/15 border border-emerald-400/60 text-emerald-200 px-2 py-0.5 rounded-full text-[10px] sm:text-[11px] font-bold shadow-[0_0_12px_rgba(16,185,129,0.35)] animate-pulse">
            <span className="relative flex h-2 w-2 shrink-0">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-90"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-300 shadow-[0_0_6px_#34d399]"></span>
            </span>
            <span className="tracking-wide">充电中</span>
          </div>
        </div>

        {/* Dynamic Animated Charging Progress Bar with Flowing Stream Animation */}
        <div className="h-1.5 bg-slate-950 rounded-full overflow-hidden p-[1px] border border-emerald-500/40 relative z-10 shadow-[0_0_8px_rgba(16,185,129,0.25)]">
          <div
            className="h-full rounded-full bg-gradient-to-r from-emerald-600 via-emerald-400 to-cyan-300 relative overflow-hidden transition-all duration-500 shadow-[0_0_10px_rgba(16,185,129,0.9)]"
            style={{ width: '82%' }}
          >
            {/* 流光动画 overlay */}
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent animate-charge-flow"></div>
          </div>
        </div>
      </div>

      {/* Sensor Metrics Row - 2 Columns */}
      <div className="grid grid-cols-2 gap-2">
        {/* 1. Core Temperature */}
        <div className="bg-slate-900/60 dark:bg-[#0c1322]/80 px-2.5 py-1.5 sm:py-2 rounded-xl border border-slate-800/80 flex items-center justify-between shadow-sm">
          <div className="flex items-center gap-1.5">
            <span className="text-[11px] text-slate-300 font-medium">核心温度</span>
          </div>
          <div className="flex items-center gap-1">
            <span className="text-xs font-bold text-white font-mono">42°C</span>
            <span className="text-[9px] sm:text-[9.5px] px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-300 border border-amber-500/30 font-mono font-bold shrink-0">
              正常
            </span>
          </div>
        </div>

        {/* 2. Methane Concentration */}
        <div className="bg-slate-900/60 dark:bg-[#0c1322]/80 px-2.5 py-1.5 sm:py-2 rounded-xl border border-slate-800/80 flex items-center justify-between shadow-sm">
          <div className="flex items-center gap-1.5">
            <span className="text-[11px] text-slate-300 font-medium">甲烷浓度</span>
          </div>
          <div className="flex items-center gap-1">
            <span className="text-xs font-bold text-emerald-400 font-mono">0.0%</span>
            <span className="text-[9px] sm:text-[9.5px] px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 font-mono font-bold shrink-0">
              安全
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StatusWidget;
