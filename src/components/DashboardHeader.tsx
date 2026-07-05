/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { ShieldCheck, ShieldAlert, Cpu, Timer, Eye } from 'lucide-react';
import { AlarmSeverity } from '../types';

interface HeaderProps {
  systemState: AlarmSeverity;
  tripDurationSec: number;
  isWebcamActive: boolean;
  calibrationMode: boolean;
  setCalibrationMode: (active: boolean) => void;
  onResetTrip: () => void;
}

export default function DashboardHeader({
  systemState,
  tripDurationSec,
  isWebcamActive,
  calibrationMode,
  setCalibrationMode,
  onResetTrip
}: HeaderProps) {
  const [time, setTime] = useState<string>('');

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setTime(now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false }));
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  const formatDuration = (totalSecs: number) => {
    const hours = Math.floor(totalSecs / 3600);
    const minutes = Math.floor((totalSecs % 3600) / 60);
    const seconds = totalSecs % 60;
    return [
      hours.toString().padStart(2, '0'),
      minutes.toString().padStart(2, '0'),
      seconds.toString().padStart(2, '0')
    ].join(':');
  };

  const getStateClasses = () => {
    switch (systemState) {
      case 'critical':
        return {
          border: 'border-rose-500/50 bg-rose-950/20 text-rose-400',
          badge: 'bg-rose-500/20 text-rose-500 border-rose-500/50 animate-pulse',
          text: 'CRITICAL ALERT - FATIGUE DETECTED',
          glow: 'shadow-[0_0_15px_rgba(244,63,94,0.15)]'
        };
      case 'warning':
        return {
          border: 'border-amber-500/50 bg-amber-950/20 text-amber-400',
          badge: 'bg-amber-500/20 text-amber-500 border-amber-500/50',
          text: 'DRIVER HAZARD WARNING',
          glow: 'shadow-[0_0_15px_rgba(245,158,11,0.15)]'
        };
      case 'normal':
      default:
        return {
          border: 'border-emerald-500/30 bg-emerald-950/10 text-emerald-400',
          badge: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
          text: 'MONITORING - NOMINAL',
          glow: 'shadow-sm'
        };
    }
  };

  const stateStyle = getStateClasses();

  return (
    <header className={`flex flex-col md:flex-row items-stretch justify-between gap-4 p-4 border rounded-xl bg-slate-900/60 backdrop-blur-md transition-all duration-300 ${stateStyle.border} ${stateStyle.glow} id="dashboard-header"`}>
      {/* Brand & Active State */}
      <div className="flex items-center gap-3">
        <div className={`p-2.5 rounded-lg border bg-slate-950/80 ${systemState === 'critical' ? 'border-rose-500/60 text-rose-500 animate-bounce' : 'border-slate-800 text-emerald-400'}`}>
          <Cpu className="h-6 w-6" id="logo-icon" />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-lg font-bold tracking-tight text-white font-sans">
              ADMU-500
            </h1>
            <span className="text-[10px] font-mono tracking-widest px-1.5 py-0.5 rounded border bg-slate-950/80 border-slate-800 text-slate-400">
              v2.4-DL
            </span>
          </div>
          <p className="text-xs text-slate-400 font-mono">
            COGNITIVE AUTOPILOT SAFETY SYSTEM
          </p>
        </div>
      </div>

      {/* Safety Feed State Banner */}
      <div className="flex flex-1 items-center justify-center px-4">
        <div className={`flex items-center gap-2.5 px-4 py-2 rounded-lg border text-xs font-mono font-medium tracking-wider w-full md:max-w-md ${stateStyle.badge}`}>
          {systemState === 'normal' ? (
            <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-400" />
          ) : (
            <ShieldAlert className="h-4 w-4 shrink-0 shrink-0" />
          )}
          <span className="uppercase flex-1 truncate text-center">{stateStyle.text}</span>
          <span className="h-2 w-2 rounded-full bg-current animate-pulse shrink-0" />
        </div>
      </div>

      {/* Status Data Rail */}
      <div className="flex flex-wrap items-center justify-end gap-3 font-mono text-xs">
        {/* Tracker Type */}
        <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-slate-950/80 border border-slate-800 text-slate-300 h-full">
          <Eye className={`h-4 w-4 ${isWebcamActive ? 'text-emerald-400 animate-pulse' : 'text-slate-500'}`} />
          <span className="text-slate-400 font-medium">MODE:</span>
          <span className={isWebcamActive ? 'text-emerald-400' : 'text-amber-400 font-semibold'}>
            {isWebcamActive ? 'WEBCAM CV' : 'SIMULATION'}
          </span>
        </div>

        {/* Trip Timer */}
        <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-slate-950/80 border border-slate-800 text-slate-300 h-full">
          <Timer className="h-4 w-4 text-emerald-400" />
          <span className="text-slate-400 font-medium font-mono">TRIP:</span>
          <span className="text-white font-semibold tabular-nums">{formatDuration(tripDurationSec)}</span>
        </div>

        {/* Local Clock */}
        <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-slate-950/80 border border-slate-800 text-slate-300 h-full">
          <span className="text-slate-400 font-medium">UTC:</span>
          <span className="text-white font-semibold tabular-nums">{time || '--:--:--'}</span>
        </div>

        {/* Calibration & Actions */}
        <div className="flex items-center gap-2">
          <button
            id="calibration-toggle-btn"
            onClick={() => setCalibrationMode(!calibrationMode)}
            className={`px-3 py-2 rounded-lg border text-xs font-semibold cursor-pointer transition-colors duration-200 ${
              calibrationMode
                ? 'bg-amber-500 border-amber-600 text-slate-950'
                : 'bg-slate-800 hover:bg-slate-750 border-slate-700 text-slate-200'
            }`}
          >
            {calibrationMode ? 'Close Limits' : 'Set Calibration Limits'}
          </button>
          <button
            id="reset-trip-btn"
            onClick={onResetTrip}
            className="px-3 py-2 rounded-lg border border-slate-700 bg-slate-850 hover:bg-slate-800 text-slate-300 text-xs font-semibold cursor-pointer transition-colors duration-200"
          >
            Reset Trip
          </button>
        </div>
      </div>
    </header>
  );
}
