import React, { useState } from 'react';
import { IMAGES } from '../constants';

interface WeeklyReportProps {
  onBack: () => void;
}

export const WeeklyReport: React.FC<WeeklyReportProps> = ({ onBack }) => {
  const [selectedWeek, setSelectedWeek] = useState<'current' | 'last' | 'prev2'>('current');
  const [riskFilter, setRiskFilter] = useState<'all' | 'high' | 'medium' | 'low'>('all');
  const [chartMetric, setChartMetric] = useState<'category' | 'severity' | 'area'>('category');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Sample data for weekly reports
  const weeklyCases = [
    {
      id: 'REP-20260803-01',
      time: '2026-08-03 14:22',
      area: '熔炼区',
      type: '高温作业通道堆物阻塞',
      severity: 'high',
      severityText: '高风险',
      confidence: 98.4,
      status: '已整改归档',
      robot: '狗-02号 (熔炼区巡逻)',
      desc: '物料与工具占用熔炼区安全主通道，AI 联动现场语音提醒并派单清理。',
      image: IMAGES.WAREHOUSE_BG,
    },
    {
      id: 'REP-20260802-04',
      time: '2026-08-02 10:15',
      area: '动力配电房',
      type: '配电柜红外升温预警',
      severity: 'high',
      severityText: '高风险',
      confidence: 99.1,
      status: '已派单检修',
      robot: '狗-03号 (红外特巡)',
      desc: '3号高压柜端子实测 68.5°C（温差>15°C），已派电气维修单。',
      image: IMAGES.LIVE_FEED,
    },
    {
      id: 'REP-20260801-08',
      time: '2026-08-01 16:40',
      area: '浇筑区',
      type: '人员未佩戴安全帽',
      severity: 'medium',
      severityText: '中风险',
      confidence: 96.8,
      status: '现场已纠正',
      robot: '狗-01号 (浇筑区巡视)',
      desc: '捕获外协施工未戴安全帽，声光提醒后现场立即纠正佩戴。',
      image: IMAGES.OPERATOR_AVATAR,
    },
    {
      id: 'REP-20260730-02',
      time: '2026-07-30 21:05',
      area: '均热区',
      type: '炉温遥测与越界预警',
      severity: 'medium',
      severityText: '中风险',
      confidence: 97.5,
      status: '已核实放行',
      robot: '狗-01号 (均热区巡逻)',
      desc: '夜间均热炉周边热成像检测，AI 比对确认均热退火保温正常。',
      image: IMAGES.WAREHOUSE_BG,
    },
    {
      id: 'REP-20260729-05',
      time: '2026-07-29 11:30',
      area: '熔炼区',
      type: '地面积油与溅射隐患',
      severity: 'low',
      severityText: '低风险',
      confidence: 92.3,
      status: '已清洁处置',
      robot: '狗-02号 (地面多光谱)',
      desc: '多光谱识别 0.5㎡ 油污，联动保洁机器人前往清洗完毕。',
      image: IMAGES.LIVE_FEED,
    },
  ];

  const filteredCases = weeklyCases.filter((c) => {
    if (riskFilter === 'all') return true;
    return c.severity === riskFilter;
  });

  return (
    <div className="bg-background-light dark:bg-background-dark text-text-light dark:text-text-dark h-full overflow-y-auto custom-scrollbar transition-colors duration-200 antialiased flex flex-col animate-fade-in pb-12">
      {/* Toast Banner */}
      {toastMessage && (
        <div className="fixed top-20 right-8 z-[180] bg-slate-900 text-white px-5 py-3 rounded-xl shadow-2xl border border-slate-700 flex items-center gap-3 animate-fade-in">
          <span className="material-icons-outlined text-green-400">check_circle</span>
          <span className="text-sm font-medium">{toastMessage}</span>
        </div>
      )}

      {/* Top Header Navigation */}
      <header className="h-16 bg-panel-light dark:bg-panel-dark border-b border-border-light dark:border-border-dark flex items-center justify-between px-6 sticky top-0 z-40 backdrop-blur-md">
        <div className="flex items-center gap-4">
          <button
            onClick={onBack}
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-sm font-semibold transition-colors"
          >
            <span className="material-icons-outlined text-lg">arrow_back</span>
            <span>返回控制盘</span>
          </button>
          <div className="h-5 w-px bg-slate-200 dark:bg-slate-700"></div>
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white shadow-md shadow-blue-500/20">
              <span className="material-icons-outlined text-xl">assessment</span>
            </div>
            <div>
              <h1 className="text-base md:text-lg font-bold text-slate-900 dark:text-white leading-none flex items-center gap-2">
                每周 AI 巡检与安全分析报表
                <span className="text-[11px] font-mono bg-blue-500/10 text-blue-600 dark:text-blue-400 px-2 py-0.5 rounded-full border border-blue-500/20">
                  AI Analytics Engine
                </span>
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                机器狗全天候巡检数据、视觉/热成像异动诊断与趋势看板
              </p>
            </div>
          </div>
        </div>

        {/* Week Selector & Export Actions */}
        <div className="flex items-center gap-3">
          <div className="flex items-center bg-slate-100 dark:bg-slate-800 rounded-xl p-1 border border-slate-200 dark:border-slate-700">
            <button
              onClick={() => setSelectedWeek('last')}
              className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
                selectedWeek === 'last'
                  ? 'bg-white dark:bg-slate-700 text-blue-600 dark:text-blue-400 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              第30周
            </button>
            <button
              onClick={() => setSelectedWeek('current')}
              className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
                selectedWeek === 'current'
                  ? 'bg-white dark:bg-slate-700 text-blue-600 dark:text-blue-400 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              本周 (第31周)
            </button>
          </div>

          <button
            onClick={() => showToast('正在生成 PDF 报表文件并开始下载...')}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-dash-primary hover:bg-blue-600 text-white text-xs font-bold shadow-md shadow-blue-500/20 transition-all active:scale-95"
          >
            <span className="material-icons-outlined text-base">picture_as_pdf</span>
            <span className="hidden sm:inline">导出 PDF 报表</span>
          </button>
          <button
            onClick={() => showToast('周报已发送至安保部经理与值班主管邮箱')}
            className="p-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 transition-colors"
            title="发送至邮箱"
          >
            <span className="material-icons-outlined text-lg">mail</span>
          </button>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="max-w-7xl mx-auto w-full px-4 sm:px-6 pt-6 flex flex-col gap-6">
        {/* Executive AI Summary Hero Card */}
        <section className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white p-6 md:p-8 shadow-2xl border border-indigo-500/20">
          <div className="absolute top-0 right-0 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl pointer-events-none"></div>
          
          <div className="relative z-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
            <div className="flex-1 space-y-3">
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-1 rounded-full bg-blue-500/20 border border-blue-400/30 text-blue-300 text-xs font-mono font-bold flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-blue-400 animate-pulse"></span>
                  AI 巡检诊断摘要
                </span>
                <span className="text-xs text-slate-400 font-mono">周期: 2026.07.28 - 2026.08.03</span>
              </div>

              <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight text-white leading-snug">
                园区运行平稳，隐患发生率环比下降 <span className="text-emerald-400 underline decoration-emerald-400/40">22.2%</span>
              </h2>

              <p className="text-slate-300 text-sm leading-relaxed max-w-4xl">
                车队完成巡逻 <strong className="text-white font-bold">128次</strong>，里程 <strong className="text-white font-bold">342.8km</strong>。
                视觉与热成像 AI 捕获异常 <strong className="text-amber-300 font-bold">14起</strong>，已 <strong className="text-emerald-400 font-bold">100% 闭环整改</strong>。重点关注熔炼区 14:00-16:00 高温通道管控。
              </p>

              {/* Action chips */}
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <span className="text-xs text-slate-400">重点关注:</span>
                <span className="text-xs px-2.5 py-0.5 rounded-lg bg-white/10 text-slate-200 border border-white/10">熔炼区通道管控</span>
                <span className="text-xs px-2.5 py-0.5 rounded-lg bg-white/10 text-slate-200 border border-white/10">动力配电房升温</span>
                <span className="text-xs px-2.5 py-0.5 rounded-lg bg-white/10 text-slate-200 border border-white/10">均热区合规率 99.5%</span>
              </div>
            </div>

            {/* Score Badge */}
            <div className="shrink-0 flex flex-col items-center justify-center p-5 rounded-2xl bg-white/5 backdrop-blur-md border border-white/10 text-center min-w-[180px]">
              <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">本周综合安全指数</div>
              <div className="text-5xl font-black text-transparent bg-clip-text bg-gradient-to-tr from-emerald-400 to-teal-200">
                94<span className="text-2xl font-bold text-slate-400">/100</span>
              </div>
              <div className="text-xs text-emerald-400 font-medium mt-2 flex items-center gap-1">
                <span className="material-icons-outlined text-sm">trending_up</span>
                <span>较上周 +3.2 分</span>
              </div>
            </div>
          </div>
        </section>

        {/* Key Performance Metric Cards */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-panel-light dark:bg-panel-dark p-5 rounded-2xl border border-border-light dark:border-border-dark shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 mb-2">
              <span className="text-xs font-bold uppercase tracking-wider">本周巡逻里程</span>
              <span className="material-icons-outlined text-blue-500">directions_run</span>
            </div>
            <div className="text-2xl font-black text-slate-900 dark:text-white">342.8 <span className="text-xs font-normal text-slate-500">km</span></div>
            <div className="text-xs text-emerald-600 dark:text-emerald-400 font-medium mt-1 flex items-center gap-1">
              <span className="material-icons-outlined text-xs">arrow_upward</span>
              <span>12.5% 较上周上升</span>
            </div>
          </div>

          <div className="bg-panel-light dark:bg-panel-dark p-5 rounded-2xl border border-border-light dark:border-border-dark shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 mb-2">
              <span className="text-xs font-bold uppercase tracking-wider">AI 诊断置信度</span>
              <span className="material-icons-outlined text-indigo-500">verified</span>
            </div>
            <div className="text-2xl font-black text-slate-900 dark:text-white">98.7 <span className="text-xs font-normal text-slate-500">%</span></div>
            <div className="text-xs text-indigo-600 dark:text-indigo-400 font-medium mt-1">多模态模型无误报</div>
          </div>

          <div className="bg-panel-light dark:bg-panel-dark p-5 rounded-2xl border border-border-light dark:border-border-dark shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 mb-2">
              <span className="text-xs font-bold uppercase tracking-wider">异常处置平均耗时</span>
              <span className="material-icons-outlined text-amber-500">timer</span>
            </div>
            <div className="text-2xl font-black text-slate-900 dark:text-white">4.2 <span className="text-xs font-normal text-slate-500">分钟</span></div>
            <div className="text-xs text-emerald-600 dark:text-emerald-400 font-medium mt-1 flex items-center gap-1">
              <span className="material-icons-outlined text-xs">arrow_downward</span>
              <span>较上周提速 18%</span>
            </div>
          </div>

          <div className="bg-panel-light dark:bg-panel-dark p-5 rounded-2xl border border-border-light dark:border-border-dark shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 mb-2">
              <span className="text-xs font-bold uppercase tracking-wider">机器狗在线率</span>
              <span className="material-icons-outlined text-emerald-500">smart_toy</span>
            </div>
            <div className="text-2xl font-black text-slate-900 dark:text-white">99.1 <span className="text-xs font-normal text-slate-500">%</span></div>
            <div className="text-xs text-slate-500 dark:text-slate-400 font-medium mt-1">5台设备均良好</div>
          </div>
        </section>

        {/* VISUAL CHARTS SECTION 1: Anomaly Trend Bar & Anomaly Category Ring Breakdown */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Daily Anomaly Trend Bar Visualization */}
          <div className="lg:col-span-7 bg-panel-light dark:bg-panel-dark p-6 rounded-2xl border border-border-light dark:border-border-dark shadow-sm flex flex-col justify-between">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <span className="material-icons-outlined text-blue-500 text-lg">bar_chart</span>
                  <span>本周每日 AI 异常报警分布趋势</span>
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">每日捕获频次与风险构成</p>
              </div>

              <div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-lg border border-slate-200 dark:border-slate-700 text-xs">
                <button
                  onClick={() => setChartMetric('category')}
                  className={`px-2.5 py-1 rounded-md font-semibold transition-colors ${
                    chartMetric === 'category' ? 'bg-white dark:bg-slate-700 text-blue-600 dark:text-blue-400 shadow-sm' : 'text-slate-500'
                  }`}
                >
                  按类别
                </button>
                <button
                  onClick={() => setChartMetric('severity')}
                  className={`px-2.5 py-1 rounded-md font-semibold transition-colors ${
                    chartMetric === 'severity' ? 'bg-white dark:bg-slate-700 text-blue-600 dark:text-blue-400 shadow-sm' : 'text-slate-500'
                  }`}
                >
                  按等级
                </button>
              </div>
            </div>

            {/* Custom SVG Bar Chart Visualizer */}
            <div className="space-y-3 my-2">
              {[
                { day: '周一 (07.28)', count: 3, label: '3起 (通道堆物2, 未戴帽1)', barPct: '60%', color: 'bg-amber-500' },
                { day: '周二 (07.29)', count: 1, label: '1起 (地面油污1)', barPct: '20%', color: 'bg-blue-500' },
                { day: '周三 (07.30)', count: 2, label: '2起 (夜间靠近1, 未戴帽1)', barPct: '40%', color: 'bg-indigo-500' },
                { day: '周四 (07.31)', count: 1, label: '1起 (未戴帽1)', barPct: '20%', color: 'bg-blue-500' },
                { day: '周五 (08.01)', count: 3, label: '3起 (通道堆物2, 未戴帽1)', barPct: '60%', color: 'bg-amber-500' },
                { day: '周六 (08.02)', count: 2, label: '2起 (配电柜过热1, 堆物1)', barPct: '40%', color: 'bg-red-500' },
                { day: '周日 (08.03)', count: 2, label: '2起 (通道堆物1, 配电升温1)', barPct: '40%', color: 'bg-red-500' },
              ].map((item, idx) => (
                <div key={idx} className="flex items-center gap-3 text-xs">
                  <span className="w-24 text-slate-600 dark:text-slate-300 font-medium shrink-0">{item.day}</span>
                  <div className="flex-1 bg-slate-100 dark:bg-slate-800 h-6 rounded-lg overflow-hidden relative flex items-center px-2">
                    <div
                      className={`h-full ${item.color} rounded-lg transition-all duration-700 opacity-90`}
                      style={{ width: item.barPct }}
                    ></div>
                    <span className="absolute left-3 font-semibold text-slate-800 dark:text-slate-200 z-10 text-[11px]">
                      {item.label}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500">
              <div className="flex items-center gap-4">
                <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded bg-red-500"></span>高风险 (5起)</span>
                <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded bg-amber-500"></span>中风险 (6起)</span>
                <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded bg-blue-500"></span>低风险 (3起)</span>
              </div>
              <span className="font-bold text-slate-700 dark:text-slate-300">共计 14 起</span>
            </div>
          </div>

          {/* Anomaly Category Pie/Ring & Peak Hour Heatmap */}
          <div className="lg:col-span-5 bg-panel-light dark:bg-panel-dark p-6 rounded-2xl border border-border-light dark:border-border-dark shadow-sm flex flex-col justify-between space-y-4">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2 mb-1">
                <span className="material-icons-outlined text-indigo-500 text-lg">pie_chart</span>
                <span>异常类型占比与高发时段</span>
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">异常类别构成与24小时高发热力</p>

              {/* Graphical Category Ring / Meter breakdown */}
              <div className="space-y-3">
                {[
                  { name: '未佩戴安全帽', count: 6, pct: '42.8%', color: 'bg-amber-500', barWidth: '42.8%' },
                  { name: '消防通道堆物阻塞', count: 5, pct: '35.7%', color: 'bg-red-500', barWidth: '35.7%' },
                  { name: '配电柜红外升温', count: 2, pct: '14.3%', color: 'bg-indigo-500', barWidth: '14.3%' },
                  { name: '地面积油与其它', count: 1, pct: '7.2%', color: 'bg-blue-500', barWidth: '7.2%' },
                ].map((cat, idx) => (
                  <div key={idx} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-slate-800 dark:text-slate-200">{cat.name}</span>
                      <span className="font-mono font-bold text-slate-600 dark:text-slate-400">{cat.count}起 ({cat.pct})</span>
                    </div>
                    <div className="w-full h-2.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                      <div className={`h-full ${cat.color} rounded-full transition-all duration-500`} style={{ width: cat.barWidth }}></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Peak Hour Heat Map Chart */}
            <div className="pt-3 border-t border-slate-100 dark:border-slate-800">
              <div className="text-xs font-bold text-slate-800 dark:text-slate-200 mb-2 flex items-center justify-between">
                <span>全天24小时隐患频次热图:</span>
                <span className="text-[11px] text-red-500 font-semibold">14:00 - 16:00 卸货高峰</span>
              </div>
              <div className="grid grid-cols-6 gap-1.5 text-center">
                {[
                  { hour: '00-04', count: 1, level: 'bg-blue-500/20 text-blue-600' },
                  { hour: '04-08', count: 0, level: 'bg-slate-100 dark:bg-slate-800 text-slate-400' },
                  { hour: '08-12', count: 3, level: 'bg-amber-500/30 text-amber-600 font-bold' },
                  { hour: '12-16', count: 7, level: 'bg-red-500 text-white font-bold animate-pulse' },
                  { hour: '16-20', count: 2, level: 'bg-amber-500/30 text-amber-600 font-bold' },
                  { hour: '20-24', count: 1, level: 'bg-blue-500/20 text-blue-600' },
                ].map((h, idx) => (
                  <div key={idx} className={`p-1.5 rounded-lg ${h.level} flex flex-col items-center justify-center`}>
                    <span className="text-[10px] opacity-80">{h.hour}</span>
                    <span className="text-xs font-mono">{h.count}起</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* VISUAL CHARTS SECTION 2: 3-Week Historical Comparison & Area Ratings */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* 3-Week Multi-Week Trend Comparison */}
          <div className="lg:col-span-6 bg-panel-light dark:bg-panel-dark p-6 rounded-2xl border border-border-light dark:border-border-dark shadow-sm flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <span className="material-icons-outlined text-emerald-500 text-lg">show_chart</span>
                  <span>最近3周隐患总量对比趋势</span>
                </h3>
                <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-2.5 py-0.5 rounded-full border border-emerald-500/20">
                  累计下降 -36.4%
                </span>
              </div>

              {/* 3 Week visual comparison meters */}
              <div className="grid grid-cols-3 gap-3 my-2">
                <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-center">
                  <div className="text-xs text-slate-500 mb-1">第29周</div>
                  <div className="text-2xl font-black text-slate-700 dark:text-slate-300">22 <span className="text-xs font-normal">起</span></div>
                  <div className="w-full bg-slate-200 dark:bg-slate-700 h-2 rounded-full mt-2 overflow-hidden">
                    <div className="bg-slate-400 h-full w-[100%]"></div>
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-center">
                  <div className="text-xs text-slate-500 mb-1">第30周</div>
                  <div className="text-2xl font-black text-blue-600 dark:text-blue-400">18 <span className="text-xs font-normal">起</span></div>
                  <div className="w-full bg-slate-200 dark:bg-slate-700 h-2 rounded-full mt-2 overflow-hidden">
                    <div className="bg-blue-500 h-full w-[81%]"></div>
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 text-center">
                  <div className="text-xs text-emerald-600 dark:text-emerald-400 font-bold mb-1">本周 (第31周)</div>
                  <div className="text-2xl font-black text-emerald-600 dark:text-emerald-400">14 <span className="text-xs font-normal">起</span></div>
                  <div className="w-full bg-slate-200 dark:bg-slate-700 h-2 rounded-full mt-2 overflow-hidden">
                    <div className="bg-emerald-500 h-full w-[63%]"></div>
                  </div>
                </div>
              </div>
            </div>

            <p className="text-xs text-slate-500 dark:text-slate-400 mt-3 pt-3 border-t border-slate-100 dark:border-slate-800">
              💡 <strong className="text-slate-700 dark:text-slate-200">对比结论：</strong> “未戴安全帽”连续3周环比下降 50%，“设备升温”维持在低位，整体治理效果显著。
            </p>
          </div>

          {/* Area Safety Scores */}
          <div className="lg:col-span-6 bg-panel-light dark:bg-panel-dark p-6 rounded-2xl border border-border-light dark:border-border-dark shadow-sm flex flex-col justify-between">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white mb-1 flex items-center gap-2">
                <span className="material-icons-outlined text-blue-500 text-lg">verified_user</span>
                <span>四大防区安全评估排名</span>
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mb-3">多维数据评分与重点隐患分布</p>

              <div className="grid grid-cols-2 gap-2.5">
                {[
                  { name: '均热区', score: 98, status: '优秀', color: 'text-emerald-500 bg-emerald-500/10 border-emerald-500/20' },
                  { name: '动力配电房', score: 96, status: '良好', color: 'text-blue-500 bg-blue-500/10 border-blue-500/20' },
                  { name: '浇筑区', score: 92, status: '良好', color: 'text-indigo-500 bg-indigo-500/10 border-indigo-500/20' },
                  { name: '熔炼区', score: 82, status: '重点整改', color: 'text-amber-500 bg-amber-500/10 border-amber-500/20' },
                ].map((area, idx) => (
                  <div key={idx} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 flex items-center justify-between">
                    <div>
                      <div className="text-xs font-bold text-slate-900 dark:text-white">{area.name}</div>
                      <span className={`text-[10px] px-1.5 py-0.2 rounded font-semibold inline-block mt-1 border ${area.color}`}>{area.status}</span>
                    </div>
                    <div className="text-xl font-black text-slate-900 dark:text-white">{area.score}<span className="text-xs text-slate-400 font-normal">分</span></div>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-3 p-2.5 rounded-xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-900 text-xs text-blue-800 dark:text-blue-300 flex items-center gap-2">
              <span className="material-icons-outlined text-base text-blue-600 dark:text-blue-400 shrink-0">lightbulb</span>
              <span>AI 提示：整改熔炼区物料通道堆放即可将全厂安全分提升至 97 分以上。</span>
            </div>
          </div>
        </section>

        {/* AI Actionable Recommendations */}
        <section className="bg-panel-light dark:bg-panel-dark p-6 rounded-2xl border border-border-light dark:border-border-dark shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <span className="material-icons-outlined text-amber-500 text-2xl">auto_awesome</span>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">AI 智能整改建议卡</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 rounded-xl bg-amber-500/5 border border-amber-500/20 space-y-2">
              <div className="flex items-center gap-2 text-amber-600 dark:text-amber-400 font-bold text-xs">
                <span className="material-icons-outlined text-base">report_problem</span>
                <span>建议一：熔炼区巡逻加密</span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                14:00 - 16:00 高温出炉期，巡检频率由 1次/2小时 提升至 1次/30分钟，联动语音广播劝离通道阻塞。
              </p>
            </div>

            <div className="p-4 rounded-xl bg-red-500/5 border border-red-500/20 space-y-2">
              <div className="flex items-center gap-2 text-red-600 dark:text-red-400 font-bold text-xs">
                <span className="material-icons-outlined text-base">build</span>
                <span>建议二：3号狗电机润滑保养</span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                伺服电机运行温度偏高 6.2°C，建议安排停机润滑检查。
              </p>
            </div>

            <div className="p-4 rounded-xl bg-emerald-500/5 border border-emerald-500/20 space-y-2">
              <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 font-bold text-xs">
                <span className="material-icons-outlined text-base">thumb_up</span>
                <span>建议三：A区连续零违章表彰</span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                A1 车间连续14天未发生未戴安全帽事件，建议评选为“安全生产示范车间”。
              </p>
            </div>
          </div>
        </section>

        {/* Selected Cases & Inspection Audit Trail */}
        <section className="bg-panel-light dark:bg-panel-dark p-6 rounded-2xl border border-border-light dark:border-border-dark shadow-sm space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">本周典型 AI 诊断异常抓拍案卷</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">带有机器狗视觉识别框与温度传感标记的原图存证</p>
            </div>

            {/* Risk filter */}
            <div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-xl border border-slate-200 dark:border-slate-700 text-xs">
              <button
                onClick={() => setRiskFilter('all')}
                className={`px-3 py-1 rounded-lg font-semibold transition-all ${
                  riskFilter === 'all' ? 'bg-white dark:bg-slate-700 text-blue-600 dark:text-blue-400 shadow-sm' : 'text-slate-500'
                }`}
              >
                全部
              </button>
              <button
                onClick={() => setRiskFilter('high')}
                className={`px-3 py-1 rounded-lg font-semibold transition-all ${
                  riskFilter === 'high' ? 'bg-white dark:bg-slate-700 text-red-500 shadow-sm' : 'text-slate-500'
                }`}
              >
                高风险
              </button>
              <button
                onClick={() => setRiskFilter('medium')}
                className={`px-3 py-1 rounded-lg font-semibold transition-all ${
                  riskFilter === 'medium' ? 'bg-white dark:bg-slate-700 text-amber-500 shadow-sm' : 'text-slate-500'
                }`}
              >
                中风险
              </button>
              <button
                onClick={() => setRiskFilter('low')}
                className={`px-3 py-1 rounded-lg font-semibold transition-all ${
                  riskFilter === 'low' ? 'bg-white dark:bg-slate-700 text-blue-500 shadow-sm' : 'text-slate-500'
                }`}
              >
                低风险
              </button>
            </div>
          </div>

          {/* Cases List */}
          <div className="space-y-3">
            {filteredCases.map((item) => (
              <div
                key={item.id}
                className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/80 hover:border-blue-500/40 transition-all flex flex-col md:flex-row items-start md:items-center justify-between gap-4"
              >
                <div className="flex items-center gap-4">
                  {/* Thumbnail */}
                  <div className="relative w-20 h-16 rounded-lg overflow-hidden shrink-0 border border-slate-300 dark:border-slate-600 bg-slate-200 dark:bg-slate-700">
                    <img src={item.image} alt={item.type} className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-blue-500/10 flex items-center justify-center">
                      <span className="material-icons-outlined text-white text-lg drop-shadow">center_focus_strong</span>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono text-slate-400">{item.id}</span>
                      <span
                        className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                          item.severity === 'high'
                            ? 'bg-red-500/10 text-red-500 border border-red-500/20'
                            : item.severity === 'medium'
                            ? 'bg-amber-500/10 text-amber-500 border border-amber-500/20'
                            : 'bg-blue-500/10 text-blue-500 border border-blue-500/20'
                        }`}
                      >
                        {item.severityText}
                      </span>
                      <span className="text-xs font-bold text-slate-900 dark:text-white">{item.type}</span>
                    </div>

                    <p className="text-xs text-slate-600 dark:text-slate-300">{item.desc}</p>

                    <div className="flex items-center gap-3 text-[11px] text-slate-400 font-mono">
                      <span>位置: {item.area}</span>
                      <span>•</span>
                      <span>时间: {item.time}</span>
                      <span>•</span>
                      <span>采集器: {item.robot}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0 self-end md:self-center">
                  <div className="text-right">
                    <div className="text-xs font-bold text-indigo-600 dark:text-indigo-400">AI 置信度 {item.confidence}%</div>
                    <div className="text-[11px] text-emerald-600 dark:text-emerald-400 font-medium">{item.status}</div>
                  </div>

                  <button
                    onClick={() => showToast(`已调取 ${item.id} 的高清帧与传感数据历史`)}
                    className="px-3 py-1.5 rounded-lg bg-white dark:bg-slate-700 hover:bg-slate-100 dark:hover:bg-slate-600 border border-slate-200 dark:border-slate-600 text-xs font-bold text-slate-700 dark:text-slate-200 transition-colors"
                  >
                    查看详情
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
};

export default WeeklyReport;
