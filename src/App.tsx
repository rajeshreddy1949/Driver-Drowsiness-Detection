/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { ShieldCheck, Eye, EyeOff, Layers, Sparkles } from 'lucide-react';
import { CalibrationSettings, Incident, LiveTelemetry, TripStats, AlarmSeverity } from './types';
import { driverAudio } from './utils/audio';

import DashboardHeader from './components/DashboardHeader';
import TelemetryGauges from './components/TelemetryGauges';
import WebcamScanner from './components/WebcamScanner';
import DriverSimulator from './components/DriverSimulator';
import SignalMonitor from './components/SignalMonitor';
import IncidentHistory from './components/IncidentHistory';
import AiReporter from './components/AiReporter';

const DEFAULT_SETTINGS: CalibrationSettings = {
  earThreshold: 0.22,
  marThreshold: 0.55,
  drowsyDurationSec: 1.0,
  sleepDurationSec: 1.8,
  yawThreshold: 35.0,
  pitchThreshold: 20.0
};

export default function App() {
  const [isWebcamActive, setIsWebcamActive] = useState<boolean>(false);
  const [calibrationMode, setCalibrationMode] = useState<boolean>(false);
  
  const [settings, setSettings] = useState<CalibrationSettings>(DEFAULT_SETTINGS);
  
  const [telemetry, setTelemetry] = useState<LiveTelemetry>({
    ear: 0.33,
    mar: 0.05,
    yaw: 0,
    pitch: 0,
    fatigueIndex: 0,
    isBlinking: false,
    isYawning: false,
    isDistracted: false
  });

  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [systemState, setSystemState] = useState<AlarmSeverity>('normal');
  const [tripDurationSec, setTripDurationSec] = useState<number>(0);

  // Keep a ref of active alarms to debounce duplicate logs in narrow windows
  const activeAlertsRef = useRef<{ [key: string]: number }>({});
  
  // Accumulated history values for stats calculations
  const fatigueHistoryRef = useRef<number[]>([]);

  // 1. Core Timer updates Trip duration
  useEffect(() => {
    const timer = setInterval(() => {
      setTripDurationSec(prev => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // 2. Audio alarm synchronization inside React state changes
  useEffect(() => {
    driverAudio.setAlarm(systemState);
    return () => {
      driverAudio.clear();
    };
  }, [systemState]);

  // Handle telemetry updates from webcam tracker or simulator engine
  const handleTelemetryUpdate = (newTelemetry: LiveTelemetry) => {
    setTelemetry(newTelemetry);
    
    // Accumulate fatigue history
    fatigueHistoryRef.current.push(newTelemetry.fatigueIndex);
    if (fatigueHistoryRef.current.length > 3600) {
      fatigueHistoryRef.current.shift(); // keep 1 hour max for average
    }
  };

  // Log safety incident and play warning tones
  const triggerAlarmAlert = (
    type: 'Drowsiness' | 'Yawning' | 'Distraction' | 'Microsleep',
    severity: 'normal' | 'warning' | 'critical',
    text: string
  ) => {
    const now = Date.now();
    const lastTrigger = activeAlertsRef.current[type] || 0;

    // Set high severity alarm immediately to trigger audio synthesizer
    if (severity === 'critical') {
      setSystemState('critical');
    } else if (severity === 'warning' && systemState !== 'critical') {
      setSystemState('warning');
    }

    // Debounce incident logging to once every 6 seconds to avoid duplicate lines
    if (now - lastTrigger < 6000) {
      return;
    }

    activeAlertsRef.current[type] = now;

    const timeString = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });
    
    const newIncident: Incident = {
      id: `${type}-${now}-${Math.random().toString(36).substr(2, 4)}`,
      timestamp: timeString,
      type,
      severity,
      description: text,
      durationMs: severity === 'critical' ? 2200 : 1000
    };

    setIncidents(prev => [...prev, newIncident]);
  };

  // Clear alarms when driver regains normal state focus
  const clearAlarmAlerts = () => {
    if (systemState !== 'normal') {
      setSystemState('normal');
      driverAudio.setAlarm('normal');
    }
  };

  const handleResetTrip = () => {
    setTripDurationSec(0);
    setIncidents([]);
    setSystemState('normal');
    driverAudio.clear();
    fatigueHistoryRef.current = [];
    activeAlertsRef.current = {};
    driverAudio.playNotification(660, 100);
  };

  const handleClearLogs = () => {
    setIncidents([]);
    activeAlertsRef.current = {};
  };

  // Calculate high-fidelity stats outputs
  const calculateTripStats = (): TripStats => {
    const closedCount = incidents.filter(i => i.type === 'Drowsiness').length;
    const microCount = incidents.filter(i => i.type === 'Microsleep').length;
    const yawnAlerts = incidents.filter(i => i.type === 'Yawning').length;
    const gazeAlerts = incidents.filter(i => i.type === 'Distraction').length;
    
    const avgFatigueVal = fatigueHistoryRef.current.length > 0
      ? fatigueHistoryRef.current.reduce((a, b) => a + b, 0) / fatigueHistoryRef.current.length
      : telemetry.fatigueIndex;

    return {
      startTime: '17:10:52',
      durationSeconds: tripDurationSec,
      incidentsCount: incidents.length,
      yawnCount: yawnAlerts,
      drowsyCount: closedCount,
      microsleepCount: microCount,
      distractedCount: gazeAlerts,
      avgFatigue: avgFatigueVal
    };
  };

  const stats = calculateTripStats();

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col p-4 md:p-6 font-sans space-y-4 md:space-y-6" id="app-cockpit">
      
      {/* HUD Header */}
      <DashboardHeader 
        systemState={systemState}
        tripDurationSec={tripDurationSec}
        isWebcamActive={isWebcamActive}
        calibrationMode={calibrationMode}
        setCalibrationMode={setCalibrationMode}
        onResetTrip={handleResetTrip}
      />

      {/* Main Telemetry Stats */}
      <TelemetryGauges 
        telemetry={telemetry}
        settings={settings}
      />

      {/* Grid Dashboard Panel split logic */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 md:gap-6 items-start" id="app-dashboard-grid">
        
        {/* Core Live Scanner Stream column */}
        <div className="space-y-4">
          {isWebcamActive ? (
            <WebcamScanner 
              onTelemetryUpdate={handleTelemetryUpdate}
              settings={settings}
              isActive={isWebcamActive}
              setIsActive={setIsWebcamActive}
              calibrationMode={calibrationMode}
              onAlertTrigger={triggerAlarmAlert}
              onAlertClear={clearAlarmAlerts}
            />
          ) : (
            <DriverSimulator 
              onTelemetryUpdate={handleTelemetryUpdate}
              settings={settings}
              isActive={!isWebcamActive}
              setIsActive={(active) => setIsWebcamActive(!active)}
              onAlertTrigger={triggerAlarmAlert}
              onAlertClear={clearAlarmAlerts}
            />
          )}

          {/* Quick toggle bar at bottom representing real-time hardware calibration */}
          <div className="p-4 bg-slate-900/60 border border-slate-800 rounded-xl flex items-center justify-between font-mono text-xs">
            <span className="text-slate-450 uppercase">Active Tracking Channel:</span>
            <div className="flex gap-2">
              <button
                id="toggle-sim-channel-btn"
                onClick={() => setIsWebcamActive(false)}
                className={`px-3 py-1.5 rounded cursor-pointer transition-colors font-bold ${
                  !isWebcamActive 
                    ? 'bg-amber-500/15 border border-amber-500/50 text-amber-400' 
                    : 'bg-slate-950 border border-slate-850 hover:border-slate-800 text-slate-400'
                }`}
              >
                Mock Simulator
              </button>
              <button
                id="toggle-cam-channel-btn"
                onClick={() => setIsWebcamActive(true)}
                className={`px-3 py-1.5 rounded cursor-pointer transition-colors font-bold ${
                  isWebcamActive 
                    ? 'bg-emerald-500/15 border border-emerald-500/50 text-emerald-400' 
                    : 'bg-slate-950 border border-slate-850 hover:border-slate-800 text-slate-400'
                }`}
              >
                Webcam Vision
              </button>
            </div>
          </div>
        </div>

        {/* Real-time Oscillograph Waveforms & Logs column */}
        <div className="space-y-4 md:space-y-6">
          <SignalMonitor 
            ear={telemetry.ear}
            mar={telemetry.mar}
            settings={settings}
            isAlarmActive={systemState !== 'normal'}
          />
          
          <IncidentHistory 
            incidents={incidents}
            stats={stats}
            onClearLogs={handleClearLogs}
          />
        </div>

      </div>

      {/* AI Coaching Segment */}
      <AiReporter 
        incidents={incidents}
        stats={stats}
        isSimulatorActive={!isWebcamActive}
      />

    </div>
  );
}
