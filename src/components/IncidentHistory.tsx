/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { AlertCircle, History, Download, ListFilter, Trash2 } from 'lucide-react';
import { Incident, TripStats } from '../types';

interface IncidentHistoryProps {
  incidents: Incident[];
  stats: TripStats;
  onClearLogs: () => void;
}

export default function IncidentHistory({ incidents, stats, onClearLogs }: IncidentHistoryProps) {
  const getSeverityBadge = (severity: string) => {
    switch (severity) {
      case 'critical':
        return 'bg-rose-500/10 text-rose-400 border-rose-500/30 font-bold';
      case 'warning':
        return 'bg-amber-500/10 text-amber-400 border-amber-500/30';
      case 'normal':
      default:
        return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30';
    }
  };

  const downloadReport = () => {
    try {
      const csvContent = [
        ['Timestamp', 'Event Type', 'Severity', 'Description', 'Duration (ms)'],
        ...incidents.map(inc => [
          inc.timestamp,
          inc.type,
          inc.severity,
          inc.description,
          inc.durationMs || 'N/A'
        ])
      ].map(e => e.join(',')).join('\n');

      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.setAttribute('href', url);
      link.setAttribute('download', `drowsiness_trip_report_${new Date().toISOString().slice(0,10)}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (e) {
      console.warn('Could not generate download file', e);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4" id="incident-history-container">
      {/* Column A: Trip Metrics Breakdown */}
      <div className="lg:col-span-1 p-4 bg-slate-900/60 border border-slate-800 rounded-xl flex flex-col justify-between" id="trip-metrics-breakdown">
        <div>
          <div className="flex items-center gap-2 mb-3 border-b border-slate-800/85 pb-2">
            <History className="h-4 w-4 text-emerald-400" />
            <h3 className="text-xs font-mono font-semibold tracking-wider text-slate-300">
              TRIP TELEMETRY OUTCOME
            </h3>
          </div>

          <div className="grid grid-cols-2 gap-3 font-mono text-xs">
            <div className="p-3 rounded-lg bg-slate-950/80 border border-slate-800/60">
              <div className="text-slate-500 text-[10px]">TOTAL EVENTS</div>
              <div className="text-lg font-bold text-white mt-0.5">{stats.incidentsCount}</div>
            </div>
            <div className="p-3 rounded-lg bg-slate-950/80 border border-slate-800/60">
              <div className="text-slate-500 text-[10px]">AVG FATIGUE</div>
              <div className={`text-lg font-bold mt-0.5 ${
                stats.avgFatigue >= 50 ? 'text-rose-400' : stats.avgFatigue >= 25 ? 'text-amber-400' : 'text-emerald-400'
              }`}>{stats.avgFatigue.toFixed(0)}%</div>
            </div>
            <div className="p-3 rounded-lg bg-slate-950/80 border border-slate-800/60">
              <div className="text-slate-500 text-[10px]">DROWSY CYCLES</div>
              <div className="text-lg font-bold text-amber-450 mt-0.5">{stats.drowsyCount}</div>
            </div>
            <div className="p-3 rounded-lg bg-slate-950/80 border border-slate-800/60">
              <div className="text-slate-500 text-[10px]">MICROSLEEPS</div>
              <div className="text-lg font-bold text-rose-500 mt-0.5">{stats.microsleepCount}</div>
            </div>
            <div className="p-3 rounded-lg bg-slate-950/80 border border-slate-800/60">
              <div className="text-slate-500 text-[10px]">YAWN ALERTS</div>
              <div className="text-lg font-bold text-indigo-400 mt-0.5">{stats.yawnCount}</div>
            </div>
            <div className="p-3 rounded-lg bg-slate-950/80 border border-slate-800/60">
              <div className="text-slate-500 text-[10px]">DISTRACTED EPOCHS</div>
              <div className="text-lg font-bold text-cyan-400 mt-0.5">{stats.distractedCount}</div>
            </div>
          </div>
        </div>

        <div className="mt-4 pt-3 border-t border-slate-800/80 flex flex-col gap-2">
          <div className="text-[10px] text-slate-500 font-mono italic leading-normal">
            Safety telemetry logs are processed locally using deep learning models. Always pull over when fatigue alarms cascade.
          </div>
        </div>
      </div>

      {/* Column B/C: Live Log Console */}
      <div className="lg:col-span-2 p-4 bg-slate-900/60 border border-slate-800 rounded-xl flex flex-col justify-between" id="driver-log-console">
        <div>
          <div className="flex items-center justify-between mb-3 border-b border-slate-800/85 pb-2">
            <div className="flex items-center gap-2">
              <AlertCircle className="h-4 w-4 text-emerald-400" />
              <h3 className="text-xs font-mono font-semibold tracking-wider text-slate-300">
                SAFETY INCIDENT EVENT LOGS
              </h3>
            </div>
            <div className="flex items-center gap-2 font-mono text-[10.5px]">
              <button 
                onClick={downloadReport}
                disabled={incidents.length === 0}
                className="flex items-center gap-1.5 px-2 py-1 bg-slate-950/80 border border-slate-800 hover:border-slate-700 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-slate-900 text-slate-300 rounded cursor-pointer transition-colors"
                title="Download CSV"
              >
                <Download className="h-3 w-3" />
                CSV Report
              </button>
              <button 
                onClick={onClearLogs}
                className="flex items-center gap-1.5 px-2 py-1 bg-slate-950/80 border border-rose-950 hover:border-rose-800 hover:bg-rose-950/10 text-rose-450 rounded cursor-pointer transition-colors"
                title="Clear Logs"
              >
                <Trash2 className="h-3 w-3" />
                Clear
              </button>
            </div>
          </div>

          <div className="overflow-y-auto max-h-[174px] pr-1 scrollbar-thin scrollbar-thumb-slate-800 scrollbar-track-slate-950 font-mono text-xs text-slate-300 space-y-1.5">
            {incidents.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-10 text-slate-500 uppercase text-center text-[11px] font-mono tracking-wide">
                <span>🟢 NO SAFETY INCIDENTS CAPTURED IN THIS TIMELINE</span>
                <span className="text-[10px] lowercase text-slate-600 mt-1">Driver drowsiness metrics are securely within normal limits.</span>
              </div>
            ) : (
              [...incidents].reverse().map(inc => (
                <div key={inc.id} className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-1.5 p-2 rounded bg-slate-950/80 border border-slate-850/65 leading-relaxed">
                  <div className="flex items-center gap-2 text-[11.5px]">
                    <span className="text-slate-500 font-bold">[{inc.timestamp}]</span>
                    <span className={`text-[10px] px-1.5 py-0.2 rounded border font-semibold ${getSeverityBadge(inc.severity)}`}>
                      {inc.type.toUpperCase()}
                    </span>
                    <span className="text-slate-200">{inc.description}</span>
                  </div>
                  {inc.durationMs && (
                    <span className="text-[10px] text-slate-500 sm:text-right">
                      DURATION: {(inc.durationMs / 1000).toFixed(1)}s
                    </span>
                  )}
                </div>
              ))
            )}
          </div>
        </div>

        <div className="flex items-center justify-between text-[10px] font-mono text-slate-500 mt-3 pt-2.5 border-t border-slate-800/80">
          <span>LOGGER STATUS: OPERATIONAL</span>
          <span>PERSISTENCE: LOCAL SESSION DATA</span>
        </div>
      </div>
    </div>
  );
}
