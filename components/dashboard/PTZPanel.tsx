import React from 'react';

const PTZPanel: React.FC = () => {
  return (
    <div className="h-48 shrink-0 grid grid-cols-12 gap-6">
      {/* Camera Selector */}
      <div className="col-span-12 md:col-span-5 bg-panel-light dark:bg-panel-dark rounded-xl p-4 border border-border-light dark:border-border-dark shadow-sm flex items-center justify-between gap-2">
        <button className="flex-1 flex flex-col items-center justify-center gap-2 h-full rounded-lg hover:bg-background-light dark:hover:bg-slate-700/50 transition text-muted-light dark:text-muted-dark group relative">
          <div className="absolute top-2 right-2 w-2 h-2 rounded-full bg-green-500"></div>
          <span className="material-icons-outlined text-2xl group-hover:text-dash-primary transition-colors">videocam</span>
          <span className="text-xs">前置摄像头</span>
        </button>
        <button className="flex-1 flex flex-col items-center justify-center gap-2 h-full rounded-lg hover:bg-background-light dark:hover:bg-slate-700/50 transition text-muted-light dark:text-muted-dark group relative">
          <div className="absolute top-2 right-2 w-2 h-2 rounded-full bg-green-500"></div>
          <span className="material-icons-outlined text-2xl group-hover:text-dash-primary transition-colors">videocam_off</span>
          <span className="text-xs">后置摄像头</span>
        </button>
        <button className="flex-1 flex flex-col items-center justify-center gap-2 h-full rounded-lg bg-dash-primary/10 border border-dash-primary/20 text-dash-primary relative">
          <div className="absolute top-2 right-2 w-2 h-2 rounded-full bg-red-500 animate-pulse"></div>
          <span className="material-icons-outlined text-2xl">center_focus_strong</span>
          <span className="text-xs font-medium">云台摄像头</span>
        </button>
      </div>

      {/* D-Pad Controls */}
      <div className="col-span-12 md:col-span-7 bg-panel-light dark:bg-panel-dark rounded-xl p-4 border border-border-light dark:border-border-dark shadow-sm flex items-center justify-between px-8">
        <div>
          <h4 className="font-bold text-text-light dark:text-white mb-1">云台控制 (PTZ)</h4>
          <div className="flex items-center gap-2 text-xs text-yellow-500">
            <span className="w-2 h-2 rounded-full bg-yellow-500"></span>
            <span>手动接管模式</span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {/* Zoom Controls */}
          <div className="flex flex-col gap-2 mr-4">
            <button className="w-10 h-10 rounded-lg bg-background-light dark:bg-slate-700 flex items-center justify-center hover:bg-slate-200 dark:hover:bg-slate-600 active:scale-95 transition text-text-light dark:text-white">
              <span className="material-icons-outlined">add</span>
            </button>
            <button className="w-10 h-10 rounded-lg bg-background-light dark:bg-slate-700 flex items-center justify-center hover:bg-slate-200 dark:hover:bg-slate-600 active:scale-95 transition text-text-light dark:text-white">
              <span className="material-icons-outlined">remove</span>
            </button>
          </div>
          {/* Direction Controls */}
          <div className="grid grid-cols-3 gap-2">
            <div></div>
            <button className="w-10 h-10 rounded-lg bg-background-light dark:bg-slate-700 flex items-center justify-center hover:bg-slate-200 dark:hover:bg-slate-600 active:scale-95 transition text-text-light dark:text-white">
              <span className="material-icons-outlined">keyboard_arrow_up</span>
            </button>
            <div></div>
            <button className="w-10 h-10 rounded-lg bg-background-light dark:bg-slate-700 flex items-center justify-center hover:bg-slate-200 dark:hover:bg-slate-600 active:scale-95 transition text-text-light dark:text-white">
              <span className="material-icons-outlined">keyboard_arrow_left</span>
            </button>
            <button className="w-10 h-10 rounded-full bg-dash-primary flex items-center justify-center shadow-lg shadow-dash-primary/40 text-white">
              <span className="w-3 h-3 bg-white rounded-full"></span>
            </button>
            <button className="w-10 h-10 rounded-lg bg-background-light dark:bg-slate-700 flex items-center justify-center hover:bg-slate-200 dark:hover:bg-slate-600 active:scale-95 transition text-text-light dark:text-white">
              <span className="material-icons-outlined">keyboard_arrow_right</span>
            </button>
            <div></div>
            <button className="w-10 h-10 rounded-lg bg-background-light dark:bg-slate-700 flex items-center justify-center hover:bg-slate-200 dark:hover:bg-slate-600 active:scale-95 transition text-text-light dark:text-white">
              <span className="material-icons-outlined">keyboard_arrow_down</span>
            </button>
            <div></div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PTZPanel;