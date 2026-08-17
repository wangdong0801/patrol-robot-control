import React from 'react';
import { IMAGES } from '../../constants';

interface HeaderProps {
  onLogout: () => void;
  onNavigateHome: () => void;
  isCollapsed: boolean;
  onToggleCollapse: () => void;
  onNotificationClick: () => void;
  onOpenSearch: () => void;
}

const Header: React.FC<HeaderProps> = ({ onLogout, onNavigateHome, isCollapsed, onToggleCollapse, onNotificationClick, onOpenSearch }) => {
  return (
    <header 
      className={`
        bg-panel-light dark:bg-panel-dark border-b border-border-light dark:border-border-dark 
        flex items-center justify-between px-6 sticky top-0 z-[100] transition-all duration-300 ease-in-out shadow-sm
        ${isCollapsed ? 'h-0 border-b-0 overflow-visible delay-0' : 'h-12 overflow-hidden'}
      `}
    >
      {/* Left: Branding (Hidden when collapsed) */}
      <div 
        className={`flex items-center gap-4 cursor-pointer group select-none transition-all duration-200 ${isCollapsed ? 'opacity-0 pointer-events-none -translate-y-4' : 'opacity-100 translate-y-0'}`}
        onClick={onNavigateHome}
        title="返回主页"
      >
        <div className="w-8 h-8 bg-dash-primary rounded-lg flex items-center justify-center shadow-lg shadow-primary/30">
          <span className="material-icons-outlined text-white text-xl">smart_toy</span>
        </div>
        <div className="flex items-center gap-2">
          <h1 className="font-black tracking-tight text-text-light dark:text-white uppercase text-lg group-hover:text-dash-primary transition-colors">
            UltronBot System
          </h1>
        </div>
      </div>

      {/* Center: Toggle Button (Always Visible) */}
      {/* When collapsed, it hangs from the top (top-0). When expanded, it centers (top-1/2) */}
      <div className={`absolute left-1/2 -translate-x-1/2 z-20 transition-all duration-300 ${isCollapsed ? 'top-0' : 'top-1/2 -translate-y-1/2'}`}>
        <button 
          onClick={(e) => {
            e.stopPropagation();
            onToggleCollapse();
          }}
          className={`
            w-12 h-5 rounded-b-lg flex items-center justify-center transition-all shadow-md border-x border-b border-border-light dark:border-border-dark
            ${isCollapsed 
               ? 'bg-panel-light dark:bg-panel-dark text-gray-400 hover:text-dash-primary hover:h-6' 
               : 'bg-transparent text-gray-300 hover:text-dash-primary border-transparent shadow-none'
            }
          `}
          title={isCollapsed ? "展开顶部栏" : "收起顶部栏"}
        >
          <span className="material-icons-outlined text-lg transition-transform duration-300">
             {isCollapsed ? 'expand_more' : 'expand_less'}
          </span>
        </button>
      </div>

      {/* Right: Controls (Hidden when collapsed) */}
      <div className={`flex items-center gap-4 transition-all duration-200 ${isCollapsed ? 'opacity-0 pointer-events-none -translate-y-4' : 'opacity-100 translate-y-0'}`}>
        <div className="flex items-center gap-2">
          <button 
            onClick={onNotificationClick}
            className="p-1.5 rounded-lg hover:bg-background-light dark:hover:bg-slate-700 text-muted-light dark:text-muted-dark transition-colors relative"
          >
            <span className="material-icons-outlined text-xl">notifications</span>
            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-dash-danger rounded-full border-2 border-panel-dark"></span>
          </button>
          <div className="h-6 w-px bg-border-light dark:border-border-dark mx-1"></div>
          <button 
            onClick={onLogout}
            className="flex items-center gap-2 p-1 pl-2 pr-3 rounded-full hover:bg-background-light dark:hover:bg-slate-700 transition-colors border border-transparent hover:border-border-light dark:hover:border-border-dark"
          >
             <div className="w-7 h-7 rounded-full bg-gradient-to-tr from-blue-400 to-dash-primary p-[1.5px]">
               <img 
                 alt="User Profile" 
                 className="w-full h-full rounded-full border border-panel-dark object-cover" 
                 src={IMAGES.USER_AVATAR_SMALL} 
               />
             </div>
             <span className="text-xs font-bold text-text-light dark:text-white hidden lg:block">Admin</span>
          </button>
        </div>
      </div>
    </header>
  );
};

export default Header;