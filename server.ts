/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = 3000;

// Parse incoming JSON payloads
app.use(express.json());

// API route: Call Gemini to analyze driver drowsiness and fatigue incidents logs
app.post('/api/analyze-trip', async (req, res) => {
  const { incidents, stats } = req.body;

  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    // Elegant fallback driving coaching review if API key is unconfigured
    return res.json({
      success: true,
      report: `### 🛡️ DriveShield CoPilot Safety Analysis (Demo Mode)

Your trip stats have been analyzed by our onboard safety algorithms. Since the cloud AI system is running in offline sandbox preview, here is a localized analytical diagnostic of your driving fatigue cycle:

#### 📊 Fatigue Fatigue Summary
* **Total Logged Events:** ${stats.incidentsCount || 0}
* **Average Calculated Fatigue Index:** ${(stats.avgFatigue || 0).toFixed(0)}%
* **Yawn Spikes Captured:** ${stats.yawnCount || 0}
* **Microsleep Warnings:** ${stats.microsleepCount || 0}
* **Distracted Looking-away Episodes:** ${stats.distractedCount || 0}

#### ⚡ Key Safety Recommendations

1. **Heavy Eyelid Indicators (${stats.drowsyCount || 0} Event(s) Observed):** 
   Heavy blinking represents microsleep transitions (duration > 1.2 seconds). An average human eyelid blink is under 0.3 seconds; anything above that is a direct warning of motor system failure. **Recommendation:** Pull over and rest immediately.

2. **Repetitive Yawning (${stats.yawnCount || 0} Event(s) Captured):** 
   Frequent yawning denotes hypoxia or respiratory stress due to continuous driving. While yawning signals fatigue, it actually attempts to oxygenate the brain. **Recommendation:** Open vehicle windows, adjust cabin climate cooling, or increase speaker volume until state normals return.

3. **Gaze Deviants (${stats.distractedCount || 0} Case(s) Observed):** 
   You averted your visual focus from the forward bumper boundaries multiple times. Looking sideways at devices or looking away for > 1.5s is the leading contributor to secondary roadway offsets. **Recommendation:** Establish a secure dashboard phone mounting dock and secure forward windshield alignment.`
    });
  }

  try {
    // Real Gemini API initialization using the modern @google/genai SDK
    const ai = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build'
        }
      }
    });

    // Structure incident log list representation for the LLM prompt
    const logsDescription = incidents && incidents.length > 0
      ? incidents.map((inc: any) => `[${inc.timestamp}] TYPE: ${inc.type} | SEVERITY: ${inc.severity} | DESCRIPTION: ${inc.description}`).join('\n')
      : 'No incidents recorded. Secure nominal driving maintained throughout.';

    const systemPrompt = `You are a certified, professional Drive-Safety AI Coach specialize in analyzing professional fleet truck drivers (safety, drowsiness diagnostics, and micro-sleep logs). Your goal is to analyze the driver's trip safety ledger of telemetry logs, summarize their drowsiness cycles, explain why these events occur biologically (e.g. Eye Aspect Ratio, Microsleeps, Hypoxia-related yawning), and present professional safety directives.
Formatting structure: Present a visual report in elegant Markdown with sections, clear bullet lists, and bold headings. Avoid generic fluff. Be highly precise.`;

    const promptText = `Please analyze the following trip safety metrics:
- Total Time Elapsed: ${stats.durationSeconds} seconds
- Total Blinks/Closed eye cycles: ${stats.drowsyCount}
- Critical microsleep episodes (Emergency Alert buzzer triggered): ${stats.microsleepCount}
- Yawning count (Mouth Wide Aspect peaks): ${stats.yawnCount}
- Distraction events (Looking away/turning face): ${stats.distractedCount}
- Overall calculated safety index: ${(100 - stats.avgFatigue).toFixed(0)}/100 points

Detailed Sequence of Incident Logs during this shift:
${logsDescription}

Provide:
1. An honest, professional safety grade (e.g., A, B, C, D) based on fatigue counts.
2. A scientific, biological explanation of their fatigue patterns (linking heavy blinking to cognitive sleep-epochs and yawning to cabin CO2 buildup).
3. 3-4 actionable instructions to reduce fatigue before their next drive.`;

    // Modern Gemini SDK call for basic text tasks
    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: promptText,
      config: {
        systemInstruction: systemPrompt,
        temperature: 0.7
      }
    });

    const reportMarkdown = response.text || 'Unable to generate safety report content.';

    res.json({
      success: true,
      report: reportMarkdown
    });

  } catch (err: any) {
    console.error('Gemini API call failure', err);
    res.status(500).json({
      success: false,
      error: `AI Analyzer unavailable: ${err.message || 'Server error'}`
    });
  }
});

// Mount Vite middleware for dev or regular static server for prod
async function setupServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Driver Drowsiness Detection server active on host 0.0.0.0 port ${PORT}`);
  });
}

setupServer();
