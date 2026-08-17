export interface SearchItem {
  id: string;
  category: 'alert' | 'media' | 'task' | 'robot' | 'point' | 'command';
  title: string;
  subtitle: string;
  description?: string;
  badge?: string;
  badgeColor?: 'critical' | 'warning' | 'info' | 'success' | 'neutral' | 'primary';
  icon: string;
  timestamp?: string;
  location?: string;
  robot?: string;
  actionPayload?: {
    view: 'dashboard' | 'alerts' | 'media' | 'live' | 'report';
    targetId?: string;
    commandType?: 'return_dock' | 'toggle_theme' | 'trigger_error' | 'open_alerts' | 'open_media' | 'open_live';
  };
}

export const SEARCH_ITEMS: SearchItem[] = [
  // Commands & Navigation
  {
    id: 'cmd-return-dock',
    category: 'command',
    title: '一键回桩 (Return to Dock)',
    subtitle: '触发所有机器狗结束巡逻并自动导航返回充电站',
    icon: 'settings_backup_restore',
    badge: '快捷指令',
    badgeColor: 'primary',
    actionPayload: { view: 'dashboard', commandType: 'return_dock' }
  },
  {
    id: 'cmd-weekly-report',
    category: 'command',
    title: '打开每周 AI 报表与安全分析',
    subtitle: '查看全天候巡检数据、视觉/热成像异动诊断与趋势看板',
    icon: 'assessment',
    badge: 'AI报表',
    badgeColor: 'primary',
    actionPayload: { view: 'report' }
  },
  {
    id: 'cmd-live-monitor',
    category: 'command',
    title: '打开实时监控控制台',
    subtitle: '切换至高清低延迟实时视频流与遥控云台视角',
    icon: 'videocam',
    badge: '视图',
    badgeColor: 'info',
    actionPayload: { view: 'live' }
  },
  {
    id: 'cmd-alert-center',
    category: 'command',
    title: '打开告警中心',
    subtitle: '查看并处理所有机器狗检测到的严重/警告事件',
    icon: 'notifications_active',
    badge: '视图',
    badgeColor: 'warning',
    actionPayload: { view: 'alerts' }
  },
  {
    id: 'cmd-media-center',
    category: 'command',
    title: '打开媒体中心',
    subtitle: '调取与检索历史巡逻抓拍图片与高清录像档案',
    icon: 'perm_media',
    badge: '视图',
    badgeColor: 'info',
    actionPayload: { view: 'media' }
  },

  // Robots & Equipment
  {
    id: 'robot-m20',
    category: 'robot',
    title: '山猫M20-Pro (ID: R-2049)',
    subtitle: '主巡逻四足机器人 • 状态: 正常运行 • 4B 巡逻区',
    description: '配备双目视觉、热成像与红外雷达，当前电池 80%，运行速度 1.2 m/s',
    icon: 'smart_toy',
    badge: '运行中',
    badgeColor: 'success',
    robot: '山猫M20-Pro',
    location: '4B 存储区',
    actionPayload: { view: 'live', targetId: 'R-2049' }
  },
  {
    id: 'robot-01',
    category: 'robot',
    title: '机器狗-01 (Robot-01)',
    subtitle: 'B区巡查机 • 状态: 导航路径受阻告警',
    description: '在前往 B-03 巡检点途中识别到未登记障碍物，自主绕行失败',
    icon: 'error_outline',
    badge: '异常',
    badgeColor: 'critical',
    robot: '机器狗-01',
    location: 'B区-主干道',
    actionPayload: { view: 'alerts', targetId: 'alert-nav-01' }
  },
  {
    id: 'robot-02',
    category: 'robot',
    title: '机器狗-02 (Robot-02)',
    subtitle: 'A区管廊巡查机 • 状态: 常规巡检中',
    description: '负责 A区输气管廊压力表读数与气体泄漏检测',
    icon: 'precision_manufacturing',
    badge: '正常',
    badgeColor: 'success',
    robot: '机器狗-02',
    location: 'A区-输气管廊',
    actionPayload: { view: 'live' }
  },
  {
    id: 'robot-03',
    category: 'robot',
    title: '机器狗-03 (Robot-03)',
    subtitle: 'D区巡查机 • 状态: 回充对接失败 warning',
    description: '尝试对接充电坞 D-01 失败 3 次，红外对准偏差',
    icon: 'battery_alert',
    badge: '警告',
    badgeColor: 'warning',
    robot: '机器狗-03',
    location: 'D区-充电站',
    actionPayload: { view: 'alerts', targetId: 'alert-charge-01' }
  },
  {
    id: 'robot-04',
    category: 'robot',
    title: '机器狗-04 (Robot-04)',
    subtitle: 'B区热成像巡查机 • 状态: 发现过温点',
    description: '负责压缩机房热成像温度扫描与障碍排查',
    icon: 'thermostat',
    badge: '严重告警',
    badgeColor: 'critical',
    robot: '机器狗-04',
    location: 'B区-压缩机房',
    actionPayload: { view: 'alerts', targetId: '1' }
  },

  // Alerts
  {
    id: 'alert-nav-01',
    category: 'alert',
    title: '导航路径受阻',
    subtitle: '机器狗-01 • B区-主干道 • 14:42:10',
    description: '识别到未登记障碍物，自主绕行失败，导航中断，需人工介入',
    icon: 'explore_off',
    badge: '严重',
    badgeColor: 'critical',
    timestamp: '14:42:10',
    location: 'B区-主干道',
    robot: '机器狗-01',
    actionPayload: { view: 'alerts', targetId: 'alert-nav-01' }
  },
  {
    id: 'alert-charge-01',
    category: 'alert',
    title: '自动回充失败',
    subtitle: '机器狗-03 • D区-充电站 • 14:38:20',
    description: '尝试对接充电坞 D-01 失败 3 次，红外对准偏差过大',
    icon: 'battery_alert',
    badge: '警告',
    badgeColor: 'warning',
    timestamp: '14:38:20',
    location: 'D区-充电站',
    robot: '机器狗-03',
    actionPayload: { view: 'alerts', targetId: 'alert-charge-01' }
  },
  {
    id: 'alert-thermal-01',
    category: 'alert',
    title: '热成像温度异常 (87.4°C)',
    subtitle: '机器狗-04 • B区-压缩机房 • 14:32:05',
    description: '检测到压缩机外壳温度急剧升高，超过安全阈值 (85°C)',
    icon: 'thermostat',
    badge: '严重',
    badgeColor: 'critical',
    timestamp: '14:32:05',
    location: 'B区-压缩机房',
    robot: '机器狗-04',
    actionPayload: { view: 'alerts', targetId: '1' }
  },
  {
    id: 'alert-press-02',
    category: 'alert',
    title: '压力表读数偏高',
    subtitle: '机器狗-02 • A区-输气管廊 • 14:15:22',
    description: '2号输气管路压力表读数接近黄色警戒区域，需关注后续压力变化',
    icon: 'speed',
    badge: '警告',
    badgeColor: 'warning',
    timestamp: '14:15:22',
    location: 'A区-输气管廊',
    robot: '机器狗-02',
    actionPayload: { view: 'alerts', targetId: '2' }
  },
  {
    id: 'alert-leak-04',
    category: 'alert',
    title: '液体泄漏检测',
    subtitle: '机器狗-01 • B区-冷却塔 • 13:10:05',
    description: '冷却液管道下方检测到不明液体积聚，成分分析显示含油量过高',
    icon: 'water_drop',
    badge: '严重',
    badgeColor: 'critical',
    timestamp: '13:10:05',
    location: 'B区-冷却塔',
    robot: '机器狗-01',
    actionPayload: { view: 'alerts', targetId: '4' }
  },
  {
    id: 'alert-helmet-05',
    category: 'alert',
    title: '人员未佩戴安全帽',
    subtitle: 'Cam-02 • A区-入口 • 12:55',
    description: 'AI识别到作业人员未按规定佩戴安全帽',
    icon: 'engineering',
    badge: '警告',
    badgeColor: 'warning',
    timestamp: '12:55',
    location: 'A区-入口',
    robot: 'Cam-02',
    actionPayload: { view: 'alerts', targetId: '5' }
  },

  // Patrol Tasks
  {
    id: 'task-t1',
    category: 'task',
    title: '日常安全巡检 A-04',
    subtitle: '4B 存储区 (Zone 4B) • 35min • 正在执行 65%',
    description: '检测货架稳定性、通道障碍物及环境温湿度异常',
    icon: 'assignment',
    badge: '高优先级',
    badgeColor: 'warning',
    location: '4B 存储区',
    actionPayload: { view: 'dashboard', targetId: 't1' }
  },
  {
    id: 'task-t2',
    category: 'task',
    title: '全库深度盘点 C-01',
    subtitle: 'C区 (Zone C) • 45min • 高优先级',
    description: '针对 C 区高价值货品进行详细清点与状态核查',
    icon: 'inventory_2',
    badge: '高优先级',
    badgeColor: 'warning',
    location: 'C区',
    actionPayload: { view: 'dashboard', targetId: 't2' }
  },
  {
    id: 'task-t3',
    category: 'task',
    title: '消防通道检查 B-02',
    subtitle: 'B区 (Zone B) • 20min • 普通优先级',
    description: '检查消防器材有效性及通道是否畅通',
    icon: 'fire_extinguisher',
    badge: '普通',
    badgeColor: 'neutral',
    location: 'B区',
    actionPayload: { view: 'dashboard', targetId: 't3' }
  },
  {
    id: 'task-t5',
    category: 'task',
    title: '异常入侵排查 S-09',
    subtitle: '外围 (Perimeter) • 60min • 紧急优先级',
    description: '针对外围围栏报警区域进行重点排查',
    icon: 'gpp_maybe',
    badge: '紧急',
    badgeColor: 'critical',
    location: '外围',
    actionPayload: { view: 'dashboard', targetId: 't5' }
  },

  // Patrol Points
  {
    id: 'point-p1',
    category: 'point',
    title: 'A-01 入口安检',
    subtitle: '直达路径节点 • 预计 2分钟',
    description: '关键通道入口安检与身份识别点位',
    icon: 'place',
    badge: '巡检点',
    badgeColor: 'neutral',
    location: 'A区入口',
    actionPayload: { view: 'live', targetId: 'p1' }
  },
  {
    id: 'point-p2',
    category: 'point',
    title: 'A-02 4B 货架区',
    subtitle: '重点巡检节点 • 预计 5分钟',
    description: '高密度存储货架区，包含二维码与结构倾斜采样',
    icon: 'grid_view',
    badge: '重点点位',
    badgeColor: 'primary',
    location: '4B 货架区',
    actionPayload: { view: 'live', targetId: 'p2' }
  },
  {
    id: 'point-p3',
    category: 'point',
    title: 'A-03 消防通道东',
    subtitle: '消防点位 • 预计 3分钟',
    description: '包含消防栓压力读数与异物堆放监测',
    icon: 'local_fire_department',
    badge: '消防点位',
    badgeColor: 'warning',
    location: '消防通道',
    actionPayload: { view: 'live', targetId: 'p3' }
  },

  // Media
  {
    id: 'media-m1',
    category: 'media',
    title: 'B区-压缩机房 巡检视频',
    subtitle: '机器狗-04 • 1080p • 02:15 • 14:30:00',
    description: '包含压缩机异常红外过温对比录像片段',
    icon: 'video_file',
    badge: '视频',
    badgeColor: 'primary',
    timestamp: '14:30:00',
    location: 'B区-压缩机房',
    robot: '机器狗-04',
    actionPayload: { view: 'media', targetId: 'm1' }
  },
  {
    id: 'media-m2',
    category: 'media',
    title: 'A区-输气管廊 抓拍图片',
    subtitle: '机器狗-02 • 4K JPG • 2.4MB • 14:15:22',
    description: '压力表表盘高清近景识别采样照片',
    icon: 'image',
    badge: '抓拍图',
    badgeColor: 'neutral',
    timestamp: '14:15:22',
    location: 'A区-输气管廊',
    robot: '机器狗-02',
    actionPayload: { view: 'media', targetId: 'm2' }
  },
  {
    id: 'media-m4',
    category: 'media',
    title: 'B区-冷却塔 泄漏细节图',
    subtitle: '机器狗-01 • 4K JPG • 3.1MB • 13:10:05',
    description: '冷却塔地面液体积聚红外与可见光图像',
    icon: 'photo_camera',
    badge: '抓拍图',
    badgeColor: 'critical',
    timestamp: '13:10:05',
    location: 'B区-冷却塔',
    robot: '机器狗-01',
    actionPayload: { view: 'media', targetId: 'm4' }
  }
];
