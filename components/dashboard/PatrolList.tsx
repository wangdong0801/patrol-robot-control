import React, { useState, useEffect } from 'react';

// Mock Data for Patrol Points
const PATROL_POINTS = [
  { id: 'p1', name: 'A-01 入口安检', time: '预计 2分钟', status: 'idle' },
  { id: 'p2', name: 'A-02 4B 货架区', time: '预计 5分钟', status: 'idle' },
  { id: 'p3', name: 'A-03 消防通道东', time: '预计 3分钟', status: 'idle' },
  { id: 'p4', name: 'A-04 后勤卸货口', time: '预计 8分钟', status: 'idle' },
  { id: 'p5', name: 'A-05 充电坞 (终点)', time: '返航', status: 'idle' },
];

interface PatrolListProps {
  onNavigationStateChange?: (isNavigating: boolean) => void;
}

const PatrolList: React.FC<PatrolListProps> = ({ onNavigationStateChange }) => {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [executingId, setExecutingId] = useState<string | null>(null);
  // 'idle' -> 'moving' (for Go and Return progress) -> 'arrived' (Go complete)
  const [executionState, setExecutionState] = useState<'idle' | 'moving' | 'arrived'>('idle');
  // 'go' (Outbound) or 'return' (Inbound)
  const [currentAction, setCurrentAction] = useState<'go' | 'return'>('go'); 
  const [progress, setProgress] = useState(0);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [confirmType, setConfirmType] = useState<'go' | 'return'>('go');

  // Simulation Effect for Movement/Progress
  useEffect(() => {
    let interval: any;
    if (executionState === 'moving') {
        setProgress(0);
        // Simulate 5 seconds duration
        const duration = 5000; 
        const intervalTime = 50; 
        const step = 100 / (duration / intervalTime);

        // Notify parent that navigation is active (locks controls)
        onNavigationStateChange?.(true);

        interval = setInterval(() => {
            setProgress(prev => {
                if (prev >= 100) {
                    clearInterval(interval);
                    
                    // Logic when progress completes
                    if (currentAction === 'return') {
                        // If it was a return trip, reset everything to idle
                        setExecutionState('idle');
                        setExecutingId(null);
                        setSelectedId(null);
                        onNavigationStateChange?.(false); // Unlock controls
                    } else {
                        // If it was a 'go' trip, set to arrived
                        setExecutionState('arrived');
                        onNavigationStateChange?.(false); // Unlock controls (optional, or keep locked if needed)
                        // Note: Depending on requirements, 'arrived' might also need to unlock controls. 
                        // The prompt says "Process ended... release". Assuming arrival releases lock.
                    }
                    return 100;
                }
                return prev + step;
            });
        }, intervalTime);
    }
    return () => clearInterval(interval);
  }, [executionState, currentAction, onNavigationStateChange]);

  const handleItemClick = (id: string) => {
    // If a task is executing (moving or arrived), lock selection of other items
    if (executingId) return;
    
    // Toggle selection
    if (selectedId === id) {
       setSelectedId(null);
    } else {
       setSelectedId(id);
    }
  };

  const handleGoClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    setConfirmType('go');
    setShowConfirmModal(true);
  };
  
  const handleReturnClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    setConfirmType('return');
    setShowConfirmModal(true);
  };

  const confirmExecution = () => {
    if (confirmType === 'go' && selectedId) {
      setExecutingId(selectedId);
      setCurrentAction('go');
      setExecutionState('moving');
    } else if (confirmType === 'return') {
      // For return, we keep the executingId active to show status on the same card, or we could handle it globally.
      // We will keep 'executingId' as is, but change action to 'return' and state to 'moving'
      setCurrentAction('return');
      setExecutionState('moving');
    }
    setShowConfirmModal(false);
  };

  const cancelExecution = () => {
    setShowConfirmModal(false);
  };

  const getTargetName = () => {
    if (confirmType === 'return') return '自动充电坞 (Home)';
    return PATROL_POINTS.find(p => p.id === selectedId)?.name || '';
  };

  return (
    <>
      {/* Confirmation Modal */}
      {showConfirmModal && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
          <div 
            className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm transition-opacity animate-fade-in"
            onClick={cancelExecution}
          ></div>
          <div className="relative bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-700 flex flex-col items-center gap-4 max-w-[320px] w-full animate-fade-in z-10">
             <div className={`w-14 h-14 rounded-full flex items-center justify-center mb-1 ${confirmType === 'return' ? 'bg-amber-100 dark:bg-amber-900/30 text-amber-600' : 'bg-blue-100 dark:bg-blue-900/30 text-blue-600'}`}>
                <span className="material-icons-outlined text-3xl">{confirmType === 'return' ? 'keyboard_return' : 'near_me'}</span>
             </div>
             <div className="text-center">
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">{confirmType === 'return' ? '确认立即返航?' : '确认立即前往?'}</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-2 leading-relaxed">
                  {confirmType === 'return' 
                    ? <>机器人将结束当前任务，自动规划路径返回 <span className="font-bold text-amber-600 dark:text-amber-400">充电坞</span>。</>
                    : <>机器人将中断当前任务，规划最优路径并全速前往 <span className="font-bold text-slate-800 dark:text-slate-200">{getTargetName()}</span>。</>
                  }
                </p>
             </div>
             <div className="flex gap-3 w-full mt-4">
                <button 
                  onClick={cancelExecution}
                  className="flex-1 py-2.5 rounded-xl border border-slate-200 dark:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 font-medium transition-colors text-sm"
                >
                  取消
                </button>
                <button 
                  onClick={confirmExecution}
                  className={`flex-1 py-2.5 rounded-xl text-white font-bold shadow-lg transition-colors text-sm flex items-center justify-center gap-2
                    ${confirmType === 'return' ? 'bg-amber-500 hover:bg-amber-600 shadow-amber-500/20' : 'bg-blue-600 hover:bg-blue-700 shadow-blue-500/20'}
                  `}
                >
                  {confirmType === 'return' ? '确认返航' : '确认前往'}
                </button>
             </div>
          </div>
        </div>
      )}

      <div className="bg-panel-light dark:bg-panel-dark rounded-xl border border-border-light dark:border-border-dark flex flex-col flex-grow overflow-hidden">
        <div className="p-4 border-b border-border-light dark:border-border-dark flex justify-between items-center shrink-0">
          <h3 className="font-bold text-text-light dark:text-white flex items-center gap-2">
            <span className="material-icons-outlined text-dash-primary">directions</span>
            一键直达 (Quick Access)
          </h3>
          {executingId && (
             <span className={`text-[10px] px-2 py-0.5 rounded-full border font-medium animate-pulse flex items-center gap-1
                ${currentAction === 'return'
                   ? 'bg-amber-500/10 text-amber-500 border-amber-500/20'
                   : executionState === 'arrived' 
                      ? 'bg-blue-500/10 text-blue-500 border-blue-500/20' 
                      : 'bg-green-500/10 text-green-500 border-green-500/20'
                }
             `}>
                {currentAction === 'return' ? 'Returning Home' : (executionState === 'arrived' ? 'Target Reached' : 'Task Running')}
             </span>
          )}
        </div>
        
        <div className="flex-grow overflow-y-auto p-4 relative dash-scroll">
          {/* Vertical Line */}
          <div className="absolute left-[29px] top-6 bottom-6 w-0.5 bg-border-light dark:bg-slate-700"></div>

          <div className="space-y-4">
            {PATROL_POINTS.map((point) => {
              const isSelected = selectedId === point.id;
              const isExecuting = executingId === point.id;
              const isLocked = executingId !== null && !isExecuting; 

              // Determine visual styles based on complex state
              const getIndicatorColor = () => {
                 if (!isExecuting) return isSelected ? 'bg-blue-500 scale-110' : 'bg-slate-300 dark:bg-slate-600 group-hover:bg-slate-400';
                 if (currentAction === 'return') return 'bg-amber-500 shadow-[0_0_10px_rgba(245,158,11,0.6)] scale-110';
                 if (executionState === 'arrived') return 'bg-blue-500 scale-110 shadow-[0_0_10px_rgba(59,130,246,0.6)]';
                 return 'bg-green-500 shadow-[0_0_10px_rgba(34,197,94,0.6)] scale-110';
              };

              const getCardStyle = () => {
                 if (!isExecuting) {
                    return isSelected 
                       ? 'bg-blue-50 dark:bg-blue-900/10 border-blue-500/50 shadow-md translate-x-1' 
                       : 'bg-transparent border-transparent hover:bg-slate-50 dark:hover:bg-slate-800/50';
                 }
                 if (currentAction === 'return') return 'bg-amber-50 dark:bg-amber-900/10 border-amber-500/50 shadow-md';
                 if (executionState === 'arrived') return 'bg-blue-50 dark:bg-blue-900/10 border-blue-500/50 shadow-md';
                 return 'bg-green-50 dark:bg-green-900/10 border-green-500/50 shadow-md';
              };

              return (
                <div 
                  key={point.id} 
                  onClick={() => !isLocked && handleItemClick(point.id)}
                  className={`relative pl-10 transition-all duration-300 ${isLocked ? 'opacity-40 grayscale cursor-not-allowed' : 'cursor-pointer'}`}
                >
                   {/* Timeline Node */}
                   <div className={`absolute left-[21px] top-4 w-4 h-4 rounded-full border-[3px] border-panel-light dark:border-panel-dark z-10 transition-colors duration-300 ${getIndicatorColor()}`}>
                      {isExecuting && executionState === 'moving' && <div className={`absolute inset-0 rounded-full animate-ping opacity-75 ${currentAction === 'return' ? 'bg-amber-500' : 'bg-green-500'}`}></div>}
                   </div>

                   {/* Card Body */}
                   <div className={`rounded-xl border transition-all duration-300 overflow-hidden ${getCardStyle()}`}>
                      <div className="p-3">
                         <div className="flex justify-between items-start">
                            <div className={`text-sm font-bold transition-colors 
                                ${isExecuting 
                                    ? (currentAction === 'return' ? 'text-amber-600 dark:text-amber-400' : (executionState === 'arrived' ? 'text-blue-600 dark:text-blue-400' : 'text-green-600 dark:text-green-400'))
                                    : isSelected ? 'text-blue-600 dark:text-blue-400' : 'text-text-light dark:text-white'
                                }`}>
                               {point.name}
                            </div>
                            <div className="text-xs text-muted-light dark:text-slate-500 font-mono mt-0.5">
                               {point.time}
                            </div>
                         </div>
                         
                         {/* Moving Progress (Both Go and Return) */}
                         {isExecuting && executionState === 'moving' && (
                            <div className="mt-2">
                               <div className={`flex justify-between items-center text-xs font-medium mb-1 ${currentAction === 'return' ? 'text-amber-600 dark:text-amber-400' : 'text-green-600 dark:text-green-400'}`}>
                                   <div className="flex items-center gap-1">
                                      <span className="material-icons-outlined text-sm animate-spin">sync</span>
                                      {currentAction === 'return' ? '正在自动返航...' : '正在前往目标点...'}
                                   </div>
                                   <span>{Math.round(progress)}%</span>
                               </div>
                               <div className="h-1.5 w-full bg-gray-200 dark:bg-slate-700 rounded-full overflow-hidden">
                                  <div 
                                    className={`h-full transition-all duration-100 ease-linear rounded-full ${currentAction === 'return' ? 'bg-amber-500' : 'bg-green-500'}`}
                                    style={{ width: `${progress}%` }}
                                  ></div>
                               </div>
                            </div>
                         )}

                         {/* Arrived State: Status Text */}
                         {isExecuting && executionState === 'arrived' && currentAction === 'go' && (
                            <div className="mt-2 text-xs text-blue-600 dark:text-blue-400 font-medium flex items-center gap-1">
                               <span className="material-icons-outlined text-sm">check_circle</span>
                               已到达目标点
                            </div>
                         )}

                         {/* Default State: Go Button */}
                         <div className={`
                            grid transition-all duration-300 ease-in-out
                            ${isSelected && !isExecuting ? 'grid-rows-[1fr] opacity-100 mt-3' : 'grid-rows-[0fr] opacity-0 mt-0'}
                         `}>
                            <div className="overflow-hidden">
                               <button 
                                 onClick={handleGoClick}
                                 className="w-full py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-xs font-bold shadow-lg shadow-blue-500/20 active:scale-95 transition-all flex items-center justify-center gap-2"
                               >
                                 <span className="material-icons-outlined text-sm">near_me</span>
                                 立即前往
                               </button>
                            </div>
                         </div>
                         
                         {/* Arrived State: Return Button (Only shown when arrived at destination) */}
                         {isExecuting && executionState === 'arrived' && currentAction === 'go' && (
                            <div className="mt-3 animate-fade-in">
                               <button 
                                 onClick={handleReturnClick}
                                 className="w-full py-2 bg-amber-500 hover:bg-amber-600 text-white rounded-lg text-xs font-bold shadow-lg shadow-amber-500/20 active:scale-95 transition-all flex items-center justify-center gap-2"
                               >
                                 <span className="material-icons-outlined text-sm">keyboard_return</span>
                                 一键返航
                               </button>
                            </div>
                         )}
                      </div>
                   </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </>
  );
};

export default PatrolList;