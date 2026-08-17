import React, { useState } from 'react';
import LiveFeed from './dashboard/LiveFeed';
import SecondaryFeeds from './dashboard/SecondaryFeeds';
import ControlPanel from './dashboard/ControlPanel';
import MiniMap from './dashboard/MiniMap';
import PatrolList from './dashboard/PatrolList';

interface LiveMonitorProps {
  onBack: () => void;
}

const LiveMonitor: React.FC<LiveMonitorProps> = ({ onBack }) => {
  // Global state to track if the robot is currently performing an autonomous navigation task (Go or Return)
  const [isNavigating, setIsNavigating] = useState(false);

  return (
    <div className="bg-background-light dark:bg-background-dark text-text-light dark:text-text-dark h-full w-full transition-colors duration-200 antialiased overflow-hidden flex flex-col animate-fade-in">
      
      <main className="p-4 h-full overflow-hidden flex flex-col gap-4">
        {/* Compact Title Bar */}
        <div className="flex items-center justify-between shrink-0 h-10">
          <div className="flex items-center gap-3">
            <button 
              onClick={onBack}
              className="w-8 h-8 rounded-lg bg-white dark:bg-panel-dark border border-border-light dark:border-border-dark flex items-center justify-center hover:bg-gray-50 dark:hover:bg-slate-800 transition-colors shadow-sm group"
              title="返回总览"
            >
              <span className="material-icons-outlined text-text-light dark:text-white group-hover:-translate-x-0.5 transition-transform text-lg">arrow_back</span>
            </button>
            <h2 className="text-lg font-bold text-text-light dark:text-white leading-none">实时监控与控制</h2>
            <div className="h-4 w-px bg-border-light dark:bg-border-dark mx-1"></div>
            <div className="flex items-center gap-2 text-muted-light dark:text-muted-dark text-xs font-mono">
              <span className="font-medium text-text-light dark:text-white">山猫M20-Pro</span>
              <span className="text-gray-300 dark:text-gray-600">•</span>
              <span>4B 巡逻区</span>
            </div>
          </div>
          
          {/* Right side status indicators */}
          <div className="flex items-center gap-3 text-xs">
             <div className="flex items-center gap-1.5 px-2 py-1 bg-green-500/10 text-green-600 dark:text-green-400 rounded border border-green-500/20">
                <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></span>
                LIVE
             </div>
             <div className="text-muted-light dark:text-muted-dark font-mono">
                1080p60 • 34ms
             </div>
          </div>
        </div>

        {/* Main Grid Layout - Compact Spacing */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 h-full min-h-0 pb-1">
          
          {/* Left Column (Video Feeds & Controls) - Span 8 */}
          <div className="col-span-1 md:col-span-8 flex flex-col gap-4 h-full overflow-hidden">
            {/* 1. Main Live Feed - Grows to fill space */}
            <LiveFeed />
            
            {/* 2. Secondary Feeds (Rear & Thermal) */}
            <SecondaryFeeds />
            
            {/* 3. Control Panel (Movement, Zoom, Operations) */}
            {/* Pass isNavigating prop to disable controls during movement */}
            <ControlPanel isNavigating={isNavigating} />
          </div>

          {/* Right Column (Map & Patrol List) - Span 4 */}
          <div className="col-span-1 md:col-span-4 flex flex-col gap-4 h-full overflow-hidden">
            {/* 1. Mini Map */}
            <div className="h-[35%] shrink-0 flex flex-col">
              <MiniMap />
            </div>

            {/* 2. Patrol Points List */}
            {/* Callback to update global navigation state */}
            <div className="flex-grow min-h-0 flex flex-col">
              <PatrolList onNavigationStateChange={setIsNavigating} />
            </div>
          </div>

        </div>
      </main>
    </div>
  );
};

export default LiveMonitor;