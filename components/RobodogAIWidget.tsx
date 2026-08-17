import React, { useState, useEffect, useRef } from 'react';
import { IMAGES } from '../constants';

export interface AIAlarmItem {
  id: string;
  title: string;
  severity: 'critical' | 'warning' | 'info';
  confidence: string;
  robotName: string;
  location: string;
  timestamp: string;
  aiAnalysis: string;
  recommendation: string;
  image: string;
  metrics: {
    label: string;
    value: string;
    status: 'critical' | 'warning' | 'normal' | 'good';
  }[];
  status: 'unread' | 'acknowledged' | 'resolved';
}

export interface WorkOrderFlowData {
  alarm: AIAlarmItem;
  workOrderId: string;
  step: number;
  assignedTeam: string;
  assignedPersonnel: string;
  phone: string;
  eta: string;
  createdAt: string;
}

const DEFAULT_AI_ALARMS: AIAlarmItem[] = [
  {
    id: 'ai-alert-1',
    title: 'AI热成像诊断：2号压缩机严重过热 (87.4°C)',
    severity: 'critical',
    confidence: '98.8%',
    robotName: '机器狗-04 (猎犬AI视觉号)',
    location: 'B区 - 压缩机设备房 B-102',
    timestamp: '刚刚',
    aiAnalysis: '通过双光谱热成像高通量点云重构，2号压缩机组表层温度急剧升至 87.4°C（超出设定安全上限 85°C），且呈现显著的非均匀热向外散逸。推断为中冷器排气管道局部阻水或冷凝散热系统工作异常。',
    recommendation: '建议立即停止 2号机主负载运行，指派现场技术人员校验水冷回路，并调度 机器狗-04 驻留该设备前5米处执行每2分钟红外测温。',
    image: IMAGES.WAREHOUSE_BG,
    metrics: [
      { label: '峰值温度', value: '87.4°C', status: 'critical' },
      { label: '安全上限', value: '85°C', status: 'normal' },
      { label: 'AI诊断置信度', value: '98.8%', status: 'good' }
    ],
    status: 'unread'
  },
  {
    id: 'ai-alert-2',
    title: 'AI视觉识别：配电室非授权人员未戴安全帽',
    severity: 'warning',
    confidence: '96.5%',
    robotName: '机器狗-01 (开拓号)',
    location: 'D区 - 高压配电廊道 #2',
    timestamp: '5 分钟前',
    aiAnalysis: 'YOLO-Patrol 边缘模型实时识别到高压电缆井附近有1名作业人员，未佩戴标准绝缘安全帽且超出常规检修时间窗口，空间人体特征姿态正常未见倾倒。',
    recommendation: '建议立即通过机器狗机载扩音器进行声光语音警告，并自动将抓拍留证推送到安全责任人移动终端。',
    image: IMAGES.LIVE_FEED,
    metrics: [
      { label: '违规类型', value: '未佩戴安全帽', status: 'warning' },
      { label: '检出人数', value: '1 人', status: 'warning' },
      { label: 'AI诊断置信度', value: '96.5%', status: 'good' }
    ],
    status: 'unread'
  },
  {
    id: 'ai-alert-3',
    title: 'AI光谱反光检测：主循环冷却液管廊渗漏积液',
    severity: 'critical',
    confidence: '99.4%',
    robotName: '机器狗-02 (雷达号)',
    location: 'A区 - 输气与冷却管廊底层',
    timestamp: '18 分钟前',
    aiAnalysis: '搭载的多光谱地面反光成像模块在地下槽道检出大约 0.8㎡ 的不规则高亮偏振反光区，成分判断契合“工业导热冷却油”，推测为主循环管路法兰接头出现微漏。',
    recommendation: '自动化系统建议先闭合 B3-备用阀门，派发维保工单至检修专班，机器狗已在现场开启防滑绕行避障红线。',
    image: IMAGES.WAREHOUSE_BG,
    metrics: [
      { label: '估计积液面积', value: '0.8 ㎡', status: 'critical' },
      { label: '偏振成分', value: '工业冷却油', status: 'warning' },
      { label: 'AI诊断置信度', value: '99.4%', status: 'good' }
    ],
    status: 'acknowledged'
  },
  {
    id: 'ai-alert-4',
    title: 'AI声纹异常识别：变压器阵列持续尖啸谐波',
    severity: 'warning',
    confidence: '94.2%',
    robotName: '机器狗-03 (巡逻号)',
    location: 'C区 - 3号主变压站',
    timestamp: '32 分钟前',
    aiAnalysis: '麦克风阵列在距离变压站 4.2 米处采集到 13.6kHz 的异常持续尖啸谐波，声纹频谱比对高度吻合“绝缘介质局部高频放电前期声学特征”。',
    recommendation: '安排高压电气工程师在低谷用电时段复查，建议将该监测点列入次晨重点红外探伤路线。',
    image: IMAGES.LIVE_FEED,
    metrics: [
      { label: '主频波段', value: '13.6 kHz', status: 'warning' },
      { label: '声损推断', value: '局部放电嫌疑', status: 'warning' },
      { label: 'AI诊断置信度', value: '94.2%', status: 'good' }
    ],
    status: 'resolved'
  }
];

// Simple synthesizer for high-tech AI alarm beep without external audio assets
function playAiAlertSound() {
  try {
    const AudioContext = window.AudioContext || (window as unknown as { webkitAudioContext: typeof window.AudioContext }).webkitAudioContext;
    if (!AudioContext) return;
    const ctx = new AudioContext();
    const now = ctx.currentTime;
    
    // First high tone
    const osc1 = ctx.createOscillator();
    const gain1 = ctx.createGain();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(880, now);
    osc1.frequency.exponentialRampToValueAtTime(1320, now + 0.15);
    gain1.gain.setValueAtTime(0.12, now);
    gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
    osc1.connect(gain1);
    gain1.connect(ctx.destination);
    osc1.start(now);
    osc1.stop(now + 0.25);

    // Second repeating alert tone
    const osc2 = ctx.createOscillator();
    const gain2 = ctx.createGain();
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(1046.5, now + 0.18);
    gain2.gain.setValueAtTime(0.1, now + 0.18);
    gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
    osc2.connect(gain2);
    gain2.connect(ctx.destination);
    osc2.start(now + 0.18);
    osc2.stop(now + 0.45);
  } catch {
    // Ignore audio errors if browser autoplay policies block audio
  }
}

export const RobodogAIWidget: React.FC = () => {
  const [alarms, setAlarms] = useState<AIAlarmItem[]>(DEFAULT_AI_ALARMS);
  const [activePopupAlert, setActivePopupAlert] = useState<AIAlarmItem | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'alerts' | 'brain' | 'assistant'>('alerts');
  const [selectedAlarmInDrawer, setSelectedAlarmInDrawer] = useState<AIAlarmItem | null>(null);
  const [isTestMenuOpen, setIsTestMenuOpen] = useState(false);
  const [isSoundEnabled, setIsSoundEnabled] = useState(true);
  const [autoCheckEnabled, setAutoCheckEnabled] = useState(true);
  const [actionFeedbackToast, setActionFeedbackToast] = useState<string | null>(null);
  const [workOrderModal, setWorkOrderModal] = useState<WorkOrderFlowData | null>(null);

  // Collapsible AI Analysis and Recommendation state for compact alert popup
  const [isAiDetailsExpanded, setIsAiDetailsExpanded] = useState(false);

  // Floating Widget Position, Collapse & Drag state (支持拖动、收缩/展开)
  const [widgetPos, setWidgetPos] = useState<{ right: number; bottom: number }>({ right: 24, bottom: 24 });
  const [isCollapsed, setIsCollapsed] = useState<boolean>(false);
  const [isDragging, setIsDragging] = useState<boolean>(false);

  const isDragOccurredRef = useRef<boolean>(false);
  const dragStartRef = useRef<{
    startX: number;
    startY: number;
    startRight: number;
    startBottom: number;
  } | null>(null);

  useEffect(() => {
    if (!isDragging) return;

    const handleMove = (e: MouseEvent | TouchEvent) => {
      if (!dragStartRef.current) return;
      const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
      const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;

      const deltaX = dragStartRef.current.startX - clientX;
      const deltaY = dragStartRef.current.startY - clientY;

      if (Math.abs(deltaX) > 8 || Math.abs(deltaY) > 8) {
        isDragOccurredRef.current = true;
      }

      const maxRight = window.innerWidth - 80;
      const maxBottom = window.innerHeight - 80;

      const newRight = Math.max(12, Math.min(maxRight, dragStartRef.current.startRight + deltaX));
      const newBottom = Math.max(12, Math.min(maxBottom, dragStartRef.current.startBottom + deltaY));

      setWidgetPos({ right: newRight, bottom: newBottom });
    };

    const handleEnd = () => {
      setIsDragging(false);
      // Keep isDragOccurredRef true briefly to swallow accidental drag clicks
      if (isDragOccurredRef.current) {
        setTimeout(() => {
          isDragOccurredRef.current = false;
        }, 120);
      }
    };

    window.addEventListener('mousemove', handleMove);
    window.addEventListener('mouseup', handleEnd);
    window.addEventListener('touchmove', handleMove);
    window.addEventListener('touchend', handleEnd);

    return () => {
      window.removeEventListener('mousemove', handleMove);
      window.removeEventListener('mouseup', handleEnd);
      window.removeEventListener('touchmove', handleMove);
      window.removeEventListener('touchend', handleEnd);
    };
  }, [isDragging]);

  const handleDragStart = (e: React.MouseEvent | React.TouchEvent) => {
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
    isDragOccurredRef.current = false;
    dragStartRef.current = {
      startX: clientX,
      startY: clientY,
      startRight: widgetPos.right,
      startBottom: widgetPos.bottom,
    };
    setIsDragging(true);
  };

  // Chat Assistant State
  const [messages, setMessages] = useState<{ id: string; sender: 'user' | 'ai'; text: string; time: string }[]>([
    {
      id: 'm1',
      sender: 'ai',
      text: '您好！我是机器狗巡逻AI分析大模型助手。我实时感知全场 4 台巡逻机器狗的多维传感器与红外视频流。有什么想分析或查询的吗？',
      time: '刚刚'
    }
  ]);
  const [inputQuery, setInputQuery] = useState('');

  const unreadAlarms = alarms.filter(a => a.status === 'unread');
  const unreadCount = unreadAlarms.length;

  // Auto trigger the first alert popup after 2.5 seconds on initial load to showcase prompt popup
  useEffect(() => {
    const timer = setTimeout(() => {
      const firstUnread = alarms.find(a => a.id === 'ai-alert-1');
      if (firstUnread) {
        triggerPopup(firstUnread, true);
      }
    }, 2500);
    return () => clearTimeout(timer);
  }, []);

  // Optional periodic AI alarm check simulation
  useEffect(() => {
    if (!autoCheckEnabled) return;
    const interval = setInterval(() => {
      // Randomly trigger one of the alerts as "new" if none is actively displayed
      if (!activePopupAlert) {
        const randomAlarm = alarms[Math.floor(Math.random() * alarms.length)];
        const simulatedNewAlert: AIAlarmItem = {
          ...randomAlarm,
          id: `ai-sim-${Date.now()}`,
          timestamp: '实时生成',
          status: 'unread'
        };
        setAlarms(prev => [simulatedNewAlert, ...prev]);
        triggerPopup(simulatedNewAlert, true);
      }
    }, 45000); // 45 seconds
    return () => clearInterval(interval);
  }, [autoCheckEnabled, activePopupAlert, alarms]);

  const triggerPopup = (alarmItem: AIAlarmItem, playSound = true) => {
    setActivePopupAlert(alarmItem);
    setIsAiDetailsExpanded(false);
    if (playSound && isSoundEnabled) {
      playAiAlertSound();
    }
  };

  const handleSimulateAlert = (type: 'thermal' | 'helmet' | 'leak' | 'acoustic') => {
    let template: AIAlarmItem;
    const nowStr = new Date().toLocaleTimeString('zh-CN', { hour12: false });
    if (type === 'thermal') {
      template = {
        id: `ai-sim-thermal-${Date.now()}`,
        title: 'AI热成像突发诊断：2号压缩机严重过热 (88.1°C)',
        severity: 'critical',
        confidence: '99.1%',
        robotName: '机器狗-04 (猎犬AI视觉号)',
        location: 'B区 - 压缩机设备房 B-102',
        timestamp: nowStr,
        aiAnalysis: '双光谱AI热像模型监测到压缩机表层温度于10秒内上升超 4.5°C，当前已达 88.1°C，超出危险安全红线。推判水冷风道异常。',
        recommendation: '建议一键执行【紧急限载策略】并自动指派维保工程师前往该网格位置进行检查。',
        image: IMAGES.WAREHOUSE_BG,
        metrics: [
          { label: '当前高热', value: '88.1°C', status: 'critical' },
          { label: '安全峰值', value: '85.0°C', status: 'normal' },
          { label: 'AI确信度', value: '99.1%', status: 'good' }
        ],
        status: 'unread'
      };
    } else if (type === 'helmet') {
      template = {
        id: `ai-sim-helmet-${Date.now()}`,
        title: 'AI行为视觉识别：高压廊道未佩戴安全帽作业',
        severity: 'warning',
        confidence: '97.2%',
        robotName: '机器狗-01 (开拓号)',
        location: 'D区 - 2号电缆配电井',
        timestamp: nowStr,
        aiAnalysis: 'YOLOv8-Patrol实时侦测到现场人员头盔佩戴缺失，且跨越了变压器周边1.5米黄色安检警告线。',
        recommendation: '建议通过机器狗声光播报模块进行高分贝语音警示，且发送告警留存截图至值班负责人。',
        image: IMAGES.LIVE_FEED,
        metrics: [
          { label: '违规类型', value: '未戴安全帽', status: 'warning' },
          { label: '侵入距离', value: '1.4 米', status: 'warning' },
          { label: 'AI确信度', value: '97.2%', status: 'good' }
        ],
        status: 'unread'
      };
    } else if (type === 'leak') {
      template = {
        id: `ai-sim-leak-${Date.now()}`,
        title: 'AI偏振成像告警：输液管道下方渗漏微光反射',
        severity: 'critical',
        confidence: '98.9%',
        robotName: '机器狗-02 (雷达号)',
        location: 'A区 - 地下输气管道底座 #06',
        timestamp: nowStr,
        aiAnalysis: '微光增强摄像头在底座缝隙处检出液体反光汇聚区 (估计面积 ~1.1㎡)，成分智能推演为冷却导热油微隙渗漏。',
        recommendation: '建议远程联控 B-06 隔离排污阀，并指派修复工单，机器狗已执行绕行防护带模式。',
        image: IMAGES.WAREHOUSE_BG,
        metrics: [
          { label: '测算面积', value: '1.1 ㎡', status: 'critical' },
          { label: '介质推断', value: '冷却导热油', status: 'warning' },
          { label: 'AI确信度', value: '98.9%', status: 'good' }
        ],
        status: 'unread'
      };
    } else {
      template = {
        id: `ai-sim-acoustic-${Date.now()}`,
        title: 'AI声学探伤定位：配电站主变变频器局部放电声纹',
        severity: 'warning',
        confidence: '95.6%',
        robotName: '机器狗-03 (巡逻号)',
        location: 'C区 - 主变电站 #1',
        timestamp: nowStr,
        aiAnalysis: '声学摄像头锁定变频柜侧板超声波异常信号，主频稳定位于 14.2kHz，判定为内部接线高频感应谐振放电。',
        recommendation: '建议调整该供电分区负荷率，在夜间低功耗时段指派检修员测试绝缘电阻。',
        image: IMAGES.LIVE_FEED,
        metrics: [
          { label: '异常频段', value: '14.2 kHz', status: 'warning' },
          { label: '故障类型', value: '局部谐波放电', status: 'warning' },
          { label: 'AI确信度', value: '95.6%', status: 'good' }
        ],
        status: 'unread'
      };
    }

    setAlarms(prev => [template, ...prev]);
    triggerPopup(template, true);
    setIsTestMenuOpen(false);
  };

  const handleResolveAlarm = (id: string) => {
    setAlarms(prev => prev.map(a => a.id === id ? { ...a, status: 'resolved' } : a));
    if (activePopupAlert && activePopupAlert.id === id) {
      setActivePopupAlert(null);
    }
    showFeedbackToast('🤖 指令已成功下达机器狗与安保终端，异常已标为【已自动处置】');
  };

  const handleOpenWorkOrderModal = (alarm: AIAlarmItem) => {
    const nowStr = new Date().toLocaleTimeString('zh-CN', { hour12: false });
    const randomSuffix = Math.floor(1000 + Math.random() * 9000);

    setAlarms(prev => prev.map(a => a.id === alarm.id ? { ...a, status: 'resolved' } : a));
    if (activePopupAlert && activePopupAlert.id === alarm.id) {
      setActivePopupAlert(null);
    }

    setWorkOrderModal({
      alarm: { ...alarm, status: 'resolved' },
      workOrderId: `WO-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${randomSuffix}`,
      step: 2,
      assignedTeam: '应急处置二组 (网格03分队)',
      assignedPersonnel: '张强 (队长) 、李立 (维保工程师)',
      phone: '138-0010-8812',
      eta: '约 3 分钟到达现场',
      createdAt: nowStr,
    });
    showFeedbackToast('📋 已自动生成异常处置工单，并派遣安保维保人员前往现场！');
  };

  const handleAcknowledgeAlarm = (id: string) => {
    setAlarms(prev => prev.map(a => a.id === id ? { ...a, status: 'acknowledged' } : a));
    if (activePopupAlert && activePopupAlert.id === id) {
      setActivePopupAlert(null);
    }
    showFeedbackToast('✅ 告警已标注为【已处理】');
  };

  const showFeedbackToast = (msg: string) => {
    setActionFeedbackToast(msg);
    setTimeout(() => {
      setActionFeedbackToast(null);
    }, 4000);
  };

  const handleSendMessage = () => {
    if (!inputQuery.trim()) return;
    const newMsg = {
      id: `msg-${Date.now()}`,
      sender: 'user' as const,
      text: inputQuery.trim(),
      time: new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })
    };
    setMessages(prev => [...prev, newMsg]);
    setInputQuery('');

    setTimeout(() => {
      let responseText = '我已经自动检索巡逻机器狗 #01 - #04 当前的传感器历史读数和视觉帧队列。';
      const q = newMsg.text.toLowerCase();
      if (q.includes('温度') || q.includes('85') || q.includes('压缩机') || q.includes('热')) {
        responseText = '【机器狗-04 热学诊断报告】B区2号压缩机当前表层最高温 87.4°C，持续超出峰值限制 (85°C)。AI模型比对往期正常工况（常规值 71°C - 74°C），推测冷凝管路散热阻抗提升 38%。建议优先检查冷却回水滤网。';
      } else if (q.includes('违规') || q.includes('人') || q.includes('安全帽')) {
        responseText = '【区域人员安保记录】目前在D区配电室侦测到 1 名作业人员（未戴安全帽）。机器狗-01 已在其前方 2.8 米处启动声光提醒，该人员处于安全通道范围内。';
      } else if (q.includes('漏') || q.includes('液') || q.includes('管')) {
        responseText = '【底路管道渗漏快报】机器狗-02 在A区地下管廊侦测到 ~0.8㎡ 反光液面。偏振图谱已确定不含强腐蚀酸碱，为普通机械冷却润滑油渗漏。未向主通道蔓延。';
      } else if (q.includes('报表') || q.includes('统计') || q.includes('正常')) {
        responseText = '【全场机器人今日运行综述】全库 4 台机器狗目前平均电量 82%，已自动完成 14 轮巡航，累计扫描点云网格 48,200 帧。当前共捕获 1 起严重过热告警、1 起未戴安全帽提醒，均已建立云端档案。';
      } else {
        responseText = `收到请求：“${newMsg.text}”。机器狗 AI 视觉底座已同步调用各点位摄像头进行对比，该区域环境结构和温湿度指标当前波动均在允许范围内 (T=23.4°C, RH=45%)。`;
      }

      setMessages(prev => [
        ...prev,
        {
          id: `ai-${Date.now()}`,
          sender: 'ai',
          text: responseText,
          time: new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    }, 600);
  };

  const getSeverityBadge = (severity: 'critical' | 'warning' | 'info') => {
    switch (severity) {
      case 'critical':
        return {
          bg: 'bg-red-500/10 dark:bg-red-500/20',
          text: 'text-red-600 dark:text-red-400',
          border: 'border-red-500/30',
          dot: 'bg-red-500 animate-pulse',
          label: '严重异常 (Critical)'
        };
      case 'warning':
        return {
          bg: 'bg-amber-500/10 dark:bg-amber-500/20',
          text: 'text-amber-600 dark:text-amber-400',
          border: 'border-amber-500/30',
          dot: 'bg-amber-500',
          label: '违规告警 (Warning)'
        };
      case 'info':
      default:
        return {
          bg: 'bg-blue-500/10 dark:bg-blue-500/20',
          text: 'text-blue-600 dark:text-blue-400',
          border: 'border-blue-500/30',
          dot: 'bg-blue-500',
          label: '智能提示 (Info)'
        };
    }
  };

  return (
    <>
      {/* 1. TOP-LEVEL FEEDBACK TOAST */}
      {actionFeedbackToast && (
        <div className="fixed top-20 right-6 z-[180] bg-slate-900 text-white px-5 py-3 rounded-xl shadow-2xl border border-slate-700 flex items-center gap-3 animate-fade-in">
          <span className="material-icons-outlined text-green-400">check_circle</span>
          <span className="text-sm font-medium">{actionFeedbackToast}</span>
        </div>
      )}

      {/* 2. REAL-TIME AI ANOMALOUS ANALYSIS POPUP (当有异常AI分析报警结果时及时弹出) */}
      {activePopupAlert && (
        <div className="fixed bottom-24 right-6 z-[120] w-[390px] max-w-[calc(100vw-32px)] bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border-2 border-red-500/80 dark:border-red-500 overflow-hidden animate-fade-in transition-all">
          {/* Top critical glowing bar */}
          <div className="bg-gradient-to-r from-red-600 via-amber-600 to-red-600 px-4 py-2 flex items-center justify-between text-white">
            <div className="flex items-center gap-2">
              <span className="material-icons-outlined text-lg animate-bounce">warning</span>
              <span className="font-bold text-xs tracking-wide">机器狗 AI 异常分析报警及时弹出</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-[11px] bg-black/30 px-2 py-0.5 rounded-full font-mono">
                置信度: {activePopupAlert.confidence}
              </span>
              <button
                onClick={() => setActivePopupAlert(null)}
                className="text-white/80 hover:text-white p-0.5 rounded transition-colors"
                title="关闭弹出卡片"
              >
                <span className="material-icons-outlined text-base">close</span>
              </button>
            </div>
          </div>

          {/* Alert Body */}
          <div className="p-4 flex flex-col gap-3">
            {/* Title & Robot info */}
            <div>
              <div className="flex items-center justify-between text-xs text-muted-light dark:text-muted-dark mb-1">
                <span className="font-semibold text-red-600 dark:text-red-400 flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse"></span>
                  {activePopupAlert.robotName}
                </span>
                <span>{activePopupAlert.timestamp}</span>
              </div>
              <h4 className="font-bold text-base text-slate-900 dark:text-white leading-snug">
                {activePopupAlert.title}
              </h4>
              <div className="flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400 mt-1">
                <span className="material-icons-outlined text-sm text-dash-primary">location_on</span>
                <span>{activePopupAlert.location}</span>
              </div>
            </div>

            {/* Sensor / Diagnostic Chips */}
            <div className="flex flex-wrap gap-1.5">
              {activePopupAlert.metrics
                .filter((m) => !m.label.includes('置信度'))
                .map((m, idx) => (
                <span
                  key={idx}
                  className={`inline-flex items-center gap-1 text-[11px] px-2.5 py-1 rounded-lg font-medium ${
                    m.status === 'critical'
                      ? 'bg-red-100 dark:bg-red-950/60 text-red-700 dark:text-red-300 border border-red-300 dark:border-red-800'
                      : m.status === 'warning'
                      ? 'bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border border-amber-300 dark:border-amber-800'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  <span className="opacity-75">{m.label}:</span>
                  <span className="font-bold">{m.value}</span>
                </span>
              ))}
            </div>

            {/* AI Diagnosis & Recommendation Combined Collapsible Section (合并为一个折叠框) */}
            <div className="bg-red-500/5 dark:bg-red-500/10 rounded-xl border border-red-500/20 overflow-hidden transition-all">
              <button
                type="button"
                onClick={() => setIsAiDetailsExpanded(!isAiDetailsExpanded)}
                className="w-full px-3 py-2 flex items-center justify-between text-xs font-bold text-red-700 dark:text-red-400 hover:bg-red-500/10 transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-1.5">
                  <span className="material-icons-outlined text-sm">psychology</span>
                  <span>AI智能分析与处置意见</span>
                  <span className="text-[10px] font-normal text-slate-500 dark:text-slate-400">
                    ({isAiDetailsExpanded ? '点击折叠' : '点击展开'})
                  </span>
                </div>
                <span className="material-icons-outlined text-sm transition-transform">
                  {isAiDetailsExpanded ? 'expand_less' : 'expand_more'}
                </span>
              </button>
              {isAiDetailsExpanded && (
                <div className="px-3 pb-3 border-t border-red-500/10 pt-2 space-y-2 animate-fade-in text-xs">
                  <div>
                    <div className="font-bold text-red-600 dark:text-red-400 text-[11px] mb-0.5 flex items-center gap-1">
                      <span className="material-icons-outlined text-xs">analytics</span>
                      <span>分析结论：</span>
                    </div>
                    <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                      {activePopupAlert.aiAnalysis}
                    </p>
                  </div>

                  <div className="pt-2 border-t border-red-500/10">
                    <div className="font-bold text-dash-primary text-[11px] mb-0.5 flex items-center gap-1">
                      <span className="material-icons-outlined text-xs">auto_awesome</span>
                      <span>处置意见：</span>
                    </div>
                    <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                      {activePopupAlert.recommendation}
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Action buttons inside the toast popup */}
            <div className="flex items-center gap-2 pt-1">
              <button
                onClick={() => {
                  setSelectedAlarmInDrawer(activePopupAlert);
                  setActiveTab('alerts');
                  setIsDrawerOpen(true);
                  setActivePopupAlert(null);
                }}
                className="flex-1 bg-dash-primary hover:bg-dash-primary-hover text-white text-xs font-bold py-2.5 px-3 rounded-xl transition-all shadow-md shadow-blue-500/20 flex items-center justify-center gap-1.5"
              >
                <span className="material-icons-outlined text-base">manage_search</span>
                打开AI分析中台
              </button>
              <button
                onClick={() => handleOpenWorkOrderModal(activePopupAlert)}
                className="flex-1 bg-red-600 hover:bg-red-700 text-white text-xs font-bold py-2.5 px-3 rounded-xl transition-all shadow-md shadow-red-500/20 flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <span className="material-icons-outlined text-base">task_alt</span>
                自动下达处理指令
              </button>
              <button
                onClick={() => handleAcknowledgeAlarm(activePopupAlert.id)}
                className="px-3 py-2.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 text-xs font-medium rounded-xl transition-colors"
              >
                忽略
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 3. FLOATING ROBODOG AI APPLICATION ENTRY (浮动入口) & QUICK SIMULATION MENU */}
      <div
        style={{ right: `${widgetPos.right}px`, bottom: `${widgetPos.bottom}px` }}
        className="fixed z-[110] flex flex-col items-end gap-3 transition-shadow select-none"
      >
        {/* Optional quick demo trigger menu when clicking the bolt icon */}
        {isTestMenuOpen && (
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl shadow-2xl p-3 w-72 mb-1 animate-fade-in">
            <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-100 dark:border-slate-800">
              <span className="text-xs font-bold text-slate-800 dark:text-white flex items-center gap-1.5">
                <span className="material-icons-outlined text-amber-500 text-sm">bolt</span>
                模拟测试：即时触发AI异常弹窗
              </span>
              <button
                onClick={() => setIsTestMenuOpen(false)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-white"
              >
                <span className="material-icons-outlined text-base">close</span>
              </button>
            </div>
            <div className="flex flex-col gap-1.5">
              <button
                onClick={() => handleSimulateAlert('thermal')}
                className="flex items-center gap-2.5 text-left p-2 rounded-xl hover:bg-red-50 dark:hover:bg-red-950/40 text-xs font-medium text-slate-800 dark:text-slate-200 transition-colors border border-transparent hover:border-red-300 dark:hover:border-red-800"
              >
                <span className="w-6 h-6 rounded-lg bg-red-500/10 text-red-600 dark:text-red-400 flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-sm">thermostat</span>
                </span>
                <div>
                  <div className="font-bold">热成像温度异常 (&gt;85°C)</div>
                  <div className="text-[10px] text-slate-500">机器狗-04 • 2号压缩机严重过热</div>
                </div>
              </button>

              <button
                onClick={() => handleSimulateAlert('helmet')}
                className="flex items-center gap-2.5 text-left p-2 rounded-xl hover:bg-amber-50 dark:hover:bg-amber-950/40 text-xs font-medium text-slate-800 dark:text-slate-200 transition-colors border border-transparent hover:border-amber-300 dark:hover:border-amber-800"
              >
                <span className="w-6 h-6 rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
                  <span className="material-icons-outlined text-sm">engineering</span>
                </span>
                <div>
                  <div className="font-bold">违规入侵与未佩戴安全帽</div>
                  <div className="text-[10px] text-slate-500">机器狗-01 • 高压配电廊道识别</div>
                </div>
              </button>

              <button
                onClick={() => handleSimulateAlert('leak')}
                className="flex items-center gap-2.5 text-left p-2 rounded-xl hover:bg-red-50 dark:hover:bg-red-950/40 text-xs font-medium text-slate-800 dark:text-slate-200 transition-colors border border-transparent hover:border-red-300 dark:hover:border-red-800"
              >
                <span className="w-6 h-6 rounded-lg bg-red-500/10 text-red-600 dark:text-red-400 flex items-center justify-center shrink-0">
                  <span className="material-icons-outlined text-sm">water_drop</span>
                </span>
                <div>
                  <div className="font-bold">管路反光与渗漏侦测</div>
                  <div className="text-[10px] text-slate-500">机器狗-02 • 主循环冷却管底座</div>
                </div>
              </button>

              <button
                onClick={() => handleSimulateAlert('acoustic')}
                className="flex items-center gap-2.5 text-left p-2 rounded-xl hover:bg-blue-50 dark:hover:bg-blue-950/40 text-xs font-medium text-slate-800 dark:text-slate-200 transition-colors border border-transparent hover:border-blue-300 dark:hover:border-blue-800"
              >
                <span className="w-6 h-6 rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
                  <span className="material-icons-outlined text-sm">graphic_eq</span>
                </span>
                <div>
                  <div className="font-bold">声纹高频放电异常诊断</div>
                  <div className="text-[10px] text-slate-500">机器狗-03 • 3号主变压站</div>
                </div>
              </button>
            </div>
            <div className="mt-2 pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <label className="flex items-center gap-1.5 text-[11px] text-slate-500 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isSoundEnabled}
                  onChange={(e) => setIsSoundEnabled(e.target.checked)}
                  className="rounded text-dash-primary focus:ring-0"
                />
                报警合成提示音
              </label>
              <label className="flex items-center gap-1.5 text-[11px] text-slate-500 cursor-pointer">
                <input
                  type="checkbox"
                  checked={autoCheckEnabled}
                  onChange={(e) => setAutoCheckEnabled(e.target.checked)}
                  className="rounded text-dash-primary focus:ring-0"
                />
                智能自动巡航检测
              </label>
            </div>
          </div>
        )}

        {/* Floating Entrance Bar (默认显示一个聊天机器狗logo，点击直接打开AI对话窗口；有报警时右侧出现报警按钮) */}
        <div className="flex items-center gap-2 bg-slate-900/90 dark:bg-slate-800/95 backdrop-blur-md p-2 rounded-full border border-white/20 shadow-2xl transition-all">
          {/* Drag Handle Grip */}
          <div
            onMouseDown={handleDragStart}
            onTouchStart={handleDragStart}
            className="cursor-grab active:cursor-grabbing text-slate-400 hover:text-white pl-1.5 pr-1 py-1 flex items-center justify-center transition-colors select-none"
            title="按住拖动浮动入口位置"
          >
            <span className="material-icons-outlined text-base">drag_indicator</span>
          </div>

          {/* 1. Chat Robodog Logo Button (默认仅显示机器人logo，点击后直接打开独立AI对话窗口) */}
          <button
            type="button"
            onClick={() => {
              if (isDragOccurredRef.current) return;
              setActiveTab('assistant');
              setIsDrawerOpen(true);
              setIsTestMenuOpen(false);
            }}
            className="group relative w-10 h-10 rounded-full bg-gradient-to-tr from-dash-primary via-blue-600 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white shadow-lg shadow-blue-500/30 transition-all duration-300 border border-white/20 flex items-center justify-center cursor-pointer hover:scale-105 active:scale-95 shrink-0"
            title="点击打开独立 AI 机器狗对话窗口"
          >
            <span className="material-icons-outlined text-2xl group-hover:rotate-12 transition-transform">
              smart_toy
            </span>
          </button>

          {/* 2. Alarm Button on the RIGHT side of the logo (当有报警时出现，点击直接打开 AI 异常分析告警列表) */}
          {unreadCount > 0 && (
            <button
              type="button"
              onClick={() => {
                if (isDragOccurredRef.current) return;
                setActiveTab('alerts');
                setIsDrawerOpen(true);
                setIsTestMenuOpen(false);
              }}
              className="flex items-center gap-1.5 px-3 py-2 rounded-full font-bold text-xs text-white transition-all shadow-lg cursor-pointer animate-fade-in bg-gradient-to-r from-red-500 to-amber-500 hover:from-red-600 hover:to-amber-600 shadow-amber-500/30 hover:scale-105 active:scale-95 shrink-0"
              title="点击直接打开 AI 异常分析告警列表"
            >
              <span className="material-icons-outlined text-base animate-bounce">warning</span>
              <span>报警 ({unreadCount})</span>
            </button>
          )}
        </div>
      </div>

      {/* 4. EXPANDABLE ROBODOG AI APPLICATION DRAWER / MODAL (机器狗AI应用中枢) */}
      {isDrawerOpen && (
        <div className="fixed inset-0 z-[150] overflow-hidden">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm transition-opacity animate-fade-in"
            onClick={() => setIsDrawerOpen(false)}
          ></div>

          {/* Right Drawer Panel */}
          <div className="absolute inset-y-0 right-0 max-w-full flex pl-10">
            <div className="w-screen max-w-2xl bg-white dark:bg-slate-900 shadow-2xl border-l border-slate-200 dark:border-slate-800 flex flex-col h-full animate-fade-in">
              {/* Drawer Header */}
              <div className="p-5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-slate-900/80 shrink-0">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-dash-primary to-indigo-600 flex items-center justify-center text-white shadow-lg shadow-blue-500/25 shrink-0">
                    <span className="material-icons-outlined text-2xl">
                      {activeTab === 'assistant' ? 'smart_toy' : activeTab === 'alerts' ? 'notification_important' : 'psychology'}
                    </span>
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                        {activeTab === 'assistant' && '机器狗 AI 巡防对话助手'}
                        {activeTab === 'alerts' && 'AI 异常分析告警大厅'}
                        {activeTab === 'brain' && 'AI 多维监测大模型'}
                      </h2>
                      <span className="text-xs px-2 py-0.5 rounded-full bg-blue-500/10 text-dash-primary font-medium border border-blue-500/20">
                        {activeTab === 'assistant' && '独立对话模式'}
                        {activeTab === 'alerts' && `未处理告警 (${unreadCount})`}
                        {activeTab === 'brain' && '神经网络推理'}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      {activeTab === 'assistant' && '7x24小时智能巡检问答 • 日报自动生成 • 巡检机器人设备状态对答'}
                      {activeTab === 'alerts' && '多光谱热像 • 声纹检测 • YOLOv8空间巡防异常监控日志与智能处置'}
                      {activeTab === 'brain' && '视觉/热成像/声纹/环境多模态神经网络实时推理与诊断大模型'}
                    </p>
                  </div>
                </div>

                {/* Header Right Actions (含移至此处的 AI 多维监测大模型 入口) */}
                <div className="flex items-center gap-2">
                  {/* 模型实时状态 入口按钮 */}
                  <button
                    onClick={() => setActiveTab('brain')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 border cursor-pointer ${
                      activeTab === 'brain'
                        ? 'bg-gradient-to-r from-dash-primary to-indigo-600 text-white border-blue-500/30 shadow-md shadow-blue-500/20'
                        : 'bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-600 dark:text-indigo-400 border-indigo-500/20'
                    }`}
                    title="点击展现模型实时状态独立视图"
                  >
                    <span className="material-icons-outlined text-sm">psychology</span>
                    <span>模型实时状态</span>
                  </button>

                  <button
                    onClick={() => setIsDrawerOpen(false)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                  >
                    <span className="material-icons-outlined text-xl">close</span>
                  </button>
                </div>
              </div>

              {/* Navigation Tabs (独立标签页导航) */}
              <div className="px-6 border-b border-slate-200 dark:border-slate-800 flex gap-6 bg-white dark:bg-slate-900 shrink-0">
                <button
                  onClick={() => setActiveTab('assistant')}
                  className={`py-3 text-sm font-bold border-b-2 transition-colors flex items-center gap-2 ${
                    activeTab === 'assistant'
                      ? 'border-dash-primary text-dash-primary'
                      : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-white'
                  }`}
                >
                  <span className="material-icons-outlined text-lg">forum</span>
                  巡防问答与报告助手
                </button>
                <button
                  onClick={() => setActiveTab('alerts')}
                  className={`py-3 text-sm font-bold border-b-2 transition-colors flex items-center gap-2 ${
                    activeTab === 'alerts'
                      ? 'border-dash-primary text-dash-primary'
                      : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-white'
                  }`}
                >
                  <span className="material-icons-outlined text-lg">notification_important</span>
                  AI 异常分析告警列表
                  {unreadCount > 0 && (
                    <span className="bg-red-500 text-white text-[10px] px-1.5 py-0.5 rounded-full font-bold">
                      {unreadCount}
                    </span>
                  )}
                </button>
              </div>

              {/* Drawer Content Area */}
              <div className="flex-1 overflow-y-auto p-6 dash-scroll">
                {/* TAB 1: ALERTS LOG & DIAGNOSIS */}
                {activeTab === 'alerts' && (
                  <div className="space-y-4">
                    {/* Header info */}
                    <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                      <span>共计监控 {alarms.length} 组 AI 诊断事件（严重/警告即时弹窗提示）</span>
                      <div className="flex gap-2">
                        <button
                          onClick={() => {
                            setAlarms(prev => prev.map(a => ({ ...a, status: 'acknowledged' })));
                            showFeedbackToast('已将所有异常状态更新为【已读已处理】');
                          }}
                          className="text-dash-primary hover:underline font-medium"
                        >
                          全部标为已读
                        </button>
                      </div>
                    </div>

                    {/* Alarms list */}
                    {alarms.map((item) => {
                      const badge = getSeverityBadge(item.severity);
                      const isSelected = selectedAlarmInDrawer?.id === item.id;
                      return (
                        <div
                          key={item.id}
                          className={`rounded-2xl border transition-all overflow-hidden ${
                            item.status === 'unread'
                              ? 'border-red-400 dark:border-red-500/80 bg-red-500/5 shadow-md'
                              : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800/40'
                          } ${isSelected ? 'ring-2 ring-dash-primary' : ''}`}
                        >
                          <div
                            onClick={() => setSelectedAlarmInDrawer(isSelected ? null : item)}
                            className="p-4 cursor-pointer flex items-start justify-between gap-3"
                          >
                            <div className="flex items-start gap-3">
                              <div className={`mt-1 w-3 h-3 rounded-full ${badge.dot} shrink-0`}></div>
                              <div>
                                <div className="flex items-center gap-2 flex-wrap">
                                  <span className="font-bold text-base text-slate-900 dark:text-white">
                                    {item.title}
                                  </span>
                                  <span className="text-[11px] px-2 py-0.5 rounded font-mono bg-blue-500/10 text-blue-600 dark:text-blue-400">
                                    AI置信度: {item.confidence}
                                  </span>
                                </div>
                                <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400 mt-1">
                                  <span className="font-medium text-slate-700 dark:text-slate-300">
                                    {item.robotName}
                                  </span>
                                  <span>•</span>
                                  <span>{item.location}</span>
                                  <span>•</span>
                                  <span>{item.timestamp}</span>
                                </div>
                              </div>
                            </div>

                            <div className="flex items-center gap-2 shrink-0">
                              {item.status === 'unread' ? (
                                <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-red-500 text-white animate-pulse">
                                  待处置
                                </span>
                              ) : item.status === 'resolved' ? (
                                <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-green-500/10 text-green-600 dark:text-green-400 border border-green-500/20">
                                  已自动处置
                                </span>
                              ) : (
                                <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300">
                                  已确认
                                </span>
                              )}
                              <span className="material-icons-outlined text-slate-400">
                                {isSelected ? 'expand_less' : 'expand_more'}
                              </span>
                            </div>
                          </div>

                          {/* Expanded detail section inside drawer */}
                          {isSelected && (
                            <div className="px-5 pb-5 pt-2 border-t border-slate-100 dark:border-slate-800/80 bg-slate-50/60 dark:bg-slate-900/40 space-y-4 animate-fade-in">
                              <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                                <div className="md:col-span-4 rounded-xl overflow-hidden bg-black h-36 relative border border-slate-200 dark:border-slate-700">
                                  <img
                                    src={item.image}
                                    alt="AI inspection snapshot"
                                    className="w-full h-full object-cover opacity-90"
                                  />
                                  <div className="absolute bottom-1 left-1 right-1 bg-black/70 backdrop-blur-sm px-2 py-1 rounded text-[10px] text-white/90 font-mono flex justify-between">
                                    <span>CAM-PTZ-04</span>
                                    <span>AI BOUNDING ON</span>
                                  </div>
                                </div>
                                <div className="md:col-span-8 flex flex-col justify-between space-y-3">
                                  <div>
                                    <h5 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
                                      AI 实时多维诊断报告
                                    </h5>
                                    <p className="text-xs text-slate-800 dark:text-slate-200 leading-relaxed">
                                      {item.aiAnalysis}
                                    </p>
                                  </div>
                                  <div className="flex flex-wrap gap-2">
                                    {item.metrics.map((m, mIdx) => (
                                      <span
                                        key={mIdx}
                                        className={`inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-lg font-medium ${
                                          m.status === 'critical'
                                            ? 'bg-red-500/10 text-red-600 dark:text-red-400 border border-red-500/30 font-bold'
                                            : m.status === 'warning'
                                            ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/30'
                                            : 'bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                                        }`}
                                      >
                                        <span>{m.label}:</span>
                                        <span>{m.value}</span>
                                      </span>
                                    ))}
                                  </div>
                                </div>
                              </div>

                              <div className="bg-blue-500/10 dark:bg-blue-500/20 border border-blue-500/30 rounded-xl p-3 text-xs text-slate-800 dark:text-slate-200 flex items-start gap-2">
                                <span className="material-icons-outlined text-dash-primary text-base mt-0.5">
                                  auto_awesome
                                </span>
                                <div>
                                  <span className="font-bold text-dash-primary">AI智能处置指引：</span>
                                  {item.recommendation}
                                </div>
                              </div>

                              <div className="flex justify-end gap-3 pt-1">
                                {item.status !== 'resolved' ? (
                                  <button
                                    onClick={() => handleOpenWorkOrderModal(item)}
                                    className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-xs font-bold rounded-xl transition-all shadow-md shadow-red-500/20 flex items-center gap-1.5 cursor-pointer"
                                  >
                                    <span className="material-icons-outlined text-sm">check_circle</span>
                                    自动下达处理指令
                                  </button>
                                ) : (
                                  <button
                                    onClick={() => handleOpenWorkOrderModal(item)}
                                    className="px-4 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold rounded-xl transition-all flex items-center gap-1.5 border border-slate-200 dark:border-slate-700 cursor-pointer"
                                  >
                                    <span className="material-icons-outlined text-sm text-dash-primary">assignment_turned_in</span>
                                    查看工单处置流程
                                  </button>
                                )}
                                {item.status === 'unread' && (
                                  <button
                                    onClick={() => handleAcknowledgeAlarm(item.id)}
                                    className="px-4 py-2 bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-xs font-medium rounded-xl transition-colors"
                                  >
                                    标记已确认
                                  </button>
                                )}
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* TAB 2: AI PATROL BRAIN MONITOR */}
                {activeTab === 'brain' && (
                  <div className="space-y-6">
                    <div className="grid grid-cols-3 gap-4">
                      <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-xl border border-slate-200 dark:border-slate-800">
                        <div className="text-xs text-slate-500 mb-1">AI 实时视觉帧率</div>
                        <div className="text-2xl font-black text-slate-900 dark:text-white">60.0 FPS</div>
                        <div className="text-[10px] text-green-600 font-medium mt-1">● 零延时边缘推理</div>
                      </div>
                      <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-xl border border-slate-200 dark:border-slate-800">
                        <div className="text-xs text-slate-500 mb-1">今日自动巡检覆盖</div>
                        <div className="text-2xl font-black text-slate-900 dark:text-white">99.4 %</div>
                        <div className="text-[10px] text-dash-primary font-medium mt-1">4 机器狗协同运行</div>
                      </div>
                      <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-xl border border-slate-200 dark:border-slate-800">
                        <div className="text-xs text-slate-500 mb-1">今日识别异常次</div>
                        <div className="text-2xl font-black text-red-500">{alarms.length}</div>
                        <div className="text-[10px] text-slate-400 font-medium mt-1">弹窗即时触发率 100%</div>
                      </div>
                    </div>

                    <div>
                      <h4 className="text-sm font-bold text-slate-900 dark:text-white mb-3">
                        部署AI分析核心模型状态
                      </h4>
                      <div className="space-y-3">
                        {[
                          {
                            name: 'YOLOv8-RoboPatrol (人员与违规堆积识别)',
                            status: '正在高频扫描',
                            fps: '60 FPS',
                            accuracy: '99.2%',
                            color: 'text-green-500 bg-green-500/10'
                          },
                          {
                            name: 'Dual-Spectrum-Thermal (双光谱红外超温预测模型)',
                            status: '对准 A/B 区高危变压器及压缩机',
                            fps: '30 FPS',
                            accuracy: '98.8%',
                            color: 'text-red-500 bg-red-500/10'
                          },
                          {
                            name: 'Polarized-Liquid-Detect (多光谱微光液体漏油识别)',
                            status: '管廊底座持续检测',
                            fps: '25 FPS',
                            accuracy: '99.4%',
                            color: 'text-blue-500 bg-blue-500/10'
                          },
                          {
                            name: 'Acoustic-PD-Analyzer (声纹局放与谐振故障模型)',
                            status: '麦克风阵列采样中',
                            fps: '192 kHz',
                            accuracy: '95.6%',
                            color: 'text-amber-500 bg-amber-500/10'
                          }
                        ].map((model, i) => (
                          <div
                            key={i}
                            className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800/30 flex items-center justify-between"
                          >
                            <div className="flex items-center gap-3">
                              <span
                                className={`w-3 h-3 rounded-full ${model.color.split(' ')[1]} ${
                                  model.color.split(' ')[0]
                                } flex items-center justify-center`}
                              >
                                <span className="w-1.5 h-1.5 rounded-full bg-current"></span>
                              </span>
                              <div>
                                <div className="text-sm font-bold text-slate-900 dark:text-white">
                                  {model.name}
                                </div>
                                <div className="text-xs text-slate-500">{model.status}</div>
                              </div>
                            </div>
                            <div className="text-right font-mono text-xs">
                              <div className="text-slate-800 dark:text-slate-200 font-bold">{model.fps}</div>
                              <div className="text-slate-400">准确率 {model.accuracy}</div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="p-4 rounded-xl bg-gradient-to-r from-blue-600/10 via-indigo-600/10 to-purple-600/10 border border-blue-500/20">
                      <div className="text-xs font-bold text-dash-primary mb-1">
                        🚀 异常分析弹窗控制策略
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                        系统已配置实时事件监听器，无论您当前正处于主监控看板、媒体中心或地图界面，当有严重 (Critical)
                        或警告 (Warning) 级别的 AI 视觉/热成像分析报警产生时，机器人大脑将自动在前台下方悬浮卡片及时弹出提醒。
                      </p>
                    </div>
                  </div>
                )}

                {/* TAB 3: AI PATROL ASSISTANT CHAT */}
                {activeTab === 'assistant' && (
                  <div className="flex flex-col h-[500px] border border-slate-200 dark:border-slate-800 rounded-2xl bg-white dark:bg-slate-800/30 overflow-hidden">
                    {/* Chat Messages */}
                    <div className="flex-1 overflow-y-auto p-4 space-y-4 dash-scroll">
                      {messages.map((m) => (
                        <div
                          key={m.id}
                          className={`flex gap-3 ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                        >
                          {m.sender === 'ai' && (
                            <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-dash-primary to-indigo-600 flex items-center justify-center text-white text-sm font-bold shrink-0">
                              AI
                            </div>
                          )}
                          <div
                            className={`max-w-[80%] p-3.5 rounded-2xl text-xs leading-relaxed ${
                              m.sender === 'user'
                                ? 'bg-dash-primary text-white rounded-tr-none'
                                : 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 rounded-tl-none border border-slate-200 dark:border-slate-700'
                            }`}
                          >
                            <div>{m.text}</div>
                            <div
                              className={`text-[10px] mt-1.5 text-right ${
                                m.sender === 'user' ? 'text-white/70' : 'text-slate-400'
                              }`}
                            >
                              {m.time}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Quick suggestion chips */}
                    <div className="px-4 py-2 border-t border-slate-100 dark:border-slate-800 flex gap-2 overflow-x-auto no-scrollbar bg-slate-50/50 dark:bg-slate-900/50">
                      {[
                        '查看2号压缩机当前最高温',
                        '有未戴安全帽人员吗？',
                        '生成今天机器人巡逻简报',
                        'A区是否有渗漏异常？'
                      ].map((chip, idx) => (
                        <button
                          key={idx}
                          onClick={() => {
                            setInputQuery(chip);
                          }}
                          className="text-[11px] px-2.5 py-1 rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-dash-primary text-slate-600 dark:text-slate-300 shrink-0 transition-colors"
                        >
                          {chip}
                        </button>
                      ))}
                    </div>

                    {/* Chat Input */}
                    <div className="p-3 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex gap-2">
                      <input
                        type="text"
                        value={inputQuery}
                        onChange={(e) => setInputQuery(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') handleSendMessage();
                        }}
                        placeholder="向机器狗AI分析中枢发问（例如：设备温度、异常报表、处置策略）..."
                        className="flex-1 bg-slate-100 dark:bg-slate-800 border-0 rounded-xl px-4 py-2.5 text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:ring-2 focus:ring-dash-primary"
                      />
                      <button
                        onClick={handleSendMessage}
                        className="px-4 py-2.5 rounded-xl bg-dash-primary hover:bg-dash-primary-hover text-white text-xs font-bold transition-colors flex items-center gap-1 shrink-0"
                      >
                        <span>发送</span>
                        <span className="material-icons-outlined text-sm">send</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Drawer Footer */}
              <div className="p-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/80 flex items-center justify-between shrink-0">
                <div className="text-xs text-slate-500">
                  ⚡ 当新异常事件发生时，该模块将即时唤醒浮动卡片弹出
                </div>
                <button
                  onClick={() => setIsDrawerOpen(false)}
                  className="px-5 py-2 bg-slate-900 dark:bg-slate-800 hover:bg-slate-800 dark:hover:bg-slate-700 text-white text-xs font-bold rounded-xl transition-colors"
                >
                  收起后台运行
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 模拟针对异常的工单处置流程新窗口 (Work Order Dispatch Modal) */}
      {workOrderModal && (
        <div className="fixed inset-0 z-[160] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl max-w-2xl w-full overflow-hidden flex flex-col max-h-[90vh]">
            {/* Modal Header */}
            <div className="p-5 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/80 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-amber-500 to-red-600 text-white flex items-center justify-center shadow-md">
                  <span className="material-icons-outlined text-2xl">assignment_turned_in</span>
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-base font-bold text-slate-900 dark:text-white">
                      异常处置工单已下达 (工单处置流程)
                    </h3>
                    <span className="text-[11px] px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-bold border border-emerald-500/20">
                      {workOrderModal.step === 5 ? '已完成闭环' : '派遣处置中'}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 font-mono mt-0.5">
                    工单编号: {workOrderModal.workOrderId} • 下达时间: {workOrderModal.createdAt}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setWorkOrderModal(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors cursor-pointer"
              >
                <span className="material-icons-outlined text-xl">close</span>
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-5 overflow-y-auto space-y-5">
              {/* Anomaly Overview Card */}
              <div className="p-3.5 bg-red-500/5 dark:bg-red-500/10 rounded-xl border border-red-500/20 text-xs">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="font-bold text-red-700 dark:text-red-400 flex items-center gap-1 text-sm">
                    <span className="material-icons-outlined text-base">warning</span>
                    {workOrderModal.alarm.title}
                  </span>
                  <span className="text-[11px] font-mono text-red-600 dark:text-red-300 font-bold">
                    AI确信度 {workOrderModal.alarm.confidence}
                  </span>
                </div>
                <div className="flex flex-wrap gap-x-4 gap-y-1 text-slate-600 dark:text-slate-300 mb-2">
                  <span>📍 异常位置：<strong className="text-slate-900 dark:text-white">{workOrderModal.alarm.location}</strong></span>
                  <span>🤖 巡检设备：<strong className="text-slate-900 dark:text-white">{workOrderModal.alarm.robotName}</strong></span>
                </div>
                <div className="text-slate-700 dark:text-slate-300 bg-white/70 dark:bg-slate-800/80 p-2.5 rounded-lg border border-red-500/10 leading-relaxed">
                  <span className="font-bold text-red-600 dark:text-red-400">AI 推荐处置策略：</span>
                  {workOrderModal.alarm.recommendation}
                </div>
              </div>

              {/* Work Order Dispatch Flow Timeline (处置流程) */}
              <div>
                <h4 className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-3 flex items-center gap-1.5">
                  <span className="material-icons-outlined text-sm">schema</span>
                  工单处置全生命周期流程
                </h4>

                <div className="relative pl-6 space-y-4 border-l-2 border-slate-200 dark:border-slate-700 ml-2">
                  {/* Step 1 */}
                  <div className="relative">
                    <div className="absolute -left-[31px] top-0.5 w-5 h-5 rounded-full bg-emerald-500 text-white flex items-center justify-center text-xs font-bold shadow">
                      ✓
                    </div>
                    <div className="text-xs">
                      <div className="font-bold text-slate-900 dark:text-white flex items-center justify-between">
                        <span>1. AI 异常感知与工单自动生成</span>
                        <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-mono font-bold">已完成 (100%)</span>
                      </div>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                        机器狗传感器捕获异常指标，触发告警引擎并自动生成标准化工单写入应急调度数据库。
                      </p>
                    </div>
                  </div>

                  {/* Step 2 */}
                  <div className="relative">
                    <div className={`absolute -left-[31px] top-0.5 w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold shadow ${
                      workOrderModal.step >= 2 ? 'bg-emerald-500 text-white' : 'bg-slate-300 dark:bg-slate-700 text-slate-600'
                    }`}>
                      {workOrderModal.step >= 2 ? '✓' : '2'}
                    </div>
                    <div className="text-xs">
                      <div className="font-bold text-slate-900 dark:text-white flex items-center justify-between">
                        <span>2. 智能匹配班组与派遣指令下达</span>
                        <span className={`text-[10px] font-mono font-bold ${workOrderModal.step >= 2 ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-400'}`}>
                          {workOrderModal.step >= 2 ? '已派单至现场人员' : '待执行'}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                        智能调度计算人员网格距离，已自动派发指令至【{workOrderModal.assignedTeam}】。
                      </p>
                    </div>
                  </div>

                  {/* Step 3 */}
                  <div className="relative">
                    <div className={`absolute -left-[31px] top-0.5 w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold shadow ${
                      workOrderModal.step >= 3 ? 'bg-emerald-500 text-white' : workOrderModal.step === 2 ? 'bg-amber-500 text-white animate-pulse' : 'bg-slate-300 dark:bg-slate-700 text-slate-600'
                    }`}>
                      {workOrderModal.step >= 3 ? '✓' : '3'}
                    </div>
                    <div className="text-xs">
                      <div className="font-bold text-slate-900 dark:text-white flex items-center justify-between">
                        <span>3. 人员接单前往与现场调度</span>
                        <span className={`text-[10px] font-mono font-bold ${workOrderModal.step >= 3 ? 'text-emerald-600 dark:text-emerald-400' : workOrderModal.step === 2 ? 'text-amber-600 dark:text-amber-400' : 'text-slate-400'}`}>
                          {workOrderModal.step >= 3 ? '已到达现场' : workOrderModal.step === 2 ? `已接单前往 (${workOrderModal.eta})` : '等待响应'}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                        责任人【{workOrderModal.assignedPersonnel}】手持移动终端已确认接单，正前往事故定位点。
                      </p>
                    </div>
                  </div>

                  {/* Step 4 */}
                  <div className="relative">
                    <div className={`absolute -left-[31px] top-0.5 w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold shadow ${
                      workOrderModal.step >= 4 ? 'bg-emerald-500 text-white' : workOrderModal.step === 3 ? 'bg-amber-500 text-white animate-pulse' : 'bg-slate-300 dark:bg-slate-700 text-slate-600'
                    }`}>
                      {workOrderModal.step >= 4 ? '✓' : '4'}
                    </div>
                    <div className="text-xs">
                      <div className="font-bold text-slate-900 dark:text-white flex items-center justify-between">
                        <span>4. 现场复核排查与异常消除</span>
                        <span className={`text-[10px] font-mono font-bold ${workOrderModal.step >= 4 ? 'text-emerald-600 dark:text-emerald-400' : workOrderModal.step === 3 ? 'text-amber-600 dark:text-amber-400' : 'text-slate-400'}`}>
                          {workOrderModal.step >= 4 ? '排查处置完成' : workOrderModal.step === 3 ? '正在现场处置' : '待现场排查'}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                        人员配合机器狗辅助照明白光与红外测温，对故障点进行排查处置与安全降温。
                      </p>
                    </div>
                  </div>

                  {/* Step 5 */}
                  <div className="relative">
                    <div className={`absolute -left-[31px] top-0.5 w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold shadow ${
                      workOrderModal.step === 5 ? 'bg-emerald-500 text-white' : 'bg-slate-300 dark:bg-slate-700 text-slate-600'
                    }`}>
                      {workOrderModal.step === 5 ? '✓' : '5'}
                    </div>
                    <div className="text-xs">
                      <div className="font-bold text-slate-900 dark:text-white flex items-center justify-between">
                        <span>5. 机器狗二次复测验证与工单归档闭环</span>
                        <span className={`text-[10px] font-mono font-bold ${workOrderModal.step === 5 ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-400'}`}>
                          {workOrderModal.step === 5 ? '闭环归档成功' : '待复测归档'}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                        机器狗二次扫描现场传感器指标恢复至正常安全红线内，系统自动归档结案。
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Assigned Personnel Card */}
              <div className="p-3.5 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200 dark:border-slate-700/80 flex items-center justify-between text-xs">
                <div className="space-y-1">
                  <div className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                    <span className="material-icons-outlined text-dash-primary text-base">badge</span>
                    <span>派遣人员及班组：{workOrderModal.assignedTeam}</span>
                  </div>
                  <div className="text-slate-600 dark:text-slate-300 text-[11px]">
                    现场负责人：{workOrderModal.assignedPersonnel}
                  </div>
                  <div className="text-slate-500 text-[11px]">
                    携带装备: 执法记录仪, 红外测温枪, 绝缘手套, 应急工具箱
                  </div>
                </div>
                <button
                  onClick={() => showFeedbackToast(`📞 正在呼叫现场负责人 ${workOrderModal.phone} ... 已连通对讲通道`)}
                  className="px-3 py-2 bg-dash-primary hover:bg-dash-primary-hover text-white font-bold rounded-lg transition-all shadow-md flex items-center gap-1 text-xs shrink-0 cursor-pointer"
                >
                  <span className="material-icons-outlined text-sm">phone_in_talk</span>
                  语音对讲
                </button>
              </div>
            </div>

            {/* Modal Footer Controls */}
            <div className="p-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/80 flex items-center justify-between shrink-0">
              <button
                onClick={() => {
                  if (workOrderModal.step < 5) {
                    setWorkOrderModal(prev => prev ? { ...prev, step: prev.step + 1 } : null);
                    showFeedbackToast(`🔄 工单处置流程已推进至阶段 ${workOrderModal.step + 1}`);
                  } else {
                    showFeedbackToast('✅ 该工单已全部完成处置并归档');
                  }
                }}
                className="px-3.5 py-2 bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20 rounded-xl text-xs font-bold transition-colors flex items-center gap-1.5 cursor-pointer"
              >
                <span className="material-icons-outlined text-sm">play_arrow</span>
                {workOrderModal.step < 5 ? `模拟推进流程 (${workOrderModal.step}/5)` : '流程已完结'}
              </button>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    setWorkOrderModal(prev => prev ? { ...prev, step: 5 } : null);
                    showFeedbackToast('🎉 模拟完成现场排查，机器狗复测正常，工单已闭环归档！');
                  }}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs transition-all shadow-md shadow-emerald-500/20 flex items-center gap-1.5 cursor-pointer"
                >
                  <span className="material-icons-outlined text-sm">check_circle</span>
                  一键全流程闭环
                </button>
                <button
                  onClick={() => setWorkOrderModal(null)}
                  className="px-4 py-2 bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-200 text-xs font-bold rounded-xl transition-colors cursor-pointer"
                >
                  关闭窗口
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default RobodogAIWidget;
