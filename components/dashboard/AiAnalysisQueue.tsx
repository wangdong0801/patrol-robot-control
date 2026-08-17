import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import {
  AGENT_TEMPLATES,
  AgentTemplate,
  getScenarioForTemplate,
  getThinkingLogsForTemplate,
  ScenarioResult,
  AgentTemplateNode
} from '../../config/aiTemplates';
import AnalysisHistoryDetailModal, { AnalysisDetailItem } from './AnalysisHistoryDetailModal';

export interface AiQueueItem {
  id: number;
  code: string;
  name: string;
  zone: string;
  captureTime: string;
  status: 'completed' | 'analyzing' | 'queued';
  alertLevel: 'normal' | 'warning' | 'critical' | 'analyzing' | 'queued';
  confidenceScore?: number;
  templateId?: string;
  templateName?: string;
  diagnosticSummary: string;
  tags: string[];
  imageUrl: string;
  timestamp?: number | string;
  captures?: Array<{ id: string; image: string }>;
  videos?: Array<{ id: string; url: string }>;
  audios?: Array<{ id: string; url: string }>;
  thinkingStep?: number;
  thinkingLogs?: string[];
  currentThinkingLog?: string;
  trace?: {
    nodes: AgentTemplateNode[];
  };
  result?: ScenarioResult;
}

export interface AiAnalysisQueueProps {
  activePointIndex?: number;
  isPlaying?: boolean;
  isTaskInspecting?: boolean;
  onSelectPoint?: (pointId: number) => void;
  onClose?: () => void;
}

const WAYPOINT_IMAGES_MAP: Record<number, string> = {
  1: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=800&q=80',
  2: 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=800&q=80',
  3: 'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=800&q=80',
  4: 'https://images.unsplash.com/photo-1581092335397-9583fe92d232?auto=format&fit=crop&w=800&q=80',
  5: 'https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&w=800&q=80',
  6: 'https://images.unsplash.com/photo-1617788138017-80ad40651399?auto=format&fit=crop&w=800&q=80',
  7: 'https://images.unsplash.com/photo-1508873696983-2df515122519?auto=format&fit=crop&w=800&q=80',
  8: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=800&q=80'
};

const RAW_DEMO_WAYPOINTS = [
  { id: 1, code: 'P01', name: '充电坞起点', zone: 'Docking Base', imageUrl: WAYPOINT_IMAGES_MAP[1] },
  { id: 2, code: 'P02', name: '4B 存储货架', zone: 'Zone 4B', imageUrl: WAYPOINT_IMAGES_MAP[2] },
  { id: 3, code: 'P03', name: 'B-02 消防通道', zone: 'Zone B', imageUrl: WAYPOINT_IMAGES_MAP[3] },
  { id: 4, code: 'P04', name: 'C区 高压配电柜', zone: 'Zone C', imageUrl: WAYPOINT_IMAGES_MAP[4] },
  { id: 5, code: 'P05', name: '环境监测采样点', zone: 'Zone A', imageUrl: WAYPOINT_IMAGES_MAP[5] },
  { id: 6, code: 'P06', name: '储能电池组', zone: 'Zone D', imageUrl: WAYPOINT_IMAGES_MAP[6] },
  { id: 7, code: 'P07', name: '外围围栏警戒区', zone: 'Perimeter', imageUrl: WAYPOINT_IMAGES_MAP[7] },
  { id: 8, code: 'P08', name: '充电坞终点', zone: 'Docking Base', imageUrl: WAYPOINT_IMAGES_MAP[8] }
];

export const AiAnalysisQueue: React.FC<AiAnalysisQueueProps> = ({
  activePointIndex = 0,
  isPlaying = false,
  isTaskInspecting = false,
  onSelectPoint,
  onClose
}) => {
  const [activeTemplateId, setActiveTemplateId] = useState<string>('factory-hazard');
  const [analysisQueue, setAnalysisQueue] = useState<AiQueueItem[]>([]);
  const [streamIndex, setStreamIndex] = useState<number>(0);
  const [isQueueRunning, setIsQueueRunning] = useState<boolean>(false);
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [currentAnalyzingId, setCurrentAnalyzingId] = useState<number | null>(null);

  const [showTemplateDropdown, setShowTemplateDropdown] = useState<boolean>(false);
  const [selectedDetailItem, setSelectedDetailItem] = useState<AnalysisDetailItem | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const streamTimerRef = useRef<NodeJS.Timeout | null>(null);
  const analyzingTimerRef = useRef<NodeJS.Timeout | null>(null);
  const dropdownRef = useRef<HTMLDivElement | null>(null);

  const activeTemplate = useMemo<AgentTemplate>(() => {
    return AGENT_TEMPLATES.find((t) => t.id === activeTemplateId) || AGENT_TEMPLATES[0];
  }, [activeTemplateId]);

  const completedCount = useMemo(() => {
    return analysisQueue.filter((item) => item.status === 'completed').length;
  }, [analysisQueue]);

  const totalQueueCount = useMemo(() => analysisQueue.length, [analysisQueue]);
  const totalDemoCount = useMemo(() => RAW_DEMO_WAYPOINTS.length, []);
  const hasUncompletedPoints = useMemo(() => analysisQueue.some((item) => item.status !== 'completed'), [analysisQueue]);
  const isStreamComplete = useMemo(() => streamIndex >= RAW_DEMO_WAYPOINTS.length, [streamIndex]);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 2500);
  }, []);

  // Close template dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setShowTemplateDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Switch template
  const selectAndCloseDropdown = (tmpl: AgentTemplate) => {
    setActiveTemplateId(tmpl.id);
    setAnalysisQueue((prev) =>
      prev.map((item) => {
        if (item.status === 'queued') {
          return {
            ...item,
            templateId: tmpl.id,
            templateName: tmpl.name,
            diagnosticSummary: `等待启动 AI 研判 (将应用《${tmpl.name}》)`
          };
        }
        return item;
      })
    );
    setShowTemplateDropdown(false);
    showToast(`已将后续研判模版切换为【${tmpl.name}】`);
  };

  // Run simulated point analysis
  const executePointAnalysis = useCallback(
    (targetItem: AiQueueItem) => {
      const tmpl = AGENT_TEMPLATES.find((t) => t.id === targetItem.templateId) || AGENT_TEMPLATES[0];
      const isWarning = targetItem.id === 3 || targetItem.name.includes('消防');

      const scenario = getScenarioForTemplate(tmpl.id, tmpl.name, {
        waypointName: targetItem.name,
        pointCode: targetItem.code,
        alertLevel: isWarning ? 'warning' : 'normal'
      });

      const thinkingLogs = getThinkingLogsForTemplate(tmpl.id, tmpl.name, {
        waypointName: targetItem.name
      });

      const tags = isWarning
        ? ['#消防通道', '#违规堆物', '#占用宽度45cm', '#安全隐患']
        : targetItem.id === 1
        ? ['#充电桩正常', '#插座无发热', '#电压220V']
        : targetItem.id === 2
        ? ['#货架立柱完整', '#物料无倾倒', '#条码解析100%']
        : targetItem.id === 4
        ? ['#指针0.42MPa', '#红外最高38.2℃', '#接点正常']
        : targetItem.id === 5
        ? ['#甲烷0.02%', '#温湿度采样', '#环境受控']
        : targetItem.id === 6
        ? ['#电池组测温', '#均衡电压正常', '#防爆合规']
        : targetItem.id === 7
        ? ['#周界安防', '#围栏无破损', '#红外热成像受控']
        : ['#自动归位', '#充电对接正常', '#全线核验完毕'];

      const confidenceScore = isWarning ? 96.5 : targetItem.id === 1 ? 99.8 : 98.4;

      const diagnosticSummary = isWarning
        ? '通道右侧识别到违规堆放塑料箱，侵占通行宽度约 45cm，存在安全疏散隐患。'
        : scenario.result.headline;

      // Update point state to completed
      setAnalysisQueue((prev) =>
        prev.map((item) => {
          if (item.id === targetItem.id) {
            return {
              ...item,
              status: 'completed',
              alertLevel: isWarning ? 'warning' : 'normal',
              confidenceScore,
              diagnosticSummary,
              tags,
              result: scenario.result,
              trace: { nodes: scenario.nodes },
              thinkingLogs,
              currentThinkingLog: ''
            };
          }
          return item;
        })
      );
    },
    []
  );

  // Process queue worker
  const processAnalysisQueue = useCallback(() => {
    if (isAnalyzing) return;

    setAnalysisQueue((currentQueue) => {
      const nextTarget = currentQueue.find((q) => q.status === 'queued');
      if (!nextTarget) {
        return currentQueue;
      }

      setIsAnalyzing(true);
      setCurrentAnalyzingId(nextTarget.id);

      // Start analyzing transition
      if (analyzingTimerRef.current) clearTimeout(analyzingTimerRef.current);
      analyzingTimerRef.current = setTimeout(() => {
        executePointAnalysis(nextTarget);
        setIsAnalyzing(false);
        setCurrentAnalyzingId(null);
      }, 1400);

      return currentQueue.map((item) => {
        if (item.id === nextTarget.id) {
          return {
            ...item,
            status: 'analyzing',
            alertLevel: 'analyzing',
            diagnosticSummary: `AI 视觉推理引擎正在实时分析 ${item.code} (${item.name}) 现场抓拍的新素材...`
          };
        }
        return item;
      });
    });
  }, [isAnalyzing, executePointAnalysis]);

  // Push next point from demo list
  const pushNextPoint = useCallback(() => {
    setStreamIndex((currentIndex) => {
      if (currentIndex >= RAW_DEMO_WAYPOINTS.length) {
        if (streamTimerRef.current) {
          clearInterval(streamTimerRef.current);
          streamTimerRef.current = null;
        }
        return currentIndex;
      }

      const raw = RAW_DEMO_WAYPOINTS[currentIndex];
      const now = new Date();
      const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(
        now.getSeconds()
      ).padStart(2, '0')}`;

      const tmpl = AGENT_TEMPLATES.find((t) => t.id === activeTemplateId) || AGENT_TEMPLATES[0];

      const newItem: AiQueueItem = {
        id: raw.id,
        code: raw.code,
        name: raw.name,
        zone: raw.zone,
        captureTime: timeStr,
        status: 'queued',
        alertLevel: 'queued',
        confidenceScore: 0,
        templateId: tmpl.id,
        templateName: tmpl.name,
        tags: ['#排队中'],
        imageUrl: raw.imageUrl,
        timestamp: Date.now(),
        captures: [{ id: `${raw.code.toLowerCase()}-cap-1`, image: raw.imageUrl }],
        videos: [],
        audios: [],
        thinkingStep: 0,
        currentThinkingLog: '',
        diagnosticSummary: `已推入采样队列，等待执行研判 (将应用《${tmpl.name}》)`
      };

      setAnalysisQueue((prev) => [...prev, newItem]);
      return currentIndex + 1;
    });
  }, [activeTemplateId]);

  // Queue runner effect
  useEffect(() => {
    if (isQueueRunning) {
      processAnalysisQueue();
    }
  }, [isQueueRunning, analysisQueue, processAnalysisQueue]);

  // Start analysis queue
  const handleStartQueue = () => {
    if (streamIndex >= RAW_DEMO_WAYPOINTS.length && !hasUncompletedPoints) {
      setAnalysisQueue([]);
      setStreamIndex(0);
    }

    setIsQueueRunning(true);
    showToast('🚀 开始接入巡检数据流并执行 AI 研判...');

    if (analysisQueue.length === 0 && streamIndex === 0) {
      pushNextPoint();
    }

    if (streamTimerRef.current) clearInterval(streamTimerRef.current);
    streamTimerRef.current = setInterval(() => {
      setStreamIndex((currIdx) => {
        if (currIdx < RAW_DEMO_WAYPOINTS.length) {
          pushNextPoint();
          return currIdx;
        } else {
          if (streamTimerRef.current) {
            clearInterval(streamTimerRef.current);
            streamTimerRef.current = null;
          }
          return currIdx;
        }
      });
    }, 2800);
  };

  // Pause analysis queue
  const handlePauseQueue = () => {
    setIsQueueRunning(false);
    if (streamTimerRef.current) {
      clearInterval(streamTimerRef.current);
      streamTimerRef.current = null;
    }
    showToast('⏸ 已暂停 AI 巡检研判队列');
  };

  // Reset analysis queue
  const handleResetQueue = () => {
    setIsQueueRunning(false);
    setIsAnalyzing(false);
    setCurrentAnalyzingId(null);
    if (streamTimerRef.current) {
      clearInterval(streamTimerRef.current);
      streamTimerRef.current = null;
    }
    if (analyzingTimerRef.current) {
      clearTimeout(analyzingTimerRef.current);
      analyzingTimerRef.current = null;
    }
    setAnalysisQueue([]);
    setStreamIndex(0);
    showToast('🔄 已清空重置巡检研判队列');
  };

  // Trigger manual analysis on single point
  const triggerManualAnalysis = (item: AiQueueItem) => {
    const tmpl = AGENT_TEMPLATES.find((t) => t.id === activeTemplateId) || AGENT_TEMPLATES[0];
    setAnalysisQueue((prev) =>
      prev.map((q) => {
        if (q.id === item.id) {
          return {
            ...q,
            templateId: tmpl.id,
            templateName: tmpl.name,
            status: 'queued',
            alertLevel: 'queued',
            confidenceScore: 0,
            diagnosticSummary: `已加入排队队列，等待执行 (将应用《${tmpl.name}》)`,
            tags: ['#排队中']
          };
        }
        return q;
      })
    );

    showToast(`已将点位 #${item.id} 加入研判队列`);
    if (!isQueueRunning) {
      setIsQueueRunning(true);
    }
  };

  // Handle clicking on card or thumbnail
  const handleItemClick = (item: AiQueueItem) => {
    if (item.status === 'queued') {
      showToast(`点位 #${item.id} 待分析，可点击【立即研判】或顶部【开始执行分析】`);
      return;
    }
    if (item.status === 'analyzing') {
      showToast(`点位 #${item.id} 正在 AI 推理中，请稍候...`);
      return;
    }
    setSelectedDetailItem(item);
  };

  const getItemCardClass = (item: AiQueueItem) => {
    if (item.alertLevel === 'warning' || item.alertLevel === 'critical') {
      return 'bg-slate-900/90 border-amber-500/40 hover:border-amber-500/60 shadow-[0_4px_20px_rgba(245,158,11,0.12)]';
    }
    if (item.status === 'analyzing') {
      return 'bg-slate-900/90 border-blue-500/40 hover:border-blue-500/60 shadow-[0_4px_20px_rgba(59,130,246,0.15)]';
    }
    if (item.status === 'queued') {
      return 'bg-slate-900/40 border-slate-800/60 opacity-70 hover:opacity-95';
    }
    return 'bg-slate-900/70 border-slate-800 hover:border-slate-700';
  };

  return (
    <div className="flex flex-col h-full bg-[#101622] rounded-2xl overflow-hidden text-slate-200 font-sans antialiased select-none">
      {/* 1. TOP BAR (精简标题栏) */}
      <div className="px-5 py-2.5 bg-[#192233] border-b border-slate-700/70 flex items-center justify-between gap-3 shrink-0">
        {/* Title & Icon */}
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-lg bg-blue-500/15 text-blue-400 flex items-center justify-center border border-blue-500/30 shrink-0">
            <span className="material-icons-outlined text-base">psychology</span>
          </div>
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-bold text-white">AI 事件分析队列</h3>
            {totalQueueCount === 0 ? (
              <span className="text-xs text-slate-400 font-mono">（待接入采样数据）</span>
            ) : (
              <span className="text-xs text-slate-400 font-mono">
                （已接入 {totalQueueCount}/{totalDemoCount} · 完成 {completedCount}/{totalQueueCount} 点位）
              </span>
            )}
          </div>
        </div>

        {/* Close Button */}
        {onClose && (
          <button
            onClick={onClose}
            className="w-7 h-7 rounded-full hover:bg-slate-700 flex items-center justify-center text-slate-400 hover:text-white transition-colors cursor-pointer"
            title="关闭"
          >
            <span className="material-icons-outlined text-base">close</span>
          </button>
        )}
      </div>

      {/* 2. TOP ACTION & TEMPLATE SELECTOR BAR (模版切换与手动执行控制栏) */}
      <div className="px-5 py-2 bg-[#131b2a] border-b border-slate-700/60 shrink-0 flex items-center justify-between gap-3 text-xs relative z-30 flex-wrap">
        {/* Left: Template Selector */}
        <div className="flex items-center gap-2 min-w-0" ref={dropdownRef}>
          <span className="text-slate-400 font-medium shrink-0 flex items-center gap-1">
            <span className="material-icons-outlined text-xs text-blue-400">tune</span>
            <span>分析模版:</span>
          </span>

          {/* Template Dropdown Button & Popover */}
          <div className="relative">
            <button
              onClick={() => setShowTemplateDropdown(!showTemplateDropdown)}
              className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700/80 text-white text-xs font-medium transition-all flex items-center gap-1.5 cursor-pointer shadow-xs active:scale-95"
            >
              <span className="material-icons-outlined text-xs text-blue-400">{activeTemplate.icon}</span>
              <span className="font-bold text-blue-300 truncate max-w-[200px]">{activeTemplate.name}</span>
              <span
                className={`material-icons-outlined text-xs text-slate-400 transition-transform duration-200 ${
                  showTemplateDropdown ? 'rotate-180' : ''
                }`}
              >
                expand_more
              </span>
            </button>

            {/* Template Dropdown List */}
            {showTemplateDropdown && (
              <div className="absolute left-0 top-full mt-1.5 w-80 bg-[#192233] border border-slate-700 rounded-xl shadow-2xl z-50 p-1.5 space-y-1 animate-fade-in backdrop-blur-md">
                <div className="px-2.5 py-1.5 text-[11px] font-bold text-slate-400 border-b border-slate-700/60 flex items-center justify-between">
                  <span>选择 AI 分析模版 (共 {AGENT_TEMPLATES.length} 套)</span>
                  <span className="text-[10px] text-slate-500">用于未研判点位</span>
                </div>
                <div className="max-h-60 overflow-y-auto custom-scrollbar space-y-1 pr-0.5">
                  {AGENT_TEMPLATES.map((tmpl) => {
                    const isSelected = activeTemplateId === tmpl.id;
                    return (
                      <div
                        key={tmpl.id}
                        onClick={() => selectAndCloseDropdown(tmpl)}
                        className={`p-2 rounded-lg transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                          isSelected
                            ? 'bg-blue-600/20 border border-blue-500/40 text-white'
                            : 'hover:bg-slate-800/80 text-slate-300'
                        }`}
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <span
                            className={`material-icons-outlined text-sm shrink-0 ${
                              isSelected ? 'text-blue-400' : 'text-slate-400'
                            }`}
                          >
                            {tmpl.icon}
                          </span>
                          <div className="flex flex-col min-w-0">
                            <span className={`text-xs font-medium truncate ${isSelected ? 'text-blue-300 font-bold' : ''}`}>
                              {tmpl.name}
                            </span>
                            <span className="text-[10px] text-slate-400 line-clamp-1">{tmpl.description}</span>
                          </div>
                        </div>
                        {isSelected && <span className="material-icons-outlined text-sm text-blue-400 shrink-0">check</span>}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right: Queue Run / Pause / Reset Controls */}
        <div className="flex items-center gap-2 shrink-0">
          {isQueueRunning ? (
            <>
              <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-blue-500/10 border border-blue-500/30 text-blue-400 text-xs font-medium animate-pulse">
                <span className="material-icons-outlined text-xs animate-spin text-blue-400">sync</span>
                <span>AI 正在逐点研判中 ({totalQueueCount}/{totalDemoCount})...</span>
              </div>
              <button
                onClick={handlePauseQueue}
                className="px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold transition-all shadow-md shadow-amber-500/20 flex items-center gap-1 cursor-pointer active:scale-95"
                title="暂停队列自动执行"
              >
                <span className="material-icons-outlined text-xs">pause</span>
                <span>暂停分析</span>
              </button>
            </>
          ) : (
            <>
              {totalQueueCount > 0 && (
                <button
                  onClick={handleResetQueue}
                  className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 hover:text-white text-xs font-medium transition-colors flex items-center gap-1 cursor-pointer active:scale-95"
                  title="清空重置所有研判数据"
                >
                  <span className="material-icons-outlined text-xs text-slate-400">refresh</span>
                  <span>重置</span>
                </button>
              )}

              {totalQueueCount === 0 || !isStreamComplete || hasUncompletedPoints ? (
                <button
                  onClick={handleStartQueue}
                  className="px-3 py-1.5 rounded-lg bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white text-xs font-bold transition-all shadow-md shadow-blue-500/25 flex items-center gap-1.5 cursor-pointer active:scale-95"
                >
                  <span className="material-icons-outlined text-sm">play_arrow</span>
                  <span>{totalQueueCount > 0 ? '继续执行研判' : '开始执行分析'}</span>
                </button>
              ) : (
                <button
                  onClick={handleStartQueue}
                  className="px-3 py-1.5 rounded-lg bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white text-xs font-bold transition-all shadow-md shadow-blue-500/25 flex items-center gap-1.5 cursor-pointer active:scale-95"
                >
                  <span className="material-icons-outlined text-sm">restart_alt</span>
                  <span>重新全部研判</span>
                </button>
              )}
            </>
          )}
        </div>
      </div>

      {/* 3. QUEUE STREAM LIST */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3 min-h-0 relative z-10 custom-scrollbar bg-[#0d131f]">
        {/* Empty State Welcome Card */}
        {analysisQueue.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full min-h-[340px] text-center space-y-4 p-6 animate-fade-in">
            <div className="w-16 h-16 rounded-2xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400 shadow-xl shadow-blue-500/10">
              <span className="material-icons-outlined text-3xl">psychology</span>
            </div>
            <div className="space-y-1.5 max-w-md">
              <h4 className="text-base font-bold text-white">AI 巡检研判队列就绪</h4>
              <p className="text-xs text-slate-400 leading-relaxed">
                点击下方或右上角【开始执行分析】按钮，系统将动态接入现场点位素材并使用当前选定模版《{activeTemplate.name}》按序进行多模态深度研判。
              </p>
            </div>
            <button
              onClick={handleStartQueue}
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white text-xs font-bold transition-all shadow-lg shadow-blue-500/30 flex items-center gap-2 cursor-pointer active:scale-95"
            >
              <span className="material-icons-outlined text-base">play_arrow</span>
              <span>开始执行分析</span>
            </button>
          </div>
        ) : (
          analysisQueue.map((item) => {
            const isCompleted = item.status === 'completed';
            const isAnalyzingItem = item.status === 'analyzing';
            const isQueued = item.status === 'queued';
            const isWarning = item.alertLevel === 'warning' || item.alertLevel === 'critical';

            return (
              <div
                key={item.id}
                className={`group relative rounded-xl border transition-all duration-200 overflow-hidden flex flex-col sm:flex-row gap-3.5 p-3.5 animate-fade-in ${getItemCardClass(
                  item
                )}`}
              >
                {/* Left Image Thumbnail Container */}
                <div
                  onClick={() => handleItemClick(item)}
                  className="relative w-full sm:w-40 h-28 rounded-lg overflow-hidden shrink-0 bg-slate-950 border border-slate-700 cursor-pointer group-hover:opacity-90 transition-opacity"
                >
                  <img
                    src={item.imageUrl}
                    alt={item.name}
                    className={`w-full h-full object-cover transition-all duration-200 ${
                      isQueued ? 'grayscale opacity-35' : 'opacity-90 group-hover:opacity-100'
                    }`}
                    onError={(e) => {
                      (e.target as HTMLImageElement).src =
                        'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=800&q=80';
                    }}
                  />

                  {/* Analyzing Overlay on Image */}
                  {isAnalyzingItem && (
                    <div className="absolute inset-0 bg-slate-950/85 flex flex-col items-center justify-center gap-1 p-2 text-center pointer-events-none">
                      <span className="material-icons-outlined text-blue-400 text-xl animate-spin">sync</span>
                      <span className="text-xs text-blue-300 font-medium">AI 深度研判中...</span>
                    </div>
                  )}

                  {/* Hover Overlay on Image */}
                  {!isAnalyzingItem && (
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center pointer-events-none">
                      <span className="text-xs text-white bg-slate-900/90 px-2.5 py-1 rounded-md font-medium flex items-center gap-1 border border-slate-700 shadow-sm">
                        <span className="material-icons-outlined text-xs">
                          {isQueued ? 'hourglass_empty' : 'analytics'}
                        </span>
                        <span>{isQueued ? '待分析' : '查看报告'}</span>
                      </span>
                    </div>
                  )}

                  {/* Point Code Pill */}
                  <div className="absolute bottom-1.5 left-1.5 px-1.5 py-0.5 rounded bg-slate-900/90 text-xs text-slate-300 font-bold border border-slate-700 pointer-events-none">
                    {item.code || `P0${item.id}`}
                  </div>
                </div>

                {/* Middle & Right Info Content */}
                <div className="flex-1 min-w-0 flex flex-col justify-between space-y-2">
                  {/* Point Title, Zone & Template Tag Row */}
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h4 className="text-sm font-bold text-white flex items-center gap-1.5">
                        <span>
                          #{item.id} {item.name}
                        </span>
                      </h4>

                      <span className="px-2 py-0.5 rounded bg-slate-800 text-xs text-slate-300 border border-slate-700">
                        {item.zone}
                      </span>

                      {/* Template Tag */}
                      <span
                        className={`px-2 py-0.5 rounded text-xs border flex items-center gap-1 ${
                          isCompleted
                            ? 'bg-slate-800 text-slate-300 border-slate-700'
                            : isAnalyzingItem
                            ? 'bg-blue-950/40 text-blue-300 border-blue-500/40'
                            : 'bg-slate-800/60 text-slate-400 border-slate-700/60'
                        }`}
                      >
                        <span className="material-icons-outlined text-xs text-blue-400">tune</span>
                        <span>{item.templateName || activeTemplate.name}</span>
                      </span>
                    </div>

                    <span className="text-slate-400 text-xs font-mono">{item.captureTime}</span>
                  </div>

                  {/* Diagnostic Summary Message Card */}
                  <div className="p-2.5 rounded-lg bg-slate-900/80 border border-slate-800 text-xs">
                    {isAnalyzingItem ? (
                      <div className="flex items-center gap-2 text-xs py-0.5">
                        <span className="material-icons-outlined text-sm text-blue-400 animate-spin">sync</span>
                        <span className="text-blue-300 font-medium">AI 正在深度研判分析中，请稍候...</span>
                      </div>
                    ) : (
                      <p className="text-slate-300 leading-relaxed">{item.diagnosticSummary}</p>
                    )}
                  </div>

                  {/* Bottom Tags & Status Indicator Pill & Action Buttons */}
                  <div className="flex items-center justify-between gap-2 flex-wrap pt-0.5">
                    {/* Tags */}
                    <div className="flex items-center gap-1.5 flex-wrap">
                      {isCompleted &&
                        item.tags.map((tag, tIdx) => (
                          <span
                            key={tIdx}
                            className="text-xs px-2 py-0.5 rounded bg-slate-800/80 text-slate-400 border border-slate-700/60"
                          >
                            {tag}
                          </span>
                        ))}
                      {isAnalyzingItem && (
                        <span className="text-xs px-2 py-0.5 rounded bg-blue-950/40 text-blue-400 border border-blue-500/30 flex items-center gap-1">
                          <span className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-pulse" />
                          <span>模型推理中</span>
                        </span>
                      )}
                      {isQueued && (
                        <span className="text-xs px-2 py-0.5 rounded bg-slate-800/60 text-slate-400 border border-slate-700/60 flex items-center gap-1">
                          <span className="w-1.5 h-1.5 rounded-full bg-slate-500" />
                          <span>待研判</span>
                        </span>
                      )}
                    </div>

                    {/* Status Pill & Action Buttons */}
                    <div className="flex items-center gap-2">
                      {/* Status Pill */}
                      {isWarning ? (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/30 text-xs font-bold">
                          <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                          <span>发现隐患 ({item.confidenceScore}%)</span>
                        </span>
                      ) : isAnalyzingItem ? (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-blue-500/10 text-blue-400 border border-blue-500/30 text-xs font-bold">
                          <span className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-pulse" />
                          <span>分析中</span>
                        </span>
                      ) : isCompleted ? (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 text-xs font-medium">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                          <span>正常 ({item.confidenceScore}%)</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-slate-800 text-slate-400 border border-slate-700 text-xs">
                          <span className="w-1.5 h-1.5 rounded-full bg-slate-500" />
                          <span>排队中</span>
                        </span>
                      )}

                      {/* Trigger / Re-analyze Button */}
                      {!isAnalyzingItem && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            triggerManualAnalysis(item);
                          }}
                          className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium transition-colors flex items-center gap-1 border border-slate-700 active:scale-95 cursor-pointer"
                          title={
                            isCompleted
                              ? `使用当前模版【${activeTemplate.name}】重新研判`
                              : '加入研判队列'
                          }
                        >
                          <span className="material-icons-outlined text-xs text-slate-400">bolt</span>
                          <span>{isCompleted ? '重新研判' : isQueued ? '优先分析' : '立即研判'}</span>
                        </button>
                      )}

                      {/* View Report Button */}
                      {isCompleted && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleItemClick(item);
                          }}
                          className="px-2.5 py-1 rounded bg-blue-600 hover:bg-blue-500 text-white text-xs font-medium transition-colors flex items-center gap-1 active:scale-95 cursor-pointer"
                        >
                          <span className="material-icons-outlined text-xs">analytics</span>
                          <span>查看报告</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* 4. AI ANALYSIS DETAIL MODAL (完整研判大报告弹窗) */}
      {selectedDetailItem && (
        <AnalysisHistoryDetailModal item={selectedDetailItem} onClose={() => setSelectedDetailItem(null)} />
      )}

      {/* 5. TOAST NOTIFICATION */}
      {toastMessage && (
        <div className="fixed top-16 right-6 z-[10001] bg-slate-900 text-slate-200 px-4 py-2 rounded-lg shadow-xl border border-slate-700 flex items-center gap-2 animate-fade-in text-xs font-sans">
          <span className="material-icons-outlined text-blue-400 text-sm">check_circle</span>
          <span className="font-medium">{toastMessage}</span>
        </div>
      )}
    </div>
  );
};

export default AiAnalysisQueue;
