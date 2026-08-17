import React, { useState, useEffect } from 'react';
import { IMAGES } from '../constants';

interface LoginScreenProps {
  onLoginSuccess: () => void;
}

const LoginScreen: React.FC<LoginScreenProps> = ({ onLoginSuccess }) => {
  const [pin, setPin] = useState<string>('');
  const [error, setError] = useState(false);

  const handleNumClick = (num: string) => {
    if (pin.length < 4) {
      setPin(prev => prev + num);
      setError(false);
    }
  };

  const handleDelete = () => {
    setPin(prev => prev.slice(0, -1));
    setError(false);
  };

  const handleSubmit = () => {
    // Mock login check - any 4 digit pin works for demo, or '1234' specific
    if (pin.length === 4) {
      onLoginSuccess();
    } else {
      setError(true);
    }
  };

  // Keyboard support
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key >= '0' && e.key <= '9') {
        handleNumClick(e.key);
      } else if (e.key === 'Backspace') {
        handleDelete();
      } else if (e.key === 'Enter') {
        handleSubmit();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pin]);

  return (
    <div className="relative flex h-screen w-full flex-col bg-background-light dark:bg-background-dark overflow-hidden font-display text-slate-900 dark:text-white transition-colors duration-200">
      {/* Ambient Background */}
      <div className="absolute inset-0 z-0">
        <div 
          className="absolute inset-0 bg-cover bg-center opacity-[0.05] dark:opacity-[0.15] blur-sm grayscale" 
          style={{ backgroundImage: `url('${IMAGES.WAREHOUSE_BG}')` }}
        ></div>
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-background-light/80 to-background-light dark:via-background-dark/80 dark:to-background-dark"></div>
      </div>

      <div className="layout-container relative z-10 flex h-full grow flex-col">
        {/* Main Content Area */}
        <div className="flex flex-1 flex-col items-center justify-center p-4 overflow-y-auto no-scrollbar">
          <div className="w-full max-w-[420px] flex flex-col items-center animate-fade-in">
            
            <h2 className="text-3xl font-black tracking-tight text-center text-slate-900 dark:text-white mb-8 drop-shadow-lg">
              智能巡逻机器人控制
            </h2>

            {/* Profile Section */}
            <div className="flex flex-col items-center gap-6 mb-8 w-full">
              <div className="relative group cursor-pointer">
                <div className="absolute -inset-1 rounded-full bg-primary/20 blur-md group-hover:bg-primary/40 transition-all duration-300"></div>
                <div 
                  className="relative h-32 w-32 rounded-full border-4 border-white dark:border-surface-dark bg-cover bg-center shadow-2xl" 
                  style={{ backgroundImage: `url('${IMAGES.OPERATOR_AVATAR}')` }}
                ></div>
                <div className="absolute bottom-0 right-0 h-8 w-8 bg-green-500 rounded-full border-4 border-white dark:border-background-dark flex items-center justify-center">
                  <span className="material-symbols-outlined text-white text-[16px] font-bold">check</span>
                </div>
              </div>
              <div className="text-center space-y-1">
                <p className="text-xl font-bold leading-tight tracking-tight">操作员登录</p>
                <p className="text-slate-500 dark:text-text-secondary text-sm font-medium">请输入4位PIN码访问控制台</p>
              </div>
            </div>

            {/* PIN Input Display */}
            <div className="w-full max-w-[280px] mb-8 relative">
              <input 
                className={`w-full bg-slate-200 dark:bg-surface-dark border-2 ${error ? 'border-red-500 animate-pulse' : 'border-slate-300 dark:border-border-dark'} rounded-xl text-center text-3xl font-bold tracking-[0.5em] h-16 text-slate-900 dark:text-white focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all placeholder:tracking-normal placeholder:text-lg`} 
                placeholder="••••" 
                readOnly 
                type="password" 
                value={pin}
              />
            </div>

            {/* Numeric Keypad */}
            <div className="grid grid-cols-3 gap-4 w-full max-w-[320px]">
              {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
                <button 
                  key={num}
                  onClick={() => handleNumClick(num.toString())}
                  className="h-16 rounded-lg bg-white dark:bg-surface-dark border border-slate-200 dark:border-border-dark text-2xl font-bold hover:bg-slate-50 dark:hover:bg-border-dark hover:border-primary/50 dark:hover:border-primary/50 active:scale-95 transition-all shadow-sm text-slate-900 dark:text-white"
                >
                  {num}
                </button>
              ))}
              
              <button 
                onClick={handleDelete}
                className="h-16 rounded-lg bg-transparent text-slate-400 dark:text-text-secondary hover:text-slate-900 dark:hover:text-white active:scale-95 transition-all flex items-center justify-center"
              >
                <span className="material-symbols-outlined !text-3xl">backspace</span>
              </button>
              
              <button 
                onClick={() => handleNumClick('0')}
                className="h-16 rounded-lg bg-white dark:bg-surface-dark border border-slate-200 dark:border-border-dark text-2xl font-bold hover:bg-slate-50 dark:hover:bg-border-dark hover:border-primary/50 dark:hover:border-primary/50 active:scale-95 transition-all shadow-sm text-slate-900 dark:text-white"
              >
                0
              </button>
              
              <button 
                onClick={handleSubmit}
                className="h-16 rounded-lg bg-primary text-white text-2xl font-bold hover:bg-blue-600 active:scale-95 transition-all shadow-lg shadow-primary/25 flex items-center justify-center"
              >
                <span className="material-symbols-outlined !text-3xl">arrow_forward</span>
              </button>
            </div>
          </div>
        </div>

        {/* Footer / Status Bar */}
        <div className="px-8 py-4 w-full flex justify-between items-center text-xs font-medium text-slate-500 dark:text-text-secondary border-t border-slate-200 dark:border-border-dark/30 bg-white/50 dark:bg-background-dark/50 backdrop-blur-sm">
          <div className="flex items-center gap-2">
            <span className="relative flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-green-500"></span>
            </span>
            <span className="tracking-wide uppercase">系统在线</span>
          </div>
          <div className="flex gap-4">
            <span>A-4 号仓库</span>
            <span>v1.2.0</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginScreen;