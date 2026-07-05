/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Sparkles, BrainCircuit, X, RefreshCw, CheckCircle2, ChevronRight, ShieldAlert } from 'lucide-react';
import { Incident, TripStats } from '../types';

interface AiReporterProps {
  incidents: Incident[];
  stats: TripStats;
  isSimulatorActive: boolean;
}

export default function AiReporter({ incidents, stats, isSimulatorActive }: AiReporterProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState(0);
  const [reportText, setReportText] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const steps = [
    'Parsing Eye Aspect Ratio (EAR) sequence logs...',
    'Analyzing consecutive yawning (MAR) intervals...',
    'Evaluating line-of-sight visual distractions...',
    'Consulting neural fatigue safety databases...',
    'Assembling safe driver feedback reports...'
  ];

  const generateReport = async () => {
    setIsOpen(true);
    setLoading(true);
    setLoadingStep(0);
    setReportText(null);
    setErrorMsg(null);

    // Dynamic loading steps interval representing complex deep learning calculations
    const stepInterval = setInterval(() => {
      setLoadingStep(prev => {
        if (prev < steps.length - 1) {
          return prev + 1;
        }
        clearInterval(stepInterval);
        return prev;
      });
    }, 950);

    try {
      const response = await fetch('/api/analyze-trip', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ incidents, stats })
      });

      const data = await response.json();
      clearInterval(stepInterval);

      if (data.success) {
        setReportText(data.report);
      } else {
        throw new Error(data.error || 'Review generation failed');
      }
    } catch (err: any) {
      clearInterval(stepInterval);
      setErrorMsg(err.message || 'The safety server is rebooting. Please try again in a moment.');
    } finally {
      setLoading(false);
    }
  };

  // Convert bold markdown **text** to HTML tags gracefully
  const parseBolds = (text: string) => {
    const parts = text.split(/\*\*([^*]+)\*\*/g);
    return parts.map((part, i) => {
      if (i % 2 === 1) {
        return <strong key={i} className="text-white font-semibold">{part}</strong>;
      }
      return part;
    });
  };

  // Safe visual inline markdown elements parser
  const renderLine = (line: string, idx: number) => {
    const cleanedLine = line.trim();
    if (!cleanedLine) return <div key={idx} className="h-2" />;
    
    if (cleanedLine.startsWith('###')) {
      return (
        <h3 key={idx} className="text-sm font-bold font-mono text-emerald-400 mt-5 mb-2.5 uppercase border-l-2 border-emerald-500 pl-2">
          {cleanedLine.replace('###', '').trim()}
        </h3>
      );
    }
    if (cleanedLine.startsWith('####')) {
      return (
        <h4 key={idx} className="text-xs font-bold font-mono text-cyan-400 mt-4 mb-2 uppercase">
          {cleanedLine.replace('####', '').trim()}
        </h4>
      );
    }
    if (cleanedLine.startsWith('-') || cleanedLine.startsWith('*')) {
      // Is an item
      const itemText = cleanedLine.slice(1).trim();
      return (
        <li key={idx} className="ml-3 list-disc text-slate-300 mb-2 leading-relaxed text-[11px]">
          {parseBolds(itemText)}
        </li>
      );
    }
    
    return (
      <p key={idx} className="text-slate-300 leading-relaxed text-[11px] mb-2.5">
        {parseBolds(cleanedLine)}
      </p>
    );
  };

  return (
    <div id="ai-reporter-section">
      {/* Sparkles primary button */}
      <div className="p-4 bg-slate-900 border border-slate-800 rounded-xl flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex gap-3 items-center">
          <div className="p-2 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-400">
            <BrainCircuit className="h-5 w-5" />
          </div>
          <div>
            <h4 className="text-xs font-bold text-white tracking-wide uppercase font-sans">
              AI Driving Coach Copilot Review
            </h4>
            <p className="text-[10px] text-slate-405 mt-0.5">
              Processes chronological fatigue logs using Gemini LLMs to output biological and safety assessments.
            </p>
          </div>
        </div>

        <button
          id="co-pilot-coaching-btn"
          onClick={generateReport}
          className="w-full sm:w-auto px-4 py-2.5 rounded-lg font-bold text-xs bg-emerald-400 hover:bg-emerald-500 text-slate-950 flex items-center justify-center gap-2 cursor-pointer transition-colors"
        >
          <Sparkles className="h-4 w-4 text-slate-950 shrink-0" />
          Generate AI CoPilot Review
        </button>
      </div>

      {/* Report Showcase Overlay Modal */}
      {isOpen && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in" id="report-modal">
          <div className="w-full max-w-2xl bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl flex flex-col max-h-[85vh] overflow-hidden">
            
            {/* Modal Header */}
            <div className="p-4 border-b border-slate-800 flex justify-between items-center bg-slate-950/50">
              <div className="flex items-center gap-2">
                <BrainCircuit className="h-5 w-5 text-emerald-400" />
                <h3 className="text-xs font-mono font-bold tracking-wider text-slate-200">
                  DRIVESHIELD COPILOT - SAFETY DIAGNOSTIC
                </h3>
              </div>
              <button 
                onClick={() => setIsOpen(false)}
                className="p-1 px-2 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white transition-colors"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="flex-1 overflow-y-auto p-5 scrollbar-thin scrollbar-thumb-slate-800 scrollbar-track-slate-900">
              
              {/* Loading Screen */}
              {loading && (
                <div className="flex flex-col items-center justify-center py-12 text-center" id="report-loading-screen">
                  <div className="relative h-14 w-14 mb-4">
                    <div className="absolute inset-0 rounded-full border-4 border-slate-800" />
                    <div className="absolute inset-0 rounded-full border-4 border-emerald-500 border-t-transparent animate-spin" />
                  </div>
                  <h4 className="text-xs font-mono font-bold uppercase tracking-wide text-white mb-2 animate-pulse">
                    COGNITIVE ALGORITHMS COUPLING
                  </h4>
                  <div className="text-[10px] text-slate-404 font-mono max-w-xs leading-normal">
                    {steps[loadingStep]}
                  </div>
                  <p className="text-[9px] text-slate-500 font-mono mt-8 leading-normal max-w-sm">
                    Processing local sequence timeline vectors. Trip events are categorized to define safety grades.
                  </p>
                </div>
              )}

              {/* Error Screen */}
              {errorMsg && (
                <div className="py-8 flex flex-col items-center text-center">
                  <ShieldAlert className="h-10 w-10 text-rose-500 mb-2 animate-bounce" />
                  <h4 className="text-sm font-semibold text-slate-100 uppercase">Analysis Interrupted</h4>
                  <p className="text-xs text-rose-400 max-w-sm mt-1 leading-normal font-mono mb-4">{errorMsg}</p>
                  <button 
                    onClick={generateReport}
                    className="px-3 py-1.5 bg-slate-850 hover:bg-slate-800 text-xs font-mono text-emerald-450 rounded-lg border border-slate-700 cursor-pointer"
                  >
                    Retry Connection
                  </button>
                </div>
              )}

              {/* Report Markdown Showcase */}
              {reportText && (
                <div className="space-y-1 text-slate-300 font-sans" id="report-md-content">
                  <div className="flex items-center gap-1.5 p-2 rounded bg-emerald-500/10 border border-emerald-500/20 text-[10.5px] text-emerald-400 font-mono mb-4">
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                    <span>COGNITIVE SAFETY ASSESSMENT COMPLETE - GRADE CALCULATED APY</span>
                  </div>
                  
                  {reportText.split('\n').map((line, idx) => renderLine(line, idx))}
                </div>
              )}

            </div>

            {/* Modal Footer */}
            <div className="p-3 border-t border-slate-800 bg-slate-950/50 flex justify-between items-center text-[9px] font-mono text-slate-500">
              <span>SAFETY COACH AI: ACTIVE</span>
              <span>ENGINES: GEMINI-3.5-FLASH</span>
              <button
                onClick={() => setIsOpen(false)}
                className="px-4 py-1.5 bg-slate-800 hover:bg-slate-750 text-slate-200 hover:text-white transition-colors cursor-pointer text-xs rounded font-semibold font-sans"
              >
                Close Diagnostic
              </button>
            </div>

          </div>
        </div>
      )}
    </div>
  );
}
