import React, { useState } from 'react';
import { GoogleGenAI } from "@google/genai";

interface AlertCenterProps {
  onBack: () => void;
}

interface Alert {
  id: string;
  title: string;
  time: string;
  severity: 'critical' | 'warning' | 'info';
  description: string;
  robot: string;
  location: string;
  image: string;
  alertType?: 'navigation' | 'charging' | 'general';
  details?: {
    fullDescription: string;
    temperature: string;
    humidity: string;
    radiation: string;
    battery: string;
    coordinates: string;
    locationName: string;
  };
}

const ALERTS_DATA: Alert[] = [
  {
    id: 'alert-nav-01',
    title: '导航路径受阻',
    time: '14:42:10',
    severity: 'critical',
    description: '机器狗-01 在前往 B-03 巡检点途中识别到未登记障碍物，自主绕行失败，导航中断。',
    robot: '机器狗-01',
    location: 'B区-主干道',
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDKdz-zBlbsMONIbJwVYnLOhjeGDBnnQCQ9vGIi0wLolz5kAHQ998yUIqSnvXSM9ue6qwZRhNM80HDo6K2PABx3mc4shiAvbgwxZs--ib1bWrqgekJY7ykIX5Wh2Blf-hmAhnENIsuHB2i0xWTFEzKZFzjuRJwM6Xep6JeCq9bERFdG4zp2QTMFrVh9pXqs9SvH7UAso6LuoHWk5IRE613kG3N1sjMUz8_1B3jOEZ6Kg880UQ2tjhd-cxIqIbqsXjwJ76AmnxSH6T1o',
    alertType: 'navigation',
    details: {
      fullDescription: '机器狗-01 视觉传感器阵列在坐标 (34.2015, 108.9325) 处检测到大型静态障碍物（可能是临时堆放的货箱），完全阻断了 B区主干道巡逻路径。尝试算法绕行 2 次均因空间不足而失败，目前设备已停止移动并请求人工介入。',
      temperature: '35.2',
      humidity: '40',
      radiation: 'Normal',
      battery: '65',
      coordinates: 'Lat: 34.2015, Lon: 108.9325',
      locationName: 'B区-主干道'
    }
  },
  {
    id: 'alert-charge-01',
    title: '自动回充失败',
    time: '14:38:20',
    severity: 'warning',
    description: '机器狗-03 尝试对接充电坞 D-01 失败 3 次，红外对准偏差过大。',
    robot: '机器狗-03',
    location: 'D区-充电站',
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDCUmNPke5VMCD1D72JVAYHogFZZd6UB_Z_5JaFmQNhVjhD4eJLo__vBzjgn9aD27Cw2CZBNUvtrNVKgppVwAqknBbMcCG74b4IVuGZ1hLqCnwDoN87XL-Nm32f4DLzU4Zw0759z8omWUBSExI873aBE94BHnumrrNF0bEGpDmlJ7YOphF3KaTnUPXKBcDWiBiX3MBRBoLTizisrFzMR-tizmxDH6flR6lvRjKQrxHm1Jd4Fb428SCSdlaPpbmdL4dOtTek7g3ceuDA',
    alertType: 'charging',
    details: {
      fullDescription: '机器狗-03 执行低电量自动回充任务时，在 D-01 充电坞进行末端对接过程中连续 3 次触发“对准失败”错误。传感器数据显示充电触点偏移量 > 5mm，可能由地面异物或对接模块校准误差导致。',
      temperature: '41.0',
      humidity: '38',
      radiation: 'Normal',
      battery: '12',
      coordinates: 'Lat: 34.2020, Lon: 108.9310',
      locationName: 'D区-充电站'
    }
  },
  {
    id: '1',
    title: '热成像温度异常',
    time: '14:32:05',
    severity: 'critical',
    description: '检测到压缩机外壳温度急剧升高，超过安全阈值，建议立即停机检查散热系统。',
    robot: '机器狗-04',
    location: 'B区-压缩机房',
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBYt0dTxOLiQ0EijGoxlYeVRMS_l-m56Eprq06Mtn6uI_OUE-9Xf0Nh5o314yIrObLfqp5rzln0ideAFgpSnEzKE99OZ7ydtQb_vs-MgQzag7uphoD59fpnVeHRp2iqgHOukmILo9EmOuVUM0Y_LDyc5k0v4jLVXKMW3Z-OBds0DgRNiIUspIjfzbwvP0c7UC6gQe28PfUFds9OD69UbUSj_C6OI3ELCNhv_uqcmLzM8P1qonHXfiCj6hY5oOuIinMorX7Bei9BrR_1',
    alertType: 'general',
    details: {
      fullDescription: '巡逻机器人 #04 在执行常规巡检任务时，热成像模块检测到 B区压缩机房内 2号压缩机组外壳温度异常。当前读数 87.4°C，超过预设安全阈值 (85°C) 持续 15秒。建议立即核查冷却系统运行状态。',
      temperature: '87.4',
      humidity: '42',
      radiation: 'High',
      battery: '78',
      coordinates: 'Lat: 34.2013, Lon: 108.9321',
      locationName: 'B区-压缩机房'
    }
  },
  {
    id: '2',
    title: '压力表读数偏高',
    time: '14:15:22',
    severity: 'warning',
    description: '2号输气管路压力表读数接近黄色警戒区域，需关注后续压力变化趋势。',
    robot: '机器狗-02',
    location: 'A区-输气管廊',
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDUqGpCSCJUBrt7dg8jX9Scd6KHliICNgbrJCBm0NJCyb-fyBNYlaEURITMuZJ8F0P7SCnI4OmkKtYt5DuxlKDK1OGkBdi0CTuNMD6PCqHUApQhhIbpPjBAEH6_FedixnpXr7kFSzzoJ1QMiifJ0BjZpVW0wzEy4P-JJkJHO0oWIy8p_M_ZyQOcMSsM-to8zBWoZHuQqTL_ByVv2nsu03nYpUZTzeZ39pxJNvUkrOQHnAP-28HaxIr-PSiUm-n-IwWg7BUh6800eVf5',
    alertType: 'general',
  },
  {
    id: '3',
    title: '通道堆积物提醒',
    time: '13:45:10',
    severity: 'info',
    description: '巡逻路径发现临时堆放货物，可能影响通行效率，请确认是否为临时作业。',
    robot: '机器狗-04',
    location: 'C区-仓储区',
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDKdz-zBlbsMONIbJwVYnLOhjeGDBnnQCQ9vGIi0wLolz5kAHQ998yUIqSnvXSM9ue6qwZRhNM80HDo6K2PABx3mc4shiAvbgwxZs--ib1bWrqgekJY7ykIX5Wh2Blf-hmAhnENIsuHB2i0xWTFEzKZFzjuRJwM6Xep6JeCq9bERFdG4zp2QTMFrVh9pXqs9SvH7UAso6LuoHWk5IRE613kG3N1sjMUz8_1B3jOEZ6Kg880UQ2tjhd-cxIqIbqsXjwJ76AmnxSH6T1o',
    alertType: 'general',
  },
  {
    id: '4',
    title: '液体泄漏检测',
    time: '13:10:05',
    severity: 'critical',
    description: '冷却液管道下方检测到不明液体积聚，成分分析显示含油量过高，需紧急处理。',
    robot: '机器狗-01',
    location: 'B区-冷却塔',
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDCUmNPke5VMCD1D72JVAYHogFZZd6UB_Z_5JaFmQNhVjhD4eJLo__vBzjgn9aD27Cw2CZBNUvtrNVKgppVwAqknBbMcCG74b4IVuGZ1hLqCnwDoN87XL-Nm32f4DLzU4Zw0759z8omWUBSExI873aBE94BHnumrrNF0bEGpDmlJ7YOphF3KaTnUPXKBcDWiBiX3MBRBoLTizisrFzMR-tizmxDH6flR6lvRjKQrxHm1Jd4Fb428SCSdlaPpbmdL4dOtTek7g3ceuDA',
    alertType: 'general',
  },
  { id: '5', title: '人员未佩戴安全帽', time: '12:55', severity: 'warning', description: 'AI识别到作业人员未按规定佩戴安全帽。', robot: 'Cam-02', location: 'A区-入口', image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCoY4Y5bPSqhVbbd-tFkVDbe6QrpwLn-G7s33dTwFBkxAMZOwdaUMhBIs-oQDoLjcgqoYHM3hIukFTKmsGztx4HeAgxVUCWR5GsXDfZfDmtY5b0B4AjGsAXxb2NrnHREBK2cvb1yQ6QXa1wKeEU5CWcqTcKF8-V-dlLkfIM5rRiVkmqXOCI1X55ttOWBvE1m_sj9qNLx1wxFhMXAqKsekuklxxvnqXA1UjDbJo2-Btmm8Xkiv141TOm9EBL_KnnE4dXXRdPN_ik2MqN', alertType: 'general' },
  { id: '6', title: '消防设施遮挡', time: '12:30', severity: 'warning', description: '消火栓箱门被堆叠物遮挡。', robot: '机器狗-03', location: 'C区-西侧', image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCqd71g6yVpwhacbG36DpD-89WJN1Lj8baw4O7bONehzW54op4ULfxx193NPSlyUX51Fc8Nqv-YBazn9UwWtZLQFAXm7M1tDt3Gfs8h_VgO_XjuxQ9KTVmswEH02ae2Q4ilFw_Oe4g--vmPFx1K2hj0gB61bST0qvABJlPOHtbx0dVGN-IJCFEAuIt5hoq8ax2uiJAl0a1GpD-AuOSBcNh59AjiN-ZJe6p_6kZ5BxG3SqIg5eaQ59iQW7mMF9KIjM87ymagCIoIa90X', alertType: 'general' },
];

const AlertCenter: React.FC<AlertCenterProps> = ({ onBack }) => {
  const [selectedAlert, setSelectedAlert] = useState<Alert | null>(null);
  const [handlingAlert, setHandlingAlert] = useState<Alert | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  // View mode state: 'dense' (16-grid style), 'grid' (standard), 'list' (rows)
  const [viewMode, setViewMode] = useState<'dense' | 'grid' | 'list'>('dense');

  const filteredAlerts = ALERTS_DATA.filter((item) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase().trim();
    return (
      item.title.toLowerCase().includes(q) ||
      item.description.toLowerCase().includes(q) ||
      item.location.toLowerCase().includes(q) ||
      item.robot.toLowerCase().includes(q) ||
      item.severity.toLowerCase().includes(q)
    );
  });

  // AI Analysis State
  const [aiAnalysis, setAiAnalysis] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const getSeverityColor = (severity: string) => {
    switch(severity) {
      case 'critical': return 'bg-red-600/90';
      case 'warning': return 'bg-orange-500/90';
      case 'info': return 'bg-blue-500/90';
      default: return 'bg-gray-500/90';
    }
  };

  const getSeverityIcon = (severity: string) => {
    switch(severity) {
      case 'critical': return 'error';
      case 'warning': return 'warning';
      case 'info': return 'info';
      default: return 'help';
    }
  };

  const getSeverityLabel = (severity: string) => {
    switch(severity) {
      case 'critical': return '严重';
      case 'warning': return '一般';
      case 'info': return '提示';
      default: return '未知';
    }
  };

  const handleProcessClick = (e: React.MouseEvent, alert: Alert) => {
    e.stopPropagation();
    setHandlingAlert(alert);
    setAiAnalysis(null);
  };

  const closeHandlingModal = () => {
    setHandlingAlert(null);
    setAiAnalysis(null);
    setIsAnalyzing(false);
  };

  const generateAIAnalysis = async () => {
    if (!handlingAlert) return;
    setIsAnalyzing(true);
    setAiAnalysis(null);

    try {
      const response = await fetch(handlingAlert.image);
      const blob = await response.blob();
      const base64Data = await new Promise<string>((resolve) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve((reader.result as string).split(',')[1]);
        reader.readAsDataURL(blob);
      });

      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const prompt = `You are an expert autonomous patrol robot supervisor.
      Analyze the following alert based on the visual evidence and description.
      
      Alert Info:
      Title: ${handlingAlert.title}
      Description: ${handlingAlert.details?.fullDescription || handlingAlert.description}
      Location: ${handlingAlert.location}
      Type: ${handlingAlert.alertType}

      Provide a professional assessment including:
      1. Severity Assessment (Is the robot correct?)
      2. Root Cause Analysis
      3. Recommended Actions (Step-by-step for the operator)
      
      Keep the response concise, structured, and helpful for rapid decision making.`;

      const result = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: {
          parts: [
            { inlineData: { mimeType: "image/jpeg", data: base64Data } },
            { text: prompt }
          ]
        }
      });
      
      setAiAnalysis(result.text || "AI Analysis completed but returned no text.");
    } catch (error) {
      console.error("Analysis Failed", error);
      setAiAnalysis("AI Analysis Failed. Please check network connection and try again.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Logic to determine grid classes based on view mode
  const getGridClasses = () => {
    switch (viewMode) {
      case 'dense':
        return 'grid-cols-2 md:grid-cols-3 lg:grid-cols-4 2xl:grid-cols-5'; // High density for 16-grid feel
      case 'grid':
        return 'grid-cols-1 lg:grid-cols-2 2xl:grid-cols-3'; // Standard comfortable view
      case 'list':
        return 'grid-cols-1'; // Single column
      default:
        return 'grid-cols-1';
    }
  };

  return (
    <div className="flex flex-col h-full bg-background-light dark:bg-background-dark text-text-light dark:text-text-dark overflow-hidden animate-fade-in">
      {/* Header */}
      <header className="px-6 py-4 flex items-center shrink-0 bg-background-light dark:bg-background-dark border-b border-transparent justify-between">
        <div className="flex items-center gap-3">
          <button
            className="w-8 h-8 rounded-lg bg-white dark:bg-panel-dark border border-border-light dark:border-border-dark flex items-center justify-center hover:bg-gray-50 dark:hover:bg-slate-800 transition-colors shadow-sm group shrink-0"
            onClick={onBack}
            title="返回"
          >
            <span className="material-icons-outlined text-text-light dark:text-white group-hover:-translate-x-0.5 transition-transform text-lg">arrow_back</span>
          </button>
          <h1 className="text-lg font-bold text-gray-900 dark:text-white leading-none whitespace-nowrap">告警中心</h1>
          <div className="h-4 w-px bg-gray-300 dark:bg-gray-700 mx-1"></div>
          <p className="text-xs text-muted-light dark:text-muted-dark pt-0.5 truncate">实时监控异常告警信息</p>
        </div>

        {/* View Switcher Controls */}
        <div className="flex bg-gray-200 dark:bg-slate-800 p-1 rounded-lg border border-gray-300 dark:border-gray-700">
           <button 
             onClick={() => setViewMode('dense')}
             className={`w-8 h-8 flex items-center justify-center rounded transition-all ${viewMode === 'dense' ? 'bg-white dark:bg-slate-600 shadow-sm text-blue-600 dark:text-white' : 'text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'}`}
             title="密集视图 (16宫格)"
           >
             <span className="material-icons-outlined text-lg">grid_view</span>
           </button>
           <button 
             onClick={() => setViewMode('grid')}
             className={`w-8 h-8 flex items-center justify-center rounded transition-all ${viewMode === 'grid' ? 'bg-white dark:bg-slate-600 shadow-sm text-blue-600 dark:text-white' : 'text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'}`}
             title="标准视图"
           >
             <span className="material-icons-outlined text-lg">view_module</span>
           </button>
           <button 
             onClick={() => setViewMode('list')}
             className={`w-8 h-8 flex items-center justify-center rounded transition-all ${viewMode === 'list' ? 'bg-white dark:bg-slate-600 shadow-sm text-blue-600 dark:text-white' : 'text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'}`}
             title="列表视图"
           >
             <span className="material-icons-outlined text-lg">view_list</span>
           </button>
        </div>
      </header>

      {/* Filters Toolbar */}
      <div className="px-6 pb-4 shrink-0">
        <div className="flex flex-wrap gap-4 items-center justify-between">
          <div className="flex bg-gray-200 dark:bg-slate-800/50 p-1 rounded-xl">
            <button className="relative px-4 sm:px-6 py-1.5 sm:py-2 rounded-lg text-sm font-medium bg-white dark:bg-slate-700 shadow-sm text-gray-900 dark:text-white transition-all">
              待确认
              <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[10px] text-white ring-2 ring-white dark:ring-gray-800">14</span>
            </button>
            <button className="px-4 sm:px-6 py-1.5 sm:py-2 rounded-lg text-sm font-medium text-muted-light dark:text-muted-dark hover:text-gray-900 dark:hover:text-white transition-colors">
              处理中
              <span className="ml-1 inline-flex items-center justify-center px-1.5 py-0.5 rounded text-[10px] bg-gray-300 dark:bg-slate-700 text-gray-700 dark:text-gray-300">5</span>
            </button>
            <button className="px-4 sm:px-6 py-1.5 sm:py-2 rounded-lg text-sm font-medium text-muted-light dark:text-muted-dark hover:text-gray-900 dark:hover:text-white transition-colors">
              已处理
            </button>
          </div>
          <div className="flex items-center gap-2 sm:gap-3 ml-auto">
             {/* Search Input Bar */}
             <div className="relative">
                <span className="material-icons-outlined absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-lg">search</span>
                <input 
                  type="text" 
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="搜索告警内容、位置、设备..." 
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
             <div className="relative group">
               <button className="flex items-center justify-between min-w-[100px] px-3 py-2 text-sm bg-white dark:bg-slate-800 border border-gray-200 dark:border-gray-700 rounded-lg text-gray-700 dark:text-gray-300 hover:border-gray-300 dark:hover:border-gray-600 transition-colors">
                 全部等级
                 <span className="material-icons-outlined text-lg text-gray-400">expand_more</span>
               </button>
             </div>
             <button className="p-2 text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-slate-800 rounded-lg transition-colors border border-gray-200 dark:border-gray-700">
               <span className="material-icons-outlined">refresh</span>
             </button>
          </div>
        </div>
      </div>

      {/* Grid Content */}
      <div className="flex-1 overflow-y-auto px-6 pb-8 dash-scroll">
        {filteredAlerts.length > 0 ? (
          <div className={`grid gap-4 transition-all duration-300 ${getGridClasses()}`}>
            {filteredAlerts.map((alert) => (
            <div 
              key={alert.id}
              onClick={() => setSelectedAlert(alert)}
              className={`
                bg-white dark:bg-panel-dark rounded-xl overflow-hidden border border-gray-200 dark:border-gray-800 hover:border-blue-500/50 dark:hover:border-blue-500/50 transition-all duration-200 group cursor-pointer shadow-sm
                ${viewMode === 'list' ? 'flex flex-row h-24 items-center p-3 gap-4' : ''}
                ${viewMode === 'grid' ? 'flex flex-row h-64' : ''}
                ${viewMode === 'dense' ? 'flex flex-col h-auto' : ''}
              `}
            >
              {/* Image Section */}
              <div className={`
                 relative overflow-hidden shrink-0 bg-gray-100 dark:bg-slate-800
                 ${viewMode === 'list' ? 'w-24 h-full rounded-lg' : ''}
                 ${viewMode === 'grid' ? 'w-5/12 h-full' : ''}
                 ${viewMode === 'dense' ? 'w-full h-40' : ''}
              `}>
                <img 
                  alt={alert.title}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" 
                  src={alert.image} 
                />
                
                {/* Badge Logic changes based on view mode */}
                {viewMode !== 'list' && (
                  <div className="absolute top-2 left-2 inline-flex items-center px-2 py-0.5 rounded-full bg-black/60 backdrop-blur-sm text-white text-[10px] font-semibold border border-white/10">
                    <span className={`w-1.5 h-1.5 rounded-full mr-1.5 ${alert.severity === 'critical' ? 'bg-red-500' : alert.severity === 'warning' ? 'bg-orange-500' : 'bg-blue-500'}`}></span>
                    {getSeverityLabel(alert.severity)}
                  </div>
                )}
              </div>

              {/* Content Section */}
              <div className={`
                 flex flex-col justify-between
                 ${viewMode === 'list' ? 'flex-1 py-1 h-full' : ''}
                 ${viewMode === 'grid' ? 'w-7/12 p-6' : ''}
                 ${viewMode === 'dense' ? 'w-full p-3' : ''}
              `}>
                <div>
                  <div className={`flex justify-between items-start ${viewMode === 'dense' ? 'mb-1' : 'mb-2'}`}>
                    <h3 className={`font-bold text-gray-900 dark:text-white leading-tight group-hover:text-blue-500 transition-colors ${viewMode === 'dense' ? 'text-sm' : 'text-lg'}`}>
                      {alert.title}
                    </h3>
                    <span className="text-xs font-mono text-gray-400 dark:text-gray-500 mt-0.5 whitespace-nowrap ml-2">{alert.time}</span>
                  </div>
                  
                  {/* Description - Hide in dense/list if too long */}
                  <p className={`text-sm text-muted-light dark:text-muted-dark line-clamp-2 ${viewMode === 'dense' ? 'text-xs line-clamp-2 mb-2' : 'mb-4'} ${viewMode === 'list' ? 'mb-0 line-clamp-1' : ''}`}>
                    {alert.description}
                  </p>
                  
                  {/* Meta Tags - Hide in dense view to save space, show in grid/list */}
                  {viewMode !== 'dense' && (
                    <div className="flex flex-wrap gap-2 mb-4">
                      <span className="inline-flex items-center px-2 py-0.5 rounded bg-gray-100 dark:bg-slate-800 text-xs text-gray-600 dark:text-gray-400 font-medium border border-gray-200 dark:border-gray-700">
                        <span className="material-icons-outlined text-xs mr-1">smart_toy</span>
                        {alert.robot}
                      </span>
                      <span className="inline-flex items-center px-2 py-0.5 rounded bg-gray-100 dark:bg-slate-800 text-xs text-gray-600 dark:text-gray-400 font-medium border border-gray-200 dark:border-gray-700">
                        <span className="material-icons-outlined text-xs mr-1">location_on</span>
                        {alert.location}
                      </span>
                    </div>
                  )}

                  {/* Dense View Specific Meta */}
                  {viewMode === 'dense' && (
                     <div className="flex items-center gap-2 text-[10px] text-gray-500 mb-2">
                        <span className="flex items-center gap-0.5"><span className="material-icons-outlined text-[10px]">smart_toy</span>{alert.robot}</span>
                        <span>•</span>
                        <span className="truncate">{alert.location}</span>
                     </div>
                  )}
                </div>

                {/* Buttons */}
                <div className={`${viewMode === 'list' ? 'hidden sm:block' : ''}`}>
                  {alert.severity === 'critical' || alert.severity === 'warning' ? (
                    <button 
                      onClick={(e) => handleProcessClick(e, alert)}
                      className={`w-full bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium flex items-center justify-center transition-colors shadow-blue-500/20 active:scale-95
                        ${viewMode === 'dense' ? 'py-1.5 text-xs' : 'py-2.5 text-sm shadow-lg'}
                      `}
                    >
                      {viewMode !== 'dense' && <span className="material-icons-outlined text-lg mr-2">check_circle</span>}
                      确认处理
                    </button>
                  ) : (
                    <button className={`w-full bg-gray-100 dark:bg-slate-800 hover:bg-gray-200 dark:hover:bg-slate-700 text-gray-900 dark:text-white rounded-lg font-medium flex items-center justify-center transition-colors border border-gray-200 dark:border-gray-700
                       ${viewMode === 'dense' ? 'py-1.5 text-xs' : 'py-2.5 text-sm'}
                    `}>
                      {viewMode !== 'dense' && <span className="material-icons-outlined text-lg mr-2">visibility</span>}
                      查看详情
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-20 text-center">
             <div className="w-16 h-16 rounded-full bg-slate-200 dark:bg-slate-800 flex items-center justify-center text-slate-400 mb-3">
                <span className="material-icons-outlined text-3xl">notifications_off</span>
             </div>
             <h3 className="text-base font-bold text-gray-900 dark:text-white">未找到匹配的告警事件</h3>
             <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">请尝试更换搜索关键字</p>
             {searchQuery && (
               <button onClick={() => setSearchQuery('')} className="mt-4 px-4 py-1.5 bg-blue-600 text-white text-xs rounded-lg font-medium hover:bg-blue-500">
                 重置搜索
               </button>
             )}
          </div>
        )}
      </div>

      {/* Handling Modal (Navigation & Charging Specifics) */}
      {handlingAlert && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
          <div 
             className="absolute inset-0 bg-black/70 backdrop-blur-sm transition-opacity"
             onClick={closeHandlingModal}
          ></div>
          
          <div className="relative bg-white dark:bg-[#1e293b] rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden border border-gray-200 dark:border-gray-700 flex flex-col animate-fade-in z-10 max-h-[90vh]">
             
             {/* Header */}
             <div className="px-6 py-4 border-b border-gray-100 dark:border-gray-700 flex justify-between items-center bg-gray-50 dark:bg-[#1e293b] shrink-0">
                <h3 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2">
                   {handlingAlert.alertType === 'navigation' ? (
                     <>
                       <span className="material-icons-outlined text-orange-500">explore_off</span>
                       导航异常处理
                     </>
                   ) : handlingAlert.alertType === 'charging' ? (
                     <>
                       <span className="material-icons-outlined text-red-500">battery_alert</span>
                       充电异常处理
                     </>
                   ) : (
                     <>
                       <span className="material-icons-outlined text-blue-500">build</span>
                       告警处理
                     </>
                   )}
                </h3>
                <button onClick={closeHandlingModal} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200">
                   <span className="material-icons-outlined">close</span>
                </button>
             </div>

             {/* Content */}
             <div className="p-6 overflow-y-auto dash-scroll">
                <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-100 dark:border-blue-800 rounded-lg p-3 mb-6 flex gap-3">
                   <span className="material-icons-outlined text-blue-600 dark:text-blue-400 mt-0.5">info</span>
                   <p className="text-sm text-blue-800 dark:text-blue-300 leading-relaxed">
                      {handlingAlert.alertType === 'navigation' 
                        ? '检测到前方路径受阻，无法继续自动巡逻。请选择绕行方案或切换为人工接管。' 
                        : handlingAlert.alertType === 'charging' 
                        ? '对接红外信号丢失或触点未对齐。建议重试对接或更换充电桩。'
                        : '请确认现场情况并选择相应的处理措施。'}
                   </p>
                </div>

                {/* AI Analysis Section (New) */}
                <div className="mb-6 bg-gradient-to-br from-indigo-50 to-purple-50 dark:from-indigo-900/30 dark:to-purple-900/30 rounded-xl border border-indigo-100 dark:border-indigo-800/50 p-4">
                  <div className="flex justify-between items-center mb-3">
                    <div className="flex items-center gap-2">
                       <div className="w-8 h-8 rounded-full bg-indigo-500 text-white flex items-center justify-center shadow-md">
                          <span className="material-icons-outlined text-lg">psychology</span>
                       </div>
                       <div>
                          <h4 className="font-bold text-sm text-indigo-900 dark:text-indigo-100">AI 智能研判</h4>
                          <div className="text-[10px] text-indigo-500 dark:text-indigo-300">Powered by Gemini 3 Flash</div>
                       </div>
                    </div>
                    {!aiAnalysis && (
                       <button 
                         onClick={generateAIAnalysis}
                         disabled={isAnalyzing}
                         className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-lg shadow-lg shadow-indigo-500/20 transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                       >
                          {isAnalyzing ? (
                             <>
                                <span className="material-icons-outlined text-xs animate-spin">autorenew</span>
                                分析中...
                             </>
                          ) : (
                             <>
                                <span className="material-icons-outlined text-xs">auto_awesome</span>
                                开始分析
                             </>
                          )}
                       </button>
                    )}
                  </div>

                  {aiAnalysis ? (
                    <div className="text-sm text-slate-700 dark:text-slate-200 bg-white/60 dark:bg-black/20 rounded-lg p-3 border border-indigo-100 dark:border-indigo-500/30 whitespace-pre-wrap leading-relaxed animate-fade-in">
                       {aiAnalysis}
                    </div>
                  ) : (
                    <div className="text-xs text-indigo-400 dark:text-indigo-400/70 italic text-center py-2">
                       点击上方按钮，AI 将基于现场画面与遥测数据生成处置建议。
                    </div>
                  )}
                </div>

                {/* Specific Visuals */}
                {handlingAlert.alertType === 'navigation' && (
                  <div className="mb-6 rounded-lg overflow-hidden border border-gray-200 dark:border-gray-700 bg-slate-100 dark:bg-black relative h-40">
                     <div className="absolute inset-0 flex items-center justify-center opacity-30 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-gray-300 via-gray-100 to-transparent dark:from-gray-700 dark:via-black"></div>
                     {/* Fake Obstacle Map */}
                     <div className="absolute inset-0 flex items-center justify-center">
                        <div className="relative w-32 h-32 border-2 border-dashed border-gray-400 rounded-full flex items-center justify-center">
                           <div className="w-4 h-4 bg-blue-500 rounded-full shadow-[0_0_15px_rgba(59,130,246,0.6)] z-10"></div>
                           <div className="absolute top-8 right-8 w-8 h-8 bg-red-500/20 border border-red-500 rounded flex items-center justify-center text-red-500 text-xs font-bold">障碍</div>
                           <svg className="absolute inset-0 w-full h-full" viewBox="0 0 100 100">
                              <path d="M50 50 L 80 20" stroke="#ef4444" strokeWidth="2" strokeDasharray="4 2" />
                           </svg>
                        </div>
                     </div>
                     <div className="absolute bottom-2 right-2 bg-black/60 text-white text-[10px] px-2 py-1 rounded backdrop-blur">
                        Lidar Map View
                     </div>
                  </div>
                )}

                {handlingAlert.alertType === 'charging' && (
                  <div className="mb-6">
                     <div className="w-full bg-gray-100 dark:bg-slate-800 rounded-lg p-6 flex flex-col items-center justify-center border border-gray-200 dark:border-gray-700">
                        <span className="material-icons-outlined text-5xl text-red-500 mb-2">battery_alert</span>
                        <span className="text-3xl font-bold text-gray-900 dark:text-white mb-1">12%</span>
                        <span className="text-sm text-gray-500">剩余电量 (危急)</span>
                     </div>
                  </div>
                )}

                {/* Actions */}
                <div className="flex flex-col gap-3">
                   {handlingAlert.alertType === 'navigation' ? (
                     <>
                        <button onClick={closeHandlingModal} className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold transition-all shadow-lg shadow-blue-500/20 flex items-center justify-center gap-2 active:scale-[0.98]">
                           <span className="material-icons-outlined">alt_route</span>
                           尝试继续导航
                        </button>
                        <div className="flex gap-3">
                           <button onClick={closeHandlingModal} className="flex-1 py-3 bg-white dark:bg-slate-800 border border-gray-200 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-slate-700 text-gray-700 dark:text-gray-300 rounded-xl font-medium transition-colors">
                              切换手动控制
                           </button>
                           <button onClick={closeHandlingModal} className="flex-1 py-3 bg-white dark:bg-slate-800 border border-gray-200 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-slate-700 text-gray-700 dark:text-gray-300 rounded-xl font-medium transition-colors">
                              原地待命
                           </button>
                        </div>
                     </>
                   ) : handlingAlert.alertType === 'charging' ? (
                     <>
                        <button onClick={closeHandlingModal} className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold transition-all shadow-lg shadow-blue-500/20 flex items-center justify-center gap-2 active:scale-[0.98]">
                           <span className="material-icons-outlined">restart_alt</span>
                           再次尝试对接
                        </button>
                        <button onClick={closeHandlingModal} className="w-full py-3 bg-white dark:bg-slate-800 border border-gray-200 dark:border-gray-600 hover:bg-red-50 dark:hover:bg-red-900/20 text-red-600 dark:text-red-400 rounded-xl font-medium transition-colors">
                           强制断电
                        </button>
                     </>
                   ) : (
                     <button onClick={closeHandlingModal} className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold transition-all shadow-lg shadow-blue-500/20 active:scale-[0.98]">
                        确认处理完成
                     </button>
                   )}
                </div>
             </div>
          </div>
        </div>
      )}

      {/* Detail Modal */}
      {selectedAlert && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div 
            className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
            onClick={() => setSelectedAlert(null)}
          ></div>
          <div className="bg-white dark:bg-surface-dark w-full max-w-5xl rounded-2xl shadow-2xl overflow-hidden border border-gray-200 dark:border-gray-700 flex flex-col md:flex-row max-h-[90vh] relative z-10 animate-fade-in">
            {/* Left Image Section */}
            <div className="w-full md:w-3/5 bg-black relative group shrink-0">
              <img 
                alt={selectedAlert.title}
                className="w-full h-full object-cover min-h-[300px] md:min-h-full opacity-90 group-hover:opacity-100 transition-opacity" 
                src={selectedAlert.image} 
              />
              <div className="absolute bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-black/90 to-transparent">
                <div className="flex justify-between items-end">
                  <div>
                    <div className={`inline-flex items-center px-3 py-1 rounded-full ${getSeverityColor(selectedAlert.severity)} text-white text-xs font-semibold mb-2 shadow-lg`}>
                      <span className="material-icons-outlined text-sm mr-1">{getSeverityIcon(selectedAlert.severity)}</span>
                      {getSeverityLabel(selectedAlert.severity)}
                    </div>
                    <h2 className="text-2xl font-bold text-white mb-1">{selectedAlert.title}</h2>
                    <p className="text-gray-300 text-sm">Cam-04 • 2023-10-24 {selectedAlert.time}</p>
                  </div>
                  <div className="flex gap-2">
                    <button className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white backdrop-blur-md transition-colors" title="Zoom">
                      <span className="material-icons-outlined">zoom_in</span>
                    </button>
                    <button className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white backdrop-blur-md transition-colors" title="Switch to Thermal">
                      <span className="material-symbols-outlined">thermostat</span>
                    </button>
                    <button className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white backdrop-blur-md transition-colors" title="Play Video Clip">
                      <span className="material-icons-outlined">play_arrow</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Details Section */}
            <div className="w-full md:w-2/5 flex flex-col bg-white dark:bg-panel-dark border-l border-gray-200 dark:border-gray-700 h-full overflow-hidden">
              <div className="p-5 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center bg-gray-50 dark:bg-surface-dark shrink-0">
                <h3 className="font-medium text-base text-gray-600 dark:text-gray-300">告警详情</h3>
                <button 
                  onClick={() => setSelectedAlert(null)}
                  className="text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors"
                >
                  <span className="material-icons-outlined text-2xl">close</span>
                </button>
              </div>
              
              <div className="flex-1 overflow-y-auto dash-scroll p-6 space-y-6">
                <div>
                  <h4 className="text-xs uppercase tracking-wider text-muted-light dark:text-gray-500 font-semibold mb-2">事件描述</h4>
                  <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">
                    {selectedAlert.details?.fullDescription || selectedAlert.description}
                  </p>
                </div>

                {/* Sensor Readings (Only if details exist, otherwise generic placeholder) */}
                <div>
                  <h4 className="text-xs uppercase tracking-wider text-muted-light dark:text-gray-500 font-semibold mb-3">传感器实时读数</h4>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="bg-gray-100 dark:bg-slate-800/50 p-3 rounded-lg border border-gray-200 dark:border-gray-700">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="material-symbols-outlined text-red-500 text-lg">thermometer</span>
                        <span className="text-xs text-gray-500 dark:text-gray-400">表面温度</span>
                      </div>
                      <span className="text-xl font-bold text-gray-900 dark:text-white">{selectedAlert.details?.temperature || '--'} <span className="text-sm font-normal text-gray-500">°C</span></span>
                    </div>
                    <div className="bg-gray-100 dark:bg-slate-800/50 p-3 rounded-lg border border-gray-200 dark:border-gray-700">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="material-symbols-outlined text-blue-500 text-lg">water_drop</span>
                        <span className="text-xs text-gray-500 dark:text-gray-400">环境湿度</span>
                      </div>
                      <span className="text-xl font-bold text-gray-900 dark:text-white">{selectedAlert.details?.humidity || '--'} <span className="text-sm font-normal text-gray-500">%</span></span>
                    </div>
                    <div className="bg-gray-100 dark:bg-slate-800/50 p-3 rounded-lg border border-gray-200 dark:border-gray-700">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="material-symbols-outlined text-orange-500 text-lg">wb_sunny</span>
                        <span className="text-xs text-gray-500 dark:text-gray-400">热辐射</span>
                      </div>
                      <span className="text-xl font-bold text-gray-900 dark:text-white">{selectedAlert.details?.radiation || 'Normal'}</span>
                    </div>
                    <div className="bg-gray-100 dark:bg-slate-800/50 p-3 rounded-lg border border-gray-200 dark:border-gray-700">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="material-symbols-outlined text-green-500 text-lg">battery_charging_full</span>
                        <span className="text-xs text-gray-500 dark:text-gray-400">机器人电量</span>
                      </div>
                      <span className="text-xl font-bold text-gray-900 dark:text-white">{selectedAlert.details?.battery || '80'} <span className="text-sm font-normal text-gray-500">%</span></span>
                    </div>
                  </div>
                </div>

                {/* Map Section */}
                <div>
                  <h4 className="text-xs uppercase tracking-wider text-muted-light dark:text-gray-500 font-semibold mb-3">定位信息</h4>
                  <div className="relative w-full h-40 bg-slate-800 rounded-lg overflow-hidden border border-gray-200 dark:border-gray-700">
                    <div className="absolute inset-0 opacity-40" style={{backgroundImage: 'radial-gradient(#4f46e5 1px, transparent 1px)', backgroundSize: '20px 20px'}}></div>
                    <svg className="absolute inset-0 w-full h-full" xmlns="http://www.w3.org/2000/svg">
                      <path d="M40 120 L 100 120 L 100 60 L 220 60" fill="none" stroke="#374151" strokeWidth="8"></path>
                      <path d="M40 120 L 100 120 L 100 60 L 220 60" fill="none" stroke="#4f46e5" strokeDasharray="4 4" strokeWidth="2"></path>
                    </svg>
                    <div className="absolute top-[50px] left-[210px] transform -translate-x-1/2 -translate-y-1/2 flex flex-col items-center">
                      <div className="relative flex items-center justify-center">
                        <div className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></div>
                        <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500"></span>
                      </div>
                      <div className="mt-1 bg-gray-900/80 text-white text-[10px] px-1.5 py-0.5 rounded backdrop-blur-sm whitespace-nowrap">
                         {selectedAlert.details?.locationName || selectedAlert.location}
                      </div>
                    </div>
                  </div>
                  <div className="flex justify-between items-center mt-2 text-xs text-gray-500 dark:text-gray-400">
                    <span>{selectedAlert.details?.coordinates || 'Lat: 34.2013, Lon: 108.9321'}</span>
                    <button className="text-blue-600 hover:text-blue-500 font-medium">查看完整地图</button>
                  </div>
                </div>
              </div>

              {/* Modal Actions */}
              <div className="p-5 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-surface-dark shrink-0 flex gap-3">
                <button 
                   onClick={() => setSelectedAlert(null)}
                   className="flex-1 py-2.5 bg-white dark:bg-slate-700 border border-gray-300 dark:border-gray-600 rounded-lg text-sm font-medium text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-slate-600 transition-colors"
                >
                    误报忽略
                </button>
                <button 
                   onClick={(e) => {
                       setSelectedAlert(null);
                       setHandlingAlert(selectedAlert); // Open handling modal from detail view too
                       setAiAnalysis(null);
                   }}
                   className="flex-1 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-sm font-medium transition-colors shadow-lg shadow-blue-500/20"
                >
                    前往处理
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AlertCenter;