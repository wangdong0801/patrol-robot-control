import React, { useState, useRef, useEffect } from 'react';

interface ControlPanelProps {
  isNavigating?: boolean;
}

const ControlPanel: React.FC<ControlPanelProps> = ({ isNavigating = false }) => {
  // Toggle states for visual feedback
  const [isStanding, setIsStanding] = useState(true);
  const [isCharging, setIsCharging] = useState(false);
  const [isLightOn, setIsLightOn] = useState(false);
  
  // Simulation of active task state (In a real app, this comes from props or global store)
  const isPatrolActive = true; 

  // Modal State
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [pendingAction, setPendingAction] = useState<{ label: string, fn: () => void } | null>(null);

  // Joystick State
  const [joystickPos, setJoystickPos] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const joystickContainerRef = useRef<HTMLDivElement>(null);

  // Action Handler with Confirmation Logic
  const handleActionRequest = (label: string, actionFn: () => void, isActive: boolean) => {
    if (isNavigating) return; // Prevent actions if navigating

    if (!isPatrolActive || isActive) {
      actionFn();
    } else {
      setPendingAction({ label, fn: actionFn });
      setShowConfirmModal(true);
    }
  };

  const confirmAction = () => {
    if (pendingAction) {
      pendingAction.fn();
    }
    setShowConfirmModal(false);
    setPendingAction(null);
  };

  const cancelAction = () => {
    setShowConfirmModal(false);
    setPendingAction(null);
  };

  // Joystick Logic
  const handleStart = (clientX: number, clientY: number) => {
    if (isNavigating) return; // Disable joystick start
    setIsDragging(true);
    updateJoystickPos(clientX, clientY);
  };

  const updateJoystickPos = (clientX: number, clientY: number) => {
    if (!joystickContainerRef.current) return;
    
    const rect = joystickContainerRef.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    
    const dx = clientX - centerX;
    const dy = clientY - centerY;
    const distance = Math.sqrt(dx * dx + dy * dy);
    const maxRadius = 32;

    if (distance <= maxRadius) {
        setJoystickPos({ x: dx, y: dy });
    } else {
        const ratio = maxRadius / distance;
        setJoystickPos({ x: dx * ratio, y: dy * ratio });
    }
  };

  useEffect(() => {
    const handleMove = (e: MouseEvent | TouchEvent) => {
      if (!isDragging) return;
      
      let clientX, clientY;
      if ('touches' in e) {
        clientX = e.touches[0].clientX;
        clientY = e.touches[0].clientY;
      } else {
        clientX = (e as MouseEvent).clientX;
        clientY = (e as MouseEvent).clientY;
      }
      
      updateJoystickPos(clientX, clientY);
    };

    const handleEnd = () => {
      setIsDragging(false);
      setJoystickPos({ x: 0, y: 0 });
    };

    if (isDragging) {
      window.addEventListener('mousemove', handleMove);
      window.addEventListener('mouseup', handleEnd);
      window.addEventListener('touchmove', handleMove);
      window.addEventListener('touchend', handleEnd);
    }

    return () => {
      window.removeEventListener('mousemove', handleMove);
      window.removeEventListener('mouseup', handleEnd);
      window.removeEventListener('touchmove', handleMove);
      window.removeEventListener('touchend', handleEnd);
    };
  }, [isDragging]);

  // Common disabled style class
  const disabledClass = isNavigating ? "opacity-50 grayscale cursor-not-allowed pointer-events-none" : "";

  return (
    <>
      <style>{`
        @keyframes shimmer-slide {
          0% { transform: translateX(-100%) skewX(-15deg); }
          100% { transform: translateX(200%) skewX(-15deg); }
        }
        .animate-shimmer {
          animation: shimmer-slide 2s cubic-bezier(0.4, 0, 0.2, 1) infinite;
        }
      `}</style>

      {/* Confirmation Modal */}
      {showConfirmModal && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
          <div 
            className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm transition-opacity animate-fade-in"
            onClick={cancelAction}
          ></div>
          <div className="relative bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-700 flex flex-col items-center gap-3 max-w-[300px] w-full animate-fade-in z-10">
             <div className="w-12 h-12 rounded-full bg-amber-100 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400 flex items-center justify-center mb-1">
                <span className="material-icons-outlined text-3xl">warning_amber</span>
             </div>
             <h3 className="text-lg font-bold text-slate-900 dark:text-white text-center">终止当前任务?</h3>
             <p className="text-sm text-slate-500 dark:text-slate-400 text-center leading-relaxed">
               机器人正在执行自动巡逻任务。执行 <span className="font-bold text-slate-800 dark:text-slate-200">{pendingAction?.label}</span> 操作将强制结束当前任务。
             </p>
             <div className="flex gap-3 w-full mt-4">
                <button 
                  onClick={cancelAction}
                  className="flex-1 py-2 rounded-lg border border-slate-200 dark:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 font-medium transition-colors text-sm"
                >
                  取消
                </button>
                <button 
                  onClick={confirmAction}
                  className="flex-1 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white font-medium shadow-lg shadow-red-500/20 transition-colors text-sm"
                >
                  终止并执行
                </button>
             </div>
          </div>
        </div>
      )}

      {isNavigating && (
        <div className="fixed top-16 left-1/2 -translate-x-1/2 bg-blue-600/90 text-white px-4 py-1.5 rounded-full z-50 text-xs font-bold shadow-lg animate-pulse backdrop-blur flex items-center gap-2 pointer-events-none">
           <span className="material-icons-outlined text-sm animate-spin">sync</span>
           自动导航接管中... (Controls Locked)
        </div>
      )}

      <div className="h-48 shrink-0 bg-panel-light dark:bg-panel-dark rounded-xl border border-border-light dark:border-border-dark p-1 shadow-sm select-none flex gap-1 relative z-0">
        
        {/* 1. Camera Control (PTZ) - Joystick Section */}
        <div className={`flex flex-col items-center gap-2 p-3 w-[160px] h-full bg-slate-50 dark:bg-slate-800/50 rounded-lg border border-transparent dark:border-white/5 relative group overflow-hidden ${disabledClass}`}>
          {/* Subtle background decoration */}
          <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity bg-gradient-to-b from-transparent to-slate-200/20 dark:to-slate-700/20 pointer-events-none"></div>
          
          {/* Title */}
          <div className="w-full px-1 mb-2 shrink-0 flex justify-start z-10">
            <span className="text-xs font-bold text-blue-600 dark:text-blue-400 tracking-wide">云台控制</span>
          </div>
          
          {/* Content */}
          <div className="flex-1 w-full flex items-center justify-center relative z-10">
              <div className="relative w-28 h-28 flex items-center justify-center">
                  {/* Indicators */}
                  <span className={`material-icons-outlined text-sm absolute top-0 left-1/2 -translate-x-1/2 text-muted-light dark:text-muted-dark pointer-events-none transition-colors duration-300 ${joystickPos.y < -10 ? 'text-dash-primary drop-shadow-[0_0_5px_rgba(59,130,246,0.8)]' : ''}`}>keyboard_arrow_up</span>
                  <span className={`material-icons-outlined text-sm absolute bottom-0 left-1/2 -translate-x-1/2 text-muted-light dark:text-muted-dark pointer-events-none transition-colors duration-300 ${joystickPos.y > 10 ? 'text-dash-primary drop-shadow-[0_0_5px_rgba(59,130,246,0.8)]' : ''}`}>keyboard_arrow_down</span>
                  <span className={`material-icons-outlined text-sm absolute left-0 top-1/2 -translate-y-1/2 text-muted-light dark:text-muted-dark pointer-events-none transition-colors duration-300 ${joystickPos.x < -10 ? 'text-dash-primary drop-shadow-[0_0_5px_rgba(59,130,246,0.8)]' : ''}`}>keyboard_arrow_left</span>
                  <span className={`material-icons-outlined text-sm absolute right-0 top-1/2 -translate-y-1/2 text-muted-light dark:text-muted-dark pointer-events-none transition-colors duration-300 ${joystickPos.x > 10 ? 'text-dash-primary drop-shadow-[0_0_5px_rgba(59,130,246,0.8)]' : ''}`}>keyboard_arrow_right</span>

                  {/* Joystick Base */}
                  <div 
                      ref={joystickContainerRef}
                      className="w-20 h-20 rounded-full bg-white dark:bg-slate-700 border-2 border-slate-200 dark:border-slate-600 shadow-[inset_0_2px_4px_rgba(0,0,0,0.1)] relative cursor-pointer touch-none hover:border-dash-primary/50 transition-colors"
                      onMouseDown={(e) => handleStart(e.clientX, e.clientY)}
                      onTouchStart={(e) => handleStart(e.touches[0].clientX, e.touches[0].clientY)}
                  >
                      {/* Joystick Stick */}
                      <div 
                          className={`absolute top-1/2 left-1/2 w-10 h-10 -ml-5 -mt-5 rounded-full shadow-[0_4px_6px_-1px_rgba(0,0,0,0.3),0_2px_4px_-1px_rgba(0,0,0,0.1)] border border-white/50 dark:border-white/10 flex items-center justify-center z-10 transition-transform duration-75
                              ${isDragging ? 'bg-dash-primary scale-95' : 'bg-slate-100 dark:bg-slate-500'}
                          `}
                          style={{ 
                              transform: `translate(${joystickPos.x}px, ${joystickPos.y}px)` 
                          }}
                      >
                          <div className={`w-3 h-3 rounded-full ${isDragging ? 'bg-white' : 'bg-slate-300 dark:bg-slate-300'}`}></div>
                          <div className="absolute top-1.5 left-2 w-3 h-1.5 bg-white/60 rounded-full blur-[0.5px]"></div>
                      </div>
                  </div>
              </div>
          </div>
        </div>

        {/* 2. Zoom Control */}
        <div className={`flex flex-col items-center gap-2 p-3 w-[80px] h-full bg-slate-50 dark:bg-slate-800/50 rounded-lg border border-transparent dark:border-white/5 ${disabledClass}`}>
          <div className="w-full px-1 mb-2 shrink-0 flex justify-start">
            <span className="text-xs font-bold text-blue-600 dark:text-blue-400 tracking-wide">聚焦</span>
          </div>
          <div className="flex-1 w-full flex flex-col items-center justify-center gap-2">
             <button className="flex-1 w-full rounded-lg bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 flex items-center justify-center text-slate-500 dark:text-slate-300 hover:text-white hover:bg-dash-primary hover:border-dash-primary transition-all shadow-sm active:scale-95" title="Zoom In">
                <span className="material-icons-outlined text-xl">add</span>
             </button>
             <button className="flex-1 w-full rounded-lg bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 flex items-center justify-center text-slate-500 dark:text-slate-300 hover:text-white hover:bg-dash-primary hover:border-dash-primary transition-all shadow-sm active:scale-95" title="Zoom Out">
                <span className="material-icons-outlined text-xl">remove</span>
             </button>
          </div>
        </div>

        {/* 3. Operations - Robot Dog Controls */}
        <div className="flex flex-col p-3 flex-grow h-full bg-slate-50 dark:bg-slate-800/50 rounded-lg border border-transparent dark:border-white/5 ml-1">
          <div className="flex justify-between items-center mb-2 px-1 shrink-0">
              <span className="text-xs font-bold text-blue-600 dark:text-blue-400 tracking-wide">操作指令</span>
              <div className="flex gap-1">
                  <span className={`w-1.5 h-1.5 rounded-full ${isNavigating ? 'bg-amber-500' : 'bg-green-500'} animate-pulse`}></span>
                  <span className={`text-[10px] ${isNavigating ? 'text-amber-500' : 'text-green-600 dark:text-green-400'} font-bold`}>{isNavigating ? 'Auto-Nav' : 'Ready'}</span>
              </div>
          </div>
          
          <div className="grid grid-cols-2 gap-3 flex-1">
             {/* Button 1: Lie Down - Disabled when navigating */}
             <button 
               onClick={() => handleActionRequest('趴下', () => setIsStanding(false), !isStanding)}
               className={`relative overflow-hidden rounded-xl border flex flex-col items-center justify-center gap-1 transition-all shadow-sm active:scale-[0.98]
                 ${disabledClass}
                 ${!isStanding
                   ? 'bg-gradient-to-br from-purple-500 to-purple-600 text-white border-purple-500 shadow-purple-500/20' 
                   : 'bg-white dark:bg-slate-700 border-slate-200 dark:border-slate-600 text-purple-600 dark:text-purple-400 hover:border-purple-400'
                 }`}
             >
                <div className="flex items-center gap-2">
                    <span className="material-icons-outlined text-xl">airline_seat_flat</span>
                    <span className="font-bold text-sm">趴下</span>
                </div>
                <span className="text-[10px] opacity-70 font-medium">Lie Down</span>
             </button>

             {/* Button 2: Stand Up - Disabled when navigating */}
             <button 
               onClick={() => handleActionRequest('站立', () => setIsStanding(true), isStanding)}
               className={`relative overflow-hidden rounded-xl border flex flex-col items-center justify-center gap-1 transition-all shadow-sm active:scale-[0.98]
                 ${disabledClass}
                 ${isStanding
                   ? 'bg-gradient-to-br from-blue-500 to-blue-600 text-white border-blue-500 shadow-blue-500/20' 
                   : 'bg-white dark:bg-slate-700 border-slate-200 dark:border-slate-600 text-blue-600 dark:text-blue-400 hover:border-blue-400'
                 }`}
             >
                <div className="flex items-center gap-2">
                    <span className="material-icons-outlined text-xl">accessibility_new</span>
                    <span className="font-bold text-sm">站立</span>
                </div>
                <span className="text-[10px] opacity-70 font-medium">Stand Up</span>
             </button>

             {/* Button 3: Light - ALWAYS ENABLED (No disabledClass) */}
             <button 
               onClick={() => setIsLightOn(!isLightOn)}
               className={`relative overflow-hidden rounded-xl border flex flex-col items-center justify-center gap-1 transition-all shadow-sm active:scale-[0.98]
                 ${isLightOn
                   ? 'bg-gradient-to-br from-amber-400 to-amber-500 text-white border-amber-400 shadow-amber-500/20' 
                   : 'bg-white dark:bg-slate-700 border-slate-200 dark:border-slate-600 text-amber-500 dark:text-amber-400 hover:border-amber-400'
                 }`}
             >
                <div className="flex items-center gap-2">
                  <span className="material-icons-outlined text-xl">{isLightOn ? 'flashlight_on' : 'highlight'}</span>
                  <span className="font-bold text-sm">照明</span>
                </div>
                <span className="text-[10px] opacity-70 font-medium">{isLightOn ? 'ON' : 'OFF'}</span>
             </button>

             {/* Button 4: Recharge - Disabled when navigating */}
             <button 
               onClick={() => handleActionRequest(isCharging ? '停止充电' : '回充', () => setIsCharging(!isCharging), isCharging)}
               className={`relative overflow-hidden rounded-xl border flex flex-col items-center justify-center gap-1 transition-all shadow-sm active:scale-[0.98]
                 ${disabledClass}
                 ${isCharging
                   ? 'bg-gradient-to-br from-emerald-500 to-emerald-600 text-white border-emerald-500 shadow-emerald-500/20' 
                   : 'bg-white dark:bg-slate-700 border-slate-200 dark:border-slate-600 text-emerald-600 dark:text-emerald-400 hover:border-emerald-400'
                 }`}
             >
                {/* Active Shimmer Overlay */}
                {isCharging && (
                  <div className="absolute inset-0 w-full h-full pointer-events-none overflow-hidden">
                     <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent w-full h-full animate-shimmer"></div>
                  </div>
                )}

                <div className="flex items-center gap-2 relative z-10">
                  <span className={`material-icons-outlined text-xl ${isCharging ? 'animate-pulse' : ''}`}>{isCharging ? 'battery_charging_full' : 'battery_saver'}</span>
                  <span className="font-bold text-sm">{isCharging ? '充电中' : '回充'}</span>
                </div>
                <span className="text-[10px] opacity-70 font-medium relative z-10">Recharge</span>
             </button>
          </div>
        </div>
      </div>
    </>
  );
};

export default ControlPanel;