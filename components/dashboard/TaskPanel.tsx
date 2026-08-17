import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import AiAnalysisQueue from './AiAnalysisQueue';

// Mock Data for Tasks
export interface TaskItem {
  id: string;
  name: string;
  title: string;
  areaName: string;
  zone: string;
  time: string;
  priority: 'low' | 'normal' | 'high' | 'critical';
  priorityLabel: string;
  description: string;
  desc: string;
  cron: string;
  cronLabel: string;
  deviceName: string;
  routeName: string;
  isAuto: boolean;
  status: number; // 1: enabled, 0: disabled
}

const AVAILABLE_TASKS: TaskItem[] = [
  {
    id: 't1',
    name: '日常安全巡检 A-04',
    title: '日常安全巡检 A-04',
    areaName: '4B 存储区',
    zone: '4B 存储区 (Zone 4B)',
    time: '35min',
    priority: 'high',
    priorityLabel: '高优先级',
    description: '巡检机器狗自动化巡视：货架照片拍摄、视频录像监控与红外测温。',
    desc: '巡检机器狗自动化巡视：货架照片拍摄、视频录像监控与红外测温。',
    cron: '0 0 14 * * ?',
    cronLabel: '每天 14:00',
    deviceName: '山猫M20-Pro (R-2049)',
    routeName: '4B存储区标准巡检路线',
    isAuto: true,
    status: 1
  },
  {
    id: 't2',
    name: '全库深度盘点 C-01',
    title: '全库深度盘点 C-01',
    areaName: 'C区 仓储区',
    zone: 'C区 (Zone C)',
    time: '45min',
    priority: 'high',
    priorityLabel: '高优先级',
    description: '针对 C 区高价值货品进行详细拍照清点与 RFID 扫码核查。',
    desc: '针对 C 区高价值货品进行详细拍照清点与 RFID 扫码核查。',
    cron: '0 30 15 * * ?',
    cronLabel: '每天 15:30',
    deviceName: '山猫M20-Pro (R-2049)',
    routeName: 'C区深度巡检路线',
    isAuto: true,
    status: 1
  },
  {
    id: 't3',
    name: '消防通道检查 B-02',
    title: '消防通道检查 B-02',
    areaName: 'B区 消防通道',
    zone: 'B区 (Zone B)',
    time: '20min',
    priority: 'normal',
    priorityLabel: '普通',
    description: '检查消防器材有效性及通道是否畅通，高清视频全程记录。',
    desc: '检查消防器材有效性及通道是否畅通，高清视频全程记录。',
    cron: '0 0 */2 * * ?',
    cronLabel: '每2小时一次',
    deviceName: '山猫M20-Pro (R-2049)',
    routeName: 'B区消防通道巡检路线',
    isAuto: true,
    status: 1
  },
  {
    id: 't4',
    name: '环境温湿度监测 A-05',
    title: '环境温湿度监测 A-05',
    areaName: 'A区 生产区',
    zone: 'A区 (Zone A)',
    time: '30min',
    priority: 'normal',
    priorityLabel: '普通',
    description: '全库多点位环境温湿度与气体浓度多传感器采集。',
    desc: '全库多点位环境温湿度与气体浓度多传感器采集。',
    cron: '',
    cronLabel: '手动触发',
    deviceName: '山猫M20-Pro (R-2049)',
    routeName: 'A区环境检测路线',
    isAuto: false,
    status: 0
  },
  {
    id: 't5',
    name: '异常入侵排查 S-09',
    title: '异常入侵排查 S-09',
    areaName: '外围警戒区',
    zone: '外围 (Perimeter)',
    time: '60min',
    priority: 'critical',
    priorityLabel: '紧急',
    description: '针对外围围栏报警区域进行双光视频与热成像重点排查。',
    desc: '针对外围围栏报警区域进行双光视频与热成像重点排查。',
    cron: '0 0 22 * * ?',
    cronLabel: '每天 22:00',
    deviceName: '山猫M20-Pro (R-2049)',
    routeName: '外围防区巡更路线',
    isAuto: true,
    status: 1
  },
  {
    id: 't6',
    name: '设备状态自检 D-03',
    title: '设备状态自检 D-03',
    areaName: '充电坞 基站',
    zone: '充电坞 (Docking)',
    time: '15min',
    priority: 'low',
    priorityLabel: '低优先级',
    description: '执行机器狗各模块传感器校准与自检程序。',
    desc: '执行机器狗各模块传感器校准与自检程序。',
    cron: '',
    cronLabel: '手动触发',
    deviceName: '山猫M20-Pro (R-2049)',
    routeName: '基站自检程序',
    isAuto: false,
    status: 1
  }
];

export interface TaskWaypoint {
  id: number;
  code: string;
  name: string;
  zone: string;
  tasks: string[];
  actionText: string;
  percent: number;
  time: string;
  type?: 'task' | 'pass-through';
}

const WAYPOINT_IMAGES: Record<number, string> = {
  1: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=800&q=80',
  2: 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=800&q=80',
  3: 'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=800&q=80',
  4: 'https://images.unsplash.com/photo-1581092335397-9583fe92d232?auto=format&fit=crop&w=800&q=80',
  5: 'https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&w=800&q=80',
  6: 'https://images.unsplash.com/photo-1617788138017-80ad40651399?auto=format&fit=crop&w=800&q=80',
  7: 'https://images.unsplash.com/photo-1508873696983-2df515122519?auto=format&fit=crop&w=800&q=80',
  8: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=800&q=80'
};

const INSPECTION_TASK_POINTS: TaskWaypoint[] = [
  {
    id: 1,
    code: 'P01',
    name: '充电坞起点',
    zone: 'Docking Base',
    tasks: ['⚡ 系统自检', '🔋 电池核验'],
    actionText: '系统自检 + 电池核查',
    percent: 0,
    time: '14:00',
    type: 'task'
  },
  {
    id: 2,
    code: 'P02',
    name: '4B 存储货架',
    zone: 'Zone 4B',
    tasks: ['📷 4K高清拍照', '📊 货架盘点'],
    actionText: '4K高清拍照',
    percent: 14.3,
    time: '14:05',
    type: 'task'
  },
  {
    id: 3,
    code: 'P03',
    name: 'B-02 消防通道',
    zone: 'Zone B',
    tasks: ['📷 4K照片拍摄', '📹 巡检视频录制', '⚠️ 障碍排查'],
    actionText: '执行拍照 + 拍摄视频',
    percent: 28.6,
    time: '14:12',
    type: 'task'
  },
  {
    id: 4,
    code: 'P04',
    name: 'C区 高压配电柜',
    zone: 'Zone C',
    tasks: ['🌡️ 红外热成像', '📊 仪表数据识别'],
    actionText: '红外测温 + 仪表识别',
    percent: 42.9,
    time: '14:20',
    type: 'task'
  },
  {
    id: 5,
    code: 'P05',
    name: '环境监测采样点',
    zone: 'Zone A',
    tasks: ['📷 细节照片拍摄', '📹 现场视频录像', '💨 气体检测'],
    actionText: '执行拍照 + 拍摄视频',
    percent: 57.1,
    time: '14:28',
    type: 'task'
  },
  {
    id: 6,
    code: 'P06',
    name: '储能电池组',
    zone: 'Zone D',
    tasks: ['🌡️ 红外热测温', '📷 防爆外观拍照'],
    actionText: '红外测温 + 防爆拍照',
    percent: 71.4,
    time: '14:35',
    type: 'task'
  },
  {
    id: 7,
    code: 'P07',
    name: '外围围栏警戒区',
    zone: 'Perimeter',
    tasks: ['📹 全景视频巡更', '🚨 入侵安全检测'],
    actionText: '全景视频 + 入侵检测',
    percent: 85.7,
    time: '14:42',
    type: 'task'
  },
  {
    id: 8,
    code: 'P08',
    name: '充电坞终点',
    zone: 'Docking Base',
    tasks: ['🔌 自动归位', '📡 数据同步'],
    actionText: '自动归位 + 数据上传',
    percent: 100,
    time: '14:50',
    type: 'task'
  }
];

interface TaskPanelProps {
  className?: string;
  isPatrolActive?: boolean;
  patrolTrigger?: number;
  patrolToggleTrigger?: number;
  taskCenterTrigger?: number;
  onPatrolStateChange?: (active: boolean) => void;
  onPatrolInfoChange?: (info: { isPlaying: boolean; progress: number; isCompleted: boolean }) => void;
}

const TaskPanel: React.FC<TaskPanelProps> = ({
  className,
  isPatrolActive,
  patrolTrigger,
  patrolToggleTrigger,
  taskCenterTrigger,
  onPatrolStateChange,
  onPatrolInfoChange,
}) => {
  // Modal States
  const [showSwitchModal, setShowSwitchModal] = useState<boolean>(false);
  const [showWarningModal, setShowWarningModal] = useState<boolean>(false);
  const [showDetailModal, setShowDetailModal] = useState<boolean>(false);
  const [detailModalTab, setDetailModalTab] = useState<'info' | 'inspection'>('info');
  const [chartMetric, setChartMetric] = useState<'methane' | 'temp' | 'co2'>('methane');
  const [hoveredChartPointId, setHoveredChartPointId] = useState<number | null>(null);
  const [autoTrack, setAutoTrack] = useState<boolean>(true);
  const [activeReportPoint, setActiveReportPoint] = useState<TaskWaypoint | null>(null);
  const [openedReportFromDetail, setOpenedReportFromDetail] = useState<boolean>(false);
  const [isThoughtExpanded, setIsThoughtExpanded] = useState<boolean>(false);
  const [previewImageSrc, setPreviewImageSrc] = useState<string | null>(null);
  const [showAiQueueModal, setShowAiQueueModal] = useState<boolean>(false);

  // Active & Selected Task
  const [activeTaskId, setActiveTaskId] = useState<string>('t1');
  const [selectedTaskId, setSelectedTaskId] = useState<string>('t1');

  // Animation & Patrol Progress (0-100 float)
  const [smoothProgress, setSmoothProgress] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  // Speed Multiplier
  const [speedMultiplier] = useState<number>(1);

  // Metro sliding window track ref & width
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [viewportWidth, setViewportWidth] = useState<number>(700);

  // Timeline list refs for scroll synchronization
  const mode1TimelineContainerRef = useRef<HTMLDivElement | null>(null);
  const mode1PointRefs = useRef<{ [key: number]: HTMLDivElement | null }>({});
  const mode2TimelineContainerRef = useRef<HTMLDivElement | null>(null);
  const mode2PointRefs = useRef<{ [key: number]: HTMLDivElement | null }>({});

  // ResizeObserver for dynamic width
  useEffect(() => {
    if (!viewportRef.current) return;
    const updateWidth = () => {
      if (viewportRef.current) {
        setViewportWidth(viewportRef.current.clientWidth);
      }
    };
    updateWidth();
    const observer = new ResizeObserver(updateWidth);
    observer.observe(viewportRef.current);
    return () => observer.disconnect();
  }, []);

  // Sync patrol status to parent
  useEffect(() => {
    onPatrolStateChange?.(isPlaying);
  }, [isPlaying, onPatrolStateChange]);

  useEffect(() => {
    onPatrolInfoChange?.({
      isPlaying,
      progress: smoothProgress,
      isCompleted: smoothProgress >= 100,
    });
  }, [isPlaying, smoothProgress, onPatrolInfoChange]);

  // Handle toggle patrol trigger from QuickActions
  const prevToggleTrigger = useRef(0);
  useEffect(() => {
    if (patrolToggleTrigger && patrolToggleTrigger !== prevToggleTrigger.current) {
      prevToggleTrigger.current = patrolToggleTrigger;
      if (isPlaying) {
        setIsPlaying(false);
      } else {
        if (smoothProgress >= 100) {
          setSmoothProgress(0);
          setIsPlaying(true);
        } else {
          setIsPlaying(true);
        }
      }
    }
  }, [patrolToggleTrigger, isPlaying, smoothProgress]);

  // Handle task center trigger from QuickActions
  const prevTaskCenterTrigger = useRef(0);
  useEffect(() => {
    if (taskCenterTrigger && taskCenterTrigger !== prevTaskCenterTrigger.current) {
      prevTaskCenterTrigger.current = taskCenterTrigger;
      if (isPlaying) {
        setShowWarningModal(true);
      } else {
        setSelectedTaskId(activeTaskId);
        setShowSwitchModal(true);
      }
    }
  }, [taskCenterTrigger, isPlaying, activeTaskId]);

  // Handle start patrol trigger
  const isFirstRender = useRef(true);
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    if (patrolTrigger && patrolTrigger > 0) {
      setSmoothProgress(0);
      setIsPlaying(true);
    }
  }, [patrolTrigger]);

  // 60FPS Animation Loop for Smooth Movement
  useEffect(() => {
    if (!isPlaying) return;

    let animId: number;
    let lastTime = performance.now();
    const totalDurationMs = 14000 / speedMultiplier; // 14s full route

    const tick = (now: number) => {
      const rawDt = now - lastTime;
      const dt = Math.min(rawDt, 50);
      lastTime = now;

      setSmoothProgress((prev) => {
        const next = prev + (dt / totalDurationMs) * 100;
        if (next >= 100) {
          setIsPlaying(false);
          return 100;
        }
        return next;
      });

      animId = requestAnimationFrame(tick);
    };

    animId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(animId);
  }, [isPlaying, speedMultiplier]);

  // Computed task and progress properties
  const activeTask = useMemo(() => {
    return AVAILABLE_TASKS.find((t) => t.id === activeTaskId) || AVAILABLE_TASKS[0];
  }, [activeTaskId]);

  const isTaskCompleted = smoothProgress >= 100;
  const displayProgressPercent = Math.min(100, Math.round(smoothProgress));

  // Determine active point index
  const activePointIndex = useMemo(() => {
    let activeIdx = 0;
    for (let i = 0; i < INSPECTION_TASK_POINTS.length; i++) {
      if (smoothProgress >= INSPECTION_TASK_POINTS[i].percent) {
        activeIdx = i;
      }
    }
    return activeIdx;
  }, [smoothProgress]);

  const activeTaskPoint = INSPECTION_TASK_POINTS[activePointIndex] || INSPECTION_TASK_POINTS[0];
  const nextTaskPoint = activePointIndex + 1 < INSPECTION_TASK_POINTS.length
    ? INSPECTION_TASK_POINTS[activePointIndex + 1]
    : null;

  const completedTaskPointsCount = isTaskCompleted
    ? INSPECTION_TASK_POINTS.length
    : (smoothProgress === 0 ? 0 : activePointIndex + 1);
  const totalTaskPointsCount = INSPECTION_TASK_POINTS.length;

  // Metro track dynamic sliding calculations
  const LEFT_PADDING = 52;
  const totalPoints = INSPECTION_TASK_POINTS.length;
  const totalTrackWidth = Math.max(viewportWidth, 680);
  const usableTrackWidth = Math.max(1, totalTrackWidth - LEFT_PADDING * 2);
  const nodeWidth = usableTrackWidth / Math.max(1, totalPoints - 1);

  // Exact continuous horizontal position of robot dog inside track
  const robotTrackX = LEFT_PADDING + (smoothProgress / 100) * usableTrackWidth;

  // Auto-centering translateX to keep robot dog centered in viewport
  const autoCenterTranslateX = (viewportWidth / 2) - robotTrackX;
  const maxTranslateX = 0;
  const minTranslateX = Math.min(0, viewportWidth - totalTrackWidth);
  const finalTranslateX = Math.min(maxTranslateX, Math.max(minTranslateX, autoCenterTranslateX));

  // Scroll to active point on timeline
  const scrollToActivePoint = useCallback((pointIdx: number) => {
    const container1 = mode1TimelineContainerRef.current;
    const el1 = mode1PointRefs.current[pointIdx];
    if (container1 && el1) {
      const activeTop = el1.offsetTop;
      const activeHeight = el1.offsetHeight;
      const containerHeight = container1.clientHeight;
      const targetScrollTop = activeTop - (containerHeight / 2) + (activeHeight / 2);
      container1.scrollTo({ top: Math.max(0, targetScrollTop), behavior: 'smooth' });
    }

    const container2 = mode2TimelineContainerRef.current;
    const el2 = mode2PointRefs.current[pointIdx];
    if (container2 && el2) {
      const activeTop = el2.offsetTop;
      const activeHeight = el2.offsetHeight;
      const containerHeight = container2.clientHeight;
      const targetScrollTop = activeTop - (containerHeight / 2) + (activeHeight / 2);
      container2.scrollTo({ top: Math.max(0, targetScrollTop), behavior: 'smooth' });
    }
  }, []);

  useEffect(() => {
    if (autoTrack) {
      scrollToActivePoint(activePointIndex);
    }
  }, [activePointIndex, autoTrack, isPlaying, scrollToActivePoint]);

  // Open & Close Report Modal Handlers
  const handleOpenReportModal = (pt: TaskWaypoint) => {
    if (showDetailModal) {
      setOpenedReportFromDetail(true);
      setShowDetailModal(false);
    } else {
      setOpenedReportFromDetail(false);
    }
    setActiveReportPoint(pt);
  };

  const handleCloseReportModal = () => {
    setActiveReportPoint(null);
    if (openedReportFromDetail) {
      setOpenedReportFromDetail(false);
      setShowDetailModal(true);
    }
  };

  // Open switch modal handler
  const handleOpenSwitchModal = () => {
    if (isPlaying) {
      setShowWarningModal(true);
      return;
    }
    setSelectedTaskId(activeTaskId);
    setShowSwitchModal(true);
  };

  // Confirm task switch handler
  const handleConfirmSwitch = () => {
    const target = AVAILABLE_TASKS.find((t) => t.id === selectedTaskId);
    if (target && target.status === 1) {
      setActiveTaskId(target.id);
      setSmoothProgress(0);
      setIsPlaying(false);
      setShowSwitchModal(false);
    }
  };

  // Status Badge Configuration matching TaskInfoCard.vue
  const statusBadge = useMemo(() => {
    if (isPlaying) {
      return {
        text: '动态巡航中',
        badgeClass: 'bg-blue-500/25 text-blue-600 dark:text-blue-200 border-blue-400/60 shadow-[0_0_10px_rgba(59,130,246,0.35)]',
        dotClass: 'bg-blue-500 dark:bg-blue-400 shadow-[0_0_6px_rgba(96,165,250,0.9)] animate-ping'
      };
    }
    if (isTaskCompleted) {
      return {
        text: '巡检已完成',
        badgeClass: 'bg-emerald-500/20 text-emerald-600 dark:text-emerald-200 border-emerald-400/60 shadow-[0_0_10px_rgba(16,185,129,0.35)]',
        dotClass: 'bg-emerald-400 shadow-[0_0_6px_rgba(52,211,153,0.9)]'
      };
    }
    if (activeTask.status === 1 || activeTask.name) {
      return {
        text: '起点待命',
        badgeClass: 'bg-blue-500/25 text-blue-600 dark:text-blue-200 border-blue-400/60 shadow-[0_0_10px_rgba(59,130,246,0.35)]',
        dotClass: 'bg-blue-500 dark:bg-blue-400 shadow-[0_0_6px_rgba(96,165,250,0.9)]'
      };
    }
    return {
      text: '待执行',
      badgeClass: 'bg-blue-500/25 text-blue-600 dark:text-blue-200 border-blue-400/60 shadow-[0_0_10px_rgba(59,130,246,0.35)]',
      dotClass: 'bg-blue-500 dark:bg-blue-400 shadow-[0_0_6px_rgba(96,165,250,0.9)]'
    };
  }, [isPlaying, isTaskCompleted, activeTask]);

  return (
    <div className={`shrink-0 relative w-full ${className || ''}`}>
      {/* Keyframe Styles */}
      <style>{`
        @keyframes robot-chassis-trot {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          25% { transform: translateY(-2.5px) rotate(-1.5deg); }
          50% { transform: translateY(0px) rotate(0deg); }
          75% { transform: translateY(-2.5px) rotate(1.5deg); }
        }
        .animate-robot-chassis-trot {
          animation: robot-chassis-trot 0.45s infinite ease-in-out;
        }
        @keyframes robot-idle {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-1.5px); }
        }
        .animate-robot-idle {
          animation: robot-idle 2s infinite ease-in-out;
        }
        @keyframes robot-leg-front-1 {
          0%, 100% { transform: rotate(-14deg); }
          50% { transform: rotate(18deg); }
        }
        .animate-robot-leg-front-1 {
          animation: robot-leg-front-1 0.45s infinite ease-in-out;
        }
        @keyframes robot-leg-front-2 {
          0%, 100% { transform: rotate(18deg); }
          50% { transform: rotate(-14deg); }
        }
        .animate-robot-leg-front-2 {
          animation: robot-leg-front-2 0.45s infinite ease-in-out;
        }
        @keyframes robot-leg-back-1 {
          0%, 100% { transform: rotate(16deg); }
          50% { transform: rotate(-16deg); }
        }
        .animate-robot-leg-back-1 {
          animation: robot-leg-back-1 0.45s infinite ease-in-out;
        }
        @keyframes robot-leg-back-2 {
          0%, 100% { transform: rotate(-16deg); }
          50% { transform: rotate(16deg); }
        }
        .animate-robot-leg-back-2 {
          animation: robot-leg-back-2 0.45s infinite ease-in-out;
        }
      `}</style>

      {/* Main Container Layout */}
      <div className="w-full bg-panel-light dark:bg-panel-dark rounded-xl border border-border-light dark:border-border-dark shadow-sm flex overflow-hidden">

        {/* ========================================================= */}
        {/* LEFT SIDE: TaskInfoCard (任务信息卡片) */}
        {/* ========================================================= */}
        <div className="w-[30%] lg:w-[26%] bg-slate-50 dark:bg-slate-900/30 flex flex-col border-r border-slate-200 dark:border-slate-800/60 relative shrink-0">
          {/* Glowing Left Accent Bar */}
          <div className="absolute top-0 left-0 w-1 h-full bg-gradient-to-b from-blue-400 via-blue-500 to-blue-600 shadow-[0_0_10px_rgba(59,130,246,0.4)]"></div>

          <div className="flex-1 p-3.5 sm:p-4 flex flex-col justify-between min-h-0">
            <div className="flex flex-col gap-3">
              {/* Status Badge & Detail Button */}
              <div className="flex items-center justify-between shrink-0">
                <span className={`px-2.5 py-0.5 rounded-md text-[11px] font-bold border flex items-center gap-1.5 transition-all shadow-sm ${statusBadge.badgeClass}`}>
                  <span className={`w-1.5 h-1.5 rounded-full ${statusBadge.dotClass}`}></span>
                  {statusBadge.text}
                </span>
                <button
                  onClick={() => {
                    setDetailModalTab('info');
                    setShowDetailModal(true);
                  }}
                  className="text-xs text-blue-500 dark:text-blue-400 hover:text-blue-600 dark:hover:text-blue-300 transition-colors flex items-center gap-1 font-medium group cursor-pointer"
                >
                  <span>详情</span>
                  <span className="material-icons-outlined text-[13px] group-hover:translate-x-0.5 transition-transform">open_in_new</span>
                </button>
              </div>

              {/* Task Name */}
              <h3
                className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white leading-snug shrink-0 truncate mt-0.5"
                title={activeTask.name}
              >
                {activeTask.name || '暂无任务'}
              </h3>

              {/* Location / Zone Info */}
              <div className="flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-300 shrink-0 flex-wrap">
                <div className="flex items-center gap-1 font-medium min-w-0">
                  <span className="material-icons-outlined text-sm text-blue-500 dark:text-blue-400 shrink-0">location_on</span>
                  <span className="truncate">{activeTask.areaName || '--'}</span>
                </div>
              </div>
            </div>

            {/* Task Description */}
            <div className="text-[11.5px] text-slate-600 dark:text-slate-400 leading-relaxed line-clamp-2 bg-slate-200/50 dark:bg-slate-800/30 p-2.5 rounded-lg border border-slate-200 dark:border-slate-800/60 my-2">
              {activeTask.description || '当前没有正在执行的巡检任务。'}
            </div>
          </div>

          {/* Switch Task Button */}
          <div className="px-3.5 pb-3.5 pt-0 shrink-0">
            <button
              onClick={handleOpenSwitchModal}
              disabled={isPlaying}
              className={`w-full py-2 rounded-lg text-xs font-semibold shadow-sm transition-all flex items-center justify-center gap-2 group border cursor-pointer ${isPlaying
                  ? 'bg-slate-100 dark:bg-slate-800/40 text-slate-400 dark:text-slate-500 border-slate-200 dark:border-slate-800/50 cursor-not-allowed opacity-60'
                  : 'bg-white dark:bg-slate-800/60 hover:bg-slate-50 dark:hover:bg-slate-700/80 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700/70 hover:border-blue-500/40 active:scale-[0.98]'
                }`}
            >
              <span
                className={`material-icons-outlined text-sm ${isPlaying
                    ? 'text-slate-400 dark:text-slate-500'
                    : 'text-blue-500 dark:text-blue-400 group-hover:rotate-180 transition-transform duration-300'
                  }`}
              >
                swap_horiz
              </span>
              <span>切换巡检任务</span>
            </button>
          </div>
        </div>

        {/* ========================================================= */}
        {/* RIGHT SIDE: TaskProgressBar (进度与状态面板) */}
        {/* ========================================================= */}
        <div className="flex-1 p-2.5 sm:p-3 flex flex-col relative bg-gradient-to-br from-transparent to-blue-500/5 dark:to-blue-500/10 overflow-hidden min-h-0">

          {/* Top Bar: Progress Count & AI Queue / Details Buttons */}
          <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800/80 pb-2.5 px-1 gap-2 shrink-0">

            {/* Left: Progress Points Count Badge */}
            <div className="bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-700/80 rounded-xl px-3 py-1.5 flex items-center gap-2.5 shadow-md backdrop-blur-md shrink-0 text-xs">
              <span className="text-slate-400 font-medium">巡检进度</span>
              <div className="font-mono text-slate-700 dark:text-slate-200 font-bold flex items-center gap-1">
                <span className="text-blue-500 dark:text-blue-400 font-extrabold">{completedTaskPointsCount}</span>
                <span className="text-slate-400 dark:text-slate-500">/</span>
                <span>{totalTaskPointsCount}</span>
                <span className="text-[11px] font-normal text-slate-400">点位</span>
              </div>
              <span className="px-2 py-0.5 text-[11px] font-bold font-mono rounded-md bg-blue-500/20 text-blue-600 dark:text-blue-300 border border-blue-400/40 shadow-[0_0_8px_rgba(59,130,246,0.25)]">
                {isTaskCompleted ? '100%' : `${displayProgressPercent}%`}
              </span>
            </div>

            {/* Right: Combined AI Queue & Inspection Details Button Group */}
            <div className="bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-700/80 rounded-xl p-1 flex items-center gap-1 shadow-md backdrop-blur-md shrink-0">
              <button
                onClick={() => setShowAiQueueModal(true)}
                className="cursor-pointer px-3 py-1 rounded-lg text-xs font-bold transition-all flex items-center gap-1 hover:bg-blue-500/10 text-blue-500 dark:text-blue-400 hover:text-blue-600 dark:hover:text-blue-300 active:scale-95"
                title="AI 素材队列"
              >
                <span>AI 事件</span>
              </button>

              <div className="w-[1px] h-3.5 bg-slate-200 dark:bg-slate-700/80 shrink-0"></div>

              <button
                onClick={() => {
                  setDetailModalTab('inspection');
                  setShowDetailModal(true);
                }}
                className="cursor-pointer px-3 py-1 rounded-lg text-xs font-bold transition-all flex items-center gap-1 hover:bg-blue-500/10 text-blue-500 dark:text-blue-400 hover:text-blue-600 dark:hover:text-blue-300 active:scale-95"
                title="点击查看巡检明细清单与点位记录"
              >
                <span>巡检明细</span>
                <span className="material-icons-outlined text-xs text-blue-500 dark:text-blue-400">open_in_new</span>
              </button>
            </div>
          </div>

          {/* Metro Dynamic Sliding Window Track Display */}
          <div className="mt-1.5 flex-1 flex flex-col justify-between bg-slate-100/80 dark:bg-slate-950/95 border border-slate-200 dark:border-slate-800/90 rounded-xl pt-3.5 px-3.5 pb-1 shadow-xl overflow-hidden relative backdrop-blur-md min-h-0">

            {/* Viewport Container with Gradient Feathering Masks */}
            <div ref={viewportRef} className="relative w-full overflow-hidden flex-1 flex flex-col justify-center py-1 min-h-[64px] select-none">

              {/* Left Gradient Feathering Mask */}
              <div className="pointer-events-none absolute left-0 top-0 bottom-0 z-20 w-6 sm:w-8 bg-gradient-to-r from-slate-100/90 dark:from-slate-950/90 via-slate-100/30 dark:via-slate-950/30 to-transparent"></div>

              {/* Right Gradient Feathering Mask */}
              <div className="pointer-events-none absolute right-0 top-0 bottom-0 z-20 w-6 sm:w-8 bg-gradient-to-l from-slate-100/90 dark:from-slate-950/90 via-slate-100/30 dark:via-slate-950/30 to-transparent"></div>

              {/* Inner Sliding Track */}
              <div
                ref={trackRef}
                className="relative flex items-center cursor-default h-16"
                style={{
                  width: `${totalTrackWidth}px`,
                  transform: `translateX(${finalTranslateX}px)`
                }}
              >
                {/* Background Rail Line */}
                <div
                  className="absolute top-[72%] -translate-y-1/2 h-2.5 bg-slate-300 dark:bg-slate-900 rounded-md border border-slate-300 dark:border-slate-700/80 shadow-inner overflow-hidden"
                  style={{
                    left: `${LEFT_PADDING}px`,
                    width: `${Math.max(0, (totalPoints - 1) * nodeWidth)}px`,
                    backgroundImage: 'repeating-linear-gradient(-45deg, #1e293b, #1e293b 6px, #0f172a 6px, #0f172a 12px)'
                  }}
                ></div>

                {/* Active Progress Rail Line */}
                <div
                  className="absolute top-[72%] -translate-y-1/2 h-2.5 rounded-l-md overflow-hidden shadow-[0_0_10px_rgba(56,189,248,0.6)]"
                  style={{
                    left: `${LEFT_PADDING}px`,
                    width: `${Math.max(0, robotTrackX - LEFT_PADDING)}px`,
                    backgroundImage: 'repeating-linear-gradient(-45deg, #0284c7, #0284c7 6px, #0369a1 6px, #0369a1 12px)'
                  }}
                ></div>

                {/* Dynamic Robot Dog Avatar */}
                <div
                  className="absolute top-[72%] -translate-y-full z-30 transform -translate-x-1/2 pointer-events-none pb-1"
                  style={{ left: `${robotTrackX}px` }}
                >
                  {/* Floating Action Banner */}
                  {isTaskCompleted ? (
                    <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-emerald-950/90 text-emerald-300 text-[8.5px] font-bold px-2 py-0.5 rounded-full shadow-lg border border-emerald-400/60 whitespace-nowrap flex items-center gap-1 z-40">
                      <span>巡检完成</span>
                      <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-0 h-0 border-l-[3px] border-l-transparent border-r-[3px] border-r-transparent border-t-[4px] border-t-emerald-400"></div>
                    </div>
                  ) : isPlaying ? (
                    <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-cyan-950/90 text-cyan-200 text-[8.5px] font-bold px-2 py-0.5 rounded-full shadow-[0_0_12px_rgba(34,211,238,0.6)] border border-cyan-400/80 whitespace-nowrap flex items-center gap-1.5 z-40 animate-pulse">
                      <span className="material-icons-outlined text-[10px] animate-spin text-cyan-300">sensors</span>
                      <span>巡检中</span>
                      <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-0 h-0 border-l-[3px] border-l-transparent border-r-[3px] border-r-transparent border-t-[4px] border-t-cyan-400"></div>
                    </div>
                  ) : (
                    <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-slate-900/90 text-cyan-300 text-[8.5px] font-bold px-2 py-0.5 rounded-full shadow-lg border border-cyan-400/50 whitespace-nowrap flex items-center gap-1 z-40">
                      <span>起点待命</span>
                      <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-0 h-0 border-l-[3px] border-l-transparent border-r-[3px] border-r-transparent border-t-[4px] border-t-cyan-400"></div>
                    </div>
                  )}

                  {/* Quadruped Robot Model SVG */}
                  <div className="relative flex flex-col items-center scale-125">
                    <div
                      className={`relative w-10 h-7 flex items-center justify-center ${isPlaying ? 'animate-robot-chassis-trot' : 'animate-robot-idle'
                        }`}
                    >
                      <svg className="w-full h-full drop-shadow-[0_2px_8px_rgba(37,99,235,0.5)]" viewBox="0 0 44 32" fill="none">
                        <defs>
                          <linearGradient id="chassis-grad-pad" x1="0%" y1="0%" x2="100%" y2="100%">
                            <stop offset="0%" stopColor="#1e293b" />
                            <stop offset="100%" stopColor="#0f172a" />
                          </linearGradient>
                          <linearGradient id="head-grad-pad" x1="0%" y1="0%" x2="100%" y2="100%">
                            <stop offset="0%" stopColor="#334155" />
                            <stop offset="100%" stopColor="#1e293b" />
                          </linearGradient>
                          <linearGradient id="laser-cone-grad-pad" x1="0%" y1="0%" x2="0%" y2="100%">
                            <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.8" />
                            <stop offset="100%" stopColor="#38bdf8" stopOpacity="0.0" />
                          </linearGradient>
                        </defs>

                        <polygon points="33,15 39,26 29,26" fill="url(#laser-cone-grad-pad)" opacity={isPlaying ? 0.75 : 0.2} />

                        {/* Back Leg 1 */}
                        <g
                          className={isPlaying ? 'animate-robot-leg-back-1' : ''}
                          style={{ transformOrigin: '12px 16px' }}
                        >
                          <path d="M12 16 L8 22 L11 28" stroke="#475569" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                          <circle cx="11" cy="28" r="1.2" fill="#38bdf8" />
                        </g>

                        {/* Back Leg 2 */}
                        <g
                          className={isPlaying ? 'animate-robot-leg-back-2' : ''}
                          style={{ transformOrigin: '25px 16px' }}
                        >
                          <path d="M25 16 L21 22 L24 28" stroke="#475569" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                          <circle cx="24" cy="28" r="1.2" fill="#38bdf8" />
                        </g>

                        {/* Chassis */}
                        <path
                          d="M7 10 C7 8 9 7 12 7 L27 7 C30 7 32 8.5 33 10 L35 13 L33 19 C32 20.5 30 21 27 21 L12 21 C9 21 7 19.5 7 17 Z"
                          fill="url(#chassis-grad-pad)"
                          stroke="#38bdf8"
                          strokeWidth="1"
                        />
                        <line x1="11" y1="12" x2="27" y2="12" stroke="#334155" strokeWidth="0.8" />
                        <line x1="11" y1="15" x2="25" y2="15" stroke="#334155" strokeWidth="0.8" />
                        <rect x="11" y="13" width="7" height="2" rx="1" fill={isPlaying ? '#10b981' : '#3b82f6'} />

                        {/* Head & Sensors */}
                        <path d="M30 9 L38 12 L35 18 L30 17 Z" fill="url(#head-grad-pad)" stroke="#60a5fa" strokeWidth="0.9" />
                        <line x1="33" y1="12" x2="36" y2="15" stroke="#38bdf8" strokeWidth="1.2" strokeLinecap="round" />
                        <circle cx="34" cy="13" r="0.6" fill="#ffffff" />
                        <rect x="17" y="5" width="7" height="3.5" rx="1.5" fill="#0f172a" stroke="#38bdf8" strokeWidth="0.8" />
                        <circle cx="20.5" cy="6.7" r="1" fill="#ef4444" />

                        {/* Front Leg 1 */}
                        <g
                          className={isPlaying ? 'animate-robot-leg-front-1' : ''}
                          style={{ transformOrigin: '15px 16px' }}
                        >
                          <path d="M15 16 L19 22 L16 28" stroke="#cbd5e1" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
                          <circle cx="16" cy="28" r="1.4" fill="#38bdf8" />
                        </g>

                        {/* Front Leg 2 */}
                        <g
                          className={isPlaying ? 'animate-robot-leg-front-2' : ''}
                          style={{ transformOrigin: '28px 16px' }}
                        >
                          <path d="M28 16 L32 22 L29 28" stroke="#cbd5e1" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
                          <circle cx="29" cy="28" r="1.4" fill="#38bdf8" />
                        </g>
                      </svg>
                    </div>
                  </div>
                </div>

                {/* Station Nodes */}
                {INSPECTION_TASK_POINTS.map((pt, idx) => {
                  const nodeX = LEFT_PADDING + (pt.percent / 100) * usableTrackWidth;
                  const isDone = isTaskCompleted ? true : (smoothProgress > 0 && idx < activePointIndex);
                  const isCurrent = isTaskCompleted ? idx === totalPoints - 1 : idx === activePointIndex;

                  return (
                    <div
                      key={pt.id}
                      className="absolute top-[72%] -translate-y-1/2 transform -translate-x-1/2 flex flex-col items-center group cursor-default z-10"
                      style={{ left: `${nodeX}px` }}
                    >
                      {/* Station Node Badge */}
                      <div
                        className={`w-4 h-4 rounded-full border-[1.5px] transition-all shadow-md flex items-center justify-center text-[8px] font-extrabold ${isCurrent
                            ? 'bg-emerald-500 border-cyan-300 text-white scale-110 ring-2 ring-cyan-500/40 animate-pulse z-20 shadow-[0_0_8px_rgba(56,189,248,0.8)]'
                            : isDone
                              ? 'bg-emerald-500 border-emerald-200 text-white shadow-[0_0_6px_rgba(16,185,129,0.7)]'
                              : 'bg-white dark:bg-slate-800 border-slate-300 dark:border-slate-600 text-slate-500 dark:text-slate-400'
                          }`}
                      >
                        {isDone || isCurrent ? '✓' : (idx + 1)}
                      </div>

                      {/* Station Label (Start & End Points) */}
                      {(idx === 0 || idx === totalPoints - 1) && (
                        <div className="absolute top-[22px] flex flex-col items-center w-28 text-center pointer-events-none">
                          <span
                            className={`text-[9.5px] font-bold leading-tight truncate w-full transition-colors ${isCurrent
                                ? 'text-cyan-500 dark:text-cyan-300 drop-shadow-[0_0_6px_rgba(56,189,248,0.5)]'
                                : isDone
                                  ? 'text-slate-600 dark:text-slate-300 font-medium'
                                  : 'text-slate-400'
                              }`}
                          >
                            {pt.name || (idx === 0 ? '起点' : '终点')}
                          </span>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Bottom Broadcast Announcement Bar */}
            <div className="mt-1 pt-1 border-t border-slate-200 dark:border-slate-800/80 flex items-center justify-between gap-3 text-[11px] text-slate-500 dark:text-slate-400 px-1 pb-0.5 shrink-0">
              <div className="flex items-center gap-2 min-w-0 overflow-hidden">
                <span className="text-slate-400 dark:text-slate-500 shrink-0">巡检播报：</span>
                <div className="flex items-center gap-2 truncate font-mono text-[11px] text-slate-600 dark:text-slate-300">
                  <span className="truncate font-medium text-slate-700 dark:text-slate-300">
                    当前点： {activeTaskPoint.name}
                  </span>
                  <span className="text-slate-300 dark:text-slate-700">|</span>
                  {nextTaskPoint ? (
                    <span className="truncate font-medium text-slate-500 dark:text-slate-400">
                      下一到达点： {nextTaskPoint.name}
                    </span>
                  ) : (
                    <span className="truncate font-medium text-slate-500 dark:text-slate-400">
                      下一到达点：已到达终点
                    </span>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-1.5 text-[10.5px] text-slate-500 dark:text-slate-400 font-mono shrink-0">
                <span className="text-slate-400 dark:text-slate-500">速度:</span>
                <span className="font-bold text-blue-500 dark:text-blue-400">
                  {isPlaying ? '1.2m/s' : '0.0m/s'}
                </span>
              </div>
            </div>

          </div>

        </div>

      </div>

      {/* ========================================================= */}
      {/* 1. TASK WARNING MODAL (任务执行中警告弹窗) */}
      {/* ========================================================= */}
      {showWarningModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm transition-opacity"
            onClick={() => setShowWarningModal(false)}
          ></div>
          <div
            className="relative bg-white dark:bg-[#1e293b] rounded-2xl shadow-2xl w-full max-w-[320px] overflow-hidden border border-slate-200 dark:border-slate-700 flex flex-col z-10 animate-fade-in items-center p-6 gap-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-14 h-14 rounded-full flex items-center justify-center bg-amber-500/10 text-amber-600 dark:text-amber-400 mb-1 shrink-0">
              <span className="material-icons-outlined text-3xl">warning</span>
            </div>
            <div className="text-center">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">任务正在执行中...</h3>
            </div>
            <button
              onClick={() => setShowWarningModal(false)}
              className="w-full py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-sm font-bold transition-colors shadow-lg shadow-amber-500/20 mt-2 cursor-pointer"
            >
              我知道了
            </button>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* 2. TASK SWITCH MODAL (任务切换弹窗) */}
      {/* ========================================================= */}
      {showSwitchModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm transition-opacity"
            onClick={() => setShowSwitchModal(false)}
          ></div>
          <div
            className="relative bg-white dark:bg-[#1e293b] rounded-2xl shadow-2xl w-full max-w-[500px] overflow-hidden border border-slate-200 dark:border-slate-700 flex flex-col z-10 animate-fade-in"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="px-6 py-3 border-b border-slate-100 dark:border-slate-700/50 flex justify-between items-center bg-white dark:bg-[#1e293b]">
              <div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <span className="material-icons-outlined text-blue-500 text-xl">playlist_play</span>
                  切换巡检任务
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">请选择一个新的任务以替换当前执行序列</p>
              </div>
              <button
                onClick={() => setShowSwitchModal(false)}
                className="w-8 h-8 rounded-full hover:bg-slate-100 dark:hover:bg-slate-700 flex items-center justify-center text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors cursor-pointer"
              >
                <span className="material-icons-outlined">close</span>
              </button>
            </div>

            {/* List */}
            <div className="p-6 bg-slate-50 dark:bg-[#0f172a]/50 h-[440px] flex flex-col min-h-0">
              <div className="grid grid-cols-1 gap-2 flex-1 overflow-y-auto overflow-x-hidden pr-2 min-h-0">
                {AVAILABLE_TASKS.map((task) => {
                  const isSelected = selectedTaskId === task.id;
                  const isEnabled = task.status === 1;

                  return (
                    <div
                      key={task.id}
                      onClick={() => {
                        if (isEnabled) setSelectedTaskId(task.id);
                      }}
                      className={`relative p-4 pb-2 rounded-xl border-2 transition-all duration-200 group flex items-start gap-4 shrink-0 mb-1 ${isEnabled ? 'cursor-pointer' : 'opacity-50 pointer-events-none'
                        } ${isSelected
                          ? 'border-blue-500 bg-white dark:bg-slate-800 shadow-lg shadow-blue-500/10'
                          : 'border-transparent bg-white dark:bg-slate-800 hover:border-blue-300 dark:hover:border-slate-600 shadow-sm hover:shadow-md'
                        }`}
                    >
                      {/* Radio Indicator */}
                      <div
                        className={`w-5 h-5 rounded-full border-2 mt-1 flex items-center justify-center shrink-0 transition-colors ${isSelected
                            ? 'border-blue-500 bg-blue-500'
                            : 'border-slate-300 dark:border-slate-600 group-hover:border-blue-400'
                          }`}
                      >
                        {isSelected && <div className="w-2 h-2 rounded-full bg-white"></div>}
                      </div>

                      {/* Content */}
                      <div className="flex-1 min-w-0">
                        <div className="flex justify-between items-start">
                          <h4
                            className={`font-bold text-base truncate ${isSelected ? 'text-blue-600 dark:text-blue-400' : 'text-slate-900 dark:text-white'
                              }`}
                          >
                            {task.title}
                          </h4>
                          <div className="flex gap-2">
                            {task.isAuto && (
                              <span className="text-[10px] px-1.5 py-0.5 rounded bg-cyan-50 dark:bg-cyan-900/30 text-cyan-600 dark:text-cyan-400 border border-cyan-200 dark:border-cyan-800 font-bold flex items-center gap-1 shadow-sm">
                                <span className="material-icons-outlined text-[10px]">smart_toy</span>
                                自动
                              </span>
                            )}
                            {isEnabled ? (
                              <span className="text-[11px] px-2 py-0.5 rounded-full border font-medium text-green-500 bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-900/50">
                                启用
                              </span>
                            ) : (
                              <span className="text-[11px] px-2 py-0.5 rounded-full border border-slate-200 dark:border-slate-700 text-slate-500 bg-slate-100 dark:bg-slate-700/50 font-medium">
                                停用
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="flex items-center gap-4 mt-2 mb-1 text-xs text-slate-500 dark:text-slate-400">
                          <div className="flex items-center gap-1">
                            <span className="material-icons-outlined text-sm">schedule</span>
                            {task.cronLabel}
                          </div>
                        </div>

                        <div className="flex items-center gap-4 mt-2 text-xs text-slate-400 dark:text-slate-400">
                          <div className="flex items-center gap-1">
                            <span className="material-icons-outlined text-sm">smart_toy</span>
                            {task.deviceName}
                          </div>
                          <div className="flex items-center gap-1">
                            <span className="material-icons-outlined text-sm">route</span>
                            {task.routeName}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Footer */}
            <div className="p-3.5 border-t border-slate-100 dark:border-slate-700/50 bg-white dark:bg-[#1e293b] flex justify-end gap-2 z-20">
              <button
                onClick={() => setShowSwitchModal(false)}
                className="px-4 py-1.5 rounded-xl border border-slate-200 dark:border-slate-600 text-slate-600 dark:text-slate-300 font-medium hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors text-xs cursor-pointer"
              >
                取消
              </button>
              <button
                onClick={handleConfirmSwitch}
                className="px-4 py-1.5 rounded-xl bg-blue-600 text-white font-medium hover:bg-blue-500 shadow-lg shadow-blue-500/20 transition-all active:scale-95 text-xs flex items-center gap-2 cursor-pointer"
              >
                <span className="material-icons-outlined text-base">check</span>
                确认切换
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* 3. ORIGINAL TASK DETAILS & INSPECTION MODAL (详情与巡检明细) */}
      {/* ========================================================= */}
      {showDetailModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-slate-950/80 backdrop-blur-md transition-opacity animate-fade-in"
            onClick={() => setShowDetailModal(false)}
          ></div>

          <div
            className="relative bg-[#0f172a] text-white rounded-2xl shadow-2xl w-full max-w-5xl overflow-hidden border border-slate-800 flex flex-col animate-fade-in z-10 my-auto"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="px-6 py-4 bg-[#11192e] border-b border-slate-800/80 flex justify-between items-center shrink-0 flex-wrap gap-3">
              <div className="flex items-center gap-3.5">
                {/* Icon Box */}
                <div className="w-11 h-11 rounded-xl bg-blue-600/20 border border-blue-500/40 flex items-center justify-center text-blue-400 shrink-0 shadow-inner">
                  <span className="material-icons-outlined text-2xl">
                    {detailModalTab === 'info' ? 'assignment' : 'analytics'}
                  </span>
                </div>
                <div>
                  <div className="flex items-center gap-2.5">
                    <h2 className="text-xl font-bold text-white tracking-tight">
                      {activeTask.title || '日常安全巡检 A-04'} - {detailModalTab === 'info' ? '任务详情' : '巡检明细'}
                    </h2>
                    <span className="px-2.5 py-0.5 rounded text-xs font-semibold bg-blue-500/20 text-blue-400 border border-blue-500/40">
                      {isPlaying ? '执行中' : '待执行'}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 mt-1">
                    {detailModalTab === 'info'
                      ? '基本信息参数配置与巡检路线点位'
                      : '巡检路线点位状态与环境趋势监测'}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <div className="text-right hidden sm:block border-l border-slate-800 pl-4">
                  <div className="text-[11px] text-slate-400 font-medium">当前区域</div>
                  <div className="text-sm font-extrabold text-white tracking-wide">
                    {activeTask.zone || '4B 存储区 (Zone 4B)'}
                  </div>
                </div>
                <button
                  onClick={() => setShowDetailModal(false)}
                  className="text-slate-400 hover:text-white transition-colors p-1.5 rounded-lg hover:bg-slate-800 flex items-center justify-center cursor-pointer"
                >
                  <span className="material-icons-outlined text-xl">close</span>
                </button>
              </div>
            </div>

            {/* Modal Content - Two Column Layout */}
            <div className="p-6 bg-[#0b0f19] grid grid-cols-1 md:grid-cols-12 gap-5 overflow-y-auto max-h-[78vh] no-scrollbar">
              {/* MODE 1: 基本信息 + 巡检路线点位 */}
              {detailModalTab === 'info' ? (
                <>
                  {/* Left Column: 基本信息 */}
                  <div className="md:col-span-6 bg-[#121929] rounded-2xl border border-slate-800/80 p-5 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between border-b border-slate-800/80 pb-3 mb-4">
                        <div className="flex items-center gap-2">
                          <span className="material-icons-outlined text-blue-400 text-base">info</span>
                          <span className="font-bold text-sm text-white">任务基本信息</span>
                        </div>
                        <span className="text-xs text-blue-400 bg-blue-500/10 px-2.5 py-0.5 rounded border border-blue-500/20 font-medium">
                          配置详情
                        </span>
                      </div>

                      {/* Property Cards Grid */}
                      <div className="grid grid-cols-2 gap-3 text-xs mb-4">
                        <div className="bg-[#080c14] border border-slate-800/80 rounded-xl p-3">
                          <div className="text-slate-400 text-[11px] mb-1">任务名称</div>
                          <div className="font-bold text-slate-100 truncate">{activeTask.title}</div>
                        </div>
                        <div className="bg-[#080c14] border border-slate-800/80 rounded-xl p-3">
                          <div className="text-slate-400 text-[11px] mb-1">任务类型</div>
                          <div className="font-bold text-cyan-400">日常安全巡检 / 安防</div>
                        </div>
                        <div className="bg-[#080c14] border border-slate-800/80 rounded-xl p-3">
                          <div className="text-slate-400 text-[11px] mb-1">执行设备</div>
                          <div className="font-bold text-slate-100 font-mono">山猫M20-Pro (R-2049)</div>
                        </div>
                        <div className="bg-[#080c14] border border-slate-800/80 rounded-xl p-3">
                          <div className="text-slate-400 text-[11px] mb-1">地图与区域</div>
                          <div className="font-bold text-slate-100">{activeTask.zone}</div>
                        </div>
                        <div className="bg-[#080c14] border border-slate-800/80 rounded-xl p-3">
                          <div className="text-slate-400 text-[11px] mb-1">相机组件</div>
                          <div className="font-bold text-slate-200 font-mono text-[11px]">萤石云视频 (camera_ezviz)</div>
                        </div>
                        <div className="bg-[#080c14] border border-slate-800/80 rounded-xl p-3">
                          <div className="text-slate-400 text-[11px] mb-1">云台组件</div>
                          <div className="font-bold text-slate-200 font-mono text-[11px]">萤石云控制台 (PTZ)</div>
                        </div>
                        <div className="bg-[#080c14] border border-slate-800/80 rounded-xl p-3">
                          <div className="text-slate-400 text-[11px] mb-1">巡检路线</div>
                          <div className="font-bold text-emerald-400">标准安防巡检路线 #04</div>
                        </div>
                        <div className="bg-[#080c14] border border-slate-800/80 rounded-xl p-3">
                          <div className="text-slate-400 text-[11px] mb-1">执行周期</div>
                          <div className="font-bold text-slate-300">手动触发 / 实时调度</div>
                        </div>
                      </div>

                      {/* Task Description */}
                      <div className="bg-[#080c14] border border-slate-800/80 rounded-xl p-3.5">
                        <div className="text-slate-400 text-[11px] font-medium mb-1.5 flex items-center gap-1.5">
                          <span className="material-icons-outlined text-xs text-blue-400">notes</span>
                          任务备注与描述说明
                        </div>
                        <div className="text-slate-300 text-xs leading-relaxed">
                          {activeTask.desc || '巡检机器狗自动化巡视：货架照片拍摄、视频录像监控与红外热成像测温排查，实时上传异常告警日志。'}
                        </div>
                      </div>
                    </div>

                    <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-400">
                      <span>
                        优先级: <strong className="text-amber-300 font-bold">{activeTask.priorityLabel || '高优先级'}</strong>
                      </span>
                      <span>
                        发布状态: <strong className="text-emerald-400 font-bold">就绪 / 已上线</strong>
                      </span>
                    </div>
                  </div>

                  {/* Right Column: 巡检路线点位 */}
                  <div className="md:col-span-6 bg-[#121929] rounded-2xl border border-slate-800/80 p-5 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between border-b border-slate-800/80 pb-3 mb-4">
                        <div className="flex items-center gap-2">
                          <span className="material-icons-outlined text-blue-400 text-base">alt_route</span>
                          <span className="font-bold text-sm text-white">巡检点位路线</span>
                        </div>
                        <span className="text-xs text-slate-400 font-mono">共 {INSPECTION_TASK_POINTS.length} 个点位</span>
                      </div>

                      {/* Timeline list */}
                      <div
                        ref={mode1TimelineContainerRef}
                        className="relative pl-12 space-y-3 my-3 max-h-[380px] overflow-y-auto pr-2 no-scrollbar scroll-smooth"
                      >
                        {INSPECTION_TASK_POINTS.map((pt, idx) => {
                          const isCompleted = smoothProgress > 0 && smoothProgress >= pt.percent;
                          const hasPhoto = pt.tasks.some(
                            (t) => t.includes('📷') || t.includes('照片') || t.includes('拍照')
                          );
                          const hasVideo = pt.tasks.some(
                            (t) => t.includes('📹') || t.includes('视频') || t.includes('录像') || t.includes('录制')
                          );
                          const hasThermal = pt.tasks.some(
                            (t) => t.includes('🌡️') || t.includes('测温') || t.includes('热成像')
                          );

                          return (
                            <div
                              key={pt.id}
                              ref={(el) => {
                                mode1PointRefs.current[idx] = el;
                              }}
                              className="relative flex items-start gap-3 group cursor-default"
                            >
                              {/* Segment connecting line */}
                              {idx < INSPECTION_TASK_POINTS.length - 1 && (
                                <div className="absolute -left-[23px] top-3 -bottom-[24px] w-[2px] z-0 bg-slate-800/80" />
                              )}

                              <div className="absolute -left-[34px] z-10 w-6 h-6 rounded-full border border-slate-700 bg-[#1e293b] text-slate-300 flex items-center justify-center text-xs font-mono font-bold">
                                {pt.id}
                              </div>

                              <div className="flex-1 bg-[#080c14] border border-slate-800/70 rounded-xl p-2.5 hover:border-slate-700 transition-colors">
                                <div className="flex items-center justify-between gap-2">
                                  <div className="font-bold text-xs text-slate-100 flex items-center gap-1.5">
                                    <span className="text-cyan-400 font-mono text-[11px]">{pt.code}</span>
                                    <span>{pt.name}</span>
                                  </div>
                                </div>

                                <div className="flex flex-wrap items-center justify-between gap-1.5 mt-2 pt-1.5 border-t border-slate-800/60">
                                  <div className="flex flex-wrap gap-1.5 items-center">
                                    {hasPhoto && (
                                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-blue-500/15 border border-blue-500/30 text-blue-300 text-[10.5px] font-medium">
                                        <span className="material-icons-outlined text-[12px]">photo_camera</span>
                                        执行拍照
                                      </span>
                                    )}
                                    {hasVideo && (
                                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-purple-500/15 border border-purple-500/30 text-purple-300 text-[10.5px] font-medium">
                                        <span className="material-icons-outlined text-[12px]">videocam</span>
                                        拍摄视频
                                      </span>
                                    )}
                                    {hasThermal && (
                                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-amber-500/15 border border-amber-500/30 text-amber-300 text-[10.5px] font-medium">
                                        <span className="material-icons-outlined text-[12px]">thermostat</span>
                                        红外测温
                                      </span>
                                    )}
                                    {!hasPhoto && !hasVideo && !hasThermal && (
                                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-slate-800 border border-slate-700 text-slate-400 text-[10.5px] font-medium">
                                        <span className="material-icons-outlined text-[12px]">task_alt</span>
                                        {pt.actionText}
                                      </span>
                                    )}
                                  </div>

                                  {isCompleted && (hasPhoto || hasVideo) && (
                                    <button
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        handleOpenReportModal(pt);
                                      }}
                                      className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-cyan-500/15 hover:bg-cyan-500/35 border border-cyan-400/40 hover:border-cyan-300 text-cyan-300 hover:text-white text-[10.5px] font-bold transition-all shadow-[0_0_10px_rgba(34,211,238,0.15)] active:scale-95 ml-auto cursor-pointer"
                                      title="点击查看此点位 AI 智能分析报告"
                                    >
                                      <span className="material-icons-outlined text-[12px] text-cyan-300">analytics</span>
                                      <span>分析报告</span>
                                    </button>
                                  )}
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-400">
                      <span>
                        预估巡检耗时: <strong className="text-white font-mono">12 分钟</strong>
                      </span>
                      <span>
                        里程: <strong className="text-white font-mono">120 米</strong>
                      </span>
                    </div>
                  </div>
                </>
              ) : (
                <>
                  {/* MODE 2: 巡检明细 + 环境趋势监测 */}
                  {/* Left Column: 巡检点位路线 */}
                  <div className="md:col-span-5 bg-[#121929] rounded-2xl border border-slate-800/80 p-5 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between border-b border-slate-800/80 pb-3 mb-4">
                        <div className="flex items-center gap-2">
                          <span className="material-icons-outlined text-blue-400 text-base">alt_route</span>
                          <span className="font-bold text-sm text-white">巡检点位路线</span>
                          <button
                            onClick={() => {
                              const next = !autoTrack;
                              setAutoTrack(next);
                              if (next) scrollToActivePoint(activePointIndex);
                            }}
                            className={`text-[10.5px] font-medium px-2 py-0.5 rounded-full border flex items-center gap-1 transition-all cursor-pointer ${autoTrack
                                ? 'bg-cyan-500/20 text-cyan-300 border-cyan-400/50 shadow-[0_0_10px_rgba(34,211,238,0.3)]'
                                : 'bg-slate-800/80 text-slate-400 border-slate-700 hover:text-slate-200'
                              }`}
                            title="点击切换路线视图自动聚焦追踪当前巡检点位"
                          >
                            <span
                              className={`w-1.5 h-1.5 rounded-full ${autoTrack ? 'bg-cyan-400 animate-ping' : 'bg-slate-500'}`}
                            />
                            <span className="material-icons-outlined text-[12px]">
                              {autoTrack ? 'my_location' : 'location_disabled'}
                            </span>
                            <span>{autoTrack ? '自动追踪中' : '手动浏览'}</span>
                          </button>
                        </div>
                        <span className="text-xs text-slate-400 font-mono">共 {INSPECTION_TASK_POINTS.length} 个点位</span>
                      </div>

                      {/* Timeline list with execution status */}
                      <div
                        ref={mode2TimelineContainerRef}
                        className="relative pl-12 space-y-3.5 my-3 max-h-[380px] overflow-y-auto pr-2 no-scrollbar scroll-smooth"
                      >
                        {INSPECTION_TASK_POINTS.map((pt, idx) => {
                          const isCompleted = smoothProgress > 0 && smoothProgress >= pt.percent;
                          const isCurrentIndex = idx === activePointIndex;
                          const isActivelyInspecting = isCurrentIndex && isPlaying;
                          const isStandbyAtStart = isCurrentIndex && smoothProgress === 0 && !isPlaying;
                          const isPausedHere = isCurrentIndex && smoothProgress > 0 && !isPlaying && !isTaskCompleted;

                          const nextPt = INSPECTION_TASK_POINTS[idx + 1];
                          const isNextCompleted = nextPt && smoothProgress > 0 && smoothProgress >= nextPt.percent;
                          const isNextInspecting = nextPt && idx + 1 === activePointIndex && isPlaying;

                          const hasPhoto = pt.tasks.some(
                            (t) => t.includes('📷') || t.includes('照片') || t.includes('拍照')
                          );
                          const hasVideo = pt.tasks.some(
                            (t) => t.includes('📹') || t.includes('视频') || t.includes('录像') || t.includes('录制')
                          );
                          const hasThermal = pt.tasks.some(
                            (t) => t.includes('🌡️') || t.includes('测温') || t.includes('热成像')
                          );

                          return (
                            <div
                              key={pt.id}
                              ref={(el) => {
                                mode2PointRefs.current[idx] = el;
                              }}
                              className="relative flex items-start gap-3 group cursor-default"
                            >
                              {/* Segment connecting line */}
                              {idx < INSPECTION_TASK_POINTS.length - 1 && (
                                <div
                                  className={`absolute -left-[23px] top-3 -bottom-[26px] w-[2px] z-0 transition-all duration-300 ${isCompleted && isNextCompleted
                                      ? 'bg-emerald-500'
                                      : isCompleted && isNextInspecting
                                        ? 'bg-gradient-to-b from-emerald-500 to-cyan-400'
                                        : isCompleted
                                          ? 'bg-gradient-to-b from-emerald-500/80 to-slate-800'
                                          : 'bg-slate-800/80'
                                    }`}
                                />
                              )}

                              <div className="absolute -left-[34px] z-10 flex items-center justify-center top-0">
                                {isActivelyInspecting && (
                                  <>
                                    <span className="absolute -inset-1.5 rounded-full bg-cyan-400/40 animate-ping opacity-75 pointer-events-none" />
                                    <span className="absolute -inset-3 rounded-full border border-cyan-400/50 animate-pulse pointer-events-none" />
                                  </>
                                )}
                                <div
                                  className={`w-6 h-6 rounded-full border flex items-center justify-center text-xs font-mono font-bold transition-all relative z-10 ${isCompleted
                                      ? 'border-emerald-500/80 bg-emerald-950 text-emerald-300 shadow-[0_0_8px_rgba(16,185,129,0.3)]'
                                      : isActivelyInspecting
                                        ? 'border-cyan-300 bg-cyan-900 text-cyan-100 shadow-[0_0_15px_rgba(34,211,238,0.8)] ring-2 ring-cyan-400/60'
                                        : isStandbyAtStart
                                          ? 'border-cyan-400/80 bg-cyan-950/80 text-cyan-200 shadow-[0_0_10px_rgba(34,211,238,0.4)] ring-1 ring-cyan-500/50'
                                          : isPausedHere
                                            ? 'border-amber-400/80 bg-amber-950/80 text-amber-200 shadow-[0_0_8px_rgba(251,191,36,0.3)] ring-1 ring-amber-500/50'
                                            : 'border-slate-700 bg-[#1e293b] text-slate-400'
                                    }`}
                                >
                                  {pt.id}
                                </div>
                              </div>

                              <div
                                className={`flex-1 rounded-xl p-2.5 transition-all duration-300 relative overflow-hidden ${isActivelyInspecting
                                    ? 'bg-gradient-to-r from-cyan-950/60 via-slate-900/90 to-[#0c1929] border-2 border-cyan-400/90 shadow-[0_0_20px_rgba(34,211,238,0.35)]'
                                    : isStandbyAtStart
                                      ? 'bg-[#080c14] border-2 border-cyan-500/60 shadow-[0_0_12px_rgba(34,211,238,0.15)]'
                                      : isPausedHere
                                        ? 'bg-[#080c14] border-2 border-amber-500/50 shadow-[0_0_10px_rgba(251,191,36,0.15)]'
                                        : isCompleted
                                          ? 'bg-[#080c14] border border-emerald-500/30'
                                          : 'bg-[#080c14] border border-slate-800/70 hover:border-slate-700'
                                  }`}
                              >
                                {isActivelyInspecting && (
                                  <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-cyan-300 to-transparent animate-[pulse_1s_infinite]" />
                                )}
                                {isActivelyInspecting && (
                                  <div className="absolute inset-0 bg-gradient-to-r from-cyan-500/10 via-cyan-400/5 to-transparent pointer-events-none animate-pulse" />
                                )}

                                <div className="flex items-center justify-between gap-2 relative z-10">
                                  <div className="font-bold text-xs text-slate-100 flex items-center gap-1.5">
                                    <span className="text-cyan-400 font-mono text-[11px]">{pt.code}</span>
                                    <span>{pt.name}</span>
                                  </div>
                                  <div className="flex items-center gap-1.5">
                                    {isCompleted ? (
                                      <span className="text-[10px] font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20 flex items-center gap-1">
                                        <span className="material-icons-outlined text-[12px]">check_circle</span>
                                        已采样
                                      </span>
                                    ) : isActivelyInspecting ? (
                                      <span className="text-[10px] font-bold text-cyan-200 bg-cyan-500/25 px-2.5 py-0.5 rounded-full border border-cyan-400/70 shadow-[0_0_12px_rgba(34,211,238,0.5)] flex items-center gap-1.5 animate-pulse">
                                        <span className="relative flex h-2 w-2">
                                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-90"></span>
                                          <span className="relative inline-flex rounded-full h-2 w-2 bg-cyan-300"></span>
                                        </span>
                                        <span className="material-icons-outlined text-[13px] animate-spin text-cyan-300">
                                          sensors
                                        </span>
                                        <span className="tracking-wide">巡检中</span>
                                      </span>
                                    ) : isStandbyAtStart ? (
                                      <span className="text-[10px] font-bold text-cyan-300 bg-cyan-500/15 px-2.5 py-0.5 rounded-full border border-cyan-400/50 flex items-center gap-1">
                                        <span className="material-icons-outlined text-[12px] text-cyan-300">home</span>
                                        <span className="tracking-wide">起点待命</span>
                                      </span>
                                    ) : isPausedHere ? (
                                      <span className="text-[10px] font-bold text-amber-300 bg-amber-500/15 px-2.5 py-0.5 rounded-full border border-amber-400/50 flex items-center gap-1">
                                        <span className="material-icons-outlined text-[12px] text-amber-300">
                                          pause_circle
                                        </span>
                                        <span className="tracking-wide">已暂停</span>
                                      </span>
                                    ) : (
                                      <span className="text-[10px] font-medium text-slate-400 bg-slate-800/80 px-2 py-0.5 rounded border border-slate-700/60">
                                        待到达
                                      </span>
                                    )}
                                  </div>
                                </div>

                                <div className="flex flex-wrap items-center justify-between gap-1.5 mt-2 pt-1.5 border-t border-slate-800/60">
                                  <div className="flex flex-wrap gap-1.5 items-center">
                                    {hasPhoto && (
                                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-blue-500/15 border border-blue-500/30 text-blue-300 text-[10.5px] font-medium">
                                        <span className="material-icons-outlined text-[12px]">photo_camera</span>
                                        执行拍照
                                      </span>
                                    )}
                                    {hasVideo && (
                                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-purple-500/15 border border-purple-500/30 text-purple-300 text-[10.5px] font-medium">
                                        <span className="material-icons-outlined text-[12px]">videocam</span>
                                        拍摄视频
                                      </span>
                                    )}
                                    {hasThermal && (
                                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-amber-500/15 border border-amber-500/30 text-amber-300 text-[10.5px] font-medium">
                                        <span className="material-icons-outlined text-[12px]">thermostat</span>
                                        红外测温
                                      </span>
                                    )}
                                    {!hasPhoto && !hasVideo && !hasThermal && (
                                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-slate-800 border border-slate-700 text-slate-400 text-[10.5px] font-medium">
                                        <span className="material-icons-outlined text-[12px]">task_alt</span>
                                        {pt.actionText}
                                      </span>
                                    )}
                                  </div>

                                  {isCompleted && (hasPhoto || hasVideo) && (
                                    <button
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        handleOpenReportModal(pt);
                                      }}
                                      className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-cyan-500/15 hover:bg-cyan-500/35 border border-cyan-400/40 hover:border-cyan-300 text-cyan-300 hover:text-white text-[10.5px] font-bold transition-all shadow-[0_0_10px_rgba(34,211,238,0.15)] active:scale-95 ml-auto cursor-pointer"
                                      title="点击查看此点位 AI 智能分析报告"
                                    >
                                      <span className="material-icons-outlined text-[12px] text-cyan-300">analytics</span>
                                      <span>分析报告</span>
                                    </button>
                                  )}
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-400">
                      <span>
                        预估巡检耗时: <strong className="text-white font-mono">12 分钟</strong>
                      </span>
                      <span>
                        里程: <strong className="text-white font-mono">120 米</strong>
                      </span>
                    </div>
                  </div>

                  {/* Right Column: 任务强关联环境趋势监测 */}
                  {(() => {
                    const TASK_POINT_ENV_DATA = [
                      { methane: 0.01, temp: 22.4, co2: 410, status: '正常' },
                      { methane: 0.02, temp: 23.8, co2: 480, status: '正常' },
                      { methane: 0.01, temp: 23.0, co2: 430, status: '正常' },
                      { methane: 0.03, temp: 31.8, co2: 520, status: '配电箱微热' },
                      { methane: 0.05, temp: 25.2, co2: 590, status: '采样点峰值' },
                      { methane: 0.02, temp: 28.6, co2: 490, status: '电池组正常' },
                      { methane: 0.01, temp: 21.5, co2: 420, status: '正常' },
                      { methane: 0.01, temp: 22.0, co2: 415, status: '正常' }
                    ];

                    const themeColor =
                      chartMetric === 'methane' ? '#10b981' : chartMetric === 'temp' ? '#f59e0b' : '#06b6d4';
                    const gradId =
                      chartMetric === 'methane' ? 'emeraldGrad' : chartMetric === 'temp' ? 'amberGrad' : 'cyanGrad';

                    const pointsCalculated = INSPECTION_TASK_POINTS.map((pt, i) => {
                      const env = TASK_POINT_ENV_DATA[i] || TASK_POINT_ENV_DATA[0];
                      const x = 42 + i * 59;
                      let val = env.methane;
                      let y = 170;
                      let valStr = `${env.methane} %VOL`;

                      if (chartMetric === 'methane') {
                        val = env.methane;
                        y = Math.round(170 - (val / 0.08) * 145);
                        valStr = `${env.methane} %VOL`;
                      } else if (chartMetric === 'temp') {
                        val = env.temp;
                        y = Math.round(170 - ((val - 15) / 25) * 145);
                        valStr = `${env.temp} ℃`;
                      } else {
                        val = env.co2;
                        y = Math.round(170 - ((val - 300) / 400) * 145);
                        valStr = `${env.co2} ppm`;
                      }

                      const isCompleted = smoothProgress > 0 && smoothProgress >= pt.percent;
                      const isCurrent = isPlaying && Math.abs(smoothProgress - pt.percent) < 10;
                      const isSampled =
                        smoothProgress > 0 ? smoothProgress >= pt.percent - 2 : isPlaying && pt.id === 1;

                      return { ...pt, env, x, y, val, valStr, isCompleted, isCurrent, isSampled };
                    });

                    const sampledPoints = pointsCalculated.filter((p) => p.isSampled);
                    const sampledCount = sampledPoints.length;

                    let pathD = '';
                    let polyPoints = '';

                    if (sampledCount === 1) {
                      const p = sampledPoints[0];
                      pathD = `M ${p.x} ${p.y} L ${p.x + 8} ${p.y}`;
                      polyPoints = `${p.x},175 ${p.x},${p.y} ${p.x + 8},${p.y} ${p.x + 8},175`;
                    } else if (sampledCount > 1) {
                      pathD = sampledPoints.reduce((acc, p, i) => `${acc} ${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`, '');
                      polyPoints = `${sampledPoints[0].x},175 ${sampledPoints
                        .map((p) => `${p.x},${p.y}`)
                        .join(' ')} ${sampledPoints[sampledCount - 1].x},175`;
                    }

                    const maxSampledPoint =
                      sampledCount > 0 ? [...sampledPoints].sort((a, b) => b.val - a.val)[0] : null;
                    const hoveredPt = pointsCalculated.find((p) => p.id === hoveredChartPointId);

                    return (
                      <div className="md:col-span-7 bg-[#121929] rounded-2xl border border-slate-800/80 p-5 flex flex-col justify-between h-full">
                        <div className="flex flex-col flex-1">
                          {/* Header with Title & Metric Tabs */}
                          <div className="flex items-center justify-between border-b border-slate-800/80 pb-3 mb-3 shrink-0 flex-wrap gap-2">
                            <div className="flex items-center gap-2">
                              <span className="material-icons-outlined text-emerald-400 text-base">insights</span>
                              <div>
                                <div className="flex items-center gap-2">
                                  <span className="font-bold text-sm text-white">任务点位环境监测</span>
                                  <span
                                    className={`text-[10px] font-bold px-2 py-0.5 rounded border ${sampledCount > 0
                                        ? 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20'
                                        : 'text-amber-400 bg-amber-500/10 border-amber-500/20'
                                      }`}
                                  >
                                    {sampledCount > 0 ? '同步采集中' : '待巡检启动'}
                                  </span>
                                </div>
                                <span className="text-[11px] text-slate-400 block font-mono mt-0.5">
                                  {activeTask.title} ({activeTask.zone})
                                </span>
                              </div>
                            </div>

                            {/* Metric Switcher */}
                            <div className="flex items-center bg-[#080c14] p-1 rounded-lg border border-slate-800 gap-1">
                              <button
                                onClick={() => setChartMetric('methane')}
                                className={`px-2.5 py-1 rounded text-[11px] font-bold transition-all cursor-pointer ${chartMetric === 'methane'
                                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                                    : 'text-slate-400 hover:text-slate-200'
                                  }`}
                              >
                                甲烷 (%VOL)
                              </button>
                              <button
                                onClick={() => setChartMetric('temp')}
                                className={`px-2.5 py-1 rounded text-[11px] font-bold transition-all cursor-pointer ${chartMetric === 'temp'
                                    ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                                    : 'text-slate-400 hover:text-slate-200'
                                  }`}
                              >
                                温度 (℃)
                              </button>
                              <button
                                onClick={() => setChartMetric('co2')}
                                className={`px-2.5 py-1 rounded text-[11px] font-bold transition-all cursor-pointer ${chartMetric === 'co2'
                                    ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-400/40'
                                    : 'text-slate-400 hover:text-slate-200'
                                  }`}
                              >
                                二氧化碳 (ppm)
                              </button>
                            </div>
                          </div>

                          {/* Active Hover / Info Banner */}
                          <div className="flex items-center justify-between px-3 py-1.5 bg-[#080c14] border border-slate-800 rounded-lg text-xs mb-2 font-mono shrink-0">
                            <div className="flex items-center gap-2">
                              <span
                                className={`w-2 h-2 rounded-full ${sampledCount > 0 ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'
                                  }`}
                              ></span>
                              <span className="text-slate-200 font-bold">
                                {hoveredPt ? (
                                  hoveredPt.isSampled ? (
                                    `📍 聚焦点位: ${hoveredPt.code} ${hoveredPt.name}`
                                  ) : (
                                    `📍 预设点位: ${hoveredPt.code} ${hoveredPt.name} (待巡检到达)`
                                  )
                                ) : sampledCount === 0 ? (
                                  `⏳ 巡检尚未启动：请在主控制盘点击【启动巡检】`
                                ) : sampledCount < 8 ? (
                                  `🛰️ 实时巡检采集中：已同步 ${sampledCount} / 8 个点位`
                                ) : (
                                  `✅ 巡检全程完成：8/8 个点位采集完毕`
                                )}
                              </span>
                            </div>
                            <div className="font-bold text-emerald-400">
                              {hoveredPt ? (
                                hoveredPt.isSampled ? (
                                  `${hoveredPt.valStr} | ${hoveredPt.env.status}`
                                ) : (
                                  `待到达采样`
                                )
                              ) : sampledCount > 0 ? (
                                `最高: ${maxSampledPoint?.code} (${maxSampledPoint?.valStr})`
                              ) : (
                                `待启动采样`
                              )}
                            </div>
                          </div>

                          {/* Chart Container */}
                          <div className="relative w-full flex-1 min-h-[260px] bg-[#080c14] rounded-xl border border-slate-800/80 p-3 overflow-hidden flex flex-col justify-between my-1">
                            {sampledCount === 0 && (
                              <div className="absolute inset-0 bg-[#080c14]/85 backdrop-blur-[2px] flex flex-col items-center justify-center text-center p-4 z-10 border border-slate-800/80 rounded-xl">
                                <div className="w-10 h-10 rounded-full bg-slate-800/80 border border-slate-700 flex items-center justify-center mb-2 shadow-lg">
                                  <span className="material-icons-outlined text-amber-400 text-xl">
                                    play_circle_outline
                                  </span>
                                </div>
                                <div className="text-slate-200 font-bold text-xs mb-1">巡检任务尚未启动</div>
                                <div className="text-slate-400 text-[11px] max-w-xs leading-relaxed">
                                  请在主界面点击
                                  <strong className="text-cyan-400 font-bold ml-1">【启动巡检】</strong>
                                  ，机器人将沿 P01 → P08 顺序巡视并同步采集绘制环境数据。
                                </div>
                              </div>
                            )}

                            <svg
                              className="w-full h-full overflow-visible"
                              viewBox="0 0 500 220"
                              preserveAspectRatio="none"
                            >
                              <defs>
                                <pattern id="iso-grid-modal" width="30" height="17.32" patternUnits="userSpaceOnUse">
                                  <path
                                    d="M 15 0 L 30 8.66 L 15 17.32 L 0 8.66 Z M 15 0 L 15 17.32 M 0 8.66 L 30 8.66"
                                    fill="none"
                                    stroke="rgba(255,255,255,0.06)"
                                    strokeWidth="0.8"
                                  />
                                </pattern>
                                <linearGradient id="emeraldGrad" x1="0" y1="0" x2="0" y2="1">
                                  <stop offset="0%" stopColor="#10b981" stopOpacity="0.3" />
                                  <stop offset="100%" stopColor="#10b981" stopOpacity="0.0" />
                                </linearGradient>
                                <linearGradient id="amberGrad" x1="0" y1="0" x2="0" y2="1">
                                  <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.3" />
                                  <stop offset="100%" stopColor="#f59e0b" stopOpacity="0.0" />
                                </linearGradient>
                                <linearGradient id="cyanGrad" x1="0" y1="0" x2="0" y2="1">
                                  <stop offset="0%" stopColor="#06b6d4" stopOpacity="0.3" />
                                  <stop offset="100%" stopColor="#06b6d4" stopOpacity="0.0" />
                                </linearGradient>
                              </defs>

                              <rect x="35" y="10" width="435" height="165" fill="url(#iso-grid-modal)" />

                              {/* Dynamic Y-Axis Labels */}
                              {chartMetric === 'methane' && (
                                <>
                                  <text x="30" y="25" fill="#10b981" fontSize="10" fontFamily="monospace" textAnchor="end">0.08</text>
                                  <text x="30" y="61" fill="#10b981" fontSize="10" fontFamily="monospace" textAnchor="end">0.06</text>
                                  <text x="30" y="97" fill="#10b981" fontSize="10" fontFamily="monospace" textAnchor="end">0.04</text>
                                  <text x="30" y="133" fill="#10b981" fontSize="10" fontFamily="monospace" textAnchor="end">0.02</text>
                                  <text x="30" y="172" fill="#10b981" fontSize="10" fontFamily="monospace" textAnchor="end">0.00</text>
                                </>
                              )}
                              {chartMetric === 'temp' && (
                                <>
                                  <text x="30" y="25" fill="#f59e0b" fontSize="10" fontFamily="monospace" textAnchor="end">40℃</text>
                                  <text x="30" y="61" fill="#f59e0b" fontSize="10" fontFamily="monospace" textAnchor="end">33.8</text>
                                  <text x="30" y="97" fill="#f59e0b" fontSize="10" fontFamily="monospace" textAnchor="end">27.5</text>
                                  <text x="30" y="133" fill="#f59e0b" fontSize="10" fontFamily="monospace" textAnchor="end">21.2</text>
                                  <text x="30" y="172" fill="#f59e0b" fontSize="10" fontFamily="monospace" textAnchor="end">15℃</text>
                                </>
                              )}
                              {chartMetric === 'co2' && (
                                <>
                                  <text x="30" y="25" fill="#06b6d4" fontSize="10" fontFamily="monospace" textAnchor="end">700</text>
                                  <text x="30" y="61" fill="#06b6d4" fontSize="10" fontFamily="monospace" textAnchor="end">600</text>
                                  <text x="30" y="97" fill="#06b6d4" fontSize="10" fontFamily="monospace" textAnchor="end">500</text>
                                  <text x="30" y="133" fill="#06b6d4" fontSize="10" fontFamily="monospace" textAnchor="end">400</text>
                                  <text x="30" y="172" fill="#06b6d4" fontSize="10" fontFamily="monospace" textAnchor="end">300</text>
                                </>
                              )}

                              {polyPoints && <polygon points={polyPoints} fill={`url(#${gradId})`} />}
                              {pathD && <path d={pathD} fill="none" stroke={themeColor} strokeWidth="2.5" />}

                              {pointsCalculated.map((pt) => {
                                const isHovered = pt.id === hoveredChartPointId;
                                return (
                                  <g
                                    key={pt.id}
                                    className="cursor-pointer"
                                    onMouseEnter={() => setHoveredChartPointId(pt.id)}
                                    onMouseLeave={() => setHoveredChartPointId(null)}
                                  >
                                    <line
                                      x1={pt.x}
                                      y1={pt.isSampled ? pt.y : 170}
                                      x2={pt.x}
                                      y2={175}
                                      stroke={pt.isSampled ? 'rgba(255,255,255,0.15)' : 'rgba(255,255,255,0.05)'}
                                      strokeDasharray="2 2"
                                    />
                                    {pt.isCurrent && (
                                      <circle
                                        cx={pt.x}
                                        cy={pt.y}
                                        r="10"
                                        fill="none"
                                        stroke="#38bdf8"
                                        strokeWidth="1.5"
                                        className="animate-ping"
                                      />
                                    )}
                                    {pt.isSampled ? (
                                      <circle
                                        cx={pt.x}
                                        cy={pt.y}
                                        r={isHovered ? '6' : pt.isCurrent ? '5.5' : '4'}
                                        fill={isHovered ? '#ffffff' : pt.isCurrent ? '#38bdf8' : themeColor}
                                        stroke="#0f172a"
                                        strokeWidth="1.5"
                                      />
                                    ) : (
                                      <circle
                                        cx={pt.x}
                                        cy={170}
                                        r="3.5"
                                        fill="#0f172a"
                                        stroke="#475569"
                                        strokeWidth="1"
                                        strokeDasharray="2 2"
                                      />
                                    )}
                                    <text
                                      x={pt.x}
                                      y="192"
                                      fill={
                                        isHovered
                                          ? '#ffffff'
                                          : pt.isCurrent
                                            ? '#38bdf8'
                                            : pt.isSampled
                                              ? '#e2e8f0'
                                              : '#475569'
                                      }
                                      fontSize="10"
                                      fontFamily="monospace"
                                      fontWeight={pt.isSampled ? 'bold' : 'normal'}
                                      textAnchor="middle"
                                    >
                                      {pt.code}
                                    </text>
                                    <text
                                      x={pt.x}
                                      y="207"
                                      fill={isHovered ? '#38bdf8' : pt.isSampled ? '#64748b' : '#334155'}
                                      fontSize="9"
                                      textAnchor="middle"
                                    >
                                      {pt.isSampled ? pt.name.replace(/^[\w-]+\s*/, '') : '待采样'}
                                    </text>
                                  </g>
                                );
                              })}
                            </svg>
                          </div>

                          {/* Summary Bar */}
                          <div className="grid grid-cols-3 gap-3 mt-3 text-xs shrink-0">
                            <div className="bg-[#080c14] border border-slate-800/80 rounded-lg p-2.5 flex flex-col">
                              <span className="text-slate-400 text-[11px]">已采样点位</span>
                              <span className="text-emerald-400 font-bold mt-0.5 flex items-center gap-1 font-mono">
                                <span
                                  className={`w-1.5 h-1.5 rounded-full ${sampledCount > 0 ? 'bg-emerald-400' : 'bg-slate-500'
                                    }`}
                                ></span>
                                {sampledCount} / 8 个点位
                              </span>
                            </div>
                            <div className="bg-[#080c14] border border-slate-800/80 rounded-lg p-2.5 flex flex-col">
                              <span className="text-slate-400 text-[11px]">最高采样点位</span>
                              <span className="text-white font-mono font-bold mt-0.5 truncate">
                                {maxSampledPoint ? `${maxSampledPoint.code} (${maxSampledPoint.valStr})` : '-- (未启动)'}
                              </span>
                            </div>
                            <div className="bg-[#080c14] border border-slate-800/80 rounded-lg p-2.5 flex flex-col">
                              <span className="text-slate-400 text-[11px]">环境评估</span>
                              <span className="text-emerald-400 font-bold mt-0.5 flex items-center gap-1">
                                <span className="material-icons-outlined text-xs">verified</span>
                                正常安全指标
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })()}
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* 4. AI ANALYSIS REPORT MODAL (点位 AI 诊断报告) */}
      {/* ========================================================= */}
      {activeReportPoint && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center p-2 sm:p-4 md:p-6 bg-slate-950/80 backdrop-blur-xl animate-fade-in">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0%,rgba(2,6,23,0.85)_100%)] pointer-events-none" />

          <div
            className="relative w-full max-w-5xl h-[85vh] max-h-[88vh] flex flex-col bg-[#0b1322] border border-slate-700/70 rounded-2xl shadow-[0_24px_96px_-16px_rgba(0,0,0,0.8)] overflow-hidden text-slate-200 z-10"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <header className="relative px-5 py-3.5 flex items-center justify-between border-b border-slate-800 bg-[#0e172a] shrink-0 z-10">
              <div className="flex items-center gap-3">
                <div className="relative">
                  <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center text-white shadow-md shadow-blue-500/30">
                    <span className="material-icons-outlined text-xl">notifications_active</span>
                  </div>
                  <div className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-500 border-2 border-[#0e172a] shadow-sm">
                    <div className="absolute inset-0 rounded-full animate-ping bg-emerald-500 opacity-40" />
                  </div>
                </div>

                <div className="flex items-center gap-2.5 min-w-0">
                  <h2 className="text-base font-black tracking-tight text-white truncate">
                    {activeReportPoint.name}
                  </h2>
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded bg-slate-800/80 border border-slate-700/80 text-[11px] shrink-0 shadow-sm">
                    <span className="text-[10px] font-semibold text-blue-400">场景</span>
                    <span className="w-px h-2.5 bg-slate-700 shrink-0" />
                    <span className="truncate font-medium text-slate-300">车间突发警报声与气体泄露侦测</span>
                  </div>
                </div>
              </div>

              <button
                onClick={handleCloseReportModal}
                className="w-8 h-8 rounded-lg bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-700 transition-all flex items-center justify-center border border-slate-700/60 cursor-pointer"
              >
                <span className="material-icons-outlined text-lg">close</span>
              </button>
            </header>

            {/* Body */}
            <div className="flex-1 min-h-0 p-4 bg-[#080d1a] relative overflow-hidden">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 h-full min-h-0">
                {/* Left Column (7 cols) */}
                <div className="lg:col-span-7 flex flex-col gap-3 min-h-0 overflow-y-auto pr-1">
                  {/* 1. Evidence Collection */}
                  <section className="bg-[#0f182a] rounded-xl border border-slate-800 p-3 shadow-sm shrink-0">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-lg bg-blue-500/10 text-blue-400 flex items-center justify-center border border-blue-500/20">
                          <span className="material-icons-outlined text-base">perm_media</span>
                        </div>
                        <div>
                          <h4 className="text-[11px] font-black uppercase tracking-wider text-white">采集证据素材库</h4>
                          <p className="text-[8px] text-slate-500 font-mono tracking-wider">EVIDENCE COLLECTION & ASSETS</p>
                        </div>
                      </div>
                      <span className="px-2 py-0.5 rounded bg-slate-800/90 text-[9px] text-slate-400 font-mono border border-slate-700">
                        2 项就绪
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div
                        onClick={() =>
                          setPreviewImageSrc(WAYPOINT_IMAGES[activeReportPoint.id] || WAYPOINT_IMAGES[2])
                        }
                        className="group relative aspect-[16/9] max-h-24 rounded-lg overflow-hidden bg-slate-950 border border-slate-800 shadow-sm hover:border-blue-500/60 transition-all cursor-pointer"
                      >
                        <img
                          src={WAYPOINT_IMAGES[activeReportPoint.id] || WAYPOINT_IMAGES[2]}
                          alt={activeReportPoint.name}
                          onError={(e) => {
                            (e.target as HTMLImageElement).src =
                              'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=800&q=80';
                          }}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          referrerPolicy="no-referrer"
                        />
                        <div className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded bg-black/80 backdrop-blur text-[8px] text-white font-mono uppercase border border-white/10 font-bold">
                          IMG_1
                        </div>
                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-2">
                          <span className="w-full text-center py-1 rounded bg-white/10 backdrop-blur border border-white/20 text-white text-[9px] font-bold">
                            查看高清证据
                          </span>
                        </div>
                      </div>

                      <div className="group relative aspect-[16/9] max-h-24 rounded-lg bg-[#0d1629] border border-slate-800 flex flex-col items-center justify-center gap-1.5 hover:border-pink-500/40 transition-all">
                        <div className="w-8 h-8 rounded-full bg-pink-500/15 border border-pink-500/30 text-pink-400 flex items-center justify-center shadow-[0_0_12px_rgba(244,63,94,0.2)]">
                          <span className="material-icons-outlined text-base">mic</span>
                        </div>
                        <span className="text-[9px] font-mono text-slate-400 font-bold">AUDIO_1</span>
                        <div className="flex items-center gap-0.5 h-3">
                          {[40, 70, 30, 90, 60, 20, 80, 50, 95, 35, 65, 40].map((h, idx) => (
                            <span
                              key={idx}
                              style={{ height: `${h}%` }}
                              className="w-1 bg-pink-400/70 rounded-full inline-block"
                            />
                          ))}
                        </div>
                      </div>
                    </div>
                  </section>

                  {/* 2. Deep Reasoning */}
                  <section className="bg-[#0f182a] rounded-xl border border-slate-800 shadow-sm overflow-hidden shrink-0">
                    <button
                      onClick={() => setIsThoughtExpanded(!isThoughtExpanded)}
                      className="w-full flex items-center justify-between px-3 py-2.5 bg-slate-900/60 hover:bg-slate-900/90 transition-colors text-left cursor-pointer"
                    >
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-lg bg-blue-500/10 text-blue-400 flex items-center justify-center border border-blue-500/20">
                          <span className="material-icons-outlined text-base animate-pulse">psychology</span>
                        </div>
                        <div>
                          <h4 className="text-[11px] font-black text-white uppercase tracking-wider">
                            智能深度思考 (DEEP REASONING)
                          </h4>
                          <p className="text-[8px] text-slate-500 font-mono tracking-wider">COGNITIVE PROCESS</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-[9px] font-mono text-blue-400 animate-pulse tracking-wider font-bold">
                          THINKING COMPLETED
                        </span>
                        <span
                          className={`material-icons-outlined text-slate-400 text-base transition-transform duration-300 ${isThoughtExpanded ? 'rotate-180' : ''
                            }`}
                        >
                          keyboard_arrow_down
                        </span>
                      </div>
                    </button>

                    {isThoughtExpanded && (
                      <div className="p-3 pt-1.5 border-t border-slate-800">
                        <div className="space-y-1.5 max-h-36 overflow-y-auto bg-slate-950/80 p-2.5 rounded-lg border border-slate-800 font-mono text-[10px] text-slate-300">
                          <div className="flex items-start gap-2">
                            <span className="w-1.5 h-1.5 rounded-full bg-blue-400 mt-1 shrink-0" />
                            <p>[16:18:02] 载入现场 4K 高清 RGB 抓拍图与声学降噪滤波算子包...</p>
                          </div>
                          <div className="flex items-start gap-2">
                            <span className="w-1.5 h-1.5 rounded-full bg-blue-400 mt-1 shrink-0" />
                            <p>[16:18:03] 匹配工业巡检点位 #{activeReportPoint.code}，多维对比正常形态模型...</p>
                          </div>
                          <div className="flex items-start gap-2">
                            <span className="w-1.5 h-1.5 rounded-full bg-blue-400 mt-1 shrink-0" />
                            <p>[16:18:04] 频谱特征比对完成：8-16kHz 频段未发现高频消流与气体泄露特征。</p>
                          </div>
                          <div className="flex items-start gap-2">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 mt-1 shrink-0" />
                            <p className="text-emerald-400 font-bold">
                              [16:18:05] 多模态 Agent 研判结论：各项指标全合格，归类为低风险安全平稳。
                            </p>
                          </div>
                        </div>
                      </div>
                    )}
                  </section>

                  {/* 3. Execution Trace */}
                  <section className="bg-[#0f182a] rounded-xl border border-slate-800 p-3 shadow-sm flex-1 flex flex-col justify-between min-h-[190px]">
                    <div className="flex items-center justify-between mb-2 pb-1.5 border-b border-slate-800 shrink-0">
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-lg bg-purple-500/10 text-purple-400 flex items-center justify-center border border-purple-500/20">
                          <span className="material-icons-outlined text-sm">account_tree</span>
                        </div>
                        <div>
                          <h4 className="text-[10.5px] font-black uppercase tracking-wider text-white">
                            智能体执行链路 (EXECUTION TRACE)
                          </h4>
                          <p className="text-[8px] text-slate-500 font-mono tracking-wider">
                            PIPELINE FLOW · 3 STEPS EXECUTED
                          </p>
                        </div>
                      </div>
                      <span className="px-2 py-0.5 rounded-full bg-purple-950/80 border border-purple-500/40 text-purple-300 text-[9px] font-mono font-bold flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-purple-400 animate-pulse" />
                        全流程已完成
                      </span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 relative flex-1 min-h-0">
                      <div className="bg-[#0b1220] border border-slate-800 rounded-xl p-2.5 flex flex-col justify-between relative group hover:border-slate-700 transition-colors">
                        <div>
                          <div className="flex items-center justify-between gap-1 mb-1">
                            <div className="flex items-center gap-1.5">
                              <span className="w-4 h-4 rounded-full bg-purple-600 text-white flex items-center justify-center text-[9px] font-black shrink-0">
                                1
                              </span>
                              <span className="font-bold text-white text-xs truncate">标准样本库加载</span>
                            </div>
                            <span className="text-emerald-400 text-[9px] font-bold flex items-center gap-0.5 shrink-0">
                              <span className="material-icons-outlined text-[11px]">check_circle</span>
                              完成
                            </span>
                          </div>
                          <p className="text-[9.5px] text-purple-300 mb-1.5 font-medium">· 执行声学指纹比对</p>
                          <div className="text-[9.5px] text-slate-300 bg-[#060b14] border border-slate-800/80 rounded-lg p-2 leading-relaxed">
                            [调用资源] 工业高分贝灾害警报标准特征包... 加载消防警报周期扫频、气体超声泄露、过载突发蜂鸣的声音标准包络线。
                          </div>
                        </div>
                        <div className="hidden md:flex absolute -right-3 top-1/2 -translate-y-1/2 z-20 w-5 h-5 rounded-full bg-purple-600 text-white items-center justify-center text-[10px] shadow-md border border-purple-400">
                          <span className="material-icons-outlined text-[12px]">chevron_right</span>
                        </div>
                      </div>

                      <div className="bg-[#0b1220] border border-slate-800 rounded-xl p-2.5 flex flex-col justify-between relative group hover:border-slate-700 transition-colors">
                        <div>
                          <div className="flex items-center justify-between gap-1 mb-1">
                            <div className="flex items-center gap-1.5">
                              <span className="w-4 h-4 rounded-full bg-purple-600 text-white flex items-center justify-center text-[9px] font-black shrink-0">
                                2
                              </span>
                              <span className="font-bold text-white text-xs truncate">车间环境底噪自适...</span>
                            </div>
                            <span className="text-emerald-400 text-[9px] font-bold flex items-center gap-0.5 shrink-0">
                              <span className="material-icons-outlined text-[11px]">check_circle</span>
                              完成
                            </span>
                          </div>
                          <p className="text-[9.5px] text-purple-300 mb-1.5 font-medium">· 执行专业认知研判</p>
                          <div className="text-[9.5px] text-slate-300 bg-[#060b14] border border-slate-800/80 rounded-lg p-2 leading-relaxed">
                            [调用资源] 车间环境质感自适应滤波。有效滤除环境底噪后，在 8000Hz 至 16000Hz 超高频区间检测到持续高分贝消流包络，确认无管道漏气。
                          </div>
                        </div>
                        <div className="hidden md:flex absolute -right-3 top-1/2 -translate-y-1/2 z-20 w-5 h-5 rounded-full bg-purple-600 text-white items-center justify-center text-[10px] shadow-md border border-purple-400">
                          <span className="material-icons-outlined text-[12px]">chevron_right</span>
                        </div>
                      </div>

                      <div className="bg-[#0b1220] border border-slate-800 rounded-xl p-2.5 flex flex-col justify-between relative group hover:border-slate-700 transition-colors">
                        <div>
                          <div className="flex items-center justify-between gap-1 mb-1">
                            <div className="flex items-center gap-1.5">
                              <span className="w-4 h-4 rounded-full bg-purple-600 text-white flex items-center justify-center text-[9px] font-black shrink-0">
                                3
                              </span>
                              <span className="font-bold text-white text-xs truncate">决策智能体</span>
                            </div>
                            <span className="text-emerald-400 text-[9px] font-bold flex items-center gap-0.5 shrink-0">
                              <span className="material-icons-outlined text-[11px]">check_circle</span>
                              完成
                            </span>
                          </div>
                          <p className="text-[9.5px] text-purple-300 mb-1.5 font-medium">· 汇总分析并输出结论</p>
                          <div className="text-[9.5px] text-slate-300 bg-[#060b14] border border-slate-800/80 rounded-lg p-2 leading-relaxed">
                            [调用资源] 声学频谱信号分析与诊断 Agent 应急会商研判。推算气动泄漏量为 0.0 m³/min。评级: 正常平稳。
                          </div>
                        </div>
                      </div>
                    </div>
                  </section>
                </div>

                {/* Right Column (5 cols) */}
                <div className="lg:col-span-5 bg-[#0b1322] border border-slate-800 rounded-xl p-4 flex flex-col justify-between space-y-4">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                      <div className="flex items-center gap-2.5">
                        <div className="p-1.5 rounded-lg bg-blue-500/20 text-blue-400 border border-blue-500/30">
                          <span className="material-icons-outlined text-lg">verified_user</span>
                        </div>
                        <div>
                          <span className="text-[8.5px] font-mono text-blue-400 font-bold tracking-wider block">
                            FINAL ANALYSIS REPORT
                          </span>
                          <h3 className="text-sm font-bold text-white">最终研判结论报告</h3>
                        </div>
                      </div>
                      <div className="px-2.5 py-1 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs font-bold flex items-center gap-1 shadow-[0_0_10px_rgba(16,185,129,0.2)]">
                        <span className="material-icons-outlined text-sm">arrow_drop_up</span>
                        <span>低风险等级</span>
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <div className="flex items-center gap-1.5 font-bold text-white text-xs">
                        <span className="w-1 h-3.5 bg-blue-500 rounded-full" />
                        <span>车间环境声学安全监测报告</span>
                      </div>
                      <div className="bg-[#070d18] border border-slate-800 rounded-lg p-3 text-[11px] text-slate-300 leading-relaxed">
                        基于视觉场景推断车间秩序井然。模拟音频分析显示，背景底噪经过滤后无异常瞬态信号。未检测到高频气体泄漏噪声 (&gt;15kHz) 或消防警笛扫频声 (~1000Hz)。环境声级预估符合职业安全标准。
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <div className="flex items-center gap-1.5 font-bold text-slate-300 text-xs">
                        <span className="material-icons-outlined text-blue-400 text-sm">verified</span>
                        <span>匹配标准与安全规范</span>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <span className="px-2.5 py-1 rounded bg-blue-500/15 border border-blue-500/30 text-blue-300 text-[10.5px] font-medium">
                          正常生产环境
                        </span>
                        <span className="px-2.5 py-1 rounded bg-cyan-500/15 border border-cyan-500/30 text-cyan-300 text-[10.5px] font-medium">
                          无异常声学特征
                        </span>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <div className="flex items-center gap-1.5 font-bold text-emerald-400 text-xs">
                        <span className="material-icons-outlined text-sm">auto_fix_high</span>
                        <span>智能处置与应对建议</span>
                      </div>
                      <div className="space-y-2">
                        <div className="bg-[#070d18] border border-slate-800/90 rounded-lg p-2.5 flex items-center gap-2.5 text-[11px] text-slate-200">
                          <span className="w-5 h-5 rounded-md bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 flex items-center justify-center font-bold text-[11px] shrink-0">
                            1
                          </span>
                          <span>继续维持日常噪音与气体监测</span>
                        </div>
                        <div className="bg-[#070d18] border border-slate-800/90 rounded-lg p-2.5 flex items-center gap-2.5 text-[11px] text-slate-200">
                          <span className="w-5 h-5 rounded-md bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 flex items-center justify-center font-bold text-[11px] shrink-0">
                            2
                          </span>
                          <span>定期检查气动管路接头以防微量泄漏</span>
                        </div>
                        <div className="bg-[#070d18] border border-slate-800/90 rounded-lg p-2.5 flex items-center gap-2.5 text-[11px] text-slate-200">
                          <span className="w-5 h-5 rounded-md bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 flex items-center justify-center font-bold text-[11px] shrink-0">
                            3
                          </span>
                          <span>确保消防通道畅通以备不时之需</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-800 flex items-center justify-between text-[10.5px] text-slate-400 font-mono">
                    <span>分析时间: 2026-07-30 16:18</span>
                    <span className="flex items-center gap-1.5 text-emerald-400 font-bold">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                      已归档
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <footer className="px-6 py-3 bg-[#0e172a] border-t border-slate-800 flex items-center justify-end">
              <button
                onClick={handleCloseReportModal}
                className="flex items-center gap-1.5 px-5 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-600 text-white font-bold text-xs shadow-md shadow-blue-500/20 active:scale-95 transition-all duration-200 cursor-pointer"
              >
                <span className="material-icons-outlined text-sm">check_circle</span>
                <span>已阅，关闭报告</span>
              </button>
            </footer>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* 5. LIGHTBOX FOR IMAGE PREVIEW */}
      {/* ========================================================= */}
      {previewImageSrc && (
        <div
          onClick={() => setPreviewImageSrc(null)}
          className="fixed inset-0 z-[130] flex flex-col items-center justify-center p-4 bg-slate-950/95 backdrop-blur-2xl animate-fade-in"
        >
          <button
            onClick={() => setPreviewImageSrc(null)}
            className="absolute top-6 right-6 w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-all border border-white/10 cursor-pointer"
          >
            <span className="material-icons-outlined text-xl">close</span>
          </button>
          <div
            className="relative max-w-5xl max-h-[80vh] w-full h-full flex items-center justify-center select-none"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={previewImageSrc}
              alt="High definition evidence"
              onError={(e) => {
                (e.target as HTMLImageElement).src =
                  'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=800&q=80';
              }}
              className="max-w-full max-h-full object-contain rounded-xl shadow-[0_24px_70px_rgba(0,0,0,0.8)] border border-white/10"
              referrerPolicy="no-referrer"
            />
          </div>
          <div
            className="absolute bottom-6 flex flex-col items-center text-center select-none"
            onClick={(e) => e.stopPropagation()}
          >
            <p className="text-white font-bold text-sm tracking-wide">IMG_1 - 高清采样证据</p>
            <p className="text-slate-400 text-xs mt-1 font-mono">时间: 2026-07-30 16:18</p>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* 6. AI ANALYSIS QUEUE MODAL (AI 素材诊断队列 弹窗) */}
      {/* ========================================================= */}
      {showAiQueueModal && (
        <div
          className="fixed inset-0 z-[9990] flex items-center justify-center p-3 sm:p-4 bg-slate-900/70 backdrop-blur-md"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowAiQueueModal(false);
          }}
        >
          <div className="relative w-full max-w-3xl h-[78vh] max-h-[720px] flex flex-col bg-[#101622] border border-slate-700/80 rounded-2xl shadow-2xl overflow-hidden text-slate-200 z-10 animate-fade-in font-sans antialiased">
            <AiAnalysisQueue
              activePointIndex={activePointIndex}
              isPlaying={isPlaying}
              isTaskInspecting={false}
              onClose={() => setShowAiQueueModal(false)}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default TaskPanel;
