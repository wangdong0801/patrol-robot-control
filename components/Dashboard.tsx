import React, { useState, useEffect } from 'react';
import Header from './dashboard/Header';
import LiveFeed from './dashboard/LiveFeed';
import TaskPanel from './dashboard/TaskPanel';
import QuickActions from './dashboard/QuickActions';
import MiniMap from './dashboard/MiniMap';
import StatusWidget from './dashboard/StatusWidget';
import AlertsWidget from './dashboard/AlertsWidget';
import AlertCenter from './AlertCenter';
import MediaCenter from './MediaCenter';
import LiveMonitor from './LiveMonitor';
import WeeklyReport from './WeeklyReport';
import GlobalSearchModal from './GlobalSearchModal';
import { SearchItem } from '../data/searchRegistry';

interface DashboardProps {
  onLogout: () => void;
}

const Dashboard: React.FC<DashboardProps> = ({ onLogout }) => {
  const [currentView, setCurrentView] = useState<'dashboard' | 'alerts' | 'media' | 'live' | 'report'>('dashboard');
  const [isHeaderCollapsed, setIsHeaderCollapsed] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  
  // System Status State
  const [isSystemError, setIsSystemError] = useState(false);
  const [showErrorModal, setShowErrorModal] = useState(false);

  // Global Patrol State Synchronization
  const [isPatrolActive, setIsPatrolActive] = useState(false);
  const [patrolToggleTrigger, setPatrolToggleTrigger] = useState(0);
  const [taskCenterTrigger, setTaskCenterTrigger] = useState(0);
  const [patrolInfo, setPatrolInfo] = useState<{
    isPlaying: boolean;
    progress: number;
    isCompleted: boolean;
  }>({
    isPlaying: false,
    progress: 0,
    isCompleted: false,
  });

  const handleTogglePatrolFromQuickActions = () => {
    setPatrolToggleTrigger((prev) => prev + 1);
  };

  const handleOpenTaskCenterFromQuickActions = () => {
    setTaskCenterTrigger((prev) => prev + 1);
  };

  const handlePatrolStateChange = (active: boolean) => {
    setIsPatrolActive(active);
  };

  const handlePatrolInfoChange = (info: { isPlaying: boolean; progress: number; isCompleted: boolean }) => {
    setPatrolInfo(info);
    setIsPatrolActive(info.isPlaying);
  };

  // Global shortcut for Cmd+K / Ctrl+K
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleNotificationClick = () => {
    // Simulate a critical error event when clicking notification bell
    setIsSystemError(true);
    setShowErrorModal(true);
  };

  const closeErrorModal = () => {
    setShowErrorModal(false);
  };

  const handleSearchResultSelect = (item: SearchItem) => {
    if (item.actionPayload) {
      if (item.actionPayload.view) {
        setCurrentView(item.actionPayload.view);
      }
      if (item.actionPayload.commandType === 'trigger_error') {
        setIsSystemError(true);
        setShowErrorModal(true);
      }
    }
  };

  const [dockToastNotice, setDockToastNotice] = useState<string | null>(null);

  const handleReturnToDock = () => {
    setDockToastNotice('已成功发送“一键回桩”指令，机器人正在自主返航...');
    setTimeout(() => {
      setDockToastNotice(null);
    }, 3500);
  };

  const renderContent = () => {
    switch (currentView) {
      case 'alerts':
        return <AlertCenter onBack={() => setCurrentView('dashboard')} />;
      case 'media':
        return <MediaCenter onBack={() => setCurrentView('dashboard')} />;
      case 'live':
        return <LiveMonitor onBack={() => setCurrentView('dashboard')} />;
      case 'report':
        return <WeeklyReport onBack={() => setCurrentView('dashboard')} />;
      default:
        return (
          <main className="p-4 pt-2.5 pb-4 flex-1 h-full min-h-0 overflow-hidden flex flex-col gap-2.5 animate-fade-in relative">
            {/* Return to Dock Floating Toast Notice */}
            {dockToastNotice && (
              <div className="absolute top-12 left-1/2 -translate-x-1/2 z-50 bg-red-600/95 text-white text-xs font-bold px-3.5 py-1.5 rounded-full shadow-xl backdrop-blur-md border border-red-400/50 flex items-center gap-2 animate-fade-in">
                <span className="material-icons-outlined text-sm animate-spin">sync</span>
                <span>{dockToastNotice}</span>
              </div>
            )}

            {/* Top Subheader: Device Info & Return to Dock */}
            <div className="flex justify-between items-center shrink-0 h-7 px-1 transition-all duration-300">
              <div className="flex items-center h-full gap-2">
                {/* 顶部栏收起时的品牌注入 */}
                {isHeaderCollapsed && (
                  <div className="flex items-center gap-2 pr-4 border-r border-border-light dark:border-border-dark animate-fade-in mr-2">
                    <div className="w-6 h-6 bg-dash-primary rounded-md flex items-center justify-center shadow-sm">
                      <span className="material-icons-outlined text-white text-sm">smart_toy</span>
                    </div>
                    <h1 className="font-black tracking-tight text-text-light dark:text-white uppercase text-base leading-none hidden sm:block">
                      UltronBot
                    </h1>
                  </div>
                )}
                {/* 当前机器人信息 */}
                <div className="flex items-center gap-2">
                  <h2 className={`font-semibold text-slate-500 dark:text-slate-400 tracking-tight transition-all duration-300 ${
                    isHeaderCollapsed ? 'text-xs' : 'text-sm'
                  }`}>
                    山猫M20-Pro-553
                  </h2>
                  <div className="flex items-center gap-1.5 opacity-80">
                    <span className={`w-1.5 h-1.5 rounded-full animate-pulse ${isSystemError ? 'bg-red-500' : 'bg-green-500'}`} />
                    <span className="text-[10px] text-slate-400 font-mono">ID: R-2049</span>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${
                      isSystemError
                        ? 'bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 border-red-200 dark:border-red-800'
                        : 'bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400 border border-green-200 dark:border-green-800'
                    }`}>
                      {isSystemError ? '离线' : '在线'}
                    </span>
                  </div>
                </div>
              </div>

              {/* 操作按钮 */}
              <div>
                <button
                  onClick={handleReturnToDock}
                  className="group flex items-center gap-1.5 px-3 py-1 bg-red-600 hover:bg-red-700 text-white rounded-md shadow-sm shadow-red-500/20 active:scale-95 transition-all overflow-hidden relative"
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700"></div>
                  <span className="material-icons-outlined text-xs">settings_backup_restore</span>
                  <span className="font-bold text-[10px] tracking-wide">一键回桩</span>
                </button>
              </div>
            </div>

            {/* Home Dashboard Grid Layout */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-4 flex-1 min-h-0 pb-0">
              
              {/* Left Column (Video & Actions) */}
              <div className="col-span-1 md:col-span-8 flex flex-col gap-4 h-full min-h-0">
                <LiveFeed isOffline={isSystemError} onReturnToDock={handleReturnToDock} />
                <TaskPanel 
                  isPatrolActive={isPatrolActive}
                  patrolToggleTrigger={patrolToggleTrigger}
                  taskCenterTrigger={taskCenterTrigger}
                  onPatrolStateChange={handlePatrolStateChange}
                  onPatrolInfoChange={handlePatrolInfoChange}
                />
                <QuickActions 
                  onTogglePatrol={handleTogglePatrolFromQuickActions}
                  onOpenTaskCenter={handleOpenTaskCenterFromQuickActions}
                  onOpenAlerts={() => setCurrentView('alerts')} 
                  onOpenMedia={() => setCurrentView('media')}
                  onOpenLive={() => setCurrentView('live')}
                  isPatrolActive={isPatrolActive}
                  patrolInfo={patrolInfo}
                  isSystemError={isSystemError}
                />
              </div>

              {/* Right Column (Map & Status) */}
              <div className="col-span-1 md:col-span-4 flex flex-col gap-4 h-full min-h-0 overflow-hidden">
                <MiniMap />
                <StatusWidget />
                <AlertsWidget />
              </div>

            </div>
          </main>
        );
    }
  };

  return (
    <div className="bg-background-light dark:bg-background-dark text-text-light dark:text-text-dark h-screen w-screen transition-colors duration-200 antialiased overflow-hidden flex flex-col">
      {/* Persistent Header */}
      <Header 
        onLogout={onLogout} 
        onNavigateHome={() => setCurrentView('dashboard')}
        isCollapsed={isHeaderCollapsed}
        onToggleCollapse={() => setIsHeaderCollapsed(!isHeaderCollapsed)}
        onNotificationClick={handleNotificationClick}
        onOpenSearch={() => setIsSearchOpen(true)}
      />
      
      {/* Main Content Area - Flex Grow to fill remaining space */}
      <div className="flex-1 min-h-0 overflow-hidden relative flex flex-col h-full">
        {renderContent()}
      </div>

      {/* Global Spotlight Search Modal */}
      <GlobalSearchModal 
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        onSelectItem={handleSearchResultSelect}
      />

      {/* Critical System Error Modal */}
      {showErrorModal && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
           {/* Backdrop */}
           <div 
             className="absolute inset-0 bg-slate-900/80 backdrop-blur-sm transition-opacity animate-fade-in"
             onClick={closeErrorModal}
           ></div>
           
           {/* Modal Card */}
           <div className="relative bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-2xl border-2 border-red-500/50 flex flex-col items-center gap-4 max-w-[360px] w-full animate-fade-in z-20">
              <div className="w-16 h-16 rounded-full bg-red-100 dark:bg-red-900/30 text-red-600 flex items-center justify-center mb-1 shrink-0">
                 <span className="material-icons-outlined text-4xl animate-pulse">gpp_bad</span>
              </div>
              <div className="text-center">
                 <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">机器狗异常告警</h3>
                 <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
                   检测到 Robot-01 动力系统关键故障。为防止设备损坏，已强制停止所有任务并锁定操作权限。
                 </p>
              </div>
              <button 
                onClick={closeErrorModal}
                className="w-full py-3 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold shadow-lg shadow-red-500/30 transition-all active:scale-95"
              >
                确认并锁定系统
              </button>
           </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;