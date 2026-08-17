/**
 * AI 分析模版与场景推演配置中心
 * 引入全套工业研判 Agent 模版、智能体角色定义、认知技能算子与标准图谱库
 */

export interface AgentTemplateNode {
  id: string;
  nodeName: string;
  role: string;
  resourceType: 'imageLibrary' | 'audioLibrary' | 'videoLibrary' | 'tool' | 'skill' | 'agent';
  resourceName: string;
  status?: 'completed' | 'analyzing' | 'queued';
  summary?: string;
}

export interface AgentTemplate {
  id: string;
  name: string;
  icon: string;
  category: string;
  categoryLabel: string;
  description: string;
  agents: string[];
  videoLibraries: string[];
  imageLibraries: string[];
  audioLibraries: string[];
  tools: string[];
  supportedModes: string[];
  defaultNodeFlow: AgentTemplateNode[];
  defaultSummary: string;
}

// 预置工业巡检 Agent 模版列表 (共 7 套)
export const AGENT_TEMPLATES: AgentTemplate[] = [
  {
    id: 'factory-hazard',
    name: '通道遮挡与环境隐患排查',
    icon: 'report_problem',
    category: 'hazard',
    categoryLabel: '安全隐患',
    description: '面向车间通道、动火区域和逃生走道，识别堆物占用、线缆裸露及绊倒/滑倒物理危险源。',
    agents: ['安全督导高级专家 Agent'],
    videoLibraries: ['现场视频事件库'],
    imageLibraries: ['通道安全与物理隐患图谱样本库'],
    audioLibraries: [],
    tools: ['多维危险源定界与定位', '通道侵界识别算子'],
    supportedModes: ['offline', 'realtime'],
    defaultNodeFlow: [
      {
        id: 'node-lib-factory-hazard',
        nodeName: '标准样本库加载',
        role: '执行图像特征库匹配',
        resourceType: 'imageLibrary',
        resourceName: '通道安全与物理隐患图谱样本库'
      },
      {
        id: 'node-skill-factory-hazard-0',
        nodeName: '多维危险源定界与定位',
        role: '执行专业认知研判',
        resourceType: 'tool',
        resourceName: '多维危险源定界与定位'
      },
      {
        id: 'node-agent-factory-hazard',
        nodeName: '决策智能体',
        role: '汇总分析并输出结论',
        resourceType: 'agent',
        resourceName: '安全督导高级专家 Agent'
      }
    ],
    defaultSummary: '扫描绿色安全通道及黄色标志线边界，自动定界木托盘、废料堆积及裸露电缆等隐患。'
  },
  {
    id: 'factory-gauge',
    name: '仪器仪表读数与状态灯警报研判',
    icon: 'speed',
    category: 'gauge',
    categoryLabel: '表计仪表',
    description: '高精度识别高压指针压力表、液位计、数显屏与状态指示灯，研判超温超压红线风险。',
    agents: ['工业仪器仪表读数与故障研判 Agent'],
    videoLibraries: [],
    imageLibraries: ['阀门状态与压力表读数对照库'],
    audioLibraries: [],
    tools: ['仪表 OCR 与刻度换算校准', '红外温升梯度换算工具'],
    supportedModes: ['offline', 'realtime'],
    defaultNodeFlow: [
      {
        id: 'node-lib-factory-gauge',
        nodeName: '标准样本库加载',
        role: '执行图像特征库匹配',
        resourceType: 'imageLibrary',
        resourceName: '阀门状态与压力表读数对照库'
      },
      {
        id: 'node-skill-factory-gauge-0',
        nodeName: '仪表 OCR 与刻度换算校准',
        role: '执行专业认知研判',
        resourceType: 'tool',
        resourceName: '仪表 OCR 与刻度换算校准'
      },
      {
        id: 'node-agent-factory-gauge',
        nodeName: '决策智能体',
        role: '汇总分析并输出结论',
        resourceType: 'agent',
        resourceName: '工业仪器仪表读数与故障研判 Agent'
      }
    ],
    defaultSummary: '基于圆盘指针角度换算与数显 OCR，诊断蒸汽/气体管道压力与电气柜温度参数。'
  },
  {
    id: 'factory-ppe',
    name: '个人防护装备 (PPE) 穿戴合规检测',
    icon: 'engineering',
    category: 'ppe',
    categoryLabel: 'PPE审计',
    description: '多分类检测现场人员安全帽佩戴（红/黄/白）、反光服穿戴及防护手套，计算合规率并预警。',
    agents: ['PPE 穿戴合规审计 Agent'],
    videoLibraries: ['作业现场行为录像库'],
    imageLibraries: ['PPE 个人防护规范比对样本库'],
    audioLibraries: [],
    tools: ['劳保穿戴合规多分类比对', '人员躯干与工种定位工具'],
    supportedModes: ['offline', 'realtime'],
    defaultNodeFlow: [
      {
        id: 'node-lib-factory-ppe',
        nodeName: '标准样本库加载',
        role: '执行图像特征库匹配',
        resourceType: 'imageLibrary',
        resourceName: 'PPE 个人防护规范比对样本库'
      },
      {
        id: 'node-skill-factory-ppe-0',
        nodeName: '劳保穿戴合规多分类比对',
        role: '执行专业认知研判',
        resourceType: 'tool',
        resourceName: '劳保穿戴合规多分类比对'
      },
      {
        id: 'node-agent-factory-ppe',
        nodeName: '决策智能体',
        role: '汇总分析并输出结论',
        resourceType: 'agent',
        resourceName: 'PPE 穿戴合规审计 Agent'
      }
    ],
    defaultSummary: '多目标框分类审计作业人员 PPE，识别未佩戴安全帽或绝缘手套等高危违章行为。'
  },
  {
    id: 'video-patrol',
    name: '实时视频流行为与火警巡检',
    icon: 'videocam',
    category: 'video',
    categoryLabel: '视频巡视',
    description: '偏重连续监控与移动视频流，执行烟雾阴燃识别、异常移动轨迹追踪与关键帧复核。',
    agents: ['视频巡视 Agent', '事件抓取 Agent'],
    videoLibraries: ['实时监控分析库', '烟火红外热斑数据库'],
    imageLibraries: ['关键帧复核图片库'],
    audioLibraries: [],
    tools: ['事件时间轴工具', '巡检快照工具', '烟火散射识别算法'],
    supportedModes: ['offline', 'realtime'],
    defaultNodeFlow: [
      {
        id: 'n1',
        nodeName: '实时监控流特征提取',
        role: '监控连续扫描',
        resourceType: 'videoLibrary',
        resourceName: '实时监控分析库'
      },
      {
        id: 'n2',
        nodeName: '关键帧偏振与多谱比对',
        role: '特征交叉比对',
        resourceType: 'imageLibrary',
        resourceName: '关键帧复核图片库'
      },
      {
        id: 'n3',
        nodeName: '时序异常演变线索追踪',
        role: '事件追踪与定级',
        resourceType: 'tool',
        resourceName: '事件时间轴工具'
      }
    ],
    defaultSummary: '从连续视频帧中捕获异常烟火散射波浪与异动轨迹，生成事件时间轴与处置指引。'
  },
  {
    id: 'factory-audio-anomaly',
    name: '机械异常噪音与设备运转诊断',
    icon: 'graphic_eq',
    category: 'audio',
    categoryLabel: '声学诊断',
    description: '分析电机、轴承、传送带及风机运转声音，自适应滤波后诊断轴承剥落与高温干摩擦。',
    agents: ['声学频谱信号分析与诊断 Agent'],
    videoLibraries: [],
    imageLibraries: [],
    audioLibraries: ['传动轴承磨损与异常异响音色库', '机械谐波特征图谱库'],
    tools: ['车间环境底噪自适应滤波', '短时傅里叶变换 (STFT) 算子'],
    supportedModes: ['offline', 'realtime'],
    defaultNodeFlow: [
      {
        id: 'node-lib-factory-audio-anomaly',
        nodeName: '标准声学指纹库加载',
        role: '执行声学指纹比对',
        resourceType: 'audioLibrary',
        resourceName: '传动轴承磨损与异常异响音色库'
      },
      {
        id: 'node-skill-factory-audio-anomaly-0',
        nodeName: '车间环境底噪自适应滤波',
        role: '执行专业认知研判',
        resourceType: 'tool',
        resourceName: '车间环境底噪自适应滤波'
      },
      {
        id: 'node-agent-factory-audio-anomaly',
        nodeName: '决策智能体',
        role: '汇总分析并输出结论',
        resourceType: 'agent',
        resourceName: '声学频谱信号分析与诊断 Agent'
      }
    ],
    defaultSummary: '提取声学梅尔倒谱系数 (MFCC)，锁定 2400Hz 冲击脉冲，评估轴承寿命与注油需求。'
  },
  {
    id: 'factory-audio-alarm',
    name: '车间突发警报声与气体泄露侦测',
    icon: 'notifications_active',
    category: 'audio',
    categoryLabel: '声学告警',
    description: '过滤稳态底噪，侦测 8-16kHz 超高频段气动管道持续湍流漏气啸叫及火灾高亢扫频警报。',
    agents: ['声学频谱信号分析与诊断 Agent'],
    videoLibraries: [],
    imageLibraries: [],
    audioLibraries: ['工业高分贝灾害警报标准特征库'],
    tools: ['车间环境底噪自适应滤波', '超声波气压泄漏测算工具'],
    supportedModes: ['offline', 'realtime'],
    defaultNodeFlow: [
      {
        id: 'node-lib-factory-audio-alarm',
        nodeName: '高分贝警报包络库加载',
        role: '执行声学指纹比对',
        resourceType: 'audioLibrary',
        resourceName: '工业高分贝灾害警报标准特征库'
      },
      {
        id: 'node-skill-factory-audio-alarm-0',
        nodeName: '高频湍流泄露信号提取',
        role: '执行专业认知研判',
        resourceType: 'tool',
        resourceName: '车间环境底噪自适应滤波'
      },
      {
        id: 'node-agent-factory-audio-alarm',
        nodeName: '决策智能体',
        role: '汇总分析并输出结论',
        resourceType: 'agent',
        resourceName: '声学频谱信号分析与诊断 Agent'
      }
    ],
    defaultSummary: '高灵敏检出超高频段持续湍流异响，诊断压缩气体管道微量漏气并评估泄露量级。'
  },
  {
    id: 'image-inspector',
    name: '图像缺陷与关键部位细部研判',
    icon: 'image_search',
    category: 'image',
    categoryLabel: '图像研判',
    description: '面向现场高清抓拍与局部特写，执行微小裂纹、结构形变、锈蚀缺陷与条码/铭牌核验。',
    agents: ['图像识别 Agent', '细节比对 Agent'],
    videoLibraries: [],
    imageLibraries: ['工业表面缺陷样本库', '结构形变基准图库'],
    audioLibraries: [],
    tools: ['图像超分辨率增强工具', '表面几何形变测量算法'],
    supportedModes: ['offline', 'realtime'],
    defaultNodeFlow: [
      {
        id: 'node-a',
        nodeName: '多光谱图像特征提取',
        role: '目标初筛与缺陷定位',
        resourceType: 'imageLibrary',
        resourceName: '工业表面缺陷样本库'
      },
      {
        id: 'node-b',
        nodeName: '结构垂直度与微裂纹复核',
        role: '调用工具测量公差',
        resourceType: 'tool',
        resourceName: '表面几何形变测量算法'
      },
      {
        id: 'node-c',
        nodeName: '决策智能体',
        role: '综合定级与归档',
        resourceType: 'agent',
        resourceName: '细节比对 Agent'
      }
    ],
    defaultSummary: '对关键受力立柱、法兰密封及托盘货物进行几何形变及表面微裂纹深度核验。'
  }
];

export interface ScenarioResult {
  headline: string;
  summary: string;
  riskLevel: '高' | '中' | '低';
  matchedResources: string[];
  recommendations: string[];
}

export interface ScenarioData {
  id: string;
  name: string;
  nodes: AgentTemplateNode[];
  result: ScenarioResult;
}

// 根据模版 ID 获取完整场景数据
export const getScenarioForTemplate = (
  templateId?: string,
  templateName?: string,
  options: { waypointName?: string; pointCode?: string; alertLevel?: string } = {}
): ScenarioData => {
  const waypointName = options.waypointName || '';
  const pointCode = options.pointCode || '';

  if (
    templateId === 'factory-hazard' ||
    (templateName && (templateName.includes('通道') || templateName.includes('隐患') || templateName.includes('围栏')))
  ) {
    const isWarning = options.alertLevel === 'warning' || options.alertLevel === 'critical' || (waypointName && waypointName.includes('消防'));
    return {
      id: 'factory-hazard-scenario',
      name: templateName || '通道遮挡与环境隐患排查',
      nodes: [
        {
          id: 'node-lib-factory-hazard',
          nodeName: '标准样本库加载',
          role: '执行图像特征库匹配',
          resourceType: 'imageLibrary',
          resourceName: '通道安全与物理隐患图谱样本库',
          status: 'completed',
          summary: '检索《通道安全与物理隐患图谱样本库》，加载木托盘占用、违规堆物及裸露电缆对照样本，建立自适应灰度梯度比对矩阵。'
        },
        {
          id: 'node-skill-factory-hazard-0',
          nodeName: '多维危险源定界与定位',
          role: '执行专业认知研判',
          resourceType: 'tool',
          resourceName: '多维危险源定界与定位',
          status: 'completed',
          summary: isWarning
            ? '扫描通道黄色警戒线边界。在通道右侧检测到异常像素团块与轮廓遮挡，确认为闲置塑料箱与纸箱违规堆放，占用有效通行净宽约 45cm。'
            : '扫描绿色安全通道及黄色标志线边界，地面平整无障碍物，未见违规物料侵界，有效疏散宽度达标（≥1.4m）。'
        },
        {
          id: 'node-agent-factory-hazard',
          nodeName: '决策智能体',
          role: '汇总分析并输出结论',
          resourceType: 'agent',
          resourceName: '安全督导高级专家 Agent',
          status: 'completed',
          summary: isWarning
            ? '调用高级安全研判模型进行多维会商。判定该隐患属于典型的『安全走道障碍物占用』，依据 GB 50016 消防疏散净宽强制标准，评定为高风险二级隐患。'
            : '综合研判：该区域安全走道通畅，无绊倒/阻碍隐患，符合工业厂房疏散安全规范。'
        }
      ],
      result: {
        headline: isWarning
          ? '通道研判：通道右侧识别到违规堆放塑料箱，侵占通行宽度约 45cm，存在安全疏散隐患'
          : '通道研判：通道全线通畅无阻碍，地面警示黄线清晰，安全疏散指标正常',
        summary: isWarning
          ? '在现场抓拍照片中，AI 视觉推理引擎检测到地面违规堆放多只塑料周转箱及废料纸箱，占压黄色消防疏散警戒线，导致有效通道净宽不足 1.0m，需即刻联动现场清理。'
          : '对巡检点位进行了多角度空间扫描与边界定界。未检测到杂物堆积、电缆裸露或液体渗漏，通道净宽度满足防灾疏散要求。',
        riskLevel: isWarning ? '高' : '低',
        matchedResources: ['GB 50016 建筑设计防火规范', '通道安全与物理隐患图谱样本库', '安全督导高级专家 Agent'],
        recommendations: isWarning
          ? [
              '立即派发紧急处置工单通知仓储主管清理通道堆物；',
              '落实车间划线管理，要求工位固体废料日产日清；',
              '2小时后调度机器人复检确认通道恢复畅通。'
            ]
          : [
              '继续维持当前通道整洁与标线合规状态；',
              '定期检查走道照明与应急指示灯状态。'
            ]
      }
    };
  }

  if (
    templateId === 'factory-gauge' ||
    (templateName && (templateName.includes('仪表') || templateName.includes('配电柜') || templateName.includes('读数')))
  ) {
    return {
      id: 'factory-gauge-scenario',
      name: templateName || '仪器仪表读数与状态灯警报研判',
      nodes: [
        {
          id: 'node-lib-factory-gauge',
          nodeName: '标准样本库加载',
          role: '执行图像特征库匹配',
          resourceType: 'imageLibrary',
          resourceName: '阀门状态与压力表读数对照库',
          status: 'completed',
          summary: '加载高压设备压力表超压、母线过温临界读数与红色警戒扇区指示图谱，建立中心指针对零位夹角换算矩阵。'
        },
        {
          id: 'node-skill-factory-gauge-0',
          nodeName: '仪表 OCR 与刻度换算校准',
          role: '执行专业认知研判',
          resourceType: 'tool',
          resourceName: '仪表 OCR 与刻度换算校准',
          status: 'completed',
          summary: '识别六氟化硫(SF6)气压表指针读数为 0.42MPa（额定区间 0.40~0.45MPa），叠加长波红外热像，母线接头最高温 38.2℃，温升正常。'
        },
        {
          id: 'node-agent-factory-gauge',
          nodeName: '决策智能体',
          role: '汇总分析并输出结论',
          resourceType: 'agent',
          resourceName: '工业仪器仪表读数与故障研判 Agent',
          status: 'completed',
          summary: '工业级会商诊断。三相母线相间温差≤1.1℃，绝缘气压充足，指示灯及分合闸状态显示均与电网调度一致，无异常局部放电。'
        }
      ],
      result: {
        headline: '仪表研判：压强指针读数 0.42MPa，红外最高温 38.2℃，电气接点温升正常',
        summary: '配电柜巡视检测中，气压表指针精确读数为 0.42MPa，处于绿色安全区间。母线连接排红外测温最高 38.2℃，运行参数完全符合规程要求。',
        riskLevel: '低',
        matchedResources: ['DL/T 596 电力设备预防性试验规程', '阀门状态与压力表读数对照库', '工业仪器仪表读数与故障研判 Agent'],
        recommendations: [
          '记录本周期仪表读数至变电运行台账；',
          '保持配电室除湿设备运行，环境湿度维持在 45% 以下；',
          '持续按月度周期监测三相接点温差平衡度。'
        ]
      }
    };
  }

  if (
    templateId === 'factory-ppe' ||
    (templateName && (templateName.includes('PPE') || templateName.includes('穿戴')))
  ) {
    return {
      id: 'factory-ppe-scenario',
      name: templateName || '个人防护装备 (PPE) 穿戴合规检测',
      nodes: [
        {
          id: 'node-lib-factory-ppe',
          nodeName: '标准样本库加载',
          role: '执行图像特征库匹配',
          resourceType: 'imageLibrary',
          resourceName: 'PPE 个人防护规范比对样本库',
          status: 'completed',
          summary: '检索《PPE 个人防护规范比对样本库》，载入标准安全帽（红/黄/蓝）、反光服及防护手套特征层，建立分类器分类边界。'
        },
        {
          id: 'node-skill-factory-ppe-0',
          nodeName: '劳保穿戴合规多分类比对',
          role: '执行专业认知研判',
          resourceType: 'tool',
          resourceName: '劳保穿戴合规多分类比对',
          status: 'completed',
          summary: '检测到视野内作业工位人员全员规范佩戴安全帽及高可视度反光马甲，未见违规摘帽作业人员，班组 PPE 合规率 100%。'
        },
        {
          id: 'node-agent-factory-ppe',
          nodeName: '决策智能体',
          role: '汇总分析并输出结论',
          resourceType: 'agent',
          resourceName: 'PPE 穿戴合规审计 Agent',
          status: 'completed',
          summary: '汇总多目标框分类细节，评定该工段劳保防护装备穿戴完全合规，现场安全管控措施落实良好。'
        }
      ],
      result: {
        headline: 'PPE 审计：工段作业人员安全帽与反光服穿戴全员合规 (100%)',
        summary: 'AI 智能体检测到作业区域人员均已规范佩戴绝缘安全帽与高可视度反光服，系紧下颚带，未发现违章进入高空吊装作业区域的情况。',
        riskLevel: '低',
        matchedResources: ['GB 2811 头部防护安全帽标准', 'PPE 个人防护规范比对样本库', 'PPE 穿戴合规审计 Agent'],
        recommendations: [
          '维持当前班组安全防护标准与进场自检规程；',
          '在现场声光提示屏滚动播报安全防灾宣传。'
        ]
      }
    };
  }

  if (
    templateId === 'factory-audio-anomaly' ||
    templateId === 'audio-diagnosis' ||
    (templateName && (templateName.includes('异响') || templateName.includes('噪音') || templateName.includes('轴承')))
  ) {
    return {
      id: 'factory-audio-anomaly-scenario',
      name: templateName || '机械异常噪音与设备运转诊断',
      nodes: [
        {
          id: 'node-lib-factory-audio-anomaly',
          nodeName: '标准声学指纹库加载',
          role: '执行声学指纹比对',
          resourceType: 'audioLibrary',
          resourceName: '传动轴承磨损与异常异响音色库',
          status: 'completed',
          summary: '载入轴承剥落、传送带偏心共振等 4 类稳态与瞬态声学指纹，建立短时傅里叶变换 (STFT) 包络识别算子。'
        },
        {
          id: 'node-skill-factory-audio-anomaly-0',
          nodeName: '车间环境底噪自适应滤波',
          role: '执行专业认知研判',
          resourceType: 'tool',
          resourceName: '车间环境底噪自适应滤波',
          status: 'completed',
          summary: '对录音进行梳状滤波排除风机稳态底噪后，频谱均方根值平稳，未检测到 2400Hz 调幅冲击或周期性敲击特征。'
        },
        {
          id: 'node-agent-factory-audio-anomaly',
          nodeName: '决策智能体',
          role: '汇总分析并输出结论',
          resourceType: 'agent',
          resourceName: '声学频谱信号分析与诊断 Agent',
          status: 'completed',
          summary: '声谱分析与因果推导表明，电机与轴承处于良好润滑状态，传动机械结构运转平顺，无早期劣化征兆。'
        }
      ],
      result: {
        headline: '声学诊断：机械传动部件运转音色平顺，未见轴承干磨损与松动异响',
        summary: '声谱分析 Agent 分析现场声音样本，剥离环境底噪后声级处于 62dB 正常区间，未检测到机械冲击或内圈磨损特征频率，设备运转健康。',
        riskLevel: '低',
        matchedResources: ['ISO 10816 机械振动评估标准', '传动轴承磨损与异常异响音色库', '声学频谱信号分析与诊断 Agent'],
        recommendations: [
          '按设备预防性维护计划定期加注二硫化钼极压润滑脂；',
          '持续保持声学特征基线监控。'
        ]
      }
    };
  }

  if (
    templateId === 'video-patrol' ||
    (templateName && (templateName.includes('视频') || templateName.includes('烟火') || templateName.includes('行为')))
  ) {
    return {
      id: 'video-patrol-scenario',
      name: templateName || '实时视频流行为与火警巡检',
      nodes: [
        {
          id: 'n1',
          nodeName: '实时监控流特征提取',
          role: '监控连续扫描',
          resourceType: 'videoLibrary',
          resourceName: '实时监控分析库'
        },
        {
          id: 'n2',
          nodeName: '关键帧偏振与多谱比对',
          role: '特征交叉比对',
          resourceType: 'imageLibrary',
          resourceName: '关键帧复核图片库'
        },
        {
          id: 'n3',
          nodeName: '时序异常演变线索追踪',
          role: '事件追踪与定级',
          resourceType: 'tool',
          resourceName: '事件时间轴工具'
        }
      ],
      result: {
        headline: '视频巡检：监控视口全域稳定，未检测到火情烟雾或人员违规入侵',
        summary: '视频巡检 Agent 在连续监控视频流中未检测到异常发热光斑、烟雾扩散波浪或异物越界，航道视线清晰，防灾预备状态优良。',
        riskLevel: '低',
        matchedResources: ['实时监控分析库', '关键帧复核图片库', '区域防灾感知预备引擎'],
        recommendations: [
          '继续保持多光谱摄像头自动巡航模式；',
          '联动消防控制中心维持正常绿灯巡检状态。'
        ]
      }
    };
  }

  // 默认动态场景回退
  const matchedTmpl = AGENT_TEMPLATES.find((t) => t.id === templateId) || AGENT_TEMPLATES[0];
  const name = templateName || matchedTmpl.name || '智能巡检多模态研判';

  return {
    id: `${templateId || 'default'}-scenario`,
    name,
    nodes: [
      {
        id: 'node-dyn-1',
        nodeName: `${name} 样本基准比对`,
        role: '执行图像与传感器数据加载',
        resourceType: 'imageLibrary',
        resourceName: matchedTmpl.imageLibraries[0] || '标准多模态参考特征库',
        status: 'completed',
        summary: `检索《${matchedTmpl.name}》标准知识库，建立自适应空间与特征矩阵，对点位 ${pointCode} (${waypointName}) 的采集素材进行基准校核。`
      },
      {
        id: 'node-dyn-2',
        nodeName: '多维特征提取与细部分析',
        role: '执行专业认知技能分析',
        resourceType: 'tool',
        resourceName: matchedTmpl.tools[0] || '智能空间目标定界算子',
        status: 'completed',
        summary: `运行技能模块，针对当前巡检素材进行边缘定位、多目标分类与阈值换算，参数处于设计允许公差范围内。`
      },
      {
        id: 'node-dyn-3',
        nodeName: '决策智能体综合研判',
        role: '汇总分析并输出结论',
        resourceType: 'agent',
        resourceName: matchedTmpl.agents[0] || 'AI 智能巡检决策中枢',
        status: 'completed',
        summary: `调度《${matchedTmpl.agents[0] || 'AI决策中枢'}》进行最终会商，多模态特征融合表明该点位工作状态优良，安全指标完全合规。`
      }
    ],
    result: {
      headline: `${name}：点位特征参数校验正常，未检测到安全隐患`,
      summary: `AI智能体决策中枢已根据《${name}》定义的流式决策网络，对点位 ${pointCode} (${waypointName}) 的抓拍与遥测素材完成全流程深度审计，整体运行稳定平稳。`,
      riskLevel: '低',
      matchedResources: [matchedTmpl.name, ...(matchedTmpl.imageLibraries || []), ...(matchedTmpl.agents || [])],
      recommendations: [
        `按《${name}》规范维持该点位日常巡查与养护；`,
        '将本次研判命中的核心比对特征记录到部门巡检数据库归档。'
      ]
    }
  };
};

// 获取模版对应的深度思考日志
export const getThinkingLogsForTemplate = (
  templateId?: string,
  templateName?: string,
  options: { waypointName?: string } = {}
): string[] => {
  const waypointName = options.waypointName || '';

  if (
    templateId === 'factory-hazard' ||
    (templateName && (templateName.includes('通道') || templateName.includes('隐患')))
  ) {
    return [
      `正在读取 ${waypointName ? `[${waypointName}]` : ''} 现场通道图像，对准黄线内绿色通道区域自适应裁剪...`,
      '执行《多维危险源定界与定位》技能：智能检索走道内是否存在木托盘、纸箱堆积或油污...',
      '调取《通道安全与物理隐患图谱样本库》：比对标准障碍物特征与线缆裸露反面教材...',
      '调用《安全督导高级专家 Agent》进行深度推理，评估通道堵塞及疏散净宽合规性...',
      '最终研判：自动标注异常隐患坐标与净宽，输出通道整改、临时隔离与安全防范建议清单。'
    ];
  }

  if (
    templateId === 'factory-gauge' ||
    (templateName && (templateName.includes('仪表') || templateName.includes('配电柜')))
  ) {
    return [
      `正在识别 ${waypointName ? `[${waypointName}]` : ''} 图像中的各类工业仪表与控制面板，增强刻度对比度...`,
      '执行《仪表 OCR 与刻度换算校准》技能：高精度计算指针相对于零刻度夹角，解算实际物理量程...',
      '调取《阀门状态与压力表读数对照库》：核对气压额定阈值与红外相间温差基线...',
      '调用《工业仪器仪表读数与故障研判 Agent》：智能诊断压力/温度是否处于超温超载红线危险区...',
      '最终生成报告：输出当前仪器实时读数与红外温升数据，标记安全运行结论与维护建议。'
    ];
  }

  if (
    templateId === 'factory-ppe' ||
    (templateName && templateName.includes('PPE'))
  ) {
    return [
      `正在扫描 ${waypointName ? `[${waypointName}]` : ''} 区域图像中的人脸与躯干，自适应定位作业人员...`,
      '执行《劳保穿戴合规多分类比对》技能：分类检测安全帽、反光背心及绝缘手套穿戴状态...',
      '调取《PPE 个人防护规范比对样本库》：高精度核对各工种安全帽佩戴规范与下颚带扣合状态...',
      '调用《PPE 穿戴合规审计 Agent》对所有人头和身躯穿戴状态作交叉核验，计算合规率...',
      '最终审计：生成班组 PPE 合规率统计表，输出专项警示与合规纠偏指引。'
    ];
  }

  if (
    templateId === 'factory-audio-anomaly' ||
    (templateName && templateName.includes('异响'))
  ) {
    return [
      `正在载入 ${waypointName ? `[${waypointName}]` : ''} 现场设备运转录音，自适应滤除高频风噪与电网底噪...`,
      '执行《车间环境底噪自适应滤波》技能：提取梅尔倒谱系数 (MFCC)，分析瞬态频谱包络...',
      '调取《传动轴承磨损与异常异响音色库》：检索滚动轴承摩擦与传送带松动共振标准谱...',
      '调用《声学频谱信号分析与诊断 Agent》：推算传动副内部摩擦剧烈等级及剩余安全寿命...',
      '最终诊断：锁定特征频率，输出轴承润滑或部件紧固排程建议。'
    ];
  }

  if (
    templateId === 'video-patrol' ||
    (templateName && templateName.includes('视频'))
  ) {
    return [
      `正在读取并降噪 ${waypointName ? `[${waypointName}]` : ''} 连续监控视频流关键帧，增强画面边缘特征...`,
      '事件识别：对比实时画面中的高频移动、异型轨迹与突发烟火散射波浪特征...',
      '结合时空感知模型：校验监控所在区域历史运行状态及热斑温升趋势...',
      '决策评估：运行轻量级多模态概率网格模型，评定当前异常行为或阴燃火情概率...',
      '研判输出：生成实时安全警示事件时间线，推荐消防与巡检联动预案。'
    ];
  }

  const name = templateName || '自定义智能研判';
  return [
    `正在读取巡检分析介质，初始化《${name}》流程的流式节点拓扑网络...`,
    '载入底层研判依赖，同步加载配置的认知技能算子与关联参考样本数据库...',
    '并发调度技能检测：运行空间标记、异常轮廓提取及多分类模式交叉核验...',
    '多轮思考会商：调度专属决策智能体，结合历史常态与边界规则对事件作最终解算...',
    '决策归档：智能汇总全拓扑节点运行诊断，输出结构化安全评估报告与纠正建议清单。'
  ];
};

// 辅助函数：根据模版 ID 获取模版信息
export const getTemplateById = (templateId?: string): AgentTemplate => {
  return AGENT_TEMPLATES.find((t) => t.id === templateId) || AGENT_TEMPLATES[0];
};

// 辅助函数：根据模版获取对应的图标
export const getCategoryIcon = (templateId?: string): string => {
  const tmpl = AGENT_TEMPLATES.find((t) => t.id === templateId);
  if (tmpl) return tmpl.icon;
  if (templateId === 'factory-hazard') return 'report_problem';
  if (templateId === 'factory-gauge') return 'speed';
  if (templateId === 'factory-ppe') return 'engineering';
  if (templateId === 'factory-audio-anomaly' || templateId === 'audio-diagnosis') return 'graphic_eq';
  if (templateId === 'factory-audio-alarm') return 'notifications_active';
  if (templateId === 'video-patrol') return 'videocam';
  if (templateId === 'image-inspector') return 'image_search';
  return 'psychology';
};

// 辅助函数：获取类型标签
export const getCategoryTypeLabel = (templateId?: string): string => {
  const tmpl = AGENT_TEMPLATES.find((t) => t.id === templateId);
  if (tmpl) return tmpl.categoryLabel || tmpl.name;
  if (templateId === 'factory-hazard') return '安全隐患';
  if (templateId === 'factory-gauge') return '表计仪表';
  if (templateId === 'factory-ppe') return 'PPE审计';
  if (templateId === 'factory-audio-anomaly' || templateId === 'audio-diagnosis') return '声学诊断';
  if (templateId === 'factory-audio-alarm') return '声学告警';
  if (templateId === 'video-patrol') return '视频巡视';
  if (templateId === 'image-inspector') return '图像研判';
  return '综合研判';
};

export const getCategoryName = (templateId?: string): string => {
  const tmpl = AGENT_TEMPLATES.find((t) => t.id === templateId);
  return tmpl ? tmpl.name : '智能巡检分析模版';
};
