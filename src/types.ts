/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type AlarmSeverity = 'normal' | 'warning' | 'critical';

export interface Incident {
  id: string;
  timestamp: string; // HH:MM:SS format
  type: 'Drowsiness' | 'Yawning' | 'Distraction' | 'Microsleep';
  severity: AlarmSeverity;
  description: string;
  durationMs?: number;
}

export interface CalibrationSettings {
  earThreshold: number;       // Eye Aspect Ratio threshold (below this is closed)
  marThreshold: number;       // Mouth Aspect Ratio threshold (above this is yawning)
  drowsyDurationSec: number;  // Time (in seconds) eyes must stay closed to trigger drowsiness
  sleepDurationSec: number;   // Time (in seconds) eyes must stay closed to trigger critical alert
  yawThreshold: number;       // Head rotation yaw in degrees (left/right deviation)
  pitchThreshold: number;     // Head rotation pitch in degrees (downward nod deviation)
}

export interface LiveTelemetry {
  ear: number;
  mar: number;
  yaw: number;
  pitch: number;
  fatigueIndex: number; // 0 to 100
  isBlinking: boolean;
  isYawning: boolean;
  isDistracted: boolean;
}

export type SimulatorScenario = 'attentive' | 'drowsy' | 'yawning' | 'distracted' | 'critical';

export interface TripStats {
  startTime: string;
  durationSeconds: number;
  incidentsCount: number;
  yawnCount: number;
  drowsyCount: number;
  microsleepCount: number;
  distractedCount: number;
  avgFatigue: number;
}
