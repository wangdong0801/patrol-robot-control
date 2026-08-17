import React, { useState } from 'react';

interface LiveFeedProps {
  isOffline?: boolean;
  onReturnToDock?: () => void;
}

const LiveFeed: React.FC<LiveFeedProps> = ({ isOffline = false }) => {
  // Layout mode: 'dual' (two videos side-by-side) or 'single' (one full video)
  const [layoutMode, setLayoutMode] = useState<'dual' | 'single'>('dual');
  // Fullscreen state: which feed is currently in fullscreen
  const [fullscreenFeed, setFullscreenFeed] = useState<'visible' | 'thermal' | null>(null);
  // Refresh keys to simulate video player reload
  const [normalRefreshKey, setNormalRefreshKey] = useState(0);
  const [thermalRefreshKey, setThermalRefreshKey] = useState(0);

  const toggleFullscreen = (feed: 'visible' | 'thermal') => {
    if (fullscreenFeed === feed) {
      setFullscreenFeed(null);
    } else {
      setFullscreenFeed(feed);
    }
  };

  const handleRefreshNormal = () => {
    setNormalRefreshKey((k) => k + 1);
  };

  const handleRefreshThermal = () => {
    setThermalRefreshKey((k) => k + 1);
  };

  return (
    <div className="w-full h-full relative flex-1 min-h-0 flex flex-col">
      {/* 布局切换控制栏 */}
      <div className="absolute bottom-full mb-0 right-0 z-[100]">
        <div className="bg-white/40 dark:bg-black/40 backdrop-blur-md rounded-md p-0.5 flex gap-0.5 border border-black/10 dark:border-white/10 shadow-md">
          <button
            onClick={() => setLayoutMode('single')}
            className={`w-7 h-7 flex items-center justify-center rounded transition-all ${
              layoutMode === 'single'
                ? 'bg-dash-primary text-white shadow-sm'
                : 'text-gray-600 dark:text-white/60 hover:text-dash-primary dark:hover:text-white hover:bg-white/20'
            }`}
            title="单屏显示"
          >
            <span className="material-icons-outlined text-base">rectangle</span>
          </button>
          <button
            onClick={() => setLayoutMode('dual')}
            className={`w-7 h-7 flex items-center justify-center rounded transition-all ${
              layoutMode === 'dual'
                ? 'bg-dash-primary text-white shadow-sm'
                : 'text-gray-600 dark:text-white/60 hover:text-dash-primary dark:hover:text-white hover:bg-white/20'
            }`}
            title="双屏对比"
          >
            <span className="material-icons-outlined text-base rotate-90">splitscreen</span>
          </button>
        </div>
      </div>

      {/* 视频播放区域 */}
      <div className="relative w-full flex-1 min-h-0 bg-black rounded-2xl overflow-hidden shadow-2xl group border border-border-light dark:border-border-dark flex flex-col md:flex-row divide-y md:divide-y-0 md:divide-x divide-border-light dark:divide-border-dark">
        {/* 正常视频播放器 (可见光) */}
        <div key={normalRefreshKey} className="relative flex-1 h-full min-h-[200px] bg-black flex items-center justify-center">
          {/* 萤石云/视频数据未就绪时的占位影像 */}
          <div className="absolute inset-0 flex items-center justify-center bg-black text-white/60 text-sm select-none pointer-events-none">
            <span className="material-icons-outlined mr-2">videocam_off</span>
            暂无视频信号
          </div>

          {/* 顶部状态栏 */}
          <div className="absolute top-2 left-2 flex items-center gap-3 pointer-events-none z-20">
            <div className="bg-black/60 backdrop-blur-md px-3 py-1.5 rounded-full flex items-center gap-2 border border-white/10">
              <span className={`w-2 h-2 rounded-full animate-pulse ${isOffline ? 'bg-red-500' : 'bg-green-500'}`}></span>
              <span className="text-white text-xs font-medium tracking-wide">
                {isOffline ? '离线' : '实时直播'}
              </span>
            </div>
          </div>

          {/* 右上角控制按钮 */}
          <div className="absolute top-2 right-2 flex gap-2 z-20">
            <div className="flex gap-2">
              <button
                onClick={handleRefreshNormal}
                className="w-8 h-8 bg-black/60 hover:bg-white/20 backdrop-blur-md rounded-lg text-white transition flex items-center justify-center border border-white/10"
                title="刷新"
              >
                <span className="material-icons-outlined text-lg">refresh</span>
              </button>
              <button
                onClick={() => toggleFullscreen('visible')}
                className="w-8 h-8 bg-black/60 hover:bg-white/20 backdrop-blur-md rounded-lg text-white transition flex items-center justify-center border border-white/10"
                title="全屏"
              >
                <span className="material-icons-outlined text-lg">{fullscreenFeed === 'visible' ? 'fullscreen_exit' : 'fullscreen'}</span>
              </button>
            </div>
          </div>
        </div>

        {/* 热成像视频播放器 */}
        {layoutMode === 'dual' && (
          <div key={thermalRefreshKey} className="relative flex-1 h-full min-h-[200px] bg-black flex items-center justify-center">
            {/* 萤石云/视频数据未就绪时的占位影像 */}
            <div className="absolute inset-0 flex items-center justify-center bg-black text-white/60 text-sm select-none pointer-events-none">
              <span className="material-icons-outlined mr-2">videocam_off</span>
              暂无视频信号
            </div>

            {/* 顶部状态栏 */}
            <div className="absolute top-2 left-2 flex items-center gap-3 pointer-events-none z-20">
              <div className="bg-black/60 backdrop-blur-md px-3 py-1.5 rounded-full flex items-center gap-2 border border-white/10">
                <span className="w-2 h-2 rounded-full animate-pulse bg-red-500"></span>
                <span className="text-white text-xs font-medium tracking-wide">热成像</span>
              </div>
            </div>

            {/* 右上角控制按钮 */}
            <div className="absolute top-2 right-2 flex gap-2 z-20">
              <div className="flex gap-2">
                <button
                  onClick={handleRefreshThermal}
                  className="w-8 h-8 bg-black/60 hover:bg-white/20 backdrop-blur-md rounded-lg text-white transition flex items-center justify-center border border-white/10"
                  title="刷新"
                >
                  <span className="material-icons-outlined text-lg">refresh</span>
                </button>
                <button
                  onClick={() => toggleFullscreen('thermal')}
                  className="w-8 h-8 bg-black/60 hover:bg-white/20 backdrop-blur-md rounded-lg text-white transition flex items-center justify-center border border-white/10"
                  title="全屏"
                >
                  <span className="material-icons-outlined text-lg">{fullscreenFeed === 'thermal' ? 'fullscreen_exit' : 'fullscreen'}</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* 全屏弹窗 */}
      {fullscreenFeed && (
        <div className="fixed inset-0 z-[300] bg-black/95 flex flex-col p-4 animate-fade-in">
          <div className="flex justify-between items-center mb-3 text-white px-2">
            <div className="flex items-center gap-3">
              <span className="font-bold text-base">
                {fullscreenFeed === 'visible' ? '主云台 (可见光) - 实时监控' : '主云台 (热成像) - 实时监控'}
              </span>
              <span className="text-xs text-slate-400 font-mono">1080p60 • 实时画面</span>
            </div>
            <button
              onClick={() => setFullscreenFeed(null)}
              className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold flex items-center gap-1 border border-slate-700 transition-colors"
            >
              <span className="material-icons-outlined text-sm">fullscreen_exit</span>
              <span>退出全屏</span>
            </button>
          </div>
          <div className="flex-1 relative rounded-2xl overflow-hidden border border-slate-800 flex items-center justify-center bg-black">
            <div className="flex items-center gap-2 text-white/60 font-medium select-none">
              <span className="material-icons-outlined text-2xl">videocam_off</span>
              <span className="text-sm tracking-wide">暂无视频信号</span>
            </div>
            <div className="absolute top-4 left-4">
              <div className="bg-black/60 backdrop-blur-md px-3 py-1.5 rounded-full flex items-center gap-2 border border-white/10">
                <span className={`w-2 h-2 rounded-full animate-pulse ${fullscreenFeed === 'visible' ? 'bg-green-500' : 'bg-red-500'}`}></span>
                <span className="text-white text-xs font-medium tracking-wide">
                  {fullscreenFeed === 'visible' ? '实时直播' : '热成像'}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default LiveFeed;
