import React, { useState } from 'react';
import mapImage from '@/image/platform-pgm-9886ca5c89724de1a0c1c3f8a34b7696.png';

const MiniMap: React.FC = () => {
  const [showFullscreenMap, setShowFullscreenMap] = useState(false);
  const [zoomScale, setZoomScale] = useState(1);
  const [modalZoomScale, setModalZoomScale] = useState(1);

  const handleZoomIn = () => {
    setZoomScale((prev) => Math.min(prev + 0.25, 3));
  };

  const handleZoomOut = () => {
    setZoomScale((prev) => Math.max(prev - 0.25, 0.5));
  };

  const handleResetZoom = () => {
    setZoomScale(1);
  };

  const handleModalZoomIn = () => {
    setModalZoomScale((prev) => Math.min(prev + 0.25, 3));
  };

  const handleModalZoomOut = () => {
    setModalZoomScale((prev) => Math.max(prev - 0.25, 0.5));
  };

  const handleModalResetZoom = () => {
    setModalZoomScale(1);
  };

  return (
    <>
      <div className="relative bg-panel-light dark:bg-panel-dark rounded-xl border border-border-light dark:border-border-dark overflow-hidden flex flex-col flex-1 min-h-0 select-none">
        {/* 默认视图头部 (右上角悬浮透明渐变栏) matching MapHeader.vue */}
        <div className="absolute top-0 left-0 right-0 z-20 px-3 pt-2.5 pb-4 bg-gradient-to-b from-black/90 via-black/65 to-transparent flex justify-between items-center select-none pointer-events-auto">
          <h3 className="font-bold text-xs sm:text-[13px] text-white tracking-wide flex items-center gap-1.5 drop-shadow-[0_1px_3px_rgba(0,0,0,1)]">
            实时定位导航
          </h3>
          <button
            onClick={() => setShowFullscreenMap(true)}
            className="text-dash-primary hover:text-dash-primary-hover text-xs sm:text-[13px] font-bold tracking-wide flex items-center gap-1 drop-shadow-[0_1px_3px_rgba(0,0,0,1)] transition-colors active:scale-95"
          >
            <span className="material-icons-outlined text-sm sm:text-base">map</span>
            <span>查看全图</span>
          </button>
        </div>

        {/* 默认地图容器 matching MapContainer.vue & MapStage.vue */}
        <div className="relative flex-grow w-full h-full grid-bg overflow-hidden group bg-[#7f7f7f] flex items-center justify-center">
          <div
            className="w-full h-full relative flex items-center justify-center transition-transform duration-100 ease-out"
            style={{ transform: `scale(${zoomScale})` }}
          >
            <img
              src={mapImage}
              alt="2D SLAM 导航地图"
              className="w-full h-full object-contain pointer-events-none select-none"
              draggable={false}
            />

            {/* 机器人标记 (居中) matching MapStage.vue */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center pointer-events-none z-20">
              <div className="w-16 h-16 bg-dash-primary/20 rounded-full absolute -top-6 animate-ping pointer-events-none" />
              <div className="w-4 h-4 bg-dash-primary rounded-full border-2 border-white dark:border-slate-800 shadow-lg relative z-10 animate-pulse" />
              <div className="mt-1 bg-black/80 text-white text-[10px] px-1.5 py-0.5 rounded shadow-lg backdrop-blur-sm whitespace-nowrap">
                本机位置
              </div>
            </div>
          </div>

          {/* 控制面板 matching ControlPanel.vue */}
          <div className="absolute bottom-3 right-3 flex flex-col gap-1 bg-white/90 dark:bg-slate-800/90 p-1 rounded-md shadow-xl border border-border-light dark:border-border-dark backdrop-blur-sm z-[99]">
            <button
              onClick={handleZoomIn}
              className="w-6 h-6 flex items-center justify-center hover:bg-slate-100 dark:hover:bg-slate-700 rounded transition-colors text-slate-700 dark:text-slate-200"
              title="放大"
            >
              <span className="material-icons-outlined text-sm">add</span>
            </button>
            <button
              onClick={handleZoomOut}
              className="w-6 h-6 flex items-center justify-center hover:bg-slate-100 dark:hover:bg-slate-700 rounded transition-colors text-slate-700 dark:text-slate-200"
              title="缩小"
            >
              <span className="material-icons-outlined text-sm">remove</span>
            </button>
            <button
              onClick={handleResetZoom}
              className="w-6 h-6 flex items-center justify-center hover:bg-slate-100 dark:hover:bg-slate-700 rounded transition-colors text-slate-700 dark:text-slate-200"
              title="复位"
            >
              <span className="material-icons-outlined text-sm">my_location</span>
            </button>
          </div>
        </div>
      </div>

      {/* 全屏弹窗 matching FullscreenModal.vue */}
      {showFullscreenMap && (
        <div className="fixed inset-0 z-[9999] bg-black/90 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in">
          <div className="relative w-full max-w-4xl bg-white dark:bg-panel-dark rounded-xl shadow-2xl overflow-hidden border border-border-light dark:border-border-dark flex flex-col">
            {/* 模式1: 默认头部 */}
            <div className="px-6 py-5 border-b border-slate-100 dark:border-slate-700 bg-white dark:bg-[#1e293b] shrink-0 relative">
              <button
                onClick={() => setShowFullscreenMap(false)}
                className="absolute top-4 right-4 w-8 h-8 rounded-full hover:bg-slate-100 dark:hover:bg-slate-700 flex items-center justify-center text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors z-20"
                title="关闭"
              >
                <span className="material-icons-outlined">close</span>
              </button>

              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pr-10">
                <div className="flex gap-4">
                  <div className="w-12 h-12 rounded-lg bg-blue-50 dark:bg-blue-900/20 flex items-center justify-center text-blue-600 dark:text-blue-400 shrink-0">
                    <span className="material-icons-outlined text-3xl">map</span>
                  </div>
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <h2 className="text-xl font-bold text-slate-900 dark:text-white">实时定位导航</h2>
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold border bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 border-blue-200 dark:border-blue-800">
                        实时监控
                      </span>
                    </div>
                    <p className="text-sm text-slate-500 dark:text-slate-400 max-w-2xl line-clamp-1">
                      显示机器人实时位置、规划路径及周边环境详情。
                    </p>
                  </div>
                </div>

                {/* 右侧信息栏 */}
                <div className="flex items-center gap-6 text-sm text-slate-600 dark:text-slate-300 border-t md:border-t-0 md:border-l border-slate-100 dark:border-slate-700 pt-3 md:pt-0 md:pl-6 shrink-0">
                  <div className="flex flex-col">
                    <span className="text-xs text-slate-400">地图尺寸</span>
                    <span className="font-bold text-slate-900 dark:text-white">1200 x 800 px</span>
                  </div>
                </div>
              </div>
            </div>

            {/* 全屏地图容器 */}
            <div className="h-[70vh] relative overflow-hidden flex flex-col bg-[#7f7f7f] grid-bg flex-grow flex items-center justify-center">
              <div
                className="w-full h-full relative flex items-center justify-center transition-transform duration-100 ease-out"
                style={{ transform: `scale(${modalZoomScale})` }}
              >
                <img
                  src={mapImage}
                  alt="2D SLAM 导航地图"
                  className="w-full h-full object-contain pointer-events-none select-none"
                  draggable={false}
                />

                {/* 机器人标记 */}
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center pointer-events-none z-20">
                  <div className="w-20 h-20 bg-dash-primary/20 rounded-full absolute -top-8 animate-ping pointer-events-none" />
                  <div className="w-5 h-5 bg-dash-primary rounded-full border-2 border-white dark:border-slate-800 shadow-lg relative z-10 animate-pulse" />
                  <div className="mt-1 bg-black/80 text-white text-xs px-2 py-0.5 rounded shadow-lg backdrop-blur-sm whitespace-nowrap">
                    本机位置
                  </div>
                </div>
              </div>

              {/* 全屏地图控制面板 */}
              <div className="absolute bottom-4 right-4 flex flex-col gap-1.5 bg-white/90 dark:bg-slate-800/90 p-1.5 rounded-lg shadow-xl border border-border-light dark:border-border-dark backdrop-blur-sm z-[99]">
                <button
                  onClick={handleModalZoomIn}
                  className="w-7 h-7 flex items-center justify-center hover:bg-slate-100 dark:hover:bg-slate-700 rounded transition-colors text-slate-700 dark:text-slate-200"
                  title="放大"
                >
                  <span className="material-icons-outlined text-base">add</span>
                </button>
                <button
                  onClick={handleModalZoomOut}
                  className="w-7 h-7 flex items-center justify-center hover:bg-slate-100 dark:hover:bg-slate-700 rounded transition-colors text-slate-700 dark:text-slate-200"
                  title="缩小"
                >
                  <span className="material-icons-outlined text-base">remove</span>
                </button>
                <button
                  onClick={handleModalResetZoom}
                  className="w-7 h-7 flex items-center justify-center hover:bg-slate-100 dark:hover:bg-slate-700 rounded transition-colors text-slate-700 dark:text-slate-200"
                  title="复位"
                >
                  <span className="material-icons-outlined text-base">my_location</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default MiniMap;



