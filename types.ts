export interface RobotAlert {
  id: string;
  title: string;
  severity: 'critical' | 'warning' | 'info';
  robotName: string;
  timestamp: string;
  message: string;
  icon: string;
}

export interface RobotStatus {
  batteryLevel: number; // 0-100
  speed: number; // m/s
  temperature: number; // Celsius
  signalStrength: 'Excellent' | 'Good' | 'Fair' | 'Poor';
  mode: 'Patrol' | 'Manual' | 'Return' | 'Idle';
}