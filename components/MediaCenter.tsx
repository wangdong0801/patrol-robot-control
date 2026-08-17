import React, { useState, useEffect } from 'react';
import { GoogleGenAI, Type } from "@google/genai";
import { IMAGES } from '../constants';

interface MediaCenterProps {
  onBack: () => void;
}

interface MediaItem {
  id: string;
  type: 'video' | 'image';
  thumbnail: string;
  url: string; // In a real app, video URL might differ from thumbnail
  duration?: string;
  timestamp: string;
  robot: string;
  location: string;
  size: string;
  resolution: string;
  starred?: boolean;
}

// Interfaces for AI Detection
interface DetectedObject {
  box_2d: [number, number, number, number]; // ymin, xmin, ymax, xmax
  label: string;
  has_helmet: boolean;
}

interface AnalysisResult {
  summary: string;
  objects: DetectedObject[];
}

const MEDIA_DATA: MediaItem[] = [
  {
    id: 'm0_new',
    type: 'image',
    thumbnail: IMAGES.WAREHOUSE_BG,
    url: '',
    timestamp: '2023-10-24 14:49:32',
    robot: 'M20cam',
    location: 'Office Area',
    size: '3.5 MB',
    resolution: '4K',
    starred: true,
  },
  {
    id: 'm1',
    type: 'video',
    thumbnail: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBYt0dTxOLiQ0EijGoxlYeVRMS_l-m56Eprq06Mtn6uI_OUE-9Xf0Nh5o314yIrObLfqp5rzln0ideAFgpSnEzKE99OZ7ydtQb_vs-MgQzag7uphoD59fpnVeHRp2iqgHOukmILo9EmOuVUM0Y_LDyc5k0v4jLVXKMW3Z-OBds0DgRNiIUspIjfzbwvP0c7UC6gQe28PfUFds9OD69UbUSj_C6OI3ELCNhv_uqcmLzM8P1qonHXfiCj6hY5oOuIinMorX7Bei9BrR_1',
    url: '',
    duration: '02:15',
    timestamp: '2023-10-24 14:30:00',
    robot: '机器狗-04',
    location: 'B区-压缩机房',
    size: '45.2 MB',
    resolution: '1080p',
    starred: true,
  },
  {
    id: 'm2',
    type: 'image',
    thumbnail: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDUqGpCSCJUBrt7dg8jX9Scd6KHliICNgbrJCBm0NJCyb-fyBNYlaEURITMuZJ8F0P7SCnI4OmkKtYt5DuxlKDK1OGkBdi0CTuNMD6PCqHUApQhhIbpPjBAEH6_FedixnpXr7kFSzzoJ1QMiifJ0BjZpVW0wzEy4P-JJkJHO0oWIy8p_M_ZyQOcMSsM-to8zBWoZHuQqTL_ByVv2nsu03nYpUZTzeZ39pxJNvUkrOQHnAP-28HaxIr-PSiUm-n-IwWg7BUh6800eVf5',
    url: '',
    timestamp: '2023-10-24 14:15:22',
    robot: '机器狗-02',
    location: 'A区-输气管廊',
    size: '2.4 MB',
    resolution: '4K',
  },
  {
    id: 'm3',
    type: 'video',
    thumbnail: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDKdz-zBlbsMONIbJwVYnLOhjeGDBnnQCQ9vGIi0wLolz5kAHQ998yUIqSnvXSM9ue6qwZRhNM80HDo6K2PABx3mc4shiAvbgwxZs--ib1bWrqgekJY7ykIX5Wh2Blf-hmAhnENIsuHB2i0xWTFEzKZFzjuRJwM6Xep6JeCq9bERFdG4zp2QTMFrVh9pXqs9SvH7UAso6LuoHWk5IRE613kG3N1sjMUz8_1B3jOEZ6Kg880UQ2tjhd-cxIqIbqsXjwJ76AmnxSH6T1o',
    url: '',
    duration: '00:45',
    timestamp: '2023-10-24 13:45:10',
    robot: '机器狗-04',
    location: 'C区-仓储区',
    size: '12.8 MB',
    resolution: '1080p',
  },
  {
    id: 'm4',
    type: 'image',
    thumbnail: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDCUmNPke5VMCD1D72JVAYHogFZZd6UB_Z_5JaFmQNhVjhD4eJLo__vBzjgn9aD27Cw2CZBNUvtrNVKgppVwAqknBbMcCG74b4IVuGZ1hLqCnwDoN87XL-Nm32f4DLzU4Zw0759z8omWUBSExI873aBE94BHnumrrNF0bEGpDmlJ7YOphF3KaTnUPXKBcDWiBiX3MBRBoLTizisrFzMR-tizmxDH6flR6lvRjKQrxHm1Jd4Fb428SCSdlaPpbmdL4dOtTek7g3ceuDA',
    url: '',
    timestamp: '2023-10-24 13:10:05',
    robot: '机器狗-01',
    location: 'B区-冷却塔',
    size: '3.1 MB',
    resolution: '4K',
    starred: true,
  },
  {
    id: 'm5',
    type: 'video',
    thumbnail: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCoY4Y5bPSqhVbbd-tFkVDbe6QrpwLn-G7s33dTwFBkxAMZOwdaUMhBIs-oQDoLjcgqoYHM3hIukFTKmsGztx4HeAgxVUCWR5GsXDfZfDmtY5b0B4AjGsAXxb2NrnHREBK2cvb1yQ6QXa1wKeEU5CWcqTcKF8-V-dlLkfIM5rRiVkmqXOCI1X55ttOWBvE1m_sj9qNLx1wxFhMXAqKsekuklxxvnqXA1UjDbJo2-Btmm8Xkiv141TOm9EBL_KnnE4dXXRdPN_ik2MqN',
    url: '',
    duration: '05:20',
    timestamp: '2023-10-24 12:55:18',
    robot: '机器狗-03',
    location: 'D区-地下通道',
    size: '108.5 MB',
    resolution: '1080p',
  },
  {
    id: 'm6',
    type: 'image',
    thumbnail: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCqd71g6yVpwhacbG36DpD-89WJN1Lj8baw4O7bONehzW54op4ULfxx193NPSlyUX51Fc8Nqv-YBazn9UwWtZLQFAXm7M1tDt3Gfs8h_VgO_XjuxQ9KTVmswEH02ae2Q4ilFw_Oe4g--vmPFx1K2hj0gB61bST0qvABJlPOHtbx0dVGN-IJCFEAuIt5hoq8ax2uiJAl0a1GpD-AuOSBcNh59AjiN-ZJe6p_6kZ5BxG3SqIg5eaQ59iQW7mMF9KIjM87ymagCIoIa90X',
    url: '',
    timestamp: '2023-10-24 11:30:00',
    robot: '机器狗-02',
    location: 'A区-主控室',
    size: '1.8 MB',
    resolution: '4K',
  },
   {
    id: 'm7',
    type: 'video',
    thumbnail: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDJjpx329n2xxejwtX05ndKc9ALCPJqsRYdpJIP6_A030qHtU3LQn9UAvRG49_bxcl6R_ZnpjfFTsR9URutBVg4xJzn7DaignwzSHmZ4FJn_HQgezmCVs37RIWNcliTby9vk-BlMs2aJ-TwibOcZ2ABWLBNpii29WKUXYG-6I4CzoS98GtV71k4D6ferLzKU5Nj46IoOMfocnrWWwdX9ufaXiXZmfyKd2NzaBn37OlvCq9lIH-00n5kAqB1MlseAlDrUgwk6qhnq0JS',
    url: '',
    duration: '10:00',
    timestamp: '2023-10-24 10:00:00',
    robot: '无人机-01',
    location: '全景俯瞰',
    size: '450.2 MB',
    resolution: '4K',
  },
];

const MediaCenter: React.FC<MediaCenterProps> = ({ onBack }) => {
  const [selectedMedia, setSelectedMedia] = useState<MediaItem | null>(null);
  const [filterType, setFilterType] = useState<'all' | 'video' | 'image'>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  
  // AI Analysis State
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);

  const filteredData = MEDIA_DATA.filter(item => {
    if (filterType !== 'all' && item.type !== filterType) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      return (
        item.location.toLowerCase().includes(q) ||
        item.robot.toLowerCase().includes(q) ||
        item.timestamp.toLowerCase().includes(q) ||
        item.resolution.toLowerCase().includes(q)
      );
    }
    return true;
  });

  // Reset analysis when media changes or modal closes
  useEffect(() => {
    if (!selectedMedia) {
      setAnalysisResult(null);
      setIsAnalyzing(false);
    } else {
       // Also reset when switching between media items if that were possible within the modal
       setAnalysisResult(null);
       setIsAnalyzing(false);
    }
  }, [selectedMedia]);

  const handleAIAnalysis = async () => {
    if (!selectedMedia) return;
    if (selectedMedia.type === 'video') {
       // Simple visual feedback for video
       setAnalysisResult({ summary: "AI 视频分析功能暂未开启 (Coming Soon)", objects: [] });
       return;
    }

    setIsAnalyzing(true);
    setAnalysisResult(null);

    try {
      // 1. Fetch the image to get blob/base64
      // Note: This assumes the image URL permits CORS fetch, which is common for demo assets.
      // If CORS fails, this block will catch the error.
      const response = await fetch(selectedMedia.thumbnail);
      const blob = await response.blob();
      
      const base64Data = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () => {
           const res = reader.result as string;
           // Strip the Data URL prefix to get raw base64
           resolve(res.split(',')[1]);
        };
        reader.onerror = reject;
        reader.readAsDataURL(blob);
      });

      // 2. Call Gemini API
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const result = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: {
          parts: [
            {
              inlineData: {
                mimeType: "image/jpeg", 
                data: base64Data
              }
            },
            {
              text: "Analyze this image. 1. Provide a brief summary of the scene. 2. Identify all people. For each person, provide their bounding box [ymin, xmin, ymax, xmax] (normalized 0-1) and detect if they are wearing a safety helmet."
            }
          ]
        },
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              summary: { type: Type.STRING, description: "Analysis summary of the scene and safety check." },
              objects: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    box_2d: {
                      type: Type.ARRAY,
                      items: { type: Type.NUMBER },
                      description: "Bounding box of the person [ymin, xmin, ymax, xmax]"
                    },
                    label: { type: Type.STRING, description: "Label of the object, e.g. 'Person'" },
                    has_helmet: { type: Type.BOOLEAN, description: "True if wearing a safety helmet, else False" }
                  }
                }
              }
            }
          }
        }
      });

      if (result.text) {
        setAnalysisResult(JSON.parse(result.text) as AnalysisResult);
      } else {
         setAnalysisResult({ summary: "未检测到数据", objects: [] });
      }

    } catch (error) {
      console.error("Analysis Failed", error);
      setAnalysisResult({ summary: "分析失败：无法连接 AI 服务或读取图片数据，请检查网络设置。", objects: [] });
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-background-light dark:bg-background-dark text-text-light dark:text-text-dark overflow-hidden animate-fade-in">
      {/* Header */}
      <header className="px-6 py-4 flex items-center shrink-0 bg-background-light dark:bg-background-dark border-b border-gray-200 dark:border-gray-800 justify-between">
          <div className="flex items-center gap-3">
            <button
              className="w-8 h-8 rounded-lg bg-white dark:bg-panel-dark border border-border-light dark:border-border-dark flex items-center justify-center hover:bg-gray-50 dark:hover:bg-slate-800 transition-colors shadow-sm group shrink-0"
              onClick={onBack}
              title="返回"
            >
              <span className="material-icons-outlined text-text-light dark:text-white group-hover:-translate-x-0.5 transition-transform text-lg">arrow_back</span>
            </button>
            <h1 className="text-lg font-bold text-gray-900 dark:text-white leading-none whitespace-nowrap">媒体中心</h1>
            <div className="h-4 w-px bg-gray-300 dark:bg-gray-700 mx-1 hidden sm:block"></div>
            <p className="text-xs text-muted-light dark:text-muted-dark pt-0.5 truncate hidden sm:block">查看历史录像与抓拍图片</p>
          </div>
          <div className="flex items-center gap-4">
             <div className="relative">
                <span className="material-icons-outlined absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-lg">search</span>
                <input 
                  type="text" 
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="搜索地点、设备、分辨率..." 
                  className="pl-9 pr-8 py-1.5 bg-white dark:bg-slate-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none w-48 sm:w-64"
                />
                {searchQuery && (
                  <button 
                    onClick={() => setSearchQuery('')}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-white"
                  >
                    <span className="material-icons-outlined text-sm">close</span>
                  </button>
                )}
             </div>
             <button className="flex items-center gap-2 px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded-lg shadow-lg shadow-blue-500/20 transition-colors text-sm font-medium">
                <span className="material-icons-outlined text-lg">cloud_download</span>
                <span className="hidden sm:inline">批量导出</span>
             </button>
          </div>
      </header>

      {/* Toolbar */}
      <div className="px-6 py-4 shrink-0 flex items-center justify-between">
         <div className="flex items-center gap-3">
            {/* Task Dropdown */}
            <button className="flex items-center gap-2 px-3 py-2 bg-white dark:bg-slate-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors min-w-[150px] justify-between group">
               <div className="flex items-center gap-2">
                  <span className="material-icons-outlined text-gray-400 group-hover:text-blue-500 transition-colors">assignment</span>
                  <span>全部任务</span>
               </div>
               <span className="material-icons-outlined text-gray-400 text-sm">expand_more</span>
            </button>

            {/* Patrol Point Dropdown */}
            <button className="flex items-center gap-2 px-3 py-2 bg-white dark:bg-slate-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors min-w-[150px] justify-between group">
               <div className="flex items-center gap-2">
                  <span className="material-icons-outlined text-gray-400 group-hover:text-blue-500 transition-colors">location_on</span>
                  <span>全部检测点</span>
               </div>
               <span className="material-icons-outlined text-gray-400 text-sm">expand_more</span>
            </button>
         </div>

         <div className="flex items-center gap-3">
            <button className="flex items-center gap-2 px-3 py-2 bg-white dark:bg-slate-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors">
               <span className="material-icons-outlined text-gray-400">calendar_today</span>
               <span>2023-10-24</span>
               <span className="material-icons-outlined text-gray-400 text-sm">expand_more</span>
            </button>
            <button className="flex items-center gap-2 px-3 py-2 bg-white dark:bg-slate-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors">
               <span className="material-icons-outlined text-gray-400">filter_list</span>
               <span>高级筛选</span>
            </button>
         </div>
      </div>

      {/* Grid Content */}
      <div className="flex-1 overflow-y-auto px-6 pb-8 dash-scroll">
        {filteredData.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-6">
            {filteredData.map((item) => (
              <div 
                key={item.id}
                className="group relative bg-white dark:bg-panel-dark rounded-xl overflow-hidden border border-gray-200 dark:border-gray-800 hover:border-blue-500 dark:hover:border-blue-500 shadow-sm hover:shadow-md transition-all cursor-pointer flex flex-col"
                onClick={() => setSelectedMedia(item)}
              >
                 {/* Thumbnail Container */}
                 <div className="aspect-video relative overflow-hidden bg-gray-900">
                    <img src={item.thumbnail} alt="thumbnail" className="w-full h-full object-cover opacity-90 group-hover:opacity-100 group-hover:scale-105 transition-all duration-500" />
                    
                    {/* Overlays */}
                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors flex items-center justify-center">
                       <div className="w-12 h-12 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all scale-75 group-hover:scale-100">
                          <span className="material-icons-outlined text-white text-3xl">
                             {item.type === 'video' ? 'play_arrow' : 'visibility'}
                          </span>
                       </div>
                    </div>

                    <div className="absolute top-2 right-2">
                       {item.starred && <span className="material-icons-outlined text-yellow-400 text-lg drop-shadow-md">star</span>}
                    </div>
                    
                    <div className="absolute bottom-2 right-2">
                       {item.type === 'video' ? (
                          <span className="px-1.5 py-0.5 rounded bg-black/70 text-white text-[10px] font-mono backdrop-blur-sm">
                             {item.duration}
                          </span>
                       ) : (
                          <span className="px-1.5 py-0.5 rounded bg-black/70 text-white text-[10px] font-mono backdrop-blur-sm flex items-center gap-1">
                             <span className="material-icons-outlined text-[10px]">image</span>
                             JPG
                          </span>
                       )}
                    </div>
                 </div>

                 {/* Metadata */}
                 <div className="p-3 flex flex-col gap-1">
                    <div className="flex justify-between items-start">
                       <span className="text-sm font-medium text-gray-900 dark:text-white truncate pr-2">{item.location}</span>
                       <span className="text-[10px] text-gray-500 dark:text-gray-400 whitespace-nowrap">{item.size}</span>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-muted-light dark:text-muted-dark">
                       <span className="material-icons-outlined text-[10px]">schedule</span>
                       {item.timestamp.split(' ')[1]}
                    </div>
                    <div className="flex items-center gap-2 text-xs text-muted-light dark:text-muted-dark mt-1">
                       <span className="px-1.5 py-0.5 rounded bg-gray-100 dark:bg-slate-800 text-gray-600 dark:text-gray-300">
                          {item.robot}
                       </span>
                       <span className="px-1.5 py-0.5 rounded bg-gray-100 dark:bg-slate-800 text-gray-600 dark:text-gray-300">
                          {item.resolution}
                       </span>
                    </div>
                 </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-20 text-center">
             <div className="w-16 h-16 rounded-full bg-slate-200 dark:bg-slate-800 flex items-center justify-center text-slate-400 mb-3">
                <span className="material-icons-outlined text-3xl">perm_media</span>
             </div>
             <h3 className="text-base font-bold text-gray-900 dark:text-white">未找到匹配的媒体数据</h3>
             <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">请尝试更换关键字或重置筛选条件</p>
             {searchQuery && (
               <button onClick={() => setSearchQuery('')} className="mt-4 px-4 py-1.5 bg-blue-600 text-white text-xs rounded-lg font-medium hover:bg-blue-500">
                 重置搜索
               </button>
             )}
          </div>
        )}
      </div>

      {/* Preview Modal */}
      {selectedMedia && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
           <div 
             className="absolute inset-0 bg-black/80 backdrop-blur-sm transition-opacity"
             onClick={() => setSelectedMedia(null)}
           ></div>
           <div className="relative w-full max-w-6xl bg-black rounded-2xl overflow-hidden shadow-2xl flex flex-col animate-fade-in border border-gray-800">
              
              {/* Modal Header */}
              <div className="flex justify-between items-center p-4 bg-gradient-to-b from-black/80 to-transparent absolute top-0 left-0 right-0 z-10 pointer-events-none">
                 <div className="flex items-center gap-4 pointer-events-auto">
                    <span className={`px-2 py-1 rounded text-xs font-bold uppercase tracking-wider ${selectedMedia.type === 'video' ? 'bg-blue-600' : 'bg-purple-600'} text-white`}>
                       {selectedMedia.type}
                    </span>
                    <div className="flex flex-col">
                       <span className="text-white font-medium text-sm drop-shadow-md">{selectedMedia.location} - {selectedMedia.timestamp}</span>
                       <span className="text-white/70 text-xs drop-shadow-md">{selectedMedia.robot} • {selectedMedia.resolution} • {selectedMedia.size}</span>
                    </div>
                 </div>
                 <div className="flex items-center gap-2 pointer-events-auto">
                    {/* AI Analysis Button */}
                    <button 
                       onClick={handleAIAnalysis}
                       disabled={isAnalyzing}
                       className={`p-2 rounded-full transition-all backdrop-blur-md flex items-center gap-2 px-3 border border-white/10
                          ${isAnalyzing 
                             ? 'bg-blue-600/50 text-white cursor-wait' 
                             : 'bg-white/10 hover:bg-blue-600 text-white hover:border-blue-500 shadow-lg'}
                       `}
                       title="AI 智能分析"
                    >
                       <span className={`material-icons-outlined ${isAnalyzing ? 'animate-spin' : ''}`}>
                          {isAnalyzing ? 'autorenew' : 'auto_awesome'}
                       </span>
                       <span className="text-xs font-bold hidden md:inline">
                          {isAnalyzing ? '分析中...' : 'AI 分析'}
                       </span>
                    </button>

                    <button className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors backdrop-blur-md">
                       <span className="material-icons-outlined">file_download</span>
                    </button>
                    <button className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors backdrop-blur-md">
                       <span className="material-icons-outlined">info</span>
                    </button>
                    <button 
                       onClick={() => setSelectedMedia(null)}
                       className="p-2 rounded-full bg-white/10 hover:bg-red-500/80 text-white transition-colors backdrop-blur-md ml-2"
                    >
                       <span className="material-icons-outlined">close</span>
                    </button>
                 </div>
              </div>

              {/* Media Content Area */}
              <div className="bg-black flex items-center justify-center h-[60vh] md:h-[70vh] relative overflow-hidden group">
                 <div className="relative h-full w-full flex items-center justify-center">
                    <img src={selectedMedia.thumbnail} className="max-w-full max-h-full object-contain" alt="preview" />
                    
                    {/* Bounding Box Overlays */}
                    {analysisResult?.objects?.map((obj, idx) => {
                      const [ymin, xmin, ymax, xmax] = obj.box_2d;
                      return (
                        <div
                          key={idx}
                          className="absolute border-2 z-10 animate-fade-in pointer-events-none"
                          style={{
                            top: `${ymin * 100}%`,
                            left: `${xmin * 100}%`,
                            height: `${(ymax - ymin) * 100}%`,
                            width: `${(xmax - xmin) * 100}%`,
                            borderColor: obj.has_helmet ? '#10b981' : '#ef4444' // Green if helmet, Red if not
                          }}
                        >
                          {/* Label */}
                          <div 
                            className={`absolute -top-7 left-0 px-2 py-0.5 text-xs font-bold text-white rounded whitespace-nowrap shadow-md flex items-center gap-1
                              ${obj.has_helmet ? 'bg-emerald-600' : 'bg-red-600'}
                            `}
                          >
                             <span className="material-icons-outlined text-[12px]">{obj.has_helmet ? 'verified_user' : 'warning'}</span>
                             {obj.label} {obj.has_helmet ? '(Safe)' : '(No Helmet)'}
                          </div>
                        </div>
                      );
                    })}
                 </div>

                 {selectedMedia.type === 'video' && (
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                       <div className="w-20 h-20 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center border border-white/30 shadow-2xl">
                          <span className="material-icons-outlined text-white text-5xl ml-2">play_arrow</span>
                       </div>
                    </div>
                 )}

                 {/* Analysis Result Text Overlay */}
                 {analysisResult && (
                    <div className="absolute right-4 top-20 bottom-24 w-80 bg-slate-900/80 backdrop-blur-md rounded-xl border border-white/10 p-4 overflow-hidden flex flex-col animate-fade-in z-20 shadow-2xl">
                       <div className="flex items-center justify-between mb-3 shrink-0">
                          <div className="flex items-center gap-2">
                             <span className="material-icons-outlined text-blue-400">auto_awesome</span>
                             <h3 className="text-white font-bold text-sm">AI 智能分析报告</h3>
                          </div>
                          <button onClick={() => setAnalysisResult(null)} className="text-white/50 hover:text-white">
                             <span className="material-icons-outlined text-sm">close</span>
                          </button>
                       </div>
                       <div className="flex-1 overflow-y-auto text-sm text-gray-200 leading-relaxed pr-1 dash-scroll space-y-2">
                          <p>{analysisResult.summary}</p>
                          {analysisResult.objects.length > 0 && (
                            <div className="mt-4">
                              <h4 className="font-bold text-xs uppercase text-gray-500 mb-2">检测详情</h4>
                              {analysisResult.objects.map((obj, i) => (
                                <div key={i} className="flex items-center gap-2 text-xs mb-1">
                                  <span className={`w-2 h-2 rounded-full ${obj.has_helmet ? 'bg-emerald-500' : 'bg-red-500'}`}></span>
                                  <span className="text-gray-300">{obj.label}: {obj.has_helmet ? '已佩戴安全帽' : '未佩戴安全帽'}</span>
                                </div>
                              ))}
                            </div>
                          )}
                       </div>
                       <div className="pt-3 border-t border-white/10 mt-3 flex justify-end">
                          <span className="text-[10px] text-white/40">Powered by Gemini 3 Flash</span>
                       </div>
                    </div>
                 )}
              </div>

              {/* Video Controls (Mock) */}
              {selectedMedia.type === 'video' && (
                 <div className="bg-gray-900 p-4 border-t border-gray-800">
                    <div className="flex items-center gap-4 mb-2">
                       <span className="text-xs text-gray-400 font-mono">00:00</span>
                       <div className="flex-1 h-1 bg-gray-700 rounded-full relative cursor-pointer group">
                          <div className="absolute top-0 left-0 h-full w-[30%] bg-blue-500 rounded-full group-hover:bg-blue-400"></div>
                          <div className="absolute top-1/2 left-[30%] -translate-y-1/2 w-3 h-3 bg-white rounded-full shadow opacity-0 group-hover:opacity-100 transition-opacity"></div>
                       </div>
                       <span className="text-xs text-gray-400 font-mono">{selectedMedia.duration}</span>
                    </div>
                    <div className="flex justify-center gap-6">
                       <button className="text-gray-400 hover:text-white"><span className="material-icons-outlined">skip_previous</span></button>
                       <button className="text-white hover:text-blue-400"><span className="material-icons-outlined text-3xl">play_circle_filled</span></button>
                       <button className="text-gray-400 hover:text-white"><span className="material-icons-outlined">skip_next</span></button>
                    </div>
                 </div>
              )}
           </div>
        </div>
      )}
    </div>
  );
};

export default MediaCenter;