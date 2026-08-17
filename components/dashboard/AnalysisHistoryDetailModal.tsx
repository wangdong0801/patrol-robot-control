import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  getScenarioForTemplate,
  getCategoryIcon,
  getCategoryTypeLabel,
  getCategoryName,
  AgentTemplateNode,
  ScenarioResult
} from '../../config/aiTemplates';

export interface AnalysisDetailItem {
  id: number;
  code?: string;
  name: string;
  zone?: string;
  captureTime?: string;
  imageUrl?: string;
  timestamp?: number | string;
  status: 'completed' | 'analyzing' | 'queued';
  alertLevel: 'normal' | 'warning' | 'critical' | 'analyzing' | 'queued';
  confidenceScore?: number;
  templateId?: string;
  templateName?: string;
  diagnosticSummary?: string;
  tags?: string[];
  thinkingLogs?: string[];
  currentThinkingLog?: string;
  captures?: Array<{ id: string; image: string }>;
  videos?: Array<{ id: string; url: string }>;
  audios?: Array<{ id: string; url: string }>;
  trace?: {
    nodes: AgentTemplateNode[];
  };
  result?: ScenarioResult;
}

interface AnalysisHistoryDetailModalProps {
  item: AnalysisDetailItem;
  onClose: () => void;
}

const riskBadgeStyles: Record<string, string> = {
  高: 'bg-red-500 text-white shadow-md shadow-red-500/40 border-red-400/50',
  中: 'bg-amber-500 text-white shadow-md shadow-amber-500/40 border-amber-400/50',
  低: 'bg-emerald-500 text-white shadow-md shadow-emerald-500/40 border-emerald-400/50'
};

export const AnalysisHistoryDetailModal: React.FC<AnalysisHistoryDetailModalProps> = ({ item, onClose }) => {
  const [isThoughtExpanded, setIsThoughtExpanded] = useState<boolean>(false);
  const [previewImageSrc, setPreviewImageSrc] = useState<string | null>(null);
  const [previewImageIdx, setPreviewImageIdx] = useState<number>(0);

  // Animation stages & trace steps
  const [isAnimating, setIsAnimating] = useState<boolean>(true);
  const [animStage, setAnimStage] = useState<number>(0); // 0: Assets -> 1: Thoughts -> 2: Trace Nodes -> 3: Final Report
  const [activeNodeIndex, setActiveNodeIndex] = useState<number>(-1);
  const [completedNodesCount, setCompletedNodesCount] = useState<number>(0);

  // Typewriter outputs
  const [typedHeadline, setTypedHeadline] = useState<string>('');
  const [typedSummary, setTypedSummary] = useState<string>('');
  const [typedRecommendations, setTypedRecommendations] = useState<string[]>([]);
  const [showMatchedResources, setShowMatchedResources] = useState<boolean>(false);
  const [isTypingFinished, setIsTypingFinished] = useState<boolean>(false);

  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const typingIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // Compute effective trace nodes with fallbacks
  const effectiveTraceNodes = useMemo<AgentTemplateNode[]>(() => {
    if (item?.trace?.nodes && item.trace.nodes.length > 0) {
      return item.trace.nodes.map((n, idx) => ({
        ...n,
        nodeName: n.nodeName || (idx === 0 ? '标准样本库加载' : idx === 1 ? '多维视觉认知算子' : '专家决策智能体'),
        role: n.role || (idx === 0 ? '执行图像特征库匹配' : idx === 1 ? '执行专业认知研判' : '汇总分析并输出结论'),
        resourceType: n.resourceType || (idx === 0 ? 'imageLibrary' : idx === 1 ? 'tool' : 'agent'),
        resourceName:
          n.resourceName ||
          (idx === 0
            ? '通道安全与物理隐患图谱样本库'
            : idx === 1
            ? '多维危险源定界与定位'
            : '安全督导高级专家 Agent'),
        summary: n.summary || '完成当前节点规程核验。'
      }));
    }

    const scenario = getScenarioForTemplate(item?.templateId, item?.templateName, {
      waypointName: item?.name,
      pointCode: item?.code,
      alertLevel: item?.alertLevel
    });
    return scenario?.nodes || [];
  }, [item]);

  // Compute effective result
  const effectiveResult = useMemo<ScenarioResult>(() => {
    if (item?.result) return item.result;
    const scenario = getScenarioForTemplate(item?.templateId, item?.templateName, {
      waypointName: item?.name,
      pointCode: item?.code,
      alertLevel: item?.alertLevel
    });
    return scenario.result;
  }, [item]);

  // Compute effective captures / assets
  const effectiveCaptures = useMemo(() => {
    if (item?.captures && item.captures.length > 0) return item.captures;
    return [{ id: `${item?.code?.toLowerCase() || 'p01'}-cap-1`, image: item?.imageUrl || '' }];
  }, [item]);

  // Format date helper
  const formatDate = (timestamp?: number | string) => {
    if (!timestamp) return '2026-08-17 14:00:12';
    const date = typeof timestamp === 'number' ? new Date(timestamp) : new Date(timestamp);
    if (isNaN(date.getTime())) return String(timestamp);
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(
      2,
      '0'
    )} ${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}:${String(
      date.getSeconds()
    ).padStart(2, '0')}`;
  };

  // Start typewriter effect for final report
  const startTypingReport = () => {
    if (typingIntervalRef.current) clearInterval(typingIntervalRef.current);
    setTypedHeadline('');
    setTypedSummary('');
    setTypedRecommendations([]);
    setShowMatchedResources(false);
    setIsTypingFinished(false);

    const headlineStr = effectiveResult?.headline || '研判分析报告结论';
    const summaryStr = effectiveResult?.summary || '';
    const recs = effectiveResult?.recommendations || [];

    let stage: 'headline' | 'summary' | 'resources' | 'recs' = 'headline';
    let hIdx = 0;
    let sIdx = 0;
    let recItemIdx = 0;
    let recCharIdx = 0;
    const currentRecsArr: string[] = [];

    typingIntervalRef.current = setInterval(() => {
      if (stage === 'headline') {
        if (hIdx < headlineStr.length) {
          hIdx++;
          setTypedHeadline(headlineStr.slice(0, hIdx));
        } else {
          stage = 'summary';
        }
      } else if (stage === 'summary') {
        if (sIdx < summaryStr.length) {
          sIdx += 2;
          setTypedSummary(summaryStr.slice(0, Math.min(sIdx, summaryStr.length)));
        } else {
          setTypedSummary(summaryStr);
          stage = 'resources';
          setShowMatchedResources(true);
        }
      } else if (stage === 'resources') {
        stage = 'recs';
      } else if (stage === 'recs') {
        if (recs.length === 0) {
          setIsTypingFinished(true);
          setIsAnimating(false);
          if (typingIntervalRef.current) clearInterval(typingIntervalRef.current);
          return;
        }

        if (currentRecsArr.length <= recItemIdx) {
          currentRecsArr.push('');
        }

        const currentRecStr = recs[recItemIdx];
        if (recCharIdx < currentRecStr.length) {
          recCharIdx += 2;
          currentRecsArr[recItemIdx] = currentRecStr.slice(0, Math.min(recCharIdx, currentRecStr.length));
          setTypedRecommendations([...currentRecsArr]);
        } else {
          currentRecsArr[recItemIdx] = currentRecStr;
          setTypedRecommendations([...currentRecsArr]);
          recItemIdx++;
          recCharIdx = 0;

          if (recItemIdx >= recs.length) {
            setIsTypingFinished(true);
            setIsAnimating(false);
            if (typingIntervalRef.current) clearInterval(typingIntervalRef.current);
          }
        }
      }
    }, 25);
  };

  // Run initial sequence animation
  const startPlayback = () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    if (typingIntervalRef.current) clearInterval(typingIntervalRef.current);

    setIsAnimating(true);
    setAnimStage(0);
    setActiveNodeIndex(-1);
    setCompletedNodesCount(0);

    setTypedHeadline('');
    setTypedSummary('');
    setTypedRecommendations([]);
    setShowMatchedResources(false);
    setIsTypingFinished(false);

    const totalNodes = effectiveTraceNodes.length;

    // Stage 0 -> Stage 1 (200ms)
    timerRef.current = setTimeout(() => {
      setAnimStage(1);

      // Stage 1 -> Stage 2 (350ms)
      timerRef.current = setTimeout(() => {
        setAnimStage(2);

        let currentNode = 0;
        const processNextNode = () => {
          if (currentNode < totalNodes) {
            setActiveNodeIndex(currentNode);

            timerRef.current = setTimeout(() => {
              setCompletedNodesCount(currentNode + 1);
              currentNode++;
              if (currentNode < totalNodes) {
                processNextNode();
              } else {
                setActiveNodeIndex(-1);
                timerRef.current = setTimeout(() => {
                  setAnimStage(3);
                  startTypingReport();
                }, 200);
              }
            }, 400);
          } else {
            setActiveNodeIndex(-1);
            setAnimStage(3);
            startTypingReport();
          }
        };

        processNextNode();
      }, 350);
    }, 200);
  };

  useEffect(() => {
    startPlayback();
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
      if (typingIntervalRef.current) clearInterval(typingIntervalRef.current);
    };
  }, [item]);

  const openImagePreview = (src: string, idx: number) => {
    setPreviewImageSrc(src);
    setPreviewImageIdx(idx);
  };

  const getGridColsClass = (count: number) => {
    if (!count || count <= 1) return 'grid-cols-1';
    if (count === 2) return 'grid-cols-1 sm:grid-cols-2';
    if (count === 3) return 'grid-cols-1 sm:grid-cols-3';
    return 'grid-cols-2 sm:grid-cols-4';
  };

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-2 sm:p-4 md:p-6 overflow-hidden">
      {/* Enhanced Backdrop: Radial Gradient + Deep Blur */}
      <div className="absolute inset-0 bg-slate-950/75 backdrop-blur-xl animate-fade-in" onClick={onClose}>
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0%,rgba(2,6,23,0.85)_100%)]" />
      </div>

      {/* Modal Main Container: 3D Glassmorphism + Border Glow */}
      <div className="relative w-full max-w-5xl h-[82vh] max-h-[85vh] flex flex-col min-h-0 animate-fade-in group z-10 font-sans">
        {/* Dynamic Glow Border */}
        <div className="absolute -inset-[1px] bg-gradient-to-r from-blue-500/20 via-purple-500/20 to-blue-500/20 rounded-2xl opacity-50 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />

        {/* Core Container */}
        <div className="relative flex-1 min-h-0 flex flex-col bg-[#111827] rounded-2xl border border-slate-800 shadow-[0_24px_96px_-16px_rgba(0,0,0,0.6)] overflow-hidden text-slate-200">
          {/* Background Grid Accent */}
          <div className="absolute inset-0 pointer-events-none overflow-hidden">
            <div
              className="absolute inset-0 opacity-[0.12]"
              style={{
                backgroundImage: 'radial-gradient(circle, currentColor 1px, transparent 1px)',
                backgroundSize: '24px 24px'
              }}
            />
            <div className="absolute -top-1/4 -left-1/4 w-1/2 h-1/2 bg-blue-500/10 blur-[120px] rounded-full animate-pulse" />
            <div
              className="absolute -bottom-1/4 -right-1/4 w-1/2 h-1/2 bg-purple-500/10 blur-[120px] rounded-full animate-pulse"
              style={{ animationDelay: '2s' }}
            />
          </div>

          {/* Header */}
          <header className="relative px-5 py-3 flex items-center justify-between border-b border-slate-800 bg-[#161f30] shrink-0 z-10">
            <div className="flex items-center gap-3">
              <div className="relative">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center text-white shadow-md shadow-blue-500/30">
                  <span className="material-icons-outlined text-xl">{getCategoryIcon(item.templateId)}</span>
                </div>
                {/* Status Beacon */}
                <div className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-500 border-2 border-slate-900 shadow-sm">
                  <div className="absolute inset-0 rounded-full animate-ping bg-emerald-500 opacity-40" />
                </div>
              </div>

              {/* Title & Scene Badge */}
              <div className="flex items-center gap-2.5 min-w-0">
                <h2 className="text-base font-bold text-white truncate">
                  {getCategoryTypeLabel(item.templateId)}
                </h2>
                <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-slate-800/80 border border-slate-700/60 text-xs min-w-0 max-w-[280px] sm:max-w-[380px] shadow-xs">
                  <span className="text-[11px] font-semibold text-blue-400 shrink-0">场景</span>
                  <span className="w-px h-2.5 bg-slate-700/80 shrink-0" />
                  <span className="truncate font-medium text-slate-300">
                    {item.templateName || getCategoryName(item.templateId)}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {isAnimating && (
                <div className="flex items-center gap-2">
                  <div className="px-2.5 py-1 rounded-lg bg-purple-500/10 border border-purple-500/20 text-purple-300 text-xs font-mono font-medium flex items-center gap-1.5 animate-pulse">
                    <span className="material-icons-outlined text-xs animate-spin">sync</span>
                    <span>研判流向推演中...</span>
                  </div>
                </div>
              )}

              <button
                onClick={onClose}
                className="w-8 h-8 rounded-lg bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-700 transition-all flex items-center justify-center group/close"
                title="关闭"
              >
                <span className="material-icons-outlined text-lg group-hover/close:rotate-90 transition-transform duration-300">
                  close
                </span>
              </button>
            </div>
          </header>

          {/* Main Content: 12-Column Grid Layout */}
          <div className="flex-1 min-h-0 p-3.5 bg-[#111827] relative overflow-hidden">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 h-full min-h-0">
              {/* Left Column (7 cols): Assets + Deep Thoughts + Agent Execution Trace */}
              <div className="lg:col-span-7 flex flex-col gap-3 min-h-0 overflow-y-auto custom-scrollbar pr-1">
                {/* 1. Evidence Collection Assets */}
                <section
                  className={`bg-[#151d30] rounded-xl border border-slate-800/80 p-3 shadow-sm shrink-0 transition-all duration-500 ${
                    animStage >= 0 ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2 pointer-events-none'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-lg bg-blue-500/10 text-blue-500 flex items-center justify-center border border-blue-500/20 shadow-sm">
                        <span className="material-icons-outlined text-base">perm_media</span>
                      </div>
                      <div>
                        <h4 className="text-xs font-bold text-white">采集证据素材库</h4>
                        <p className="text-[10px] text-slate-400 font-mono">EVIDENCE COLLECTION & ASSETS</p>
                      </div>
                    </div>
                    <span className="px-2 py-0.5 rounded bg-slate-800 text-xs text-slate-400 font-mono border border-slate-700">
                      {(effectiveCaptures.length || 0) + (item.videos?.length || 0) + (item.audios?.length || 0)} 项就绪
                    </span>
                  </div>

                  {/* Asset Grid */}
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {/* Photos */}
                    {effectiveCaptures.map((cap, idx) => (
                      <div
                        key={cap.id || idx}
                        onClick={() => openImagePreview(cap.image, idx)}
                        className="group relative aspect-[16/9] max-h-20 rounded-lg overflow-hidden bg-slate-900 border border-slate-800/80 shadow-sm hover:shadow-blue-500/10 hover:border-blue-500/50 transition-all cursor-pointer"
                      >
                        <img
                          src={cap.image}
                          alt="证据照片"
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          onError={(e) => {
                            (e.target as HTMLImageElement).src =
                              'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=800&q=80';
                          }}
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-1.5">
                          <button className="w-full py-1 rounded bg-white/15 backdrop-blur-md border border-white/20 text-white text-xs font-medium hover:bg-white/25 transition-colors">
                            查看高清证据
                          </button>
                        </div>
                        <div className="absolute top-1 left-1 px-1.5 py-0.5 rounded bg-slate-900/80 backdrop-blur-md text-[10px] text-white font-mono uppercase border border-white/10">
                          IMG_{idx + 1}
                        </div>
                      </div>
                    ))}

                    {/* Videos */}
                    {item.videos?.map((vid, idx) => (
                      <div
                        key={vid.id || idx}
                        className="relative group aspect-[16/9] max-h-20 rounded-lg overflow-hidden bg-slate-950 border border-slate-800 shadow-sm hover:border-blue-500/50 transition-all"
                      >
                        <video src={vid.url} className="w-full h-full object-cover opacity-60 group-hover:opacity-100 transition-opacity" />
                        <div className="absolute inset-0 flex items-center justify-center">
                          <div className="w-7 h-7 rounded-full bg-blue-600/90 backdrop-blur-md flex items-center justify-center text-white shadow group-hover:scale-110 transition-transform">
                            <span className="material-icons-outlined text-sm">play_arrow</span>
                          </div>
                        </div>
                        <div className="absolute top-1 left-1 px-1.5 py-0.5 rounded bg-black/70 backdrop-blur-md text-[10px] text-white font-mono uppercase border border-white/10">
                          VID_{idx + 1}
                        </div>
                      </div>
                    ))}

                    {/* Audios */}
                    {item.audios?.map((aud, idx) => (
                      <div
                        key={aud.id || idx}
                        className="group relative aspect-[16/9] max-h-20 rounded-lg bg-slate-900/40 border border-dashed border-slate-700 flex flex-col items-center justify-center gap-1 hover:bg-pink-500/5 hover:border-pink-500/30 transition-all"
                      >
                        <div className="w-7 h-7 rounded-lg bg-pink-500/10 text-pink-500 flex items-center justify-center border border-pink-500/20 group-hover:rotate-12 transition-transform">
                          <span className="material-icons-outlined text-base">mic</span>
                        </div>
                        <span className="text-[10px] font-mono text-slate-400 uppercase">Audio_{idx + 1}</span>
                      </div>
                    ))}
                  </div>
                </section>

                {/* 2. Deep Reasoning Thought Process (Accordion) */}
                <section
                  className={`bg-[#151d30] rounded-xl border border-slate-800/80 shadow-sm overflow-hidden shrink-0 transition-all duration-500 ${
                    animStage >= 1 ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2 pointer-events-none'
                  }`}
                >
                  <button
                    onClick={() => setIsThoughtExpanded(!isThoughtExpanded)}
                    className="w-full flex items-center justify-between px-3 py-2 bg-white/5 hover:bg-white/10 transition-colors cursor-pointer"
                  >
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-lg bg-blue-500/10 text-blue-500 flex items-center justify-center border border-blue-500/20">
                        <span className="material-icons-outlined text-base animate-pulse">psychology</span>
                      </div>
                      <div className="text-left">
                        <h4 className="text-xs font-bold text-slate-100">智能深度思考 (Deep Reasoning)</h4>
                        <p className="text-[10px] text-slate-400 font-mono">COGNITIVE PROCESS</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-mono text-blue-400 font-semibold animate-pulse">
                        THINKING COMPLETED
                      </span>
                      <span
                        className={`material-icons-outlined text-slate-400 text-base transition-transform duration-300 ${
                          isThoughtExpanded ? 'rotate-180' : ''
                        }`}
                      >
                        expand_more
                      </span>
                    </div>
                  </button>

                  {isThoughtExpanded && (
                    <div className="p-3 pt-1.5 border-t border-slate-800/60">
                      <div className="relative space-y-2 max-h-48 overflow-y-auto custom-scrollbar pr-1 mt-1 bg-slate-950/60 p-2.5 rounded-lg border border-slate-800/80">
                        {(item.thinkingLogs && item.thinkingLogs.length > 0
                          ? item.thinkingLogs
                          : [
                              `正在读取 [${item.name}] 现场多模态图像及传感器数据...`,
                              '执行专业认知技能与标准知识图谱库比对...',
                              '调用工业安全决策专家智能体进行深度因果会商...',
                              '综合研判：自动定界缺陷边界与特征指标，生成处置指引报告。'
                            ]
                        ).map((log, idx) => (
                          <div
                            key={idx}
                            className="relative text-xs leading-relaxed text-blue-200/90 font-mono flex items-start gap-2"
                          >
                            <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-blue-500 shrink-0 shadow-[0_0_6px_rgba(59,130,246,0.6)]" />
                            <p className="text-xs leading-relaxed whitespace-pre-wrap">{log}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </section>

                {/* 3. Agent Execution Trace Pipeline */}
                <section
                  className={`bg-[#151d30] rounded-xl border border-slate-800/80 p-2.5 shadow-sm flex-1 flex flex-col justify-between min-h-[190px] transition-all duration-500 ${
                    animStage >= 2 ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2 pointer-events-none'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2 border-b border-slate-800/60 pb-1.5 shrink-0">
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 rounded-lg bg-purple-500/10 text-purple-500 flex items-center justify-center border border-purple-500/20">
                        <span className="material-icons-outlined text-sm">account_tree</span>
                      </div>
                      <div>
                        <h4 className="text-xs font-bold text-white">智能体执行链路 (Execution Trace)</h4>
                        <p className="text-[10px] text-slate-400 font-mono">
                          PIPELINE FLOW · {effectiveTraceNodes.length} STEPS EXECUTED
                        </p>
                      </div>
                    </div>
                    <span className="px-2 py-0.5 rounded-full bg-purple-500/10 text-purple-400 text-[10px] font-mono border border-purple-500/20 font-medium flex items-center gap-1">
                      <span className={`w-1.5 h-1.5 rounded-full bg-purple-500 ${isAnimating ? 'animate-ping' : 'animate-pulse'}`} />
                      <span>{isAnimating ? '推演流转中' : '全流程已流转'}</span>
                    </span>
                  </div>

                  {/* Horizontal Trace Steps */}
                  <div className={`grid gap-3 relative flex-1 min-h-0 items-stretch ${getGridColsClass(effectiveTraceNodes.length)}`}>
                    {effectiveTraceNodes.map((node, idx) => {
                      const isCompleted = idx < completedNodesCount;
                      const isActive = idx === activeNodeIndex;

                      return (
                        <div
                          key={node.id || idx}
                          className={`relative flex flex-col justify-between p-2.5 rounded-lg border transition-all duration-300 group h-full min-h-0 ${
                            isCompleted
                              ? 'bg-[#1b263e]/90 border-slate-800 opacity-100 scale-100 shadow-xs'
                              : isActive
                              ? 'bg-purple-950/40 border-purple-500 shadow-lg shadow-purple-500/20 scale-[1.02] ring-2 ring-purple-500/40'
                              : 'bg-slate-900/40 border-dashed border-slate-800/60 opacity-40 scale-[0.98]'
                          }`}
                          style={{ zIndex: isActive ? 40 : effectiveTraceNodes.length - idx + 10 }}
                        >
                          {/* Step Header */}
                          <div className="flex flex-col gap-1.5 shrink-0 pb-1.5 border-b border-slate-800/60">
                            <div className="flex items-center justify-between gap-1">
                              <div className="flex items-center gap-1.5 min-w-0">
                                <span
                                  className={`w-4 h-4 rounded-full text-white flex items-center justify-center text-[10px] font-bold font-mono shrink-0 shadow-xs transition-colors ${
                                    isActive || isCompleted ? 'bg-purple-600' : 'bg-slate-500/60'
                                  }`}
                                >
                                  {idx + 1}
                                </span>
                                <h5 className="text-xs font-bold text-slate-100 truncate">{node.nodeName}</h5>
                              </div>

                              {isCompleted ? (
                                <span className="text-emerald-400 text-[10px] font-medium flex items-center gap-0.5 shrink-0 font-mono">
                                  <span className="material-icons-outlined text-xs">check_circle</span>
                                  <span>完成</span>
                                </span>
                              ) : isActive ? (
                                <span className="text-purple-300 text-[10px] font-medium flex items-center gap-0.5 shrink-0 font-mono animate-pulse">
                                  <span className="material-icons-outlined text-xs animate-spin">sync</span>
                                  <span>推演中...</span>
                                </span>
                              ) : (
                                <span className="text-slate-400 text-[10px] font-medium flex items-center gap-0.5 shrink-0 font-mono">
                                  <span className="material-icons-outlined text-xs">hourglass_empty</span>
                                  <span>待执行</span>
                                </span>
                              )}
                            </div>

                            {/* Resource Tag */}
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span
                                className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-mono border max-w-full truncate shadow-xs ${
                                  node.resourceType === 'imageLibrary'
                                    ? 'bg-blue-500/10 text-blue-400 border-blue-500/20'
                                    : node.resourceType === 'tool' || node.resourceType === 'skill'
                                    ? 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                                    : 'bg-purple-500/10 text-purple-400 border-purple-500/20'
                                }`}
                              >
                                <span className="material-icons-outlined text-xs shrink-0">
                                  {node.resourceType === 'imageLibrary'
                                    ? 'collections'
                                    : node.resourceType === 'tool' || node.resourceType === 'skill'
                                    ? 'build'
                                    : 'psychology'}
                                </span>
                                <span className="truncate">{node.resourceName}</span>
                              </span>
                              {node.role && <span className="text-[10px] text-slate-400 truncate">· {node.role}</span>}
                            </div>
                          </div>

                          {/* Node Summary Text */}
                          <div className="flex-1 my-1.5 min-h-0 flex flex-col justify-start">
                            <div className="flex-1 min-h-0 text-xs text-slate-300 leading-relaxed font-normal overflow-y-auto custom-scrollbar pr-1">
                              {node.summary}
                            </div>
                          </div>

                          {/* Right Arrow Indicator */}
                          {idx < effectiveTraceNodes.length - 1 && (
                            <div
                              className={`hidden sm:flex absolute top-1/2 z-30 w-5 h-5 rounded-full items-center justify-center border transition-all duration-300 shadow-md ${
                                isCompleted
                                  ? 'bg-purple-600 text-white border-purple-400 shadow-purple-500/30'
                                  : 'bg-[#151d30] text-slate-500 border-slate-700/60'
                              }`}
                              style={{ left: 'calc(100% + 6px)', transform: 'translate(-50%, -50%)' }}
                            >
                              <span className="material-icons-outlined text-xs leading-none">chevron_right</span>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </section>
              </div>

              {/* Right Column (5 cols): Final Analysis Report Card */}
              <div
                className={`lg:col-span-5 flex flex-col min-h-0 overflow-hidden transition-all duration-700 ${
                  animStage >= 3
                    ? 'opacity-100 translate-y-0 scale-100'
                    : 'opacity-0 translate-y-3 scale-[0.98] pointer-events-none'
                }`}
              >
                <section className="bg-[#0c1322] rounded-xl p-3 text-white shadow-xl border border-slate-800/60 h-full flex flex-col justify-start gap-2.5 overflow-hidden">
                  {/* Report Header */}
                  <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-2 shrink-0">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-lg bg-blue-600 flex items-center justify-center text-white shadow-md shadow-blue-500/20">
                        <span className="material-icons-outlined text-lg">verified</span>
                      </div>
                      <div>
                        <h4 className="text-[10px] font-bold uppercase tracking-wider text-blue-400">
                          FINAL ANALYSIS REPORT
                        </h4>
                        <h3 className="text-sm font-bold text-white mt-0.5">最终研判结论报告</h3>
                      </div>
                    </div>
                    <div
                      className={`px-2 py-0.5 rounded-lg text-xs font-bold flex items-center justify-center gap-1 border shrink-0 transition-all duration-300 ${
                        riskBadgeStyles[effectiveResult?.riskLevel || '低']
                      }`}
                    >
                      <span className="material-icons-outlined text-xs">warning</span>
                      {effectiveResult?.riskLevel || '低'}风险等级
                    </div>
                  </div>

                  {/* Headline & Summary (Typewriter) */}
                  <div className="bg-white/5 rounded-lg p-2.5 border border-white/10 shrink-0 min-h-[85px] flex flex-col justify-start">
                    <h3 className="text-xs font-bold text-white mb-1 flex items-start gap-1.5 leading-snug">
                      <span className="w-1.5 h-3 bg-blue-500 rounded-full mt-0.5 shrink-0" />
                      <span>{typedHeadline}</span>
                      {animStage === 3 && !isTypingFinished && typedSummary.length === 0 && (
                        <span className="w-1 h-3 bg-blue-400 inline-block animate-pulse ml-0.5" />
                      )}
                    </h3>
                    {(typedSummary ||
                      (animStage === 3 && typedHeadline.length >= (effectiveResult?.headline?.length || 0))) && (
                      <p className="text-xs text-slate-200 leading-relaxed font-normal pl-2.5 border-l border-blue-500/20">
                        {typedSummary}
                        {animStage === 3 &&
                          !isTypingFinished &&
                          typedSummary.length < (effectiveResult?.summary?.length || 0) && (
                            <span className="w-1 h-2.5 bg-blue-400 inline-block animate-pulse ml-0.5 align-middle" />
                          )}
                      </p>
                    )}
                  </div>

                  {/* Matched Standards & Rules */}
                  {effectiveResult?.matchedResources?.length > 0 && showMatchedResources && (
                    <div className="p-2.5 rounded-lg bg-white/5 border border-white/5 shrink-0 transition-all duration-300">
                      <h5 className="text-xs font-bold text-slate-400 mb-1.5 flex items-center gap-1">
                        <span className="material-icons-outlined text-xs text-blue-400">gavel</span>
                        匹配标准与安全规范
                      </h5>
                      <div className="flex flex-wrap gap-1">
                        {effectiveResult.matchedResources.map((res) => (
                          <span
                            key={res}
                            className="px-2 py-0.5 rounded bg-blue-500/10 border border-blue-500/20 text-[11px] text-blue-300 font-mono"
                          >
                            {res}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Smart Recommendations (Typewriter) */}
                  {effectiveResult?.recommendations?.length > 0 &&
                    (typedRecommendations.length > 0 || isTypingFinished) && (
                      <div className="bg-emerald-500/5 rounded-lg border border-emerald-500/20 p-2.5 flex-1 flex flex-col justify-start min-h-0 overflow-hidden">
                        <h4 className="text-xs font-bold text-emerald-400 mb-1.5 flex items-center gap-1 shrink-0">
                          <span className="material-icons-outlined text-xs">auto_fix_high</span>
                          智能处置与应对建议
                        </h4>
                        <div className="flex-1 flex flex-col justify-start gap-1.5 min-h-0 overflow-y-auto custom-scrollbar pr-0.5">
                          {typedRecommendations.map((recText, idx) => (
                            <div
                              key={idx}
                              className="flex items-start gap-2 p-1.5 px-2 rounded-md bg-slate-900/60 border border-emerald-500/10 shrink-0"
                            >
                              <div className="shrink-0 w-3.5 h-3.5 rounded bg-emerald-500 flex items-center justify-center text-white text-[10px] font-bold shadow-sm mt-0.5">
                                {idx + 1}
                              </div>
                              <p className="text-xs text-slate-200 leading-snug font-normal flex-1">
                                {recText}
                                {animStage === 3 &&
                                  !isTypingFinished &&
                                  idx === typedRecommendations.length - 1 &&
                                  recText.length < (effectiveResult?.recommendations[idx]?.length || 0) && (
                                    <span className="w-1 h-2.5 bg-emerald-400 inline-block animate-pulse ml-0.5 align-middle" />
                                  )}
                              </p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                  {/* Metadata Footer */}
                  <div
                    className={`mt-auto pt-2.5 border-t border-white/10 flex items-center justify-between text-xs font-mono text-slate-400 shrink-0 transition-all duration-500 ease-out ${
                      isTypingFinished ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-1.5 pointer-events-none'
                    }`}
                  >
                    <div className="text-slate-400/90 leading-none">
                      <span className="text-xs leading-none">分析时间：{formatDate(item.timestamp)}</span>
                    </div>

                    <div className="flex items-center gap-1.5 text-slate-400/90">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                      <span className="text-emerald-400/90 font-medium font-sans text-xs">已归档</span>
                    </div>
                  </div>
                </section>
              </div>
            </div>
          </div>

          {/* Modal Footer */}
          <footer className="px-5 py-2.5 bg-[#161f30] border-t border-slate-800 flex justify-end gap-2 shrink-0 z-10">
            <button
              onClick={onClose}
              className="flex items-center gap-1.5 px-5 py-1.5 rounded-lg bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-600 text-white text-xs font-bold shadow-md shadow-blue-500/20 hover:shadow-blue-500/30 active:scale-95 transition-all duration-200 cursor-pointer"
            >
              <span className="material-icons-outlined text-sm">check_circle</span>
              <span>已阅，关闭报告</span>
            </button>
          </footer>
        </div>
      </div>

      {/* Lightbox High-Resolution Image Preview */}
      {previewImageSrc && (
        <div
          className="fixed inset-0 z-[10000] flex flex-col items-center justify-center p-4 md:p-8 bg-slate-950/95 backdrop-blur-2xl animate-fade-in"
          onClick={() => setPreviewImageSrc(null)}
        >
          <button
            onClick={() => setPreviewImageSrc(null)}
            className="absolute top-6 right-6 w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-all shadow-lg border border-white/10 hover:scale-105 active:scale-95 cursor-pointer"
          >
            <span className="material-icons-outlined text-xl">close</span>
          </button>

          <div
            className="relative max-w-5xl max-h-[80vh] w-full h-full flex items-center justify-center select-none"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={previewImageSrc}
              alt="证据大图"
              className="max-w-full max-h-full object-contain rounded-xl shadow-[0_24px_70px_rgba(0,0,0,0.7)] border border-white/10"
              onError={(e) => {
                (e.target as HTMLImageElement).src =
                  'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=800&q=80';
              }}
            />
          </div>

          <div className="absolute bottom-6 flex flex-col items-center text-center select-none" onClick={(e) => e.stopPropagation()}>
            <p className="text-white font-bold text-sm tracking-wide">IMG_{previewImageIdx + 1} - 高清采样证据</p>
            <p className="text-slate-400 text-xs mt-1 font-mono">
              ID: {item.id} | {formatDate(item.timestamp)}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default AnalysisHistoryDetailModal;
