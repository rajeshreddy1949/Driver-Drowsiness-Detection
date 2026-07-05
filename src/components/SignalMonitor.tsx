/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef } from 'react';
import { CalibrationSettings } from '../types';

interface SignalMonitorProps {
  ear: number;
  mar: number;
  settings: CalibrationSettings;
  isAlarmActive: boolean;
}

export default function SignalMonitor({ ear, mar, settings, isAlarmActive }: SignalMonitorProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  
  // Rolling data queues
  const earHistory = useRef<number[]>([]);
  const marHistory = useRef<number[]>([]);
  const alarmHistory = useRef<boolean[]>([]);
  
  const maxPoints = 180; // width spacing

  useEffect(() => {
    // Append newest data points
    earHistory.current.push(ear);
    marHistory.current.push(mar);
    alarmHistory.current.push(isAlarmActive);

    // Limit length of histories
    if (earHistory.current.length > maxPoints) earHistory.current.shift();
    if (marHistory.current.length > maxPoints) marHistory.current.shift();
    if (alarmHistory.current.length > maxPoints) alarmHistory.current.shift();
  }, [ear, mar, isAlarmActive]);

  useEffect(() => {
    let animationId: number;
    let isSpurred = true;

    const drawGrid = (ctx: CanvasRenderingContext2D, width: number, height: number) => {
      ctx.strokeStyle = '#1e293b'; // slate-800 grid lines
      ctx.lineWidth = 1;

      // Vertical lines
      for (let x = 0; x < width; x += 40) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
      }

      // Horizontal lines
      for (let y = 0; y < height; y += 30) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }
    };

    const renderCanvas = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;

      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const width = canvas.width;
      const height = canvas.height;

      // Clear Canvas
      ctx.fillStyle = '#020617'; // slate-950 background
      ctx.fillRect(0, 0, width, height);

      // Draw Grid
      drawGrid(ctx, width, height);

      // Draw active alarm shaded region behind signals
      const historyLen = earHistory.current.length;
      const stepX = width / maxPoints;

      ctx.fillStyle = 'rgba(239, 68, 68, 0.05)'; // ultra-soft red
      for (let i = 0; i < historyLen; i++) {
        if (alarmHistory.current[i]) {
          const x = i * stepX;
          ctx.fillRect(x, 0, stepX + 1, height);
        }
      }

      // Draw helper horizontal lines for thresholds (mapped 0.0 -> 1.0 to height -> 0)
      const earThresholdY = height - (settings.earThreshold / 0.5) * height;
      const marThresholdY = height - (settings.marThreshold / 1.0) * height;

      // 1. Draw EAR threshold line (cyan dotted)
      ctx.strokeStyle = 'rgba(245, 158, 11, 0.5)'; // Amber warning color
      ctx.lineWidth = 1.5;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(0, earThresholdY);
      ctx.lineTo(width, earThresholdY);
      ctx.stroke();
      ctx.setLineDash([]); // clear dash

      ctx.fillStyle = 'rgba(245, 158, 11, 0.8)';
      ctx.font = '9px monospace';
      ctx.fillText(`EAR TRG (${settings.earThreshold.toFixed(2)})`, 10, earThresholdY - 4);

      // 2. Draw MAR threshold line (yellow dotted)
      ctx.strokeStyle = 'rgba(245, 158, 11, 0.5)';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(0, marThresholdY);
      ctx.lineTo(width, marThresholdY);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = 'rgba(245, 158, 11, 0.8)';
      ctx.fillText(`MAR TRG (${settings.marThreshold.toFixed(2)})`, width - 110, marThresholdY - 4);

      // Draw EAR signal plot (Emerald/Cyan)
      if (historyLen > 0) {
        ctx.beginPath();
        ctx.strokeStyle = '#10b981'; // Emerald 500 line
        ctx.lineWidth = 2.5;
        ctx.shadowColor = '#10b981';
        ctx.shadowBlur = 3;

        for (let i = 0; i < historyLen; i++) {
          const x = i * stepX;
          // EAR max scaled to 0.5
          const earValue = earHistory.current[i];
          const y = height - (earValue / 0.5) * height;
          
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
        ctx.shadowBlur = 0; // reset shadow
      }

      // Draw MAR signal plot (Gold/Yellowish orange)
      if (historyLen > 0) {
        ctx.beginPath();
        ctx.strokeStyle = '#3b82f6'; // Indigo/blue 500 line for Mouth
        ctx.lineWidth = 2;
        ctx.shadowColor = '#3b82f6';
        ctx.shadowBlur = 2;

        for (let i = 0; i < historyLen; i++) {
          const x = i * stepX;
          // MAR max scaled to 1.0
          const marValue = marHistory.current[i];
          const y = height - (marValue / 1.0) * height;
          
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
        ctx.shadowBlur = 0; // reset
      }

      // Legend in top-right
      ctx.fillStyle = 'rgba(15, 23, 42, 0.8)';
      ctx.fillRect(width - 150, 10, 140, 36);
      ctx.strokeStyle = '#334155';
      ctx.strokeRect(width - 150, 10, 140, 36);

      // Legend texts
      ctx.font = '10px monospace';
      
      // Emerald text
      ctx.fillStyle = '#10b981';
      ctx.beginPath();
      ctx.arc(width - 135, 20, 3, 0, 2 * Math.PI);
      ctx.fill();
      ctx.fillText(`EAR value: ${ear.toFixed(2)}`, width - 125, 23);

      // Blue text
      ctx.fillStyle = '#3b82f6';
      ctx.beginPath();
      ctx.arc(width - 135, 33, 3, 0, 2 * Math.PI);
      ctx.fill();
      ctx.fillText(`MAR value: ${mar.toFixed(2)}`, width - 125, 36);

      if (isSpurred) {
        animationId = requestAnimationFrame(renderCanvas);
      }
    };

    renderCanvas();

    return () => {
      isSpurred = false;
      cancelAnimationFrame(animationId);
    };
  }, [settings, ear, mar, isAlarmActive]);

  return (
    <div className="flex flex-col p-4 bg-slate-900/60 border border-slate-800 rounded-xl" id="signal-monitor-card">
      <div className="flex items-center justify-between mb-3 border-b border-slate-800/85 pb-2">
        <h3 className="text-xs font-mono font-semibold tracking-wider text-slate-300">
          REAL-TIME TELEMETRY STREAM (OSCILLOGRAPH)
        </h3>
        <div className="flex items-center gap-3 font-mono text-[10px]">
          <span className="flex items-center gap-1">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
            LIVE SIGNAL ACTIVE
          </span>
          <span className="text-slate-500">180s LOG CYCLE</span>
        </div>
      </div>
      
      <div className="relative w-full h-[154px] rounded-lg overflow-hidden border border-slate-950">
        <canvas 
          ref={canvasRef} 
          width={640} 
          height={154} 
          className="w-full h-full block cursor-crosshair"
          title="Telemetry waveform monitor"
        />
      </div>

      <div className="flex items-center justify-between mt-2.5 text-[10px] font-mono text-slate-500">
        <span>Y-AXIS [0.0 - 0.5 (EAR) / 0.0 - 1.0 (MAR)]</span>
        <span>X-AXIS (TIME SWEEP)</span>
      </div>
    </div>
  );
}
