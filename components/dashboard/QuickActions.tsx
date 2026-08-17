import React, { useState, useEffect, useRef } from 'react';

interface QuickActionsProps {
  onOpenAlerts?: () => void;
  onOpenMedia?: () => void;
  onOpenLive?: () => void;
  onOpenTaskCenter?: () => void;
  onTogglePatrol?: () => void;
  isPatrolActive?: boolean;
  patrolInfo?: {
    isPlaying: boolean;
    progress: number;
    isCompleted: boolean;
  };
  isSystemError?: boolean;
  isTaskFailed?: boolean;
  patrolStatus?: 'idle' | 'active' | string;
}

const QuickActions: React.FC<QuickActionsProps> = ({
  onOpenAlerts,
  onOpenMedia,
  onOpenLive,
  onOpenTaskCenter,
  onTogglePatrol,
  isPatrolActive = false,
  patrolInfo = { isPlaying: false, progress: 0, isCompleted: false },
  isSystemError = false,
  isTaskFailed = false,
  patrolStatus = 'idle',
}) => {
  const [toastMessage, setToastMessage] = useState('');
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) {
        clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const handleGotoTasks = () => {
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
    }
    setToastMessage('任务中心功能开发中...');
    toastTimerRef.current = setTimeout(() => {
      setToastMessage('');
    }, 2000);
    onOpenTaskCenter?.();
  };

  const failed = isTaskFailed || isSystemError;
  const active = isPatrolActive || patrolInfo.isPlaying || patrolStatus === 'active';

  let inspectionLabel = '开始巡检';
  let inspectionSubLabel = '自动巡检序列';
  let inspectionIcon = 'play_arrow';

  if (failed) {
    inspectionLabel = '禁止操作';
    inspectionSubLabel = '请等待回起点';
    inspectionIcon = 'block';
  } else if (active) {
    inspectionLabel = '停止任务';
    inspectionSubLabel = '停止巡检任务';
    inspectionIcon = 'stop';
  }

  const patrolButtonClass = failed
    ? 'bg-red-600/90 cursor-not-allowed opacity-90 border-red-500 text-white'
    : active
      ? 'bg-amber-500 hover:bg-amber-600 border-amber-400 shadow-amber-500/20 text-white'
      : 'bg-dash-primary hover:bg-dash-primary-hover border-blue-400/50 shadow-dash-primary/20 text-white';

  return (
    <div className="shrink-0 relative">
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5 sm:gap-2 relative">
        {/* Toast 提示 */}
        {toastMessage && (
          <div className="fixed top-20 left-1/2 -translate-x-1/2 z-[200] bg-slate-900/90 dark:bg-slate-900/95 text-white px-4 py-2.5 rounded-xl shadow-2xl border border-white/10 dark:border-slate-700/60 flex items-center gap-2.5 backdrop-blur-md pointer-events-none animate-fade-in">
            <span className="material-icons-outlined text-amber-400 text-lg">info</span>
            <span className="text-xs sm:text-sm font-medium tracking-wide text-slate-100">{toastMessage}</span>
          </div>
        )}

        {/* 1. 巡检控制按钮 (开始巡检 / 停止任务) */}
        <button
          onClick={onTogglePatrol}
          className={`rounded-xl px-1.5 sm:px-2.5 py-3.5 sm:py-4 flex items-center gap-1.5 sm:gap-2 border active:scale-[0.98] transition-all group relative overflow-hidden shadow-sm min-h-[90px] sm:min-h-[98px] ${patrolButtonClass}`}
        >
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700"></div>
          <div className="w-9 h-9 sm:w-10 sm:h-10 bg-white/20 text-white rounded-lg flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
            <span className="material-icons-outlined text-lg sm:text-xl text-white">
              {inspectionIcon}
            </span>
          </div>
          <div className="text-left min-w-0 flex-1 overflow-hidden">
            <div className="font-bold text-[11px] sm:text-xs tracking-tight text-white truncate leading-tight">
              {inspectionLabel}
            </div>
            <div className="text-[9px] sm:text-[10px] text-white/80 leading-tight tracking-tight truncate mt-1">
              {inspectionSubLabel}
            </div>
          </div>
        </button>

        {/* 2. 实时监控按钮 */}
        <button
          onClick={onOpenLive}
          className="bg-panel-light dark:bg-panel-dark hover:bg-slate-50 dark:hover:bg-slate-800/80 text-slate-800 dark:text-white rounded-xl px-1.5 sm:px-2.5 py-3.5 sm:py-4 flex items-center gap-1.5 sm:gap-2 border border-border-light dark:border-border-dark hover:border-emerald-500/50 active:scale-[0.98] transition-all group min-h-[90px] sm:min-h-[98px]"
        >
          <div className="w-9 h-9 sm:w-10 sm:h-10 bg-emerald-500/15 text-emerald-400 rounded-lg flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
            <span className="material-icons-outlined text-lg sm:text-xl">monitor</span>
          </div>
          <div className="text-left min-w-0 flex-1 overflow-hidden">
            <div className="font-bold text-[11px] sm:text-xs tracking-tight text-slate-800 dark:text-white truncate leading-tight">
              实时监控
            </div>
            <div className="text-[9px] sm:text-[10px] text-slate-500 dark:text-slate-400 leading-tight tracking-tight truncate mt-1">
              查看多路画面
            </div>
          </div>
        </button>

        {/* 3. 任务中心按钮 */}
        <button
          onClick={handleGotoTasks}
          className="bg-panel-light dark:bg-panel-dark hover:bg-slate-50 dark:hover:bg-slate-800/80 text-slate-800 dark:text-white rounded-xl px-1.5 sm:px-2.5 py-3.5 sm:py-4 flex items-center gap-1.5 sm:gap-2 border border-border-light dark:border-border-dark hover:border-blue-500/50 active:scale-[0.98] transition-all group min-h-[90px] sm:min-h-[98px]"
        >
          <div className="w-9 h-9 sm:w-10 sm:h-10 bg-blue-500/15 text-blue-400 rounded-lg flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
            <span className="material-icons-outlined text-lg sm:text-xl">assignment</span>
          </div>
          <div className="text-left min-w-0 flex-1 overflow-hidden">
            <div className="font-bold text-[11px] sm:text-xs tracking-tight text-slate-800 dark:text-white truncate leading-tight">
              任务中心
            </div>
            <div className="text-[9px] sm:text-[10px] text-slate-500 dark:text-slate-400 leading-tight tracking-tight truncate mt-1">
              巡检计划管理
            </div>
          </div>
        </button>

        {/* 4. 处理告警按钮 */}
        <button
          onClick={onOpenAlerts}
          className="bg-panel-light dark:bg-panel-dark hover:bg-slate-50 dark:hover:bg-slate-800/80 text-slate-800 dark:text-white rounded-xl px-1.5 sm:px-2.5 py-3.5 sm:py-4 flex items-center gap-1.5 sm:gap-2 border border-border-light dark:border-border-dark hover:border-orange-500/50 active:scale-[0.98] transition-all group min-h-[90px] sm:min-h-[98px]"
        >
          <div className="w-9 h-9 sm:w-10 sm:h-10 bg-orange-500/15 text-orange-400 rounded-lg flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
            <span className="material-icons-outlined text-lg sm:text-xl">notification_important</span>
          </div>
          <div className="text-left min-w-0 flex-1 overflow-hidden">
            <div className="font-bold text-[11px] sm:text-xs tracking-tight text-slate-800 dark:text-white truncate leading-tight">
              处理告警
            </div>
            <div className="text-[9px] sm:text-[10px] text-slate-500 dark:text-slate-400 leading-tight tracking-tight truncate mt-1">
              查看异常介入
            </div>
          </div>
        </button>

        {/* 5. 媒体中心按钮 */}
        <button
          onClick={onOpenMedia}
          className="bg-panel-light dark:bg-panel-dark hover:bg-slate-50 dark:hover:bg-slate-800/80 text-slate-800 dark:text-white rounded-xl px-1.5 sm:px-2.5 py-3.5 sm:py-4 flex items-center gap-1.5 sm:gap-2 border border-border-light dark:border-border-dark hover:border-purple-500/50 active:scale-[0.98] transition-all group min-h-[90px] sm:min-h-[98px]"
        >
          <div className="w-9 h-9 sm:w-10 sm:h-10 bg-purple-500/15 text-purple-400 rounded-lg flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
            <span className="material-icons-outlined text-lg sm:text-xl">psychology</span>
          </div>
          <div className="text-left min-w-0 flex-1 overflow-hidden">
            <div className="font-bold text-[11px] sm:text-xs tracking-tight text-slate-800 dark:text-white truncate leading-tight">
              AI 云脑
            </div>
            <div className="text-[9px] sm:text-[10px] text-slate-500 dark:text-slate-400 leading-tight tracking-tight truncate mt-1">
              AI分析记录
            </div>
          </div>
        </button>
      </div>
    </div>
  );
};

export default QuickActions;
