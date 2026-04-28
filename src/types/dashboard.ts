export interface DriverStats {
  ear: number;
  blink_rate: number;
  risk_score: number;
  state: 'focused' | 'drowsy' | 'distracted';
  timestamp: string;
}

export interface ChartData {
  risk_score: number;
  timestamp: string;
}