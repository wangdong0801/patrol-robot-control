import React, { useState } from 'react';

interface AiReportModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const AiReportModal: React.FC<AiReportModalProps> = ({ isOpen, onClose }) => {
  const [selectedTab, setSelectedTab] = useState<'overview' | 'anomalies' | 'trends' | 'ai_insights'>('overview');

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center p-3 sm:p-5 bg-slate-950/80 backdrop-blur-xl animate-fadeIn">
      {/* Background radial glow */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(37,99,235,0.15)_0%,transparent_70%)] pointer-events-none" />

      {/* Main Modal Card */}
      <div className="relative w-full max-w-4xl max-h-[90vh] flex flex-col bg-[#0b1322] border border-blue-500/30 rounded-2xl shadow-[0_24px_96px_-16px_rgba(0,0,0,0.9)] overflow-hidden text-slate-200 z-10 animate-scale-in-soft">
        
        {/* Header */}
        <header className="px-5 py-4 border-b border-slate-800 bg-[#0e172a] flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center text-white shadow-lg shadow-blue-500/20">
              <span className="material-icons-outlined text-2xl">bar_chart</span>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base sm:text-lg font-black tracking-tight text-white">
                  机器狗巡检 · 周度 AI 智能分析报表
                </h2>
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-blue-500/20 text-blue-300 border border-blue-500/40">
                  第 31 周 (07.24 - 07.30)
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                基于机器狗红外测温、4K视觉与气体多传感器数据自动生成的 AI 汇总诊断
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg bg-slate-800/80 text-slate-400 hover:text-white hover:bg-slate-700 transition-all flex items-center justify-center border border-slate-700/60"
          >
            <span className="material-icons-outlined text-lg">close</span>
          </button>
        </header>

        {/* Tab Selection Navigation */}
        <div className="px-5 pt-3 pb-0 bg-[#080d1a] border-b border-slate-800/80 flex gap-2 text-xs font-semibold shrink-0 overflow-x-auto scrollbar-none">
          <button
            onClick={() => setSelectedTab('overview')}
            className={`px-3.5 py-2 rounded-t-lg transition-all flex items-center gap-1.5 border-b-2 ${
              selectedTab === 'overview'
                ? 'bg-blue-600/15 text-blue-400 border-blue-500 font-bold'
                : 'text-slate-400 border-transparent hover:text-slate-200'
            }`}
          >
            <span className="material-icons-outlined text-sm">dashboard</span>
            <span>巡检概览与得分</span>
          </button>

          <button
            onClick={() => setSelectedTab('trends')}
            className={`px-3.5 py-2 rounded-t-lg transition-all flex items-center gap-1.5 border-b-2 ${
              selectedTab === 'trends'
                ? 'bg-blue-600/15 text-blue-400 border-blue-500 font-bold'
                : 'text-slate-400 border-transparent hover:text-slate-200'
            }`}
          >
            <span className="material-icons-outlined text-sm">show_chart</span>
            <span>温度与气体趋势分析</span>
          </button>

          <button
            onClick={() => setSelectedTab('anomalies')}
            className={`px-3.5 py-2 rounded-t-lg transition-all flex items-center gap-1.5 border-b-2 ${
              selectedTab === 'anomalies'
                ? 'bg-blue-600/15 text-blue-400 border-blue-500 font-bold'
                : 'text-slate-400 border-transparent hover:text-slate-200'
            }`}
          >
            <span className="material-icons-outlined text-sm">warning_amber</span>
            <span>异常事件汇总 (3件)</span>
          </button>

          <button
            onClick={() => setSelectedTab('ai_insights')}
            className={`px-3.5 py-2 rounded-t-lg transition-all flex items-center gap-1.5 border-b-2 ${
              selectedTab === 'ai_insights'
                ? 'bg-blue-600/15 text-blue-400 border-blue-500 font-bold'
                : 'text-slate-400 border-transparent hover:text-slate-200'
            }`}
          >
            <span className="material-icons-outlined text-sm">auto_awesome</span>
            <span>AI 优化与维护建议</span>
          </button>
        </div>

        {/* Modal Body Content */}
        <div className="flex-1 overflow-y-auto p-5 bg-[#080d1a] space-y-4">
          
          {selectedTab === 'overview' && (
            <div className="space-y-4 animate-fadeIn">
              {/* Score & Key KPIs Cards */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                <div className="bg-slate-900/90 border border-blue-500/30 rounded-xl p-3.5 flex items-center gap-3 shadow-sm">
                  <div className="w-12 h-12 rounded-full bg-emerald-500/20 border border-emerald-400/50 flex items-center justify-center text-emerald-400 font-black text-lg font-mono">
                    98.5
                  </div>
                  <div>
                    <div className="text-[11px] text-slate-400 font-medium">园区健康指数</div>
                    <div className="text-xs font-bold text-emerald-300">安全等级：优秀</div>
                  </div>
                </div>

                <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-3.5 flex flex-col justify-center">
                  <div className="text-[11px] text-slate-400">本周巡检次数</div>
                  <div className="text-lg font-black text-white font-mono mt-0.5">
                    168 <span className="text-xs font-normal text-slate-400">次 (100%覆盖)</span>
                  </div>
                </div>

                <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-3.5 flex flex-col justify-center">
                  <div className="text-[11px] text-slate-400">自动巡航总里程</div>
                  <div className="text-lg font-black text-cyan-400 font-mono mt-0.5">
                    42.8 <span className="text-xs font-normal text-slate-400">公里</span>
                  </div>
                </div>

                <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-3.5 flex flex-col justify-center">
                  <div className="text-[11px] text-slate-400">红外&AI识别节点</div>
                  <div className="text-lg font-black text-purple-400 font-mono mt-0.5">
                    1,344 <span className="text-xs font-normal text-slate-400">点位</span>
                  </div>
                </div>
              </div>

              {/* AI Diagnosis Summary Card */}
              <div className="bg-gradient-to-r from-blue-950/40 via-slate-900/90 to-slate-900/90 border border-blue-500/30 rounded-xl p-4 relative overflow-hidden">
                <div className="flex items-center gap-2 mb-2">
                  <span className="material-icons-outlined text-blue-400 text-lg">auto_awesome</span>
                  <h3 className="text-sm font-bold text-white">AI 智能周度诊断摘要</h3>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  本周机器狗完成 <strong className="text-cyan-300">168 次</strong> 全库例行巡逻任务。库区 overall 运行稳定，高压配电柜 (Zone C) 07月28日温度曾一度升至 <strong className="text-amber-400">46.5℃</strong>，机器狗已自动完成复查及报警推送，目前温度已回落至正常区间 (41~43℃)。消防通道障碍排查准确率达 <strong className="text-emerald-400">100%</strong>。
                </p>
              </div>

              {/* Weekly Task Distribution */}
              <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-4">
                <h3 className="text-xs font-bold text-slate-300 mb-3 flex items-center justify-between">
                  <span>各区域巡检任务完成分布</span>
                  <span className="text-[10px] text-slate-400 font-normal">正常率 99.2%</span>
                </h3>
                <div className="space-y-2.5">
                  {[
                    { zone: '4B 存储区 (Zone 4B)', progress: 100, count: '42 次巡视', status: '正常' },
                    { zone: 'C区 高压配电柜 (Zone C)', progress: 98, count: '42 次巡视', status: '1次温升预警' },
                    { zone: 'B-02 消防通道 (Zone B)', progress: 100, count: '28 次巡视', status: '1次卡板占用(已清除)' },
                    { zone: '外围围栏警戒区 (Perimeter)', progress: 100, count: '56 次巡视', status: '正常' },
                  ].map((item, index) => (
                    <div key={index} className="space-y-1 text-xs">
                      <div className="flex justify-between text-slate-300 text-[11px]">
                        <span>{item.zone}</span>
                        <span className="font-mono text-slate-400">{item.count} · <span className="text-cyan-400">{item.status}</span></span>
                      </div>
                      <div className="w-full h-2 bg-slate-950 rounded-full overflow-hidden">
                        <div className="h-full bg-blue-500 rounded-full" style={{ width: `${item.progress}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {selectedTab === 'trends' && (
            <div className="space-y-4 animate-fadeIn">
              <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4">
                <h3 className="text-xs font-bold text-slate-200 mb-2 flex items-center gap-1.5">
                  <span className="material-icons-outlined text-cyan-400 text-sm">thermostat</span>
                  <span>C区 高压配电柜 7日最高红外温度变化 (℃)</span>
                </h3>
                <div className="h-36 flex items-end justify-between gap-2 pt-6 pb-2 px-3 bg-slate-950/60 rounded-lg border border-slate-800/80">
                  {[
                    { day: '周一', temp: 41.2 },
                    { day: '周二', temp: 42.0 },
                    { day: '周三', temp: 42.5 },
                    { day: '周四', temp: 46.5, isHigh: true },
                    { day: '周五', temp: 43.1 },
                    { day: '周六', temp: 41.8 },
                    { day: '周日', temp: 42.0 },
                  ].map((d, idx) => (
                    <div key={idx} className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end group">
                      <span className={`text-[10px] font-mono font-bold ${d.isHigh ? 'text-amber-400' : 'text-slate-400'}`}>
                        {d.temp}℃
                      </span>
                      <div 
                        className={`w-full max-w-[28px] rounded-t transition-all ${
                          d.isHigh ? 'bg-gradient-to-t from-amber-600 to-amber-400 shadow-[0_0_8px_rgba(245,158,11,0.5)]' : 'bg-blue-500/80 hover:bg-blue-400'
                        }`}
                        style={{ height: `${(d.temp / 50) * 100}%` }}
                      />
                      <span className="text-[10px] text-slate-400">{d.day}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4">
                <h3 className="text-xs font-bold text-slate-200 mb-2 flex items-center gap-1.5">
                  <span className="material-icons-outlined text-emerald-400 text-sm">air</span>
                  <span>甲烷/易燃气体平均检测浓度 (VOL %)</span>
                </h3>
                <div className="p-3 bg-slate-950/60 rounded-lg border border-slate-800/80 flex items-center justify-between text-xs">
                  <div className="space-y-1">
                    <div className="text-slate-400 text-[11px]">周平均浓度</div>
                    <div className="text-sm font-black text-emerald-400 font-mono">0.00% VOL</div>
                  </div>
                  <div className="space-y-1 text-right">
                    <div className="text-slate-400 text-[11px]">安全阀值标准</div>
                    <div className="text-xs font-bold text-slate-300 font-mono">&lt; 0.50% VOL</div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {selectedTab === 'anomalies' && (
            <div className="space-y-3 animate-fadeIn">
              {[
                { title: 'C区高压配电柜温升预警', time: '07-28 14:20', level: '中风险', desc: '红外测温显示 46.5℃，机器狗二次复查确认无明火后恢复巡航。' },
                { title: 'B-02 消防通道卡板轻微占用', time: '07-26 09:15', level: '低风险', desc: '4K视觉精准识别人阻挡，现场广播提醒后已人工移开。' },
                { title: '充电坞对接触点轻微发热', time: '07-25 22:40', level: '提示', desc: '充电电流稳定，接触电阻正常。' }
              ].map((item, i) => (
                <div key={i} className="bg-slate-900/90 border border-slate-800 rounded-xl p-3.5 flex items-start gap-3">
                  <div className="w-8 h-8 rounded-lg bg-amber-500/15 text-amber-400 flex items-center justify-center shrink-0">
                    <span className="material-icons-outlined text-lg">warning</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs font-bold text-slate-200 truncate">{item.title}</h4>
                      <span className="text-[10px] text-amber-400 font-mono bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/30">
                        {item.level}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400 mt-1">{item.desc}</p>
                    <div className="text-[10px] text-slate-500 font-mono mt-1">{item.time}</div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {selectedTab === 'ai_insights' && (
            <div className="space-y-3 animate-fadeIn">
              <div className="bg-blue-950/30 border border-blue-500/30 rounded-xl p-4 space-y-2">
                <h4 className="text-xs font-bold text-blue-300 flex items-center gap-1.5">
                  <span className="material-icons-outlined text-sm">build</span>
                  <span>1. C区 高压配电柜建议保养</span>
                </h4>
                <p className="text-xs text-slate-300 leading-relaxed">
                  基于过去 3 周的红外历史测温，C区 3号开关柜在每天午间高峰期温度提升比其他区域高 3.2℃，建议本周末安排电工进行紧固件防松检查。
                </p>
              </div>

              <div className="bg-blue-950/30 border border-blue-500/30 rounded-xl p-4 space-y-2">
                <h4 className="text-xs font-bold text-blue-300 flex items-center gap-1.5">
                  <span className="material-icons-outlined text-sm">battery_charging_full</span>
                  <span>2. 机器狗电池寿命健康度评估</span>
                </h4>
                <p className="text-xs text-slate-300 leading-relaxed">
                  机器狗动力电池充放电循环 240 次，容量保持率为 96.2%，充电坞触点良好，建议保持当前自动化定时充电策略。
                </p>
              </div>
            </div>
          )}

        </div>

        {/* Footer */}
        <footer className="px-5 py-3 border-t border-slate-800 bg-[#0e172a] flex items-center justify-between shrink-0">
          <span className="text-[11px] text-slate-400">
            报告生成时间：2026-07-30 23:59 · AI 算法模型 v4.2
          </span>
          <div className="flex gap-2">
            <button
              onClick={onClose}
              className="px-4 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold transition-all shadow-md shadow-blue-500/20"
            >
              确定并导出
            </button>
          </div>
        </footer>

      </div>
    </div>
  );
};

export default AiReportModal;
