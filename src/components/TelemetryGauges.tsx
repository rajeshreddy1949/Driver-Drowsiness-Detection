/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Eye, Coffee, Milestone, EyeOff } from 'lucide-react';
import { CalibrationSettings, LiveTelemetry } from '../types';

interface TelemetryGaugesProps {
  telemetry: LiveTelemetry;
  settings: CalibrationSettings;
}

export default function TelemetryGauges({ telemetry, settings }: TelemetryGaugesProps) {
  const { ear, mar, yaw, pitch, fatigueIndex, isBlinking, isYawning, isDistracted } = telemetry;

  // Calculate circular stroke values for SVG dials
  const calculateStrokeDashOffset = (value: number, max: number, circumference: number) => {
    const ratio = Math.min(Math.max(value / max, 0), 1);
    return circumference - ratio * circumference;
  };

  const dialRadius = 40;
  const dialCircumference = 2 * Math.PI * dialRadius;

  // Gauge colors based on safety states
  const getFatigueColor = (score: number) => {
    if (score >= 70) return 'stroke-rose-500 text-rose-500';
    if (score >= 40) return 'stroke-amber-500 text-amber-500';
    return 'stroke-emerald-400 text-emerald-400';
  };

  const earStatusColor = ear < settings.earThreshold 
    ? 'text-rose-500 font-bold animate-pulse' 
    : 'text-emerald-400 font-semibold';

  const marStatusColor = mar > settings.marThreshold 
    ? 'text-rose-400 font-bold animate-pulse' 
    : 'text-slate-300 font-semibold';

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4" id="telemetry-gauges">
      {/* 1. EAR Gauge */}
      <div className="flex flex-col justify-between p-4 bg-slate-900/60 border border-slate-800 rounded-xl relative overflow-hidden" id="gauge-ear">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-mono font-medium text-slate-400">EYE ASPECT RATIO (EAR)</span>
          <Eye className={`h-4 w-4 ${isBlinking ? 'text-rose-500 animate-pulse' : 'text-slate-400'}`} />
        </div>
        <div className="flex items-center gap-4 py-1">
          {/* SVG Dial */}
          <div className="relative w-20 h-20 shrink-0">
            <svg className="w-full h-full transform -rotate-90">
              <circle cx="40" cy="40" r={dialRadius} className="stroke-slate-800" strokeWidth="6" fill="transparent" />
              <circle 
                cx="40" 
                cy="40" 
                r={dialRadius} 
                className={ear < settings.earThreshold ? 'stroke-rose-500' : 'stroke-emerald-400'} 
                strokeWidth="6" 
                fill="transparent" 
                strokeDasharray={dialCircumference}
                strokeDashoffset={calculateStrokeDashOffset(ear, 0.45, dialCircumference)}
                strokeLinecap="round"
                style={{ transition: 'stroke-dashoffset 80ms linear' }}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center font-mono">
              <span className={`text-[15px] ${ear < settings.earThreshold ? 'text-rose-400 font-bold' : 'text-slate-200'}`} id="telemetry-ear-val">
                {ear.toFixed(2)}
              </span>
            </div>
          </div>
          
          <div className="flex-1 font-mono text-[11px] space-y-1">
            <div className="flex justify-between">
              <span className="text-slate-400">Current:</span>
              <span className={earStatusColor}>{isBlinking ? 'CLOSED' : 'OPEN'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Trigger Limit:</span>
              <span className="text-amber-500">{settings.earThreshold.toFixed(2)}</span>
            </div>
            <div className="h-1.5 w-full bg-slate-950 rounded overflow-hidden mt-1.5 relative">
              <div 
                className={`h-full rounded ${ear < settings.earThreshold ? 'bg-rose-500' : 'bg-emerald-400'}`} 
                style={{ width: `${Math.min((ear / 0.45) * 100, 100)}%`, transition: 'width 80ms linear' }} 
              />
              <div 
                className="absolute top-0 bottom-0 w-0.5 bg-amber-500" 
                style={{ left: `${(settings.earThreshold / 0.45) * 100}%` }} 
                title="EAR Threshold"
              />
            </div>
          </div>
        </div>
      </div>

      {/* 2. MAR Gauge */}
      <div className="flex flex-col justify-between p-4 bg-slate-900/60 border border-slate-800 rounded-xl relative overflow-hidden" id="gauge-mar">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-mono font-medium text-slate-400">MOUTH ASPECT RATIO (MAR)</span>
          <Coffee className={`h-4 w-4 ${isYawning ? 'text-rose-400 animate-wiggle' : 'text-slate-400'}`} />
        </div>
        <div className="flex items-center gap-4 py-1">
          {/* SVG Dial */}
          <div className="relative w-20 h-20 shrink-0">
            <svg className="w-full h-full transform -rotate-90">
              <circle cx="40" cy="40" r={dialRadius} className="stroke-slate-800" strokeWidth="6" fill="transparent" />
              <circle 
                cx="40" 
                cy="40" 
                r={dialRadius} 
                className={mar > settings.marThreshold ? 'stroke-rose-500' : 'stroke-blue-400'} 
                strokeWidth="6" 
                fill="transparent" 
                strokeDasharray={dialCircumference}
                strokeDashoffset={calculateStrokeDashOffset(mar, 0.85, dialCircumference)}
                strokeLinecap="round"
                style={{ transition: 'stroke-dashoffset 80ms linear' }}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center font-mono">
              <span className={`text-[15px] ${mar > settings.marThreshold ? 'text-rose-400 font-bold' : 'text-slate-200'}`} id="telemetry-mar-val">
                {mar.toFixed(2)}
              </span>
            </div>
          </div>

          <div className="flex-1 font-mono text-[11px] space-y-1">
            <div className="flex justify-between">
              <span className="text-slate-400">State:</span>
              <span className={marStatusColor}>{isYawning ? 'YAWNING' : 'CLOSED/NORMAL'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Trigger Limit:</span>
              <span className="text-amber-500">{settings.marThreshold.toFixed(2)}</span>
            </div>
            <div className="h-1.5 w-full bg-slate-950 rounded overflow-hidden mt-1.5 relative">
              <div 
                className={`h-full rounded ${mar > settings.marThreshold ? 'bg-rose-500' : 'bg-blue-400'}`} 
                style={{ width: `${Math.min((mar / 0.85) * 100, 100)}%`, transition: 'width 80ms linear' }} 
              />
              <div 
                className="absolute top-0 bottom-0 w-0.5 bg-amber-500" 
                style={{ left: `${(settings.marThreshold / 0.85) * 100}%` }} 
                title="MAR Threshold"
              />
            </div>
          </div>
        </div>
      </div>

      {/* 3. Fatigue Score Gauge */}
      <div className="flex flex-col justify-between p-4 bg-slate-900/60 border border-slate-800 rounded-xl relative overflow-hidden" id="gauge-fatigue">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-mono font-medium text-slate-400">DRIVER FATIGUE SCORE</span>
          <span className={`text-[10px] px-1.5 py-0.5 rounded border font-mono ${
            fatigueIndex >= 70 ? 'bg-rose-500/20 border-rose-500/30 text-rose-400' :
            fatigueIndex >= 40 ? 'bg-amber-500/20 border-amber-500/30 text-amber-400' :
            'bg-emerald-500/20 border-emerald-500/30 text-emerald-400'
          }`}>
            {fatigueIndex >= 70 ? 'CRITICAL' : fatigueIndex >= 40 ? 'RISK' : 'OPTIMAL'}
          </span>
        </div>
        <div className="flex items-center gap-4 py-1">
          {/* SVG Dial */}
          <div className="relative w-20 h-20 shrink-0">
            <svg className="w-full h-full transform -rotate-90">
              <circle cx="40" cy="40" r={dialRadius} className="stroke-slate-800" strokeWidth="6" fill="transparent" />
              <circle 
                cx="40" 
                cy="40" 
                r={dialRadius} 
                className={getFatigueColor(fatigueIndex)} 
                strokeWidth="6" 
                fill="transparent" 
                strokeDasharray={dialCircumference}
                strokeDashoffset={calculateStrokeDashOffset(fatigueIndex, 100, dialCircumference)}
                strokeLinecap="round"
                style={{ transition: 'stroke-dashoffset 150ms ease-out' }}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center font-mono">
              <span className={`text-xl font-bold ${
                fatigueIndex >= 70 ? 'text-rose-500' : fatigueIndex >= 40 ? 'text-amber-500' : 'text-emerald-400'
              }`} id="telemetry-fatigue-val">
                {fatigueIndex}%
              </span>
            </div>
          </div>

          <div className="flex-1 font-mono text-[11px] space-y-1">
            <div className="text-slate-400">Cognitive Load:</div>
            <div className="text-xs font-semibold text-white">
              {fatigueIndex >= 70 ? 'Pull Over Immediately!' : fatigueIndex >= 40 ? 'Warning - Fatigue Spike' : 'Driver Focus Secure'}
            </div>
            <div className="text-[10px] text-slate-500 mt-1">
              Calculated real-time from eyelid closure & microsleep epochs.
            </div>
          </div>
        </div>
      </div>

      {/* 4. Head Position / Distraction Level */}
      <div className="flex flex-col justify-between p-4 bg-slate-900/60 border border-slate-800 rounded-xl relative overflow-hidden" id="gauge-distraction">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-mono font-medium text-slate-400">LINE OF SIGHT & HEAD POSITION</span>
          <Milestone className={`h-4 w-4 ${isDistracted ? 'text-rose-400 animate-pulse' : 'text-slate-400'}`} />
        </div>
        <div className="flex flex-col gap-2 py-1 font-mono text-[11px]">
          {/* Yaw slider */}
          <div>
            <div className="flex justify-between text-slate-400 mb-1">
              <span>Yaw (L / R):</span>
              <span className={Math.abs(yaw) > settings.yawThreshold ? 'text-rose-400 font-bold' : 'text-slate-300'}>
                {yaw > 0 ? `R +${yaw.toFixed(0)}°` : `${yaw.toFixed(0)}°`}
              </span>
            </div>
            <div className="h-2 w-full bg-slate-950 rounded overflow-hidden relative">
              <div 
                className="absolute top-0 bottom-0 w-1 bg-slate-700" 
                style={{ left: '50%' }}
              />
              <div 
                className={`absolute h-full rounded ${Math.abs(yaw) > settings.yawThreshold ? 'bg-rose-500' : 'bg-indigo-500'}`} 
                style={{ 
                  left: yaw >= 0 ? '50%' : `${50 + (yaw / 90) * 50}%`,
                  width: `${Math.abs(yaw / 90) * 50}%`,
                  transition: 'left 80ms linear, width 80ms linear'
                }} 
              />
              {/* Trigger boundaries */}
              <div className="absolute top-0 bottom-0 w-0.5 bg-amber-500/40" style={{ left: `${50 - (settings.yawThreshold / 90) * 50}%` }} />
              <div className="absolute top-0 bottom-0 w-0.5 bg-amber-500/40" style={{ left: `${50 + (settings.yawThreshold / 90) * 50}%` }} />
            </div>
          </div>

          {/* Pitch slider */}
          <div>
            <div className="flex justify-between text-slate-400 mb-1">
              <span>Pitch (Up / Down):</span>
              <span className={pitch < -settings.pitchThreshold ? 'text-rose-400 font-boldanimate-pulse' : 'text-slate-300'}>
                {pitch > 0 ? `U +${pitch.toFixed(0)}°` : `${pitch.toFixed(0)}°`}
              </span>
            </div>
            <div className="h-2 w-full bg-slate-950 rounded overflow-hidden relative">
              <div 
                className="absolute top-0 bottom-0 w-1 bg-slate-700" 
                style={{ left: '50%' }}
              />
              <div 
                className={`absolute h-full rounded ${pitch < -settings.pitchThreshold ? 'bg-rose-500' : 'bg-cyan-500'}`} 
                style={{ 
                  left: pitch >= 0 ? '50%' : `${50 + (pitch / 90) * 50}%`,
                  width: `${Math.abs(pitch / 90) * 50}%`,
                  transition: 'left 80ms linear, width 80ms linear'
                }} 
              />
              {/* Trigger boundaries (only downward nod pitchThreshold matters most for drowsiness sleeping) */}
              <div className="absolute top-0 bottom-0 w-0.5 bg-amber-500/40" style={{ left: `${50 - (settings.pitchThreshold / 90) * 50}%` }} />
            </div>
          </div>
          
          <div className="flex justify-between mt-1 pt-0.5 text-[10px] text-slate-500">
            <span>DRIVER GAZE:</span>
            <span className={isDistracted ? 'text-rose-400 font-semibold' : 'text-emerald-500'}>
              {isDistracted ? 'DISTRACTED' : 'FORWARD ENGAGED'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
