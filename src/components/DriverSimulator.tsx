/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState } from 'react';
import { Play, Coffee, Navigation, HelpCircle, Volume2, ShieldAlert } from 'lucide-react';
import { CalibrationSettings, LiveTelemetry, SimulatorScenario } from '../types';

interface DriverSimulatorProps {
  onTelemetryUpdate: (telemetry: LiveTelemetry) => void;
  settings: CalibrationSettings;
  isActive: boolean;
  setIsActive: (active: boolean) => void;
  onAlertTrigger: (type: 'Drowsiness' | 'Yawning' | 'Distraction' | 'Microsleep', severity: 'normal' | 'warning' | 'critical', text: string) => void;
  onAlertClear: () => void;
}

export default function DriverSimulator({
  onTelemetryUpdate,
  settings,
  isActive,
  setIsActive,
  onAlertTrigger,
  onAlertClear,
}: DriverSimulatorProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [scenario, setScenario] = useState<SimulatorScenario>('attentive');
  const frameRef = useRef<number>(0);
  const animationRef = useRef<number | null>(null);

  // Trigger scenario state change
  const handleScenarioChange = (newScenario: SimulatorScenario) => {
    setScenario(newScenario);
    frameRef.current = 0; // reset animation timeline
    onAlertClear();
  };

  useEffect(() => {
    if (!isActive) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;

    const drawVectorDriver = () => {
      frameRef.current++;
      const frame = frameRef.current;

      // Clear with soft cockpit dark hue
      ctx.fillStyle = '#020617';
      ctx.fillRect(0, 0, width, height);

      // Draw background radar tracking sweeps
      ctx.strokeStyle = 'rgba(51, 65, 85, 0.15)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(width/2, height/2, 100, 0, 2 * Math.PI);
      ctx.arc(width/2, height/2, 160, 0, 2 * Math.PI);
      ctx.stroke();

      // Dynamic variables based on active scenario timeline
      let earValue = 0.33;
      let marValue = 0.05;
      let yawAngle = 0;
      let pitchAngle = 0;
      let fatigue = 5;
      let isEyeClosed = false;
      let isYawningNow = false;
      let isGazeDistracted = false;

      // Draw horizontal crosshairs
      ctx.strokeStyle = '#1e293b';
      ctx.beginPath();
      ctx.moveTo(width / 2 - 180, height / 2);
      ctx.lineTo(width / 2 + 180, height / 2);
      ctx.moveTo(width / 2, height / 2 - 140);
      ctx.lineTo(width / 2, height / 2 + 140);
      ctx.stroke();

      switch (scenario) {
        case 'attentive':
          // Normal driver: Standard blinking every 120 frames (4 seconds)
          const blinkCycle = frame % 150;
          if (blinkCycle > 142) {
            earValue = 0.08;
            isEyeClosed = true;
          } else {
            earValue = 0.32 + Math.sin(frame * 0.05) * 0.01;
          }
          marValue = 0.04 + Math.sin(frame * 0.03) * 0.02;
          yawAngle = Math.sin(frame * 0.02) * 3;
          pitchAngle = Math.cos(frame * 0.01) * 2;
          fatigue = 6;
          break;

        case 'drowsy':
          // Drowsy driver: Long lazy blinks (remains closed for 1.8 seconds out of 5 seconds loop)
          const drowsyCycle = frame % 260; // 4.3s loop
          if (drowsyCycle > 120 && drowsyCycle < 240) {
            // Eyelids closing slowly
            const t = (drowsyCycle - 120) / 120;
            if (t < 0.1) {
              earValue = 0.33 - (t / 0.1) * 0.25; // drop down
            } else if (t > 0.9) {
              earValue = 0.08 + ((t - 0.9) / 0.1) * 0.25; // go up
            } else {
              earValue = 0.08; // fully shut
              isEyeClosed = true;
            }
          } else {
            earValue = 0.28 + Math.sin(frame * 0.025) * 0.01; // droopy eyelids
          }

          marValue = 0.06;
          yawAngle = Math.sin(frame * 0.01) * 4;
          pitchAngle = -4 - Math.sin(frame * 0.02) * 4; // nodding slightly low
          fatigue = isEyeClosed ? 68 : 42;

          if (isEyeClosed) {
            onAlertTrigger('Drowsiness', 'warning', 'Heavy blinks detected. Cumulative microsleep hazards expected!');
          }
          break;

        case 'yawning':
          // Yawning driver: Mouth pops open wide for 3 seconds (frames 60 to 220 in a 300 frames loop)
          const yawnCycle = frame % 260;
          earValue = 0.26; // sleepy droop
          
          if (yawnCycle > 40 && yawnCycle < 200) {
            const progress = (yawnCycle - 40) / 160;
            // sin wave scaling for mouth yawn cycle
            marValue = 0.05 + Math.sin(progress * Math.PI) * 0.68;
            earValue = 0.26 - Math.sin(progress * Math.PI) * 0.14; // eyes close slightly during yawn
            isYawningNow = marValue > settings.marThreshold;
            if (isYawningNow) {
              isEyeClosed = earValue < settings.earThreshold;
            }
          } else {
            marValue = 0.06;
          }

          yawAngle = 1;
          pitchAngle = -2;
          fatigue = isYawningNow ? 48 : 30;

          if (isYawningNow) {
            onAlertTrigger('Yawning', 'warning', 'Autonomous vision logs confirm yawns. Fatigue curve accelerating.');
          }
          break;

        case 'distracted':
          // Distracted driver: Turning face fully right (Yaw hits 40 degrees) for 3s out of 4s loop
          const distractPct = frame % 220;
          if (distractPct > 40 && distractPct < 180) {
            yawAngle = 38 + Math.sin(frame * 0.05) * 2;
            pitchAngle = 4;
            earValue = 0.31;
            marValue = 0.04;
            isGazeDistracted = true;
          } else {
            yawAngle = Math.sin(frame * 0.03) * 2;
            pitchAngle = -1;
            earValue = 0.33;
          }
          fatigue = isGazeDistracted ? 40 : 15;

          if (isGazeDistracted) {
            onAlertTrigger('Distraction', 'warning', 'Driver distracted. Line of sight averted from forward windshield.');
          }
          break;

        case 'critical':
          // Critical asleep (microsleep): Eyes shut fully, head slumps downward Pitch nodes fully down (-32 degrees)
          earValue = 0.06;
          isEyeClosed = true;
          marValue = 0.04;
          yawAngle = -6 + Math.sin(frame * 0.01) * 2;
          
          // Nod downward slowly and slump down
          pitchAngle = Math.max(-35, -5 - (frame * 0.12));
          fatigue = 96;

          onAlertTrigger('Microsleep', 'critical', 'CRITICAL SLEEP DETECTED! Pull over immediately - initiating emergency horn!');
          break;
      }

      // Render futuristic holographic green vector driver head
      const headX = width / 2;
      const headY = height / 2 + (pitchAngle * 0.7); // move down as head nods

      // Draw head base ellipse
      ctx.strokeStyle = isEyeClosed && scenario === 'critical' ? '#f43f5e' : '#3b82f6'; // Red or Autopilot Blue
      ctx.lineWidth = 1.5;
      ctx.fillStyle = 'rgba(2, 6, 23, 0.4)';
      
      ctx.beginPath();
      // Apply volumetric yaw rotation to the circle center offset
      const xOffset = (yawAngle / 90) * 45;
      ctx.ellipse(headX + xOffset, headY, 70, 90, 0, 0, 2 * Math.PI);
      ctx.fill();
      ctx.stroke();

      // Draw dynamic face mesh nose connection
      ctx.strokeStyle = '#10b981';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      // Nose bridge
      ctx.moveTo(headX + xOffset, headY - 30);
      ctx.lineTo(headX + xOffset + (xOffset * 0.3), headY + 10);
      // Nose base
      ctx.lineTo(headX + xOffset - 15, headY + 15);
      ctx.lineTo(headX + xOffset + 15, headY + 15);
      ctx.closePath();
      ctx.stroke();

      // Render Eyes based on EAR
      const eyeSpacing = 32;
      const eyeSpan = 18;
      const leftEyeX = headX - eyeSpacing + xOffset * 0.8;
      const rightEyeX = headX + eyeSpacing + xOffset * 0.8;
      const eyeY = headY - 18;

      ctx.fillStyle = isEyeClosed ? 'rgba(244, 63, 94, 0.25)' : 'rgba(16, 185, 129, 0.1)';
      ctx.strokeStyle = isEyeClosed ? '#f43f5e' : '#10b981';
      ctx.lineWidth = 2;

      // Draw Left Eye Eyelids
      ctx.beginPath();
      const leftEyeH = earValue * eyeSpan * 1.5;
      ctx.ellipse(leftEyeX, eyeY, eyeSpan, Math.max(1, leftEyeH), 0, 0, 2 * Math.PI);
      ctx.fill();
      ctx.stroke();

      // Draw Right Eye Eyelids
      ctx.beginPath();
      const rightEyeH = earValue * eyeSpan * 1.5;
      ctx.ellipse(rightEyeX, eyeY, eyeSpan, Math.max(1, rightEyeH), 0, 0, 2 * Math.PI);
      ctx.fill();
      ctx.stroke();

      // Draw pupils inside eyes if open
      if (!isEyeClosed) {
        ctx.fillStyle = '#67e8f9'; // Cyan iris
        ctx.beginPath();
        // Displace iris slightly depending on yaw angle (looking left/right)
        const gazeShift = (yawAngle / 90) * 8;
        ctx.arc(leftEyeX + gazeShift, eyeY, 4, 0, 2 * Math.PI);
        ctx.arc(rightEyeX + gazeShift, eyeY, 4, 0, 2 * Math.PI);
        ctx.fill();
      }

      // Draw Yawning Mouth
      const mouthY = headY + 42;
      const mouthW = 28;
      const mouthH = marValue * mouthW * 1.8;

      ctx.strokeStyle = isYawningNow ? '#f59e0b' : '#3b82f6';
      ctx.fillStyle = isYawningNow ? 'rgba(245, 158, 11, 0.2)' : 'rgba(59, 130, 246, 0.1)';
      ctx.beginPath();
      ctx.ellipse(headX + xOffset * 0.7, mouthY, mouthW, Math.max(2, mouthH), 0, 0, 2 * Math.PI);
      ctx.fill();
      ctx.stroke();

      // Text UI labels
      ctx.fillStyle = '#64748b';
      ctx.font = '9px monospace';
      ctx.fillText(`HEAD YAW:   ${yawAngle > 0 ? '+' : ''}${yawAngle.toFixed(0)}°`, 20, height - 55);
      ctx.fillText(`HEAD PITCH: ${pitchAngle > 0 ? '+' : ''}${pitchAngle.toFixed(0)}°`, 20, height - 42);
      ctx.fillText(`BLINK TRIG: ${isEyeClosed ? 'TRUE (LID_LOCK)' : 'FALSE'}`, 20, height - 29);

      // Scenario watermark
      ctx.font = 'bold 11px monospace';
      ctx.fillStyle = '#10b981';
      ctx.fillText(`HOLOGRAPHIC SIMULATION: ${scenario.toUpperCase()}`, 20, 25);
      ctx.fillText('CNN GAZE VECTOR LOCK', width - 160, 25);

      // Push telemetry update upwards
      onTelemetryUpdate({
        ear: earValue,
        mar: marValue,
        yaw: yawAngle,
        pitch: pitchAngle,
        fatigueIndex: Math.round(fatigue),
        isBlinking: isEyeClosed,
        isYawning: isYawningNow,
        isDistracted: Math.abs(yawAngle) > settings.yawThreshold || pitchAngle < -settings.pitchThreshold
      });

      animationRef.current = requestAnimationFrame(drawVectorDriver);
    };

    drawVectorDriver();

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [isActive, scenario, settings]);

  return (
    <div className="flex flex-col p-4 bg-slate-900/60 border border-slate-800 rounded-xl select-none" id="driver-simulator-panel">
      {/* Visual Title and Selector Switch */}
      <div className="flex items-center justify-between mb-3 border-b border-slate-800/85 pb-2">
        <div className="flex items-center gap-1.5 font-mono text-xs">
          <Navigation className="h-4 w-4 text-emerald-400" />
          <span className="font-semibold text-slate-300 font-sans">CO-PILOT TEST SIMULATOR</span>
        </div>
        <div className="flex items-center gap-1.5 font-mono text-[9px] text-slate-500 uppercase">
          <span>Simulation Active</span>
          <span className="h-1.5 w-1.5 bg-emerald-500 rounded-full animate-ping" />
        </div>
      </div>

      {/* Target Canvas Viewer */}
      <div className="relative w-full aspect-[4/3] bg-slate-950 rounded-xl overflow-hidden border border-slate-850">
        <canvas 
          ref={canvasRef} 
          width={640} 
          height={480} 
          className="w-full h-full block object-cover"
          title="Virtual driver hologram projection"
        />

        {/* Hazard alert blinking indicator */}
        {scenario === 'critical' && (
          <div className="absolute inset-0 pointer-events-none bg-rose-600/5 border-4 border-rose-500/80 animate-pulse" />
        )}
      </div>

      {/* Interactive Scenario Buttons Grid */}
      <div className="mt-4 space-y-3" id="simulator-selection">
        <div className="text-[10px] font-mono text-slate-400 uppercase tracking-wider font-semibold">
          Select Live Simulation Script
        </div>
        
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 font-mono text-xs">
          <button
            id="scen-alert-btn"
            onClick={() => handleScenarioChange('attentive')}
            className={`px-2.5 py-2.5 rounded-lg border text-[11px] font-semibold flex flex-col items-center gap-1 transition-all duration-200 cursor-pointer ${
              scenario === 'attentive'
                ? 'bg-emerald-500/10 border-emerald-500/60 text-emerald-400 font-bold'
                : 'bg-slate-950 border-slate-850 hover:border-slate-800 text-slate-400'
            }`}
          >
            <Play className="h-4 w-4 text-emerald-400" />
            Attentive
          </button>
          
          <button
            id="scen-yawn-btn"
            onClick={() => handleScenarioChange('yawning')}
            className={`px-2.5 py-2.5 rounded-lg border text-[11px] font-semibold flex flex-col items-center gap-1 transition-all duration-200 cursor-pointer ${
              scenario === 'yawning'
                ? 'bg-amber-500/10 border-amber-500/60 text-amber-400 font-bold'
                : 'bg-slate-950 border-slate-850 hover:border-slate-800 text-slate-400'
            }`}
          >
            <Coffee className="h-4 w-4 text-amber-500" />
            Yawning
          </button>

          <button
            id="scen-distract-btn"
            onClick={() => handleScenarioChange('distracted')}
            className={`px-2.5 py-2.5 rounded-lg border text-[11px] font-semibold flex flex-col items-center gap-1 transition-all duration-200 cursor-pointer ${
              scenario === 'distracted'
                ? 'bg-cyan-500/10 border-cyan-500/60 text-cyan-400 font-bold'
                : 'bg-slate-950 border-slate-850 hover:border-slate-800 text-slate-400'
            }`}
          >
            <Navigation className="h-4 w-4 text-cyan-400" />
            Distracted
          </button>

          <button
            id="scen-drowsy-btn"
            onClick={() => handleScenarioChange('drowsy')}
            className={`px-2.5 py-2.5 rounded-lg border text-[11px] font-semibold flex flex-col items-center gap-1 transition-all duration-200 cursor-pointer ${
              scenario === 'drowsy'
                ? 'bg-amber-500/10 border-amber-500/60 text-amber-400 font-bold animate-pulse'
                : 'bg-slate-950 border-slate-850 hover:border-slate-800 text-slate-400'
            }`}
          >
            <HelpCircle className="h-4 w-4 text-amber-500" />
            Sleepy (Blinks)
          </button>

          <button
            id="scen-critical-btn"
            onClick={() => handleScenarioChange('critical')}
            className={`col-span-2 sm:col-span-1 px-2.5 py-2.5 rounded-lg border text-[11px] font-bold flex flex-col items-center gap-1 transition-all duration-200 cursor-pointer ${
              scenario === 'critical'
                ? 'bg-rose-500/25 border-rose-500 text-rose-500'
                : 'bg-slate-950 border-rose-950 hover:border-rose-800 text-rose-400'
            }`}
          >
            <ShieldAlert className="h-4 w-4 text-rose-500 shrink-0" />
            Critical Sleep
          </button>
        </div>

        <p className="text-[10px] text-slate-500 font-mono leading-relaxed bg-slate-950/60 p-2.5 border border-slate-850 rounded">
          {scenario === 'attentive' && '🟢 DRIVER_STATUS_OK: Blinking naturally, focused on forward wind. System alert logs inactive.'}
          {scenario === 'yawning' && '⚠️ DRIVER_TIRED: Repeating deep yawns trigger primary alerts. Suggest a quick coffee break.'}
          {scenario === 'distracted' && '⚠️ ROAD FOCUS LOST: Driver turns head left/right to check maps/phones. Vision camera triggers alarms.'}
          {scenario === 'drowsy' && '⚠️ MICROSLEEP ONSET: Slidings of eyelids, closed for 1s intervals. Fatigue meters scaling upwards.'}
          {scenario === 'critical' && '🚨 CRITICAL EMERGENCY: Driver fell completely asleep, head nodded fully down. Buzzer sirens sounding.'}
        </p>
      </div>
    </div>
  );
}
