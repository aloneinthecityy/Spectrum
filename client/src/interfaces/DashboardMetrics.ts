export interface Log {
  id: string;
  level: string;
  message: string;
  serviceName: string;
  timestamp: string;
  metadata: any;
}

export interface PerformanceDataPoint {
  time: string;
  [route: string]: string | number;
}