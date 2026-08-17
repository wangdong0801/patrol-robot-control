import React, { useState, useEffect } from 'react';

interface ActivityItem {
  id: string;
  type: 'danger' | 'warning' | 'success' | 'info';
  title: string;
  time: string;
  device: string;
  location: string;
  icon: string;
  tag: string;
}

const activities: ActivityItem[] = [
  {
    id: '1',
    type: 'danger',
    title: '检测到前方障碍物',
    time: '1分钟前',
    device: 'Robot-01',
    location: '4B 巡逻区',
    icon: 'warning',
    tag: '严重告警'
  },
  {
    id: '2',
    type: 'warning',
    title: '电量低于 15%',
    time: '12分钟前',
    device: 'Robot-01',
    location: '充电桩起点',
    icon: 'battery_alert',
    tag: '电量提醒'
  },
  {
    id: '3',
    type: 'success',
    title: '完成全库深度盘点',
    time: '30分钟前',
    device: 'Robot-01',
    location: 'Zone C 货架区',
    icon: 'task_alt',
    tag: '任务完成'
  },
  {
    id: '4',
    type: 'info',
    title: '启动自动巡检任务',
    time: '1小时前',
    device: 'Robot-01',
    location: '4B 存储区',
    icon: 'smart_toy',
    tag: '日常例巡'
  }
];

const getTypeStyle = (type: ActivityItem['type']) => {
  switch (type) {
    case 'danger':
      return {
        bg: 'bg-red-950/30 border-red-500/30 hover:border-red-500/60 hover:bg-red-950/40',
        badge: 'bg-red-500/20 text-red-300 border-red-500/40',
        iconBg: 'bg-red-500/20 text-red-400',
        tagBg: 'bg-red-500/15 text-red-300 border-red-500/30',
        titleColor: 'text-red-200'
      };
    case 'warning':
      return {
        bg: 'bg-amber-950/20 border-amber-500/30 hover:border-amber-500/60 hover:bg-amber-950/30',
        badge: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
        iconBg: 'bg-amber-500/20 text-amber-400',
        tagBg: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
        titleColor: 'text-amber-200'
      };
    case 'success':
      return {
        bg: 'bg-slate-800/40 border-slate-700/60 hover:border-emerald-500/40 hover:bg-slate-800/70',
        badge: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
        iconBg: 'bg-emerald-500/20 text-emerald-400',
        tagBg: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
        titleColor: 'text-slate-100'
      };
    case 'info':
    default:
      return {
        bg: 'bg-slate-800/40 border-slate-700/60 hover:border-cyan-500/40 hover:bg-slate-800/70',
        badge: 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40',
        iconBg: 'bg-cyan-500/20 text-cyan-400',
        tagBg: 'bg-cyan-500/15 text-cyan-300 border-cyan-500/30',
        titleColor: 'text-slate-100'
      };
  }
};

const AlertsWidget: React.FC = () => {
  const [currentPage, setCurrentPage] = useState(0);
  const [isAutoPlay, setIsAutoPlay] = useState(true);
  const [filter, setFilter] = useState<'all' | 'alerts'>('all');

  const filteredActivities = filter === 'alerts'
    ? activities.filter(a => a.type === 'danger' || a.type === 'warning')
    : activities;

  const pageSize = 2;
  const totalPages = Math.ceil(filteredActivities.length / pageSize) || 1;

  // Ensure current page stays within bounds when filter changes
  useEffect(() => {
    if (currentPage >= totalPages) {
      setCurrentPage(0);
    }
  }, [filter, totalPages, currentPage]);

  // Auto-play page rotation
  useEffect(() => {
    if (!isAutoPlay || totalPages <= 1) return;
    const interval = setInterval(() => {
      setCurrentPage((prev) => (prev + 1) % totalPages);
    }, 4500);
    return () => clearInterval(interval);
  }, [isAutoPlay, totalPages]);

  const currentItems = filteredActivities.slice(
    currentPage * pageSize,
    currentPage * pageSize + pageSize
  );

  return (
    <div
      className="bg-panel-light dark:bg-panel-dark rounded-xl border border-border-light dark:border-border-dark flex flex-col shrink-0 overflow-hidden shadow-sm transition-all"
      onMouseEnter={() => setIsAutoPlay(false)}
      onMouseLeave={() => setIsAutoPlay(true)}
    >
      {/* Widget Header */}
      <div className="px-3.5 py-2.5 border-b border-border-light dark:border-border-dark flex justify-between items-center shrink-0 bg-slate-900/50">
        <div className="flex items-center gap-2">
          <h3 className="font-bold text-xs text-text-light dark:text-white tracking-wide">
            最新动态播报
          </h3>
          {/* <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-800/80 text-slate-300 border border-slate-700">
            {filteredActivities.length} 条
          </span> */}
        </div>

        {/* Right Header Navigation */}
        <div className="flex items-center gap-2">
          {/* Page Carousel & Status Controls - Integrated Unified Bar */}
          {/* {totalPages > 1 && (
            <div className="flex items-center bg-slate-800/90 p-0.5 rounded-lg border border-slate-700/80 shadow-xs">
              <button
                onClick={() => setCurrentPage((prev) => (prev - 1 + totalPages) % totalPages)}
                className="w-5 h-5 flex items-center justify-center text-slate-400 hover:text-white hover:bg-slate-700/80 rounded transition-colors active:scale-95"
                title="上一页"
              >
                <span className="material-icons-outlined text-xs">chevron_left</span>
              </button>

              <div className="flex items-center gap-1.5 px-2 text-[10px] font-mono select-none">
                <span className={`w-1.5 h-1.5 rounded-full ${isAutoPlay ? 'bg-emerald-400 animate-pulse' : 'bg-slate-500'}`} title={isAutoPlay ? '自动轮播中' : '已暂停轮播'}></span>
                <span className="text-cyan-400 font-bold tracking-tight">{currentPage + 1}/{totalPages}</span>
              </div>

              <button
                onClick={() => setCurrentPage((prev) => (prev + 1) % totalPages)}
                className="w-5 h-5 flex items-center justify-center text-slate-400 hover:text-white hover:bg-slate-700/80 rounded transition-colors active:scale-95"
                title="下一页"
              >
                <span className="material-icons-outlined text-xs">chevron_right</span>
              </button>
            </div>
          )} */}
        </div>
      </div>

      {/* Main Content Area - Compact & Perfectly Aligned */}
      <div className="p-2.5 flex flex-col gap-2 overflow-hidden">
        {currentItems.map((item) => {
          const style = getTypeStyle(item.type);

          return (
            <div
              key={item.id}
              className={`p-2.5 rounded-lg border ${style.bg} transition-all duration-300 flex items-center justify-between gap-3 shadow-sm group`}
            >
              {/* Left Icon & Info */}
              <div className="flex items-center gap-2.5 min-w-0 flex-1">
                <div className={`w-8 h-8 rounded-lg ${style.iconBg} flex items-center justify-center shrink-0 shadow-sm group-hover:scale-105 transition-transform`}>
                  <span className="material-icons-outlined text-base">
                    {item.icon}
                  </span>
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className={`text-xs font-bold truncate ${style.titleColor}`}>
                      {item.title}
                    </span>
                    <span className={`text-[9.5px] px-1.5 py-0.2 rounded border font-medium shrink-0 ${style.tagBg}`}>
                      {item.tag}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 text-[10.5px] text-slate-400/90 font-mono">
                    <span className="text-slate-300 font-medium">{item.device}</span>
                    <span>•</span>
                    <span className="truncate">{item.location}</span>
                  </div>
                </div>
              </div>

              {/* Right Time Badge */}
              <div className="shrink-0 text-right">
                <span className="text-[10px] text-slate-400 font-mono bg-slate-900/60 px-2 py-1 rounded-md border border-slate-800/80 shadow-xs">
                  {item.time}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default AlertsWidget;
