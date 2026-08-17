import React from 'react';

const SecondaryFeeds: React.FC = () => {
  return (
    <div className="h-48 shrink-0 grid grid-cols-2 gap-6">
      {/* Rear Camera - Dark/Night Mode Style */}
      <div className="relative rounded-xl overflow-hidden bg-black border border-border-light dark:border-border-dark group shadow-sm">
        <div className="absolute inset-0 bg-slate-900 flex items-center justify-center">
           <div className="absolute inset-0 opacity-40 bg-[url('https://lh3.googleusercontent.com/aida-public/AB6AXuDJjpx329n2xxejwtX05ndKc9ALCPJqsRYdpJIP6_A030qHtU3LQn9UAvRG49_bxcl6R_ZnpjfFTsR9URutBVg4xJzn7DaignwzSHmZ4FJn_HQgezmCVs37RIWNcliTby9vk-BlMs2aJ-TwibOcZ2ABWLBNpii29WKUXYG-6I4CzoS98GtV71k4D6ferLzKU5Nj46IoOMfocnrWWwdX9ufaXiXZmfyKd2NzaBn37OlvCq9lIH-00n5kAqB1MlseAlDrUgwk6qhnq0JS')] bg-cover bg-center grayscale contrast-125"></div>
        </div>
        <div className="absolute top-3 left-3 bg-black/60 backdrop-blur px-2 py-1 rounded border border-white/10 flex items-center gap-2">
           <span className="w-1.5 h-1.5 rounded-full bg-green-500"></span>
           <span className="text-[10px] font-bold text-white uppercase tracking-wider">后置避障 (Rear)</span>
        </div>
        <div className="absolute bottom-3 right-3 text-white/50 hover:text-white transition-colors cursor-pointer">
           <span className="material-icons-outlined">open_in_full</span>
        </div>
      </div>

      {/* Thermal Camera - Purple/Blue Style */}
      <div className="relative rounded-xl overflow-hidden bg-black border border-border-light dark:border-border-dark group shadow-sm">
        <div className="absolute inset-0 bg-slate-900 flex items-center justify-center">
           <div className="absolute inset-0 opacity-60 bg-gradient-to-br from-purple-900/40 to-blue-900/40 z-10"></div>
           <div className="absolute inset-0 opacity-40 bg-[url('https://lh3.googleusercontent.com/aida-public/AB6AXuDJjpx329n2xxejwtX05ndKc9ALCPJqsRYdpJIP6_A030qHtU3LQn9UAvRG49_bxcl6R_ZnpjfFTsR9URutBVg4xJzn7DaignwzSHmZ4FJn_HQgezmCVs37RIWNcliTby9vk-BlMs2aJ-TwibOcZ2ABWLBNpii29WKUXYG-6I4CzoS98GtV71k4D6ferLzKU5Nj46IoOMfocnrWWwdX9ufaXiXZmfyKd2NzaBn37OlvCq9lIH-00n5kAqB1MlseAlDrUgwk6qhnq0JS')] bg-cover bg-center contrast-200 brightness-75"></div>
        </div>
        <div className="absolute top-3 left-3 bg-black/60 backdrop-blur px-2 py-1 rounded border border-white/10 flex items-center gap-2">
           <span className="w-1.5 h-1.5 rounded-full bg-orange-500"></span>
           <span className="text-[10px] font-bold text-white uppercase tracking-wider">红外热成像 (Thermal)</span>
        </div>
        <div className="absolute bottom-3 right-3 text-white/50 hover:text-white transition-colors cursor-pointer">
           <span className="material-icons-outlined">open_in_full</span>
        </div>
        <div className="absolute center absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-white/20">
           <span className="material-icons-outlined text-4xl">thermostat</span>
        </div>
      </div>
    </div>
  );
};

export default SecondaryFeeds;