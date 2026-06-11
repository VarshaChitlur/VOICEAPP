import express from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";

// Load environment variables
dotenv.config();

interface CheckIn {
  id: string;
  timestamp: string;
  generalCondition: string;
  medicationsTaken: boolean;
  symptoms: string[];
  painLevel: number | null;
  notes: string;
  // Clinical high-fidelity telemetry parameters for the 5 custom patient cases
  glucose?: number;         // Type 1/2 Diabetes glucose (mg/dL)
  bloodPressure?: string;   // Hypertension BP systolic/diastolic (e.g. "120/80")
  weight?: number;          // Heart Failure weight (lbs)
  cognitiveScore?: number;  // Cognitive assessment index (1-10 scale)
  timeInRange?: number;     // Type 1 Diabetes time-in-range percentage (%)
}

// Structured databases for each patient case to demonstrate specific clinical pathways
const patientCheckIns: Record<string, CheckIn[]> = {
  robert: [
    {
      id: "chk-rob-6",
      timestamp: new Date().toISOString(), // Today
      generalCondition: "Feeling excellent, stable",
      medicationsTaken: true,
      symptoms: [],
      painLevel: null,
      notes: "Glucose level is 112 mg/dL. Reminded to take Metformin as coached. Walked 45 minutes today, celebrating his active habits and stable readings.",
      glucose: 112
    },
    {
      id: "chk-rob-5",
      timestamp: new Date(Date.now() - 24 * 3600 * 1000).toISOString(), // 1 day ago
      generalCondition: "Slept well, high energy",
      medicationsTaken: true,
      symptoms: [],
      painLevel: 1,
      notes: "Glucose: 115 mg/dL. Metformin adherence matches clinical standard. Daily walking habit maintaining safe weight and blood sugar control.",
      glucose: 115
    },
    {
      id: "chk-rob-4",
      timestamp: new Date(Date.now() - 4 * 24 * 3600 * 1000).toISOString(), // 4 days ago
      generalCondition: "Good general health",
      medicationsTaken: true,
      symptoms: [],
      painLevel: 2,
      notes: "Glucose: 125 mg/dL. Encouraged portion control and balanced hydration.",
      glucose: 125
    },
    {
      id: "chk-rob-3",
      timestamp: new Date(Date.now() - 7 * 24 * 3600 * 1000).toISOString(), // 7 days ago
      generalCondition: "A bit fatigued after exercises",
      medicationsTaken: true,
      symptoms: ["mild fatigue"],
      painLevel: 3,
      notes: "Glucose: 138 mg/dL. Mild post-exercise recovery fatigue. Reassured patient.",
      glucose: 138
    },
    {
      id: "chk-rob-2",
      timestamp: new Date(Date.now() - 10 * 24 * 3600 * 1000).toISOString(), // 10 days ago
      generalCondition: "Stable on therapy",
      medicationsTaken: true,
      symptoms: [],
      painLevel: null,
      notes: "Glucose: 145 mg/dL. Metformin regimen consistently followed.",
      glucose: 145
    },
    {
      id: "chk-rob-1",
      timestamp: new Date(Date.now() - 14 * 24 * 3600 * 1000).toISOString(), // 14 days ago
      generalCondition: "Tired and thirsty",
      medicationsTaken: false,
      symptoms: ["thirst"],
      painLevel: null,
      notes: "Glucose logged at 158 mg/dL. Confessed neglecting metformin dose. Provided direct clinical coaching for medication and breakfast coordination.",
      glucose: 158
    }
  ],
  maria: [
    {
      id: "chk-mar-5",
      timestamp: new Date().toISOString(), // Today
      generalCondition: "Extremely dizzy and short of breath",
      medicationsTaken: false,
      symptoms: ["dizziness", "shortness of breath", "fatigue"],
      painLevel: 4,
      notes: "CRITICAL ALERT INTERVENTION: Blood Pressure reported at 162/98 mmHg. Patient reports extreme dizziness. System automatically triggered high-risk alert. Care Coordinator contacted for immediate intervention.",
      bloodPressure: "162/98",
      glucose: 185
    },
    {
      id: "chk-mar-4",
      timestamp: new Date(Date.now() - 2 * 24 * 3600 * 1000).toISOString(), // 2 days ago
      generalCondition: "Tired after night shift, mild headache",
      medicationsTaken: true,
      symptoms: ["headache"],
      painLevel: 3,
      notes: "BP: 148/92 mmHg, Glucose: 164 mg/dL. Night shift schedules complicating blood pressure. Directed to adjust medication timings.",
      bloodPressure: "148/92",
      glucose: 164
    },
    {
      id: "chk-mar-3",
      timestamp: new Date(Date.now() - 5 * 24 * 3600 * 1000).toISOString(), // 5 days ago
      generalCondition: "Stable",
      medicationsTaken: true,
      symptoms: [],
      painLevel: 2,
      notes: "BP: 138/88 mmHg, Glucose: 142 mg/dL. Metformin + antihypertensive taken. Shift work fatigue remains present.",
      bloodPressure: "138/88",
      glucose: 142
    },
    {
      id: "chk-mar-2",
      timestamp: new Date(Date.now() - 8 * 24 * 3600 * 1000).toISOString(), // 8 days ago
      generalCondition: "Sluggish, missed evening metformin",
      medicationsTaken: false,
      symptoms: ["mild fatigue"],
      painLevel: null,
      notes: "BP: 144/90 mmHg, Glucose: 172 mg/dL. Missed evening dose during shift handovers. Counselled on alert alarms.",
      bloodPressure: "144/90",
      glucose: 172
    },
    {
      id: "chk-mar-1",
      timestamp: new Date(Date.now() - 12 * 24 * 3600 * 1000).toISOString(), // 12 days ago
      generalCondition: "Busy and tired",
      medicationsTaken: true,
      symptoms: [],
      painLevel: null,
      notes: "BP: 140/85 mmHg, Glucose: 150 mg/dL. Baseline values configured.",
      bloodPressure: "140/85",
      glucose: 150
    }
  ],
  james: [
    {
      id: "chk-jam-6",
      timestamp: new Date().toISOString(), // Today
      generalCondition: "Clinically stable, breathing clear",
      medicationsTaken: true,
      symptoms: [],
      painLevel: null,
      notes: "Weight: 170 lbs (stabilized with diuretic dosage). Patient reports dynamic improvement and is highly compliant.",
      weight: 170
    },
    {
      id: "chk-jam-5",
      timestamp: new Date(Date.now() - 3 * 24 * 3600 * 1000).toISOString(), // 3 days ago
      generalCondition: "Feeling better, diuretic adjusted",
      medicationsTaken: true,
      symptoms: [],
      painLevel: null,
      notes: "Weight: 172 lbs. Clinical medication adjustments succeeded in reducing pulmonary overload and heart straining.",
      weight: 172
    },
    {
      id: "chk-jam-4",
      timestamp: new Date(Date.now() - 4 * 24 * 3600 * 1000).toISOString(), // 4 days ago
      generalCondition: "Extremely short of breath at rest, chest fatigue",
      medicationsTaken: true,
      symptoms: ["shortness of breath", "fluid overload"],
      painLevel: 3,
      notes: "CRITICAL ALERT: Sudden weight spike to 174 lbs (6 lbs gain in 2 days) paired with severe shortness of breath. Cardiologist notified of heart failure exacerbation. Medication adjusted.",
      weight: 174
    },
    {
      id: "chk-jam-3",
      timestamp: new Date(Date.now() - 5 * 24 * 3600 * 1000).toISOString(), // 5 days ago
      generalCondition: "Gaining weight, chest congestion",
      medicationsTaken: true,
      symptoms: ["chest congestion"],
      painLevel: 1,
      notes: "Weight: 172 lbs. Weight trend is escalating fast. Reminded to watch fluid retention closely.",
      weight: 172
    },
    {
      id: "chk-jam-2",
      timestamp: new Date(Date.now() - 6 * 24 * 3600 * 1000).toISOString(), // 6 days ago
      generalCondition: "Slightly tight chest",
      medicationsTaken: true,
      symptoms: [],
      painLevel: null,
      notes: "Weight: 170 lbs. Slight gradual increase. Advised strict salt restriction.",
      weight: 170
    },
    {
      id: "chk-jam-1",
      timestamp: new Date(Date.now() - 10 * 24 * 3600 * 1000).toISOString(), // 10 days ago
      generalCondition: "Comfortable and resting",
      medicationsTaken: true,
      symptoms: [],
      painLevel: null,
      notes: "Weight: 168 lbs (safe baseline). Established stable compliance records.",
      weight: 168
    }
  ],
  patricia: [
    {
      id: "chk-pat-4",
      timestamp: new Date().toISOString(), // Today
      generalCondition: "Confused, slow speech",
      medicationsTaken: false,
      symptoms: ["word finding difficulty", "confusion", "slurred speech"],
      painLevel: null,
      notes: "COGNITIVE ALERT: Patient had noticeable temporal offsets during speech, taking 5+ seconds to find words. Flagged mild cognitive decline. Encouraging caregiver integration.",
      bloodPressure: "138/82",
      cognitiveScore: 8
    },
    {
      id: "chk-pat-3",
      timestamp: new Date(Date.now() - 3 * 24 * 3600 * 1000).toISOString(), // 3 days ago
      generalCondition: "Distressed about reminders",
      medicationsTaken: true,
      symptoms: ["repetition", "distress"],
      painLevel: 2,
      notes: "BP: 135/80 mmHg. Patient repeats yesterday's statements and feels anxious about constant electronic notifications.",
      bloodPressure: "135/80",
      cognitiveScore: 6
    },
    {
      id: "chk-pat-2",
      timestamp: new Date(Date.now() - 5 * 24 * 3600 * 1000).toISOString(), // 5 days ago
      generalCondition: "Forgets medication logs",
      medicationsTaken: false,
      symptoms: ["forgetfulness"],
      painLevel: null,
      notes: "BP: 145/88 mmHg. Confusion regarding blue/pink daily pills. Needs physical pill organizer support.",
      bloodPressure: "145/88",
      cognitiveScore: 5
    },
    {
      id: "chk-pat-1",
      timestamp: new Date(Date.now() - 7 * 24 * 3600 * 1000).toISOString(), // 7 days ago
      generalCondition: "Very sweet, forgets current year",
      medicationsTaken: true,
      symptoms: [],
      painLevel: null,
      notes: "BP: 134/80 mmHg. Friendly baseline but states the year is 1950. Family notified of initial baseline cognitive screen discrepancies.",
      bloodPressure: "134/80",
      cognitiveScore: 3
    }
  ],
  david: [
    {
      id: "chk-dav-5",
      timestamp: new Date().toISOString(), // Today
      generalCondition: "Active, feels fantastic",
      medicationsTaken: true,
      symptoms: [],
      painLevel: null,
      notes: "Glucose: 110 mg/dL. Time In Range: 92%. Soccer session went swimmingly. Successfully completed checking mid-match. Exceptional Type 1 therapeutic control achieved.",
      glucose: 110,
      timeInRange: 92
    },
    {
      id: "chk-dav-4",
      timestamp: new Date(Date.now() - 3 * 24 * 3600 * 1000).toISOString(), // 3 days ago
      generalCondition: "Preparing for soccer training",
      medicationsTaken: true,
      symptoms: [],
      painLevel: null,
      notes: "Glucose: 135 mg/dL. Time In Range: 89%. Patient plans intense evening activity. Recommended reducing insulin basal rate by 15% during athletics to avert glucose lows.",
      glucose: 135,
      timeInRange: 89
    },
    {
      id: "chk-dav-3",
      timestamp: new Date(Date.now() - 7 * 24 * 3600 * 1000).toISOString(), // 7 days ago
      generalCondition: "Great sleep, no hypoglycemia overnight",
      medicationsTaken: true,
      symptoms: [],
      painLevel: null,
      notes: "Glucose: 120 mg/dL. Time In Range: 85%. Overnight blood sugar checks verify zero hypoglycemic dips.",
      glucose: 120,
      timeInRange: 85
    },
    {
      id: "chk-dav-2",
      timestamp: new Date(Date.now() - 11 * 24 * 3600 * 1000).toISOString(), // 11 days ago
      generalCondition: "Stable",
      medicationsTaken: true,
      symptoms: [],
      painLevel: 1,
      notes: "Glucose: 138 mg/dL. Time In Range: 84%. Estimating standard A1C control around 6.2%. Dynamic tracking holds safe margins.",
      glucose: 138,
      timeInRange: 84
    },
    {
      id: "chk-dav-1",
      timestamp: new Date(Date.now() - 14 * 24 * 3600 * 1000).toISOString(), // 14 days ago
      generalCondition: "Beginning optimization tracking",
      medicationsTaken: true,
      symptoms: [],
      painLevel: null,
      notes: "Glucose: 142 mg/dL. Time In Range: 78%. Setting up sports planning benchmarks to stabilize athletic insulin schedules safely.",
      glucose: 142,
      timeInRange: 78
    }
  ]
};

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Body parser middleware
  app.use(express.json());

  // 1. AssemblyAI Voice Agent Token Provisioning Endpoint
  app.post("/api/assemblyai/token", async (req, res) => {
    try {
      const apiKey = process.env.ASSEMBLYAI_API_KEY;

      if (!apiKey || apiKey === "YOUR_ASSEMBLYAI_API_KEY") {
        console.warn("AssemblyAI key is not configured");
        res.status(400).json({
          error: "AssemblyAI API Key is not configured on the server. Please add your ASSEMBLYAI_API_KEY in the Secrets panel or .env file.",
          code: "MISSING_API_KEY"
        });
        return;
      }

      // Voice Agent API requires Bearer auth header (GET endpoint)
      const apiResponse = await fetch(
        "https://agents.assemblyai.com/v1/token?expires_in_seconds=300&max_session_duration_seconds=3600",
        {
          method: "GET",
          headers: {
            "Authorization": `Bearer ${apiKey}`,
          },
        }
      );

      if (!apiResponse.ok) {
        const errorText = await apiResponse.text();
        console.error("AssemblyAI Token exchange failed:", errorText);
        res.status(apiResponse.status).json({
          error: `Failed to fetch token from AssemblyAI: ${errorText}`,
          code: "UPSTREAM_ERROR"
        });
        return;
      }

      const data = await apiResponse.json();
      res.json(data);
    } catch (err: any) {
      console.error("Error setting up token:", err);
      res.status(500).json({ error: err.message || "Internal server error" });
    }
  });

  // 2. Fetch all Patient health check-ins
  app.get("/api/checkins", (req, res) => {
    const patientId = (req.query.patient as string) || "robert";
    const db = patientCheckIns[patientId] || patientCheckIns.robert;
    
    // Sort descending by timestamp
    const sorted = [...db].sort(
      (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    );
    res.json(sorted);
  });

  // 3. Post a new health check-in (triggered by tool calling or manually)
  app.post("/api/checkins", (req, res) => {
    try {
      const patientId = (req.query.patient as string) || "robert";
      const db = patientCheckIns[patientId] || patientCheckIns.robert;

      const { 
        generalCondition, 
        medicationsTaken, 
        symptoms, 
        painLevel, 
        notes,
        glucose,
        bloodPressure,
        weight,
        cognitiveScore,
        timeInRange 
      } = req.body;

      if (!generalCondition) {
        res.status(400).json({ error: "generalCondition is a required field." });
        return;
      }

      const newCheckIn: CheckIn = {
        id: `chk-${Math.random().toString(36).substr(2, 9)}`,
        timestamp: new Date().toISOString(),
        generalCondition,
        medicationsTaken: !!medicationsTaken,
        symptoms: Array.isArray(symptoms) ? symptoms : [],
        painLevel: painLevel !== undefined && painLevel !== null ? Number(painLevel) : null,
        notes: notes || "",
        glucose: glucose !== undefined && glucose !== null ? Number(glucose) : undefined,
        bloodPressure: bloodPressure || undefined,
        weight: weight !== undefined && weight !== null ? Number(weight) : undefined,
        cognitiveScore: cognitiveScore !== undefined && cognitiveScore !== null ? Number(cognitiveScore) : undefined,
        timeInRange: timeInRange !== undefined && timeInRange !== null ? Number(timeInRange) : undefined,
      };

      db.unshift(newCheckIn); // Prepend to database
      res.status(201).json(newCheckIn);
    } catch (err: any) {
      res.status(500).json({ error: err.message || "Internal server error" });
    }
  });

  // Serve static UI assets or use Vite dev server
  if (process.env.NODE_ENV !== "production") {
    console.log("Starting in development mode with Vite HMR...");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    console.log("Starting in production mode...");
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running at http://localhost:${PORT}`);
  });
}

startServer().catch((error) => {
  console.error("Failed to start server:", error);
});
