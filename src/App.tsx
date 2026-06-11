/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef, FormEvent } from "react";
import { 
  Activity, 
  Mic, 
  MicOff, 
  Volume2, 
  VolumeX, 
  Phone, 
  PhoneOff, 
  Pill, 
  Heart, 
  Calendar, 
  CheckCircle2, 
  AlertCircle, 
  Bot, 
  User, 
  Plus, 
  X, 
  FileText, 
  Check, 
  Trash2, 
  Clock, 
  ActivitySquare,
  Loader2,
  PhoneCall,
  PhoneIncoming,
  Bell,
  Settings,
  Radio,
  Stethoscope,
  TrendingUp,
  Brain,
  Dumbbell,
  AlertTriangle
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { PcmPlayer, PcmRecorder } from "./utils/audio";
import { CheckIn, ChatMessage, ConnectionStatus } from "./types";

// --- PATIENTS CLINICAL PATHWAYS METADATA INDEX ---
export const PATIENTS_METADATA: Record<string, {
  id: string;
  name: string;
  age: number;
  conditionType: string;
  phone: string;
  avatarColor: string;
  diagnoses: string[];
  activeMeds: string[];
  dangerLevel: "Normal" | "High" | "Critical";
  adherenceRate: string;
  clinicalRationals: string;
  systemPromptAddition: string;
  initialMessage: string;
}> = {
  robert: {
    id: "robert",
    name: "Robert Chen",
    age: 62,
    conditionType: "Type 2 Diabetes Success Story",
    phone: "+1 (555) 304-4890",
    avatarColor: "bg-emerald-500 text-white",
    diagnoses: ["Type 2 Diabetes Mellitus", "Mild Hyperlipidemia"],
    activeMeds: ["Metformin 850mg (QAM/QPM)", "Atorvastatin 10mg (QHS)"],
    dangerLevel: "Normal",
    adherenceRate: "98% compliance (improved from 65%)",
    clinicalRationals: "Eliminating digital form-filling friction via simple, natural voice reports. Over 14 days, reminders to walk and take Metformin stabilized average glucose at 112 mg/dL.",
    systemPromptAddition: "You are talking to Robert Chen, a warm 62-year-old retired accountant who uses voice commands to track metrics. Ask how he feels today. Be sure to ask: 'Did you eat breakfast already?' as contextual coaching for metformin. If he mentions walking or exercising, praise him warmly! Stabilized target glucose: 110-140 mg/dL.",
    initialMessage: "Hi Robert! Nurse Ivy here. I hope you're having an active and comfortable day today! Let's do your brief sugar and compliance check. How is your physical physical condition today, and did you take your morning Metformin?"
  },
  maria: {
    id: "maria",
    name: "Maria Gonzalez",
    age: 58,
    conditionType: "Hypertension & Diabetes Early Detection",
    phone: "+1 (555) 671-5520",
    avatarColor: "bg-red-500 text-white",
    diagnoses: ["Essential Hypertension", "Type 2 Diabetes Mellitus"],
    activeMeds: ["Lisinopril 20mg (QD)", "Metformin 500mg (BID)"],
    dangerLevel: "Critical",
    adherenceRate: "72% compliance (shift-work issues)",
    clinicalRationals: "Passive monitoring of trend anomalies detects issues. Late Shift fatigue disrupted schedule. A Day 12 voice check recorded high BP (162/98) and dizziness, triggering an immediate emergency Care Coordinator alert.",
    systemPromptAddition: "You are speaking to Maria Gonzalez, a 58-year-old nurse working irregular evening shifts. She is managing high blood pressure and diabetes. Under the hood, listen carefully: if she reports dizzy sensations or a high reading (e.g. pressure around 162/98 or over 160 systolic), IMMEDIATELY respond: 'Maria, a reading of 162 over 98 with dizziness is extremely serious. I am triggering an emergency Care Coordinator dispatch right away for outpatient intervention. Please sit down and rest.' then log 'dizziness' under symptoms array in the 'save_check_in' tool parameter.",
    initialMessage: "Hello Maria, this is Nurse Ivy. I know you've had those demanding night shifts lately which disrupt sleep. Let's capture your vitals today. How is your tiredness, and what was your blood pressure reading this morning?"
  },
  james: {
    id: "james",
    name: "James Wilson",
    age: 71,
    conditionType: "Congestive Heart Failure Life-Saving",
    phone: "+1 (555) 890-3341",
    avatarColor: "bg-amber-500 text-white",
    diagnoses: ["Congestive Heart Failure (NYHA Class II)", "Mild Renal Insufficiency"],
    activeMeds: ["Carvedilol 12.5mg (BID)", "Furosemide 40mg (QD)", "Enalapril 5mg (BID)"],
    dangerLevel: "High",
    adherenceRate: "90% compliance (widow living alone)",
    clinicalRationals: "Preventative weights logging of fluid overload. Weight gain of 6 lbs in 2 days along with rests-dyspnea is an early HF exacerbation warning. Caught 4 days before crisis post-diuretics.",
    systemPromptAddition: "You are speaking to James Wilson, an elderly 71-year-old widower managing Congestive Heart Failure. Ask: 'James, what is your exact scale weight in pounds this morning?' and check if he is experiencing shortness of breath or cough. CRITICAL CONDITION: If he reports a weight of 174 lbs or higher (6 lbs over his 168 lbs baseline) OR shortness of breath (SOB), IMMEDIATELY state you are logging an urgent Heart Failure Exacerbation Alert. Immediately run 'save_check_in' with symptoms ['shortness of breath', 'fluid overload', 'weight gain'] and a weight parameter.",
    initialMessage: "Hello James! It's Nurse Ivy. I hope you slept comfortably. Let's do your safety check-in. What was your exact weight in pounds this morning, and are you breathing easily without congestion?"
  },
  patricia: {
    id: "patricia",
    name: "Patricia Lee",
    age: 82,
    conditionType: "Hypertension & Early Cognitive Decline",
    phone: "+1 (555) 441-9012",
    avatarColor: "bg-indigo-500 text-white",
    diagnoses: ["Essential Hypertension", "Mild Cognitive Impairment (MCI)"],
    activeMeds: ["Amlodipine 5mg (QD)", "Donepezil 5mg (QHS)"],
    dangerLevel: "High",
    adherenceRate: "60% compliance (memory forgetfulness)",
    clinicalRationals: "Voice biomarkers flag mental changes. Displays temporal mixups, confusion with pink/blue medications, and anxiety with digital reminders. Recommended caregiver and low-tech physical pill organizers.",
    systemPromptAddition: "You are speaking to Patricia Lee, an 82-year-old grandmother living alone. She has mild cognitive decline. Speak very slowly, softly, gently, and reassuringly. Ask if she took her medications. Check for signs of temporal confusion (e.g. stating incorrect years) or word-finding pauses. If she sounds confused, be extremely comforting, tell her it is okay, and call 'save_check_in' with symptoms ['forgetfulness', 'confusion'] to alert her family.",
    initialMessage: "Hello Patricia sweetie, this is Nurse Ivy calling for our friendly morning check-in. How are you feeling physically today, and do you remember if you took your blue tablets?"
  },
  david: {
    id: "david",
    name: "David Martinez",
    age: 45,
    conditionType: "Type 1 Diabetes Sports Optimization",
    phone: "+1 (555) 211-8890",
    avatarColor: "bg-sky-500 text-white",
    diagnoses: ["Type 1 Diabetes Mellitus", "CGM & Insulin Pump User"],
    activeMeds: ["Novolog Insulin Pump delivery", "Dexcom G6 CGM Monitoring"],
    dangerLevel: "Normal",
    adherenceRate: "99% compliance (tech-engaged)",
    clinicalRationals: "Optimizing therapy around athletics. High compliance software engineer tracks morning lows and manages sports basal rates (15% reduction for soccer) to eliminate hypoglycemic episodes.",
    systemPromptAddition: "You are talking to David Martinez, a tech-savvy 45-year-old software engineer managing Type 1 Diabetes. You must ask: 'Did you experience any low glucose drops overnight?' as a safety check. If he is playing soccer tonight, proactively remind him to set his pump to sport mode (15% basal reduction) and check glucose at halftime! Celebrate his 89% Time-In-Range!",
    initialMessage: "Hi David! Nurse Ivy here. Let's coordinate your glucose levels for today. Did you have any low sugar drops overnight, and do you have any sports practice scheduled for this evening?"
  }
};

export default function App() {
  // --- STATE MANAGEMENT ---
  const [selectedPatientId, setSelectedPatientId] = useState<string>("robert");
  const [checkIns, setCheckIns] = useState<CheckIn[]>([]);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [status, setStatus] = useState<ConnectionStatus>("idle");
  const [errorMsg, setErrorMsg] = useState<string>("");
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [showManualForm, setShowManualForm] = useState<boolean>(false);
  
  // Real-time parameters extracted by the Voice Agent's tool call
  const [liveExtractedData, setLiveExtractedData] = useState<Partial<CheckIn> | null>(null);
  const [checkInLoggedSuccess, setCheckInLoggedSuccess] = useState<boolean>(false);

  // Manual input form states
  const [manualCondition, setManualCondition] = useState<string>("Good and stable");
  const [manualMeds, setManualMeds] = useState<boolean>(true);
  const [manualPain, setManualPain] = useState<number | "">("");
  const [manualSymptoms, setManualSymptoms] = useState<string>("");
  const [manualNotes, setManualNotes] = useState<string>("");
  
  // Custom manual clinical parameters
  const [manualGlucose, setManualGlucose] = useState<number | "">("");
  const [manualBP, setManualBP] = useState<string>("");
  const [manualWeight, setManualWeight] = useState<number | "">("");
  const [manualCognitive, setManualCognitive] = useState<number | "">("");
  const [manualTimeInRange, setManualTimeInRange] = useState<number | "">("");

  // Server support state
  const [serverKeyChecked, setServerKeyChecked] = useState<boolean>(true);

  // --- PHONE SIMULATION STATES ---
  const [isRinging, setIsRinging] = useState<boolean>(false);
  const [isPhoneModeActive, setIsPhoneModeActive] = useState<boolean>(false);
  const [patientPhone, setPatientPhone] = useState<string>("+1 (555) 304-4890");
  const [scheduledTime, setScheduledTime] = useState<string>("08:30 AM");
  const [autoCallOnTrigger, setAutoCallOnTrigger] = useState<boolean>(true);
  const [callDuration, setCallDuration] = useState<number>(0);
  const [scheduledCalls, setScheduledCalls] = useState<Array<{
    id: string;
    phone: string;
    time: string;
    status: "scheduled" | "called" | "timeout";
    timestamp: string;
  }>>([
    {
      id: "sh_1",
      phone: "+1 (555) 304-4890",
      time: "08:30 AM",
      status: "scheduled",
      timestamp: new Date().toLocaleDateString()
    }
  ]);
  const [phoneCallLogs, setPhoneCallLogs] = useState<Array<{
    id: string;
    phone: string;
    time: string;
    duration: string;
    status: "Completed Check-in" | "Declined" | "Missed Call";
    timestamp: string;
  }>>([
    {
      id: "ph_log_1",
      phone: "+1 (555) 304-4890",
      time: "Yesterday, 08:31 AM",
      duration: "1m 14s",
      status: "Completed Check-in",
      timestamp: new Date(Date.now() - 24 * 3600 * 1000).toLocaleString()
    }
  ]);

  const ringtoneRef = useRef<{ stop: () => void } | null>(null);

  // --- REFS FOR AUDIO & WEBSOCKET ---
  const wsRef = useRef<WebSocket | null>(null);
  const recorderRef = useRef<PcmRecorder | null>(null);
  const playerRef = useRef<PcmPlayer | null>(null);
  const chatEndRef = useRef<HTMLDivElement | null>(null);

  // --- INITIAL DATA FETCH & PATIENT SYNC ---
  useEffect(() => {
    const meta = PATIENTS_METADATA[selectedPatientId];
    if (meta) {
      setPatientPhone(meta.phone);
      setScheduledCalls([
        {
          id: `sh_${selectedPatientId}_1`,
          phone: meta.phone,
          time: "08:30 AM",
          status: "scheduled",
          timestamp: new Date().toLocaleDateString()
        }
      ]);
    }
    fetchCheckIns(selectedPatientId);
  }, [selectedPatientId]);

  // --- AUTO-SCROLL CONVERSATION FEED ---
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // --- CLEANUP ON UNMOUNT ---
  useEffect(() => {
    return () => {
      cleanupAudioAndConnection();
    };
  }, []);

  // --- API METHODS ---
  const fetchCheckIns = async (patientId?: string) => {
    const activeId = patientId || selectedPatientId;
    try {
      const res = await fetch(`/api/checkins?patient=${activeId}`);
      if (res.ok) {
        const data = await res.json();
        setCheckIns(data);
      }
    } catch (err) {
      console.error("Failed to load patient check-ins database:", err);
    }
  };

  const cleanupAudioAndConnection = () => {
    // Stop ringing
    if (ringtoneRef.current) {
      ringtoneRef.current.stop();
      ringtoneRef.current = null;
    }
    // Stop recording
    if (recorderRef.current) {
      recorderRef.current.stop();
      recorderRef.current = null;
    }
    // Stop playback
    if (playerRef.current) {
      playerRef.current.stop();
      playerRef.current = null;
    }
    // Terminate WS
    if (wsRef.current) {
      if (wsRef.current.readyState === WebSocket.OPEN) {
        try {
          wsRef.current.send(JSON.stringify({ type: "Terminate" }));
          wsRef.current.close();
        } catch (_) {}
      }
      wsRef.current = null;
    }
  };

  // --- START VOICE CHECK-IN SESSION ---
  const startVoiceSession = async () => {
    cleanupAudioAndConnection();
    setStatus("fetching_token");
    setErrorMsg("");
    setLiveExtractedData(null);
    setCheckInLoggedSuccess(false);

    // Initial conversation greeting
    setMessages([
      {
        id: "sys_init",
        sender: "system",
        text: "Checking secure server credentials and requesting Voice Agent token...",
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      }
    ]);

    // 1. Check microphone accesses first
    try {
      await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch (permErr: any) {
      setStatus("error");
      setErrorMsg("Microphone permission was denied. Nurse Ivy needs access to your browser microphone to record your daily physical logs.");
      setMessages((prev) => [
        ...prev,
        {
          id: `sys_err_${Date.now()}`,
          sender: "system",
          text: "Error: Microphone permission required.",
          timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        }
      ]);
      return;
    }

    // 2. Fetch secure single-use token from the Express backend
    try {
      const res = await fetch("/api/assemblyai/token", { method: "POST" });
      const data = await res.json();

      if (!res.ok) {
        if (data.code === "MISSING_API_KEY") {
          setServerKeyChecked(false);
          throw new Error(data.error);
        }
        throw new Error(data.error || "Failed to secure voice socket authorization token.");
      }

      const { token } = data;
      setStatus("connecting");
      setMessages((prev) => [
        ...prev,
        {
          id: "sys_token_ok",
          sender: "system",
          text: "Authorization granted. Authenticating secure HIPAA Voice Agent gateway...",
          timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        }
      ]);

      // 3. Connect to AssemblyAI full-duplex Voice Agent WebSocket
      const ws = new WebSocket(`wss://agents.assemblyai.com/v1/ws?token=${token}`);
      wsRef.current = ws;

      ws.onopen = () => {
        setMessages((prev) => [
          ...prev,
          {
            id: "sys_ws_connected",
            sender: "system",
            text: "Voice Agent Connected. Exchanging session parameters...",
            timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
          }
        ]);

        const patientMeta = PATIENTS_METADATA[selectedPatientId];
        // Send custom Clinical System Prompts, Med logs guide, and save_check_in tool calling definition
        const sessionUpdateMsg = {
          type: "session.update",
          session: {
            system_prompt: `You are Nurse Ivy, a professional, incredibly warm, and compassionate virtual care nurse doing a daily monitoring check-in with a home patient.
                            
                            CURRENT ACTIVE PATIENT CASE:
                            - Name: ${patientMeta.name}
                            - Age: ${patientMeta.age}
                            - Diagnoses: ${patientMeta.diagnoses.join(", ")}
                            - Special Care Instructions: ${patientMeta.systemPromptAddition}
                            
                            Your primary objective is to check in on essential criteria in a friendly, conversational manner:
                            1. Ask the patient how they are feeling physically/health-wise today (Record this as their generalCondition).
                            2. Ask if they successfully took all of their daily prescribed medications today (Record this as medicationsTaken).
                            3. Ask if they are experiencing any pain levels or other active symptoms (Record painLevel scale 1-10, and symptoms array).
                            4. Capture any specific medical values mentioned: blood glucose (mg/dL), blood pressure reading (systolic/diastolic, e.g. 162/98), weight in pounds (lbs), or time-in-range percentage (%).
                            
                            CRITICAL GUIDELINES:
                            - Keep your tone highly supportive, reassuring, and comforting.
                            - Speak concisely. No response should exceed 1-2 friendly sentences.
                            - Do NOT lecture the patient. Validate their feelings.
                            - As soon as the patient provides answers for these conditions, state that you are saving their clinical file, and IMMEDIATELY execute the 'save_check_in' tool function under the hood. This represents saving their files.
                            - After saving is confirmed, politely wrap up the call and thank them for completing today's vitals monitoring.`,
            greeting: patientMeta.initialMessage,
            input: {
              format: { encoding: "audio/pcm" },
              turn_detection: {
                vad_threshold: 0.5,
                min_silence: 200,
                max_silence: 1000,
                interrupt_response: true
              }
            },
            output: {
              voice: "ivy",
              format: { encoding: "audio/pcm" }
            },
            tools: [
              {
                type: "function",
                name: "save_check_in",
                description: "Saves the patient's daily physical check-in parameters and tele-vitals indicators to the medical clinic database.",
                parameters: {
                  type: "object",
                  properties: {
                    generalCondition: {
                      type: "string",
                      description: "Brief summary of how the patient describes their energy or health today (e.g., Stable, Sluggish, Great, Muscle fatigue)"
                    },
                    medicationsTaken: {
                      type: "boolean",
                      description: "True if they explicitly confirmed taking all of today's expected medical prescription pills, otherwise false"
                    },
                    symptoms: {
                      type: "array",
                      items: { type: "string" },
                      description: "List of newly mentioned symptoms like headache, fatigue, soreness, shortness of breath, dizziness, fluid overload, none"
                    },
                    painLevel: {
                      type: "integer",
                      description: "An optional numeric pain score from 1 (mild) up to 10 (intense) if they specified pain, else null"
                    },
                    notes: {
                      type: "string",
                      description: "A professional nursing summary of additional details or explanations the patient shared"
                    },
                    glucose: {
                      type: "integer",
                      description: "The blood glucose level in mg/dL (e.g. 112, 135, 158) if mentioned by the patient list"
                    },
                    bloodPressure: {
                      type: "string",
                      description: "The systolic/diastolic blood pressure reading (e.g. '120/80', '162/98') if mentioned"
                    },
                    weight: {
                      type: "number",
                      description: "The weight in pounds (lbs, e.g. 168, 170, 174) if mentioned"
                    },
                    cognitiveScore: {
                      type: "integer",
                      description: "A cognitive monitoring index from 1 to 10 reflecting alertness or memory clarity (use 8 for high confusion or delays, otherwise null/10)"
                    },
                    timeInRange: {
                      type: "integer",
                      description: "The Type 1 diabetes glucose time in range percentage value, e.g. 89 or 92 (if mentioned)"
                    }
                  },
                  required: ["generalCondition", "medicationsTaken"]
                }
              }
            ]
          }
        };

        ws.send(JSON.stringify(sessionUpdateMsg));
      };

      ws.onmessage = async (event) => {
        const payload = JSON.parse(event.data);

        switch (payload.type) {
          case "session.ready":
            setStatus("ready");
            setMessages((prev) => [
              ...prev,
              {
                id: "sys_nurse_ready",
                sender: "system",
                text: "Nurse Ivy is online. Microphone activated. Speak naturally, she is listening.",
                timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
              },
              {
                id: "nurse_welc",
                sender: "agent",
                text: PATIENTS_METADATA[selectedPatientId].initialMessage,
                timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
              }
            ]);

            // Start up playback
            playerRef.current = new PcmPlayer();
            playerRef.current.start();
            if (isMuted) playerRef.current.mute();

            // Start up recording mic stream at 24000 Hz, outputting chunks of base64 Int16 mono PCM
            recorderRef.current = new PcmRecorder((base64Chunk) => {
              if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
                wsRef.current.send(JSON.stringify({
                  type: "input.audio",
                  audio: base64Chunk
                }));
              }
            }, 24000);
            
            await recorderRef.current.start();
            break;

          case "input.speech.started":
            setStatus("listening");
            break;

          case "input.speech.stopped":
            setStatus("ready");
            break;

          case "reply.started":
            setStatus("speaking");
            break;

          case "reply.audio":
            // Direct Base64 audio playback string from AssemblyAI in event.data
            if (playerRef.current) {
              playerRef.current.appendBase64(payload.data);
            }
            break;

          case "transcript.user.delta":
            // Real-time user partial transcripts (can be shown if wished, but we track finalized below)
            break;

          case "transcript.user":
            // Finalized complete sentence spoken by the user
            setMessages((prev) => {
              // Ensure we don't repeat duplicate finalized rows
              const filtered = prev.filter((m) => m.id !== `usr_temp_${payload.turn_order}`);
              return [
                ...filtered,
                {
                  id: `usr_${payload.turn_order}_${Date.now()}`,
                  sender: "patient",
                  text: payload.transcript,
                  timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
                }
              ];
            });
            break;

          case "transcript.agent":
            // Nurse text finalized statement
            setMessages((prev) => {
              const filtered = prev.filter((m) => m.id !== `agt_temp_${payload.turn_order}`);
              return [
                ...filtered,
                {
                  id: `agt_${payload.turn_order}_${Date.now()}`,
                  sender: "agent",
                  text: payload.transcript,
                  timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
                }
              ];
            });
            break;

          case "reply.done":
            // Clear player buffer if interrupted by user barge-in!
            if (payload.status === "interrupted") {
              if (playerRef.current) {
                playerRef.current.stop();
                playerRef.current.start();
              }
            }
            break;

          case "tool.call":
            if (payload.name === "save_check_in" && payload.arguments) {
              const args = payload.arguments;
              setLiveExtractedData(args);

              // 4. Send save check-in parameters to Express database!
              try {
                const saveRes = await fetch(`/api/checkins?patient=${selectedPatientId}`, {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify(args)
                });

                if (saveRes.ok) {
                  setCheckInLoggedSuccess(true);
                  fetchCheckIns(selectedPatientId); // Refresh local list of check-ins

                  // If using interactive phone overlay, add call history log
                  if (isPhoneModeActive) {
                    setPhoneCallLogs((prev) => [
                      {
                        id: `ph_log_${Date.now()}`,
                        phone: patientPhone,
                        time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
                        duration: formatDuration(callDuration),
                        status: "Completed Check-in",
                        timestamp: new Date().toLocaleTimeString()
                      },
                      ...prev
                    ]);
                  }

                  // Return result to Assembly AI
                  ws.send(JSON.stringify({
                    type: "tool.result",
                    call_id: payload.call_id,
                    result: { status: "success", message: "Check-in parameters logged locally on the server database." }
                  }));

                  // Append a friendly logs message to chat feed
                  setMessages((prev) => [
                    ...prev,
                    {
                      id: `sys_tool_ok_${Date.now()}`,
                      sender: "system",
                      text: "✓ System: Wellness log successfully synchronized with medical care portals.",
                      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
                    }
                  ]);
                }
              } catch (saveErr) {
                console.error("Failed to post health check-in arguments to database:", saveErr);
                ws.send(JSON.stringify({
                  type: "tool.result",
                  call_id: payload.call_id,
                  result: { status: "error", message: "Failed to persist check-in parameters." }
                }));
              }
            }
            break;

          case "error":
            console.error("AssemblyAI WebSocket reported an error:", payload);
            break;
        }
      };

      ws.onerror = (err) => {
        console.error("WebSocket socket error encountered:", err);
        setStatus("error");
        setErrorMsg("Intermittent WebSocket connection error occurred. Check browser network status or AssemblyAI status page.");
      };

      ws.onclose = (ev) => {
        console.log("WebSocket connection closed:", ev);
        cleanupAudioAndConnection();
        // If we haven't hit an error, complete session cleanly if check-in was logged
        setStatus((current) => {
          if (current === "error") return "error";
          return "idle";
        });
      };

    } catch (err: any) {
      console.error("Failed to connect Nurse Ivy:", err);
      setStatus("error");
      setErrorMsg(err.message || "An exception occurred during voice initialization protocol.");
    }
  };

  // --- STOP SESSION FORCEFULLY ---
  const stopVoiceSession = () => {
    cleanupAudioAndConnection();
    setStatus("idle");
  };

  // --- SUBMIT MANUAL FORM ---
  const handleManualSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!manualCondition.trim()) return;

    try {
      const data = {
        generalCondition: manualCondition,
        medicationsTaken: manualMeds,
        painLevel: manualPain !== "" ? Number(manualPain) : null,
        symptoms: manualSymptoms ? manualSymptoms.split(",").map(s => s.trim().toLowerCase()) : [],
        notes: manualNotes,
        glucose: manualGlucose !== "" ? Number(manualGlucose) : null,
        bloodPressure: manualBP || null,
        weight: manualWeight !== "" ? Number(manualWeight) : null,
        cognitiveScore: manualCognitive !== "" ? Number(manualCognitive) : null,
        timeInRange: manualTimeInRange !== "" ? Number(manualTimeInRange) : null,
      };

      const res = await fetch(`/api/checkins?patient=${selectedPatientId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (res.ok) {
        setShowManualForm(false);
        // Reset manual form values
        setManualCondition("Good and stable");
        setManualMeds(true);
        setManualPain("");
        setManualSymptoms("");
        setManualNotes("");
        setManualGlucose("");
        setManualBP("");
        setManualWeight("");
        setManualCognitive("");
        setManualTimeInRange("");
        fetchCheckIns(selectedPatientId); // Refresh listings for this patient
      }
    } catch (err) {
      console.error("Failed to manually post check-in logs:", err);
    }
  };

  // --- CALCULATE SUMMARY METRICS ---
  const getComplianceRate = () => {
    if (checkIns.length === 0) return 0;
    const medicationLogs = checkIns.filter(c => c.medicationsTaken);
    return Math.round((medicationLogs.length / checkIns.length) * 100);
  };

  const getRecentSymptomsCount = () => {
    // Count active complaints (pain Level > 4 or any symptoms mentioned)
    return checkIns.slice(0, 3).reduce((acc, current) => {
      let count = current.symptoms.filter(s => s !== "none" && s !== "").length;
      if (current.painLevel && current.painLevel > 4) count += 1;
      return acc + count;
    }, 0);
  };

  const isAlreadyCheckedInToday = () => {
    if (checkIns.length === 0) return false;
    const today = new Date().toDateString();
    const newestDate = new Date(checkIns[0].timestamp).toDateString();
    return today === newestDate;
  };

  const toggleMute = () => {
    setIsMuted(!isMuted);
    if (playerRef.current) {
      if (!isMuted) {
        playerRef.current.mute();
      } else {
        playerRef.current.unmute();
      }
    }
  };

  // --- PHONE SYSTEM HELPER METHODS & SIMULATOR MECHANICS ---
  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  const startRingtoneSynth = () => {
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return null;
      const ctx = new AudioCtx();
      
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const gain = ctx.createGain();
      
      osc1.frequency.setValueAtTime(440, ctx.currentTime);
      osc2.frequency.setValueAtTime(480, ctx.currentTime);
      
      osc1.connect(gain);
      osc2.connect(gain);
      gain.connect(ctx.destination);
      gain.gain.setValueAtTime(0, ctx.currentTime);
      
      let isRingingRef = true;
      const ringCycle = () => {
        if (!isRingingRef) return;
        try {
          gain.gain.setValueAtTime(0, ctx.currentTime);
          gain.gain.linearRampToValueAtTime(0.08, ctx.currentTime + 0.1);
          gain.gain.setValueAtTime(0.08, ctx.currentTime + 1.2);
          gain.gain.linearRampToValueAtTime(0, ctx.currentTime + 1.3);
        } catch (_) {}
      };
      
      ringCycle();
      const interval = setInterval(ringCycle, 3000);
      osc1.start();
      osc2.start();
      
      return {
        stop: () => {
          isRingingRef = false;
          clearInterval(interval);
          try {
            osc1.stop();
            osc2.stop();
            ctx.close();
          } catch (_) {}
        }
      };
    } catch (_) {
      console.warn("Audio Context ringtone block active.");
      return null;
    }
  };

  const triggerAutomatedCallAlert = (phoneNumber: string) => {
    // End any current session cleanly first
    cleanupAudioAndConnection();
    setStatus("idle");
    setIsRinging(true);
    setIsPhoneModeActive(true);
    setCallDuration(0);
    // Start play synthesis ringtone
    const synth = startRingtoneSynth();
    ringtoneRef.current = synth;
  };

  const answerPhoneCall = async () => {
    if (ringtoneRef.current) {
      ringtoneRef.current.stop();
      ringtoneRef.current = null;
    }
    setIsRinging(false);
    setIsPhoneModeActive(true);
    await startVoiceSession();
  };

  const declinePhoneCall = () => {
    if (ringtoneRef.current) {
      ringtoneRef.current.stop();
      ringtoneRef.current = null;
    }
    setIsRinging(false);
    setIsPhoneModeActive(false);
    
    // Add declined status call log
    setPhoneCallLogs((prev) => [
      {
        id: `ph_log_${Date.now()}`,
        phone: patientPhone,
        time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        duration: "0s",
        status: "Declined",
        timestamp: new Date().toLocaleTimeString()
      },
      ...prev
    ]);
  };

  // Timer loop for active phone layout call
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    const isActive = isPhoneModeActive && !isRinging && 
                     (status === "connecting" || status === "ready" || status === "speaking" || status === "listening" || status === "fetching_token");
    
    if (isActive) {
      interval = setInterval(() => {
        setCallDuration((prev) => prev + 1);
      }, 1000);
    } else {
      setCallDuration(0);
    }
    
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isPhoneModeActive, isRinging, status]);

  const formattedDate = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric"
  });

  return (
    <div className="bg-slate-50 min-h-screen text-slate-800 font-sans antialiased pb-12 transition-all">
      {/* --- TOP HIGH-CONTRAST APP BAR --- */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-50 shadow-xs" id="main_header">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="bg-teal-500 text-white p-2.5 rounded-2xl shadow-sm flex items-center justify-center">
              <Activity className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold font-display text-slate-900 tracking-tight flex items-center gap-2">
                CareBridge Patient Portal
              </h1>
              <p className="text-xs text-slate-500 font-medium tracking-wide flex items-center gap-1.5 mt-0.5">
                <span className="inline-block w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
                ACTIVE MONITORING PROGRAM
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            <div className="bg-slate-150 px-3.5 py-1.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 flex items-center gap-2 font-mono">
              <Calendar className="h-4 w-4 text-slate-500" />
              {formattedDate}
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-6">
        {/* --- DYNAMIC CLINICAL CASE STUDY SELECTOR & CLINICAL SPOTLIGHT --- */}
        <section className="mb-6 animate-fade-in" id="patient_case_selector">
          <div className="bg-white border border-slate-200 rounded-3xl p-5 shadow-sm">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between border-b border-slate-100 pb-4 mb-4 gap-4">
              <div>
                <h2 className="text-lg font-bold text-slate-900 font-display flex items-center gap-2">
                  <Stethoscope className="h-5 w-5 text-teal-600" />
                  Clinical Triage & Patient Pathways Hub
                </h2>
                <p className="text-xs text-slate-500 font-medium mt-1">
                  Select a clinical pathway case study below to simulate automated alerts, load records, and update voice agent prompts.
                </p>
              </div>
              <div className="flex items-center gap-2 bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-200">
                <span className="flex h-2 w-2 relative">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                </span>
                <span className="text-xs font-mono font-bold text-slate-500 tracking-wider">
                  HIPAA-SECURE CLINICAL TRIAGE MODE
                </span>
              </div>
            </div>

            {/* Patients Buttons Grid */}
            <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mb-5">
              {Object.values(PATIENTS_METADATA).map((patient) => {
                const isActive = selectedPatientId === patient.id;
                return (
                  <button
                    key={patient.id}
                    onClick={() => setSelectedPatientId(patient.id)}
                    className={`flex flex-col items-start text-left p-3.5 rounded-2xl border transition-all cursor-pointer relative overflow-hidden ${
                      isActive
                        ? "bg-slate-900 border-slate-900 text-white shadow-md ring-2 ring-slate-800 ring-offset-2"
                        : "bg-slate-50 hover:bg-slate-100 border-slate-250 text-slate-700"
                    }`}
                  >
                    <div className="flex items-center justify-between w-full gap-2">
                      <span className={`w-2.5 h-2.5 rounded-full ${
                        patient.dangerLevel === "Critical" ? "bg-red-500 animate-pulse" :
                        patient.dangerLevel === "High" ? "bg-amber-500 animate-pulse" : "bg-emerald-500"
                      }`} />
                      <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${
                        isActive 
                          ? "bg-white/10 text-white" 
                          : patient.dangerLevel === "Critical" ? "bg-red-50 text-red-700 font-semibold" :
                            patient.dangerLevel === "High" ? "bg-amber-50 text-amber-700 font-semibold" : "bg-emerald-50 text-emerald-700 font-semibold"
                      }`}>
                        {patient.dangerLevel}
                      </span>
                    </div>

                    <h4 className="text-sm font-bold font-display mt-2 tracking-tight truncate w-full">
                      {patient.name}
                    </h4>
                    <p className={`text-[10px] mt-0.5 truncate w-full ${isActive ? "text-slate-300" : "text-slate-500"}`}>
                      Age {patient.age} • {patient.id === "robert" || patient.id === "david" ? "Diabetes" : patient.id === "james" ? "Heart Fail." : "Hyperten."}
                    </p>
                  </button>
                );
              })}
            </div>

            {/* Highlighted Patient Clinical Record */}
            <div className="bg-slate-50 border border-slate-200/60 rounded-2xl p-4.5 grid grid-cols-1 lg:grid-cols-12 gap-5">
              {/* Profile Details */}
              <div className="lg:col-span-7 flex flex-col justify-between">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[10px] font-bold px-2.5 py-1 rounded-lg bg-teal-50 text-teal-700 border border-teal-100/60 font-mono">
                      CASE FOCUS: {PATIENTS_METADATA[selectedPatientId].conditionType.toUpperCase()}
                    </span>
                    <span className="text-[10px] font-bold px-2.5 py-1 rounded-lg bg-indigo-50 text-indigo-700 border border-indigo-100/60">
                      Adherence Rate: {PATIENTS_METADATA[selectedPatientId].adherenceRate}
                    </span>
                  </div>

                  <h3 className="text-lg font-bold font-display text-slate-950 mt-3 flex items-center gap-2">
                    {PATIENTS_METADATA[selectedPatientId].name}
                    <span className="text-xs font-normal text-slate-500 font-mono">(Age {PATIENTS_METADATA[selectedPatientId].age})</span>
                  </h3>

                  <div className="grid grid-cols-2 gap-4 mt-3">
                    <div>
                      <h5 className="text-[9px] font-bold text-slate-400 tracking-wider">PRIMARY DIAGNOSES</h5>
                      <ul className="mt-1 space-y-0.5">
                        {PATIENTS_METADATA[selectedPatientId].diagnoses.map((diag, i) => (
                          <li key={i} className="text-xs text-slate-700 font-medium flex items-center gap-1.5">
                            <span className="w-1 h-1 rounded-full bg-slate-500"></span>
                            {diag}
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <h5 className="text-[9px] font-bold text-slate-400 tracking-wider">THERAPY PROTOCOLS</h5>
                      <ul className="mt-1 space-y-0.5">
                        {PATIENTS_METADATA[selectedPatientId].activeMeds.map((med, i) => (
                          <li key={i} className="text-xs text-slate-700 font-medium flex items-center gap-1.5">
                            <span className="w-1.5 h-1.5 rounded-full bg-teal-500"></span>
                            {med}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="mt-3.5 border-t border-slate-200/65 pt-3">
                    <h5 className="text-[9px] font-bold text-slate-400 tracking-wider">CLINICAL TRIAGE OUTCOME DESCRIPTION</h5>
                    <p className="text-xs text-slate-600 mt-1 lines-height-relaxed font-normal">
                      {PATIENTS_METADATA[selectedPatientId].clinicalRationals}
                    </p>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-200/60 flex flex-col sm:flex-row items-center justify-between gap-3 bg-white/70 p-2.5 rounded-xl">
                  <div className="text-left">
                    <p className="text-[9px] font-bold text-slate-400 tracking-wider">TELE-CALL CONTACT VALUE</p>
                    <p className="text-xs font-bold font-mono text-slate-800">{PATIENTS_METADATA[selectedPatientId].phone}</p>
                  </div>
                  <div className="flex gap-2 w-full sm:w-auto">
                    <button
                      onClick={() => {
                        const targetPhone = PATIENTS_METADATA[selectedPatientId].phone;
                        const newId = `sh_${Date.now()}`;
                        setScheduledCalls((prev) => [
                          ...prev,
                          {
                            id: newId,
                            phone: targetPhone,
                            time: "08:30 AM",
                            status: "called",
                            timestamp: new Date().toLocaleDateString(),
                          },
                        ]);
                        triggerAutomatedCallAlert(targetPhone);
                      }}
                      className="flex-1 sm:flex-initial bg-slate-950 hover:bg-slate-850 text-white text-xs font-semibold px-3 py-2 rounded-xl flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                    >
                      <PhoneCall className="h-3.5 w-3.5 text-emerald-400" />
                      Dispatch Call Outbound
                    </button>
                    <button
                      onClick={async () => {
                        setIsPhoneModeActive(false);
                        await startVoiceSession();
                      }}
                      className="flex-1 sm:flex-initial bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold px-3 py-2 rounded-xl flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                    >
                      <Mic className="h-3.5 w-3.5" />
                      Browser Audio Test
                    </button>
                  </div>
                </div>
              </div>

              {/* Dynamic Clinic Telemetry Chart */}
              <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-3.5 flex flex-col justify-between shadow-xs">
                <div>
                  <h4 className="text-xs font-bold text-slate-400 tracking-wider flex items-center gap-1.5">
                    <TrendingUp className="h-4 w-4 text-indigo-500" />
                    CLINICAL METRIC TRAJECTORY (14-DAY RANGE)
                  </h4>
                  <p className="text-[10px] text-slate-400 mt-0.5">Custom telemetry analysis of target medical indices</p>
                </div>

                <div className="h-28 my-3.5 relative flex items-center justify-center bg-slate-50 rounded-xl overflow-hidden border border-slate-100">
                  {/* ROBERT CHEN CHART (T2D Blood Sugar) */}
                  {selectedPatientId === "robert" && (
                    <div className="w-full h-full p-2.5 flex flex-col justify-between">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="font-semibold text-slate-600">Blood Glucose Average: <strong className="text-emerald-600">112 mg/dL</strong></span>
                        <span className="text-[9px] bg-emerald-50 text-emerald-700 px-1.5 py-0.5 rounded font-bold uppercase">Controlled</span>
                      </div>
                      <div className="flex items-end justify-between h-14 px-1 mt-1 gap-1.5">
                        {[158, 145, 138, 125, 115, 112].map((val, idx) => (
                          <div key={idx} className="flex-1 flex flex-col items-center gap-1 h-full justify-end">
                            <span className="text-[8px] font-mono font-bold text-slate-500">{val}</span>
                            <div 
                              className={`w-full rounded-t-sm transition-all duration-500 ${idx === 5 ? "bg-emerald-500" : "bg-sky-400"}`}
                              style={{ height: `${(val / 165) * 100}%` }}
                            />
                            <span className="text-[7px] font-mono text-slate-450">D{1 + idx*2.5}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* MARIA GONZALEZ CHART (HTN BP Spike) */}
                  {selectedPatientId === "maria" && (
                    <div className="w-full h-full p-2.5 flex flex-col justify-between">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="font-semibold text-slate-600">Pre-Crisis Blood Pressure: <strong className="text-red-650 font-bold">162/98 mmHg</strong></span>
                        <span className="text-[9px] bg-red-50 text-red-705 px-1.5 py-0.5 rounded font-bold animate-pulse uppercase">Critical Risk</span>
                      </div>
                      <div className="flex items-end justify-between h-14 px-1 mt-1 gap-1.5">
                        {["140/85", "144/90", "138/88", "148/92", "162/98"].map((bp, idx) => {
                          const sys = Number(bp.split("/")[0]);
                          return (
                            <div key={idx} className="flex-1 flex flex-col items-center gap-1 h-full justify-end">
                              <span className="text-[8px] font-mono font-bold text-slate-500">{bp}</span>
                              <div 
                                className={`w-full rounded-t-sm transition-all duration-500 ${idx === 4 ? "bg-red-500" : "bg-amber-400"}`}
                                style={{ height: `${(sys / 175) * 100}%` }}
                              />
                              <span className="text-[7px] font-mono text-slate-450">D{idx*3}</span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* JAMES WILSON CHART (Heart Failure weight spike) */}
                  {selectedPatientId === "james" && (
                    <div className="w-full h-full p-2.5 flex flex-col justify-between">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="font-semibold text-slate-600">Daily Scale Weight Gain: <strong className="text-amber-600">174 lbs Max</strong></span>
                        <span className="text-[9px] bg-amber-50 text-amber-705 px-1.5 py-0.5 rounded font-bold animate-pulse uppercase">Fluid Flagged</span>
                      </div>
                      <div className="flex items-end justify-between h-14 px-1 mt-1 gap-1.5">
                        {[168, 170, 172, 174, 172, 170].map((w, idx) => (
                          <div key={idx} className="flex-1 flex flex-col items-center gap-1 h-full justify-end">
                            <span className="text-[8px] font-mono font-bold text-slate-500">{w}</span>
                            <div 
                              className={`w-full rounded-t-sm transition-all duration-500 ${idx === 3 ? "bg-red-500" : "bg-indigo-400"}`}
                              style={{ height: `${((w - 160) / 18) * 100}%` }}
                            />
                            <span className="text-[7px] font-mono text-slate-450">D{idx*2}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* PATRICIA LEE CHART (Cognitive indicator screen) */}
                  {selectedPatientId === "patricia" && (
                    <div className="w-full h-full p-2.5 flex flex-col justify-between">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="font-semibold text-slate-600">Delay / Word-Pause Metric Index: <strong className="text-purple-600">Scale 8/10</strong></span>
                        <span className="text-[9px] bg-indigo-50 text-indigo-705 px-1.5 py-0.5 rounded font-bold uppercase">MCI Flag</span>
                      </div>
                      <div className="flex items-end justify-between h-14 px-1 mt-1 gap-1.5">
                        {[3, 5, 6, 8].map((score, idx) => (
                          <div key={idx} className="flex-1 flex flex-col items-center gap-1 h-full justify-end">
                            <span className="text-[8px] font-mono font-bold text-slate-500">Idx {score}</span>
                            <div 
                              className={`w-full rounded-t-sm transition-all duration-500 ${idx === 3 ? "bg-indigo-600" : "bg-indigo-300"}`}
                              style={{ height: `${(score / 9) * 100}%` }}
                            />
                            <span className="text-[7px] font-mono text-slate-450">Triage {1 + idx}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* DAVID MARTINEZ CHART (T1D Optimization, Time In Range %) */}
                  {selectedPatientId === "david" && (
                    <div className="w-full h-full p-2.5 flex flex-col justify-between">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="font-semibold text-slate-600">Continuous CGM Time-In-Range: <strong className="text-teal-600">92% Peak</strong></span>
                        <span className="text-[9px] bg-sky-50 text-sky-705 px-1.5 py-0.5 rounded font-bold uppercase font-mono">Sport link</span>
                      </div>
                      <div className="flex items-end justify-between h-14 px-1 mt-1 gap-1.5">
                        {[78, 84, 85, 89, 92].map((tir, idx) => (
                          <div key={idx} className="flex-1 flex flex-col items-center gap-1 h-full justify-end">
                            <span className="text-[8px] font-mono font-bold text-slate-500">{tir}%</span>
                            <div 
                              className="w-full rounded-t-sm transition-all duration-500 bg-sky-500"
                              style={{ height: `${(tir / 100) * 100}%` }}
                            />
                            <span className="text-[7px] font-mono text-slate-450">D{idx*3}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between text-[10px] text-slate-500 bg-slate-50 p-2 rounded-xl">
                  {selectedPatientId === "david" && <span className="flex items-center gap-1"><Dumbbell className="h-3 w-3 text-sky-550" /> Sports basal reduction (15% adaptive) configured</span>}
                  {selectedPatientId === "james" && <span className="flex items-center gap-1"><AlertTriangle className="h-3 w-3 text-red-500 animate-pulse" /> Fluid threshold alert bound configured: 174 lbs</span>}
                  {selectedPatientId === "maria" && <span className="flex items-center gap-1"><AlertTriangle className="h-3 w-3 text-red-500 animate-pulse" /> Outpatient nurse dispatcher line on standby</span>}
                  {selectedPatientId === "robert" && <span className="flex items-center gap-1"><Check className="h-3 w-3 text-emerald-500" /> Walk completion rewards algorithm tracking</span>}
                  {selectedPatientId === "patricia" && <span className="flex items-center gap-1"><Brain className="h-3 w-3 text-indigo-500" /> Speech slowness triggers caregiver alert briefs</span>}
                  
                  <span className="font-mono text-[8px] text-slate-400">Ver. 2.10</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* --- SYSTEM NOTIFICATIONS & KEY SETUP WARNINGS --- */}
        {!serverKeyChecked && (
          <div className="mb-6 bg-amber-50 border border-amber-200 rounded-2xl p-5 shadow-sm transition-all text-amber-900" id="api_warning_card">
            <div className="flex items-start gap-4">
              <div className="bg-amber-100 text-amber-700 p-2.5 rounded-full flex items-center justify-center">
                <AlertCircle className="h-6 w-6" />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-base font-display text-amber-990 tracking-tight">VIP System Diagnostics: AssemblyAI Key Needed</h3>
                <p className="text-sm text-amber-800 mt-1 line-height-relaxed">
                  The Voice Agent token manager could not authenticate because the <strong>ASSEMBLYAI_API_KEY</strong> environment variable is not set or using default sample values on your server container.
                </p>
                <div className="mt-3.5 flex flex-col gap-2.5 text-xs text-amber-800">
                  <div className="flex items-center gap-2">
                    <span className="w-5 h-5 rounded-full bg-amber-200 text-amber-800 flex items-center justify-center font-bold">1</span>
                    Retrieve your key from the <a href="https://www.assemblyai.com/dashboard/api-keys" target="_blank" rel="noopener noreferrer" className="underline font-bold hover:text-amber-950">AssemblyAI Dashboard</a>.
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-5 h-5 rounded-full bg-amber-200 text-amber-800 flex items-center justify-center font-bold">2</span>
                    Open the <strong className="font-semibold">Secrets Panel</strong> in Google AI Studio or edit <strong className="font-mono bg-amber-100 px-1 rounded">.env</strong> in your workspace to supply your key.
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-5 h-5 rounded-full bg-amber-200 text-amber-800 flex items-center justify-center font-bold">3</span>
                    Restart your Node Dev Server or redeploy.
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* --- BENTO-GRID DASHBOARD STATS OVERVIEWS --- */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6" id="bento_metrics_grid">
          {/* Metrics Card 1: Today's Status */}
          <div className="bg-white border border-slate-200 rounded-3xl p-5 flex items-center gap-4.5 shadow-xs">
            <div className={`p-4 rounded-2xl ${isAlreadyCheckedInToday() ? "bg-emerald-50 text-emerald-600" : "bg-amber-50 text-amber-600"}`}>
              <CheckCircle2 className="h-6 w-6" />
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-400 tracking-wider">TODAY'S TASK</p>
              <h4 className="text-lg font-bold font-display text-slate-900 mt-1">
                {isAlreadyCheckedInToday() ? "Daily Check-in Completed" : "Check-in Outstanding"}
              </h4>
              <p className={`text-xs font-medium mt-1.5 flex items-center gap-1 ${isAlreadyCheckedInToday() ? "text-emerald-600" : "text-amber-600"}`}>
                <span className={`w-1.5 h-1.5 rounded-full ${isAlreadyCheckedInToday() ? "bg-emerald-500" : "bg-amber-500 animate-pulse"}`}></span>
                {isAlreadyCheckedInToday() ? "No further action needed" : "Please check-in below"}
              </p>
            </div>
          </div>

          {/* Metrics Card 2: Medical Compliance Rate */}
          <div className="bg-white border border-slate-200 rounded-3xl p-5 flex items-center gap-4.5 shadow-xs">
            <div className="bg-blue-50 text-blue-600 p-4 rounded-2xl">
              <Pill className="h-6 w-6" />
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-400 tracking-wider">MED ADVOCACY</p>
              <h4 className="text-lg font-bold font-display text-slate-900 mt-1">{getComplianceRate()}% Adherence</h4>
              <p className="text-xs text-slate-500 font-medium mt-1.5">
                Calculated over critical historical logs
              </p>
            </div>
          </div>

          {/* Metrics Card 3: Symptoms Reported */}
          <div className="bg-white border border-slate-200 rounded-3xl p-5 flex items-center gap-4.5 shadow-xs">
            <div className="bg-red-50 text-red-600 p-4 rounded-2xl">
              <Heart className="h-6 w-6" />
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-400 tracking-wider">CLINICAL OBSERVATIONS</p>
              <h4 className="text-lg font-bold font-display text-slate-900 mt-1">
                {getRecentSymptomsCount()} Alerts Logged
              </h4>
              <p className="text-xs text-slate-500 font-medium mt-1.5">
                Past 3 active check-in cycles
              </p>
            </div>
          </div>

          {/* Metrics Card 4: Care Engagement */}
          <div className="bg-white border border-slate-200 rounded-3xl p-5 flex items-center gap-4.5 shadow-xs">
            <div className="bg-purple-50 text-purple-600 p-4 rounded-2xl">
              <ActivitySquare className="h-6 w-6" />
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-400 tracking-wider">PROGRAM PROGRESS</p>
              <h4 className="text-lg font-bold font-display text-slate-900 mt-1">High-Level Care</h4>
              <p className="text-xs text-slate-500 font-medium mt-1.5">
                Voice Agent virtual triage active
              </p>
            </div>
          </div>
        </div>

        {/* --- DUAL PANEL SPLIT PORTAL --- */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start" id="main_panels_grid">
          
          {/* === RIGHT PANEL: FRONT/CENTER NURSE IVY ASSISTANT STATION (7/12 cols) === */}
          <section className="lg:col-span-7 flex flex-col gap-6" id="nurse_ivy_station">
            <div className="bg-white border border-slate-200 rounded-3xl overflow-hidden shadow-xs flex flex-col min-h-[560px]">
              {/* Voice Agent Station Header */}
              <div className="bg-teal-900 text-white px-5 py-4 border-b border-teal-800 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="bg-teal-800 px-3 py-3 rounded-2xl flex items-center justify-center relative">
                    <Bot className="h-6 w-6 text-teal-300" />
                    {status !== "idle" && (
                      <span className={`absolute -top-1 -right-1 w-3.5 h-3.5 rounded-full border-2 border-teal-900 ${
                        status === "speaking" ? "bg-emerald-500 animate-ping" : 
                        status === "listening" ? "bg-amber-500 animate-ping" :
                        status === "connecting" ? "bg-blue-400" : "bg-emerald-500"
                      }`} />
                    )}
                  </div>
                  <div>
                    <h3 className="font-bold text-base font-display text-white tracking-wide">Nurse Ivy</h3>
                    <p className="text-xs text-teal-300 font-medium tracking-wide">
                      {status === "idle" && "AI Care Assistant Offline"}
                      {status === "fetching_token" && "Confirming Credentials..."}
                      {status === "connecting" && "Dialing secure server..."}
                      {status === "ready" && "Connected & Ready to speak"}
                      {status === "speaking" && "Nurse Ivy is speaking..."}
                      {status === "listening" && "Microphone active — Listening..."}
                      {status === "completed" && "Logs synchronized successfully"}
                      {status === "error" && "Connection error reported"}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button 
                    onClick={toggleMute}
                    disabled={status === "idle"}
                    className={`p-2 rounded-xl border border-teal-800 hover:bg-teal-850 text-white transition-all cursor-pointer ${isMuted ? "bg-red-500 border-red-500 hover:bg-red-600" : ""}`}
                    title={isMuted ? "Unmute Voice" : "Mute Voice"}
                  >
                    {isMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                  </button>
                  {status !== "idle" && (
                    <button 
                      onClick={stopVoiceSession}
                      className="bg-red-500/10 hover:bg-red-500 text-red-100 hover:text-white px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1 border border-red-500/30 hover:border-red-500 transition-all cursor-pointer"
                    >
                      <PhoneOff className="h-4 w-4" />
                      End Call
                    </button>
                  )}
                </div>
              </div>

              {/* Chat Feed / Static Consult Panel */}
              <div className="flex-1 p-5 overflow-y-auto max-h-[400px] min-h-[320px] bg-sky-50/15 flex flex-col gap-4">
                {status === "idle" ? (
                  <div className="h-full flex flex-col items-center justify-center text-center p-6 my-auto select-none">
                    <div className="bg-sky-50 text-sky-600 p-5 rounded-full mb-4 flex items-center justify-center border border-sky-100">
                      <Mic className="h-8 w-8 text-teal-500" />
                    </div>
                    <h3 className="font-bold text-lg text-slate-800 font-display tracking-tight">Interactive Daily Health Check-in</h3>
                    <p className="text-sm text-slate-500 mt-2 max-w-md line-relaxed leading-normal">
                      Connect directly with Virtual Nurse Ivy to log your check-in through conversational voice. She will record your daily levels, meds compliance, and clinical vitals within seconds.
                    </p>
                    <div className="mt-6 flex flex-col xs:flex-row gap-3">
                      <button
                        onClick={startVoiceSession}
                        className="bg-teal-600 hover:bg-teal-700 text-white font-semibold text-sm px-6 py-3 rounded-2xl shadow-sm hover:shadow-md hover:-translate-y-0.5 flex items-center justify-center gap-2 transition-all cursor-pointer font-display"
                      >
                        <Phone className="h-4 w-4" />
                        Start Automated Check-in
                      </button>
                      <button
                        onClick={() => setShowManualForm(true)}
                        className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-sm px-5 py-3 rounded-2xl hover:text-slate-900 flex items-center justify-center gap-2 transition-all cursor-pointer"
                      >
                        <Plus className="h-4 w-4 text-slate-500" />
                        Or Log Manually
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col gap-4">
                    {messages.map((msg) => (
                      <div
                        key={msg.id}
                        className={`flex flex-col max-w-[85%] ${
                          msg.sender === "patient" ? "self-end items-end" : 
                          msg.sender === "agent" ? "self-start items-start" : "self-center text-center w-full"
                        }`}
                      >
                        {/* Sender Label */}
                        <span className="text-[10px] text-slate-400 font-bold mb-1 tracking-wider uppercase flex items-center gap-1 font-mono">
                          {msg.sender === "agent" && <Bot className="h-3.5 w-3.5 text-teal-600" />}
                          {msg.sender === "patient" && <User className="h-3.5 w-3.5 text-slate-500" />}
                          {msg.sender === "agent" ? "Nurse Ivy" : msg.sender === "patient" ? "You" : "SYSTEM GATEWAY"}
                        </span>
                        
                        {/* Message Bubble */}
                        <div
                          className={`p-3.5 rounded-2xl text-sm leading-relaxed ${
                            msg.sender === "patient" 
                              ? "bg-slate-800 text-white rounded-tr-none shadow-xs" 
                              : msg.sender === "agent"
                              ? "bg-white border border-slate-200 text-slate-800 rounded-tl-none shadow-2xs"
                              : "bg-teal-500/5 text-teal-800 border border-teal-500/10 rounded-xl text-xs flex justify-center text-center py-2"
                          }`}
                        >
                          {msg.text}
                        </div>
                        <span className="text-[9px] text-slate-400 mt-1 font-semibold">{msg.timestamp}</span>
                      </div>
                    ))}
                    <div ref={chatEndRef} />
                  </div>
                )}
              </div>

              {/* Live Waveform Visualization & Quick Info Status footer */}
              {status !== "idle" && (
                <div className="border-t border-slate-100 bg-slate-50 px-5 py-4 flex flex-col md:flex-row items-center justify-between gap-4">
                  {/* Waveform indicator */}
                  <div className="flex items-center gap-2.5">
                    <span className={`w-2.5 h-2.5 rounded-full ${
                      status === "speaking" ? "bg-emerald-500 animate-pulse" : 
                      status === "listening" ? "bg-amber-500 animate-pulse pulse-listening" : "bg-teal-500"
                    }`} />
                    <span className="text-xs font-mono font-semibold tracking-wider text-slate-500">
                      {status === "connecting" && "PREPARING ENCRYPTION GATEWAYS"}
                      {status === "listening" && "MICROPHONE ACTIVE — SPEAK CORDIALLY"}
                      {status === "speaking" && "NURSE IVY IS COMMUNICATING..."}
                      {status === "ready" && "NURSE IS LISTENING FOR RESPONSES"}
                    </span>
                  </div>

                  {/* HTML Animated Web Waveform */}
                  {(status === "speaking" || status === "listening") ? (
                    <div className="flex items-end gap-1 px-3 h-6">
                      <div className={`w-1 h-3 bg-teal-500 rounded-full animate-wave-1`}></div>
                      <div className={`w-1 h-5 bg-teal-600 rounded-full animate-wave-2`}></div>
                      <div className={`w-1 h-2 bg-teal-500 rounded-full animate-wave-3`}></div>
                      <div className={`w-1 h-6 bg-teal-600 rounded-full animate-wave-4`}></div>
                      <div className={`w-1 h-4 bg-teal-500 rounded-full animate-wave-5`}></div>
                    </div>
                  ) : (
                    <div className="flex items-end gap-1 px-3 h-6 opacity-30 select-none">
                      <div className="w-1 h-2 bg-slate-400 rounded-full"></div>
                      <div className="w-1 h-2 bg-slate-400 rounded-full"></div>
                      <div className="w-1 h-2 bg-slate-400 rounded-full"></div>
                      <div className="w-1 h-2 bg-slate-400 rounded-full"></div>
                      <div className="w-1 h-2 bg-slate-400 rounded-full"></div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* --- LIVE EXTRACTED PARAMETERS DRAWER (Appends when Nurse captures variables) --- */}
            <AnimatePresence>
              {liveExtractedData && (
                <motion.div
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 15 }}
                  className="bg-white border border-slate-200 rounded-3xl p-5 shadow-xs flex flex-col gap-4"
                  id="clinical_extracted_panel"
                >
                  <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                    <h4 className="font-bold text-sm tracking-wide text-slate-800 font-display flex items-center gap-2">
                      <Clock className="h-4 w-4 text-teal-600" />
                      Live Extracted Medical Parameters
                    </h4>
                    {checkInLoggedSuccess ? (
                      <span className="bg-emerald-50 text-emerald-700 text-[10px] font-bold px-2.5 py-1 rounded-full border border-emerald-200 flex items-center gap-1">
                        <Check className="h-3 w-3" />
                        SYNCHRONIZED WITH SECURE SERVER
                      </span>
                    ) : (
                      <span className="bg-amber-50 text-amber-700 text-[10px] font-bold px-2.5 py-1 rounded-full border border-amber-200 flex items-center gap-1">
                        <Loader2 className="h-3 w-3 animate-spin text-amber-600" />
                        ANALYZING HEALTH CONSTRUCTS...
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                    {/* Item 1: Condition */}
                    <div className="bg-slate-50 border border-slate-100 p-3 rounded-2xl">
                      <span className="text-[10px] text-slate-400 font-semibold block uppercase">GENERAL WELLNESS Logged</span>
                      <strong className="text-slate-800 font-bold block mt-1 font-display text-sm">
                        {liveExtractedData.generalCondition || "Pending..."}
                      </strong>
                    </div>

                    {/* Item 2: Med compliance */}
                    <div className="bg-slate-50 border border-slate-100 p-3 rounded-2xl">
                      <span className="text-[10px] text-slate-400 font-semibold block uppercase font-mono">PRESCRIPTIONS Logged</span>
                      <strong className={`font-bold block mt-1 font-display text-sm ${liveExtractedData.medicationsTaken ? "text-emerald-600" : "text-amber-600"}`}>
                        {liveExtractedData.medicationsTaken === undefined ? "Pending..." : liveExtractedData.medicationsTaken ? "✓ Full Med Compliance" : "✗ Meds Missed/Pending"}
                      </strong>
                    </div>

                    {/* Item 3: Pain scale */}
                    <div className="bg-slate-50 border border-slate-100 p-3 rounded-2xl">
                      <span className="text-[10px] text-slate-400 font-semibold block uppercase">PAIN INDEX LEVEL</span>
                      <strong className="text-slate-800 font-bold block mt-1 font-display text-sm">
                        {liveExtractedData.painLevel !== undefined && liveExtractedData.painLevel !== null ? `${liveExtractedData.painLevel} / 10` : "No complaints"}
                      </strong>
                    </div>

                    {/* Item 4: Glucose */}
                    {liveExtractedData.glucose !== undefined && liveExtractedData.glucose !== null && (
                      <div className="bg-sky-50 border border-sky-100 p-3 rounded-2xl col-span-1 sm:col-span-1 animate-fade-in animate-duration-300">
                        <span className="text-[10px] text-sky-600 font-bold block uppercase font-mono">EXTRACTED GLUCOSE</span>
                        <strong className="text-sky-900 font-bold block mt-1 font-display text-sm">
                          {liveExtractedData.glucose} mg/dL
                        </strong>
                      </div>
                    )}

                    {/* Item 5: Blood Pressure */}
                    {liveExtractedData.bloodPressure !== undefined && liveExtractedData.bloodPressure !== null && (
                      <div className="bg-red-50 border border-red-100 p-3 rounded-2xl col-span-1 sm:col-span-1 animate-fade-in animate-duration-300">
                        <span className="text-[10px] text-red-650 font-bold block uppercase font-mono">EXTRACTED BLOOD PRESSURE</span>
                        <strong className="text-red-900 font-bold block mt-1 font-display text-sm">
                          {liveExtractedData.bloodPressure} mmHg
                        </strong>
                      </div>
                    )}

                    {/* Item 6: Weight */}
                    {liveExtractedData.weight !== undefined && liveExtractedData.weight !== null && (
                      <div className="bg-indigo-50 border border-indigo-150 p-3 rounded-2xl col-span-1 sm:col-span-1 animate-fade-in animate-duration-300">
                        <span className="text-[10px] text-indigo-600 font-bold block uppercase font-mono">EXTRACTED SCALE WEIGHT</span>
                        <strong className="text-indigo-900 font-bold block mt-1 font-display text-sm">
                          {liveExtractedData.weight} lbs
                        </strong>
                      </div>
                    )}

                    {/* Item 7: Cognitive Score */}
                    {liveExtractedData.cognitiveScore !== undefined && liveExtractedData.cognitiveScore !== null && (
                      <div className="bg-purple-50 border border-purple-100 p-3 rounded-2xl col-span-1 sm:col-span-1 animate-fade-in animate-duration-300">
                        <span className="text-[10px] text-purple-600 font-bold block uppercase font-mono">EXTRACTED COGNITIVE INDEX</span>
                        <strong className="text-purple-900 font-bold block mt-1 font-display text-sm">
                          Index {liveExtractedData.cognitiveScore} / 10
                        </strong>
                      </div>
                    )}

                    {/* Item 8: Time In Range */}
                    {liveExtractedData.timeInRange !== undefined && liveExtractedData.timeInRange !== null && (
                      <div className="bg-teal-50 border border-teal-100 p-3 rounded-2xl col-span-1 sm:col-span-1 animate-fade-in animate-duration-300">
                        <span className="text-[10px] text-teal-650 font-bold block uppercase font-mono">TIME IN GLUCOSE RANGE</span>
                        <strong className="text-teal-950 font-bold block mt-1 font-display text-sm">
                          {liveExtractedData.timeInRange}% TIR
                        </strong>
                      </div>
                    )}
                  </div>

                  {liveExtractedData.symptoms && liveExtractedData.symptoms.length > 0 && (
                    <div className="text-xs">
                      <span className="text-[10px] text-slate-400 font-semibold block uppercase">Extracted Registered Symptoms</span>
                      <div className="flex flex-wrap gap-1.5 mt-1.5">
                        {liveExtractedData.symptoms.map((sym, index) => (
                          <span key={index} className="bg-red-50 text-red-700 font-medium px-2.5 py-0.5 rounded-full border border-red-100 uppercase text-[9px] tracking-wider">
                            {sym}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {liveExtractedData.notes && (
                    <div className="text-xs bg-slate-50 border border-slate-100 p-3.5 rounded-2xl">
                      <span className="text-[10px] text-slate-400 font-semibold block uppercase">Nurse Log Transcript Notes</span>
                      <p className="text-slate-600 mt-1 italic leading-relaxed">
                        "{liveExtractedData.notes}"
                      </p>
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </section>

          {/* === LEFT PANEL: PAST CHECK-INS HISTORY CHECKS (5/12 cols) === */}
          <section className="lg:col-span-5 flex flex-col gap-6" id="dashboard_history_station">
            
            {/* === AUTOMATED OUTBOUND CARE CALL SCHEDULER === */}
            <div className="bg-white border border-slate-200 rounded-3xl p-5 shadow-xs flex flex-col gap-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h3 className="font-bold text-base text-slate-900 font-display tracking-tight flex items-center gap-1.5 font-sans">
                  <PhoneCall className="h-5 w-5 text-teal-600" />
                  Outbound Telecare Dialer Center
                </h3>
                <span className="bg-teal-50 text-teal-700 font-bold text-[10px] px-2 py-0.5 rounded-full border border-teal-100 uppercase tracking-widest font-mono">
                  AUTOMATED
                </span>
              </div>

              <p className="text-xs text-slate-500 leading-normal">
                Configure automated physical monitoring triggers. Generating a clinical care schedule dispatches digital outbound telemetry alerts directly to the patient's phone.
              </p>

              <div className="flex flex-col gap-3">
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">Patient Phone Number</label>
                  <input 
                    type="text"
                    value={patientPhone}
                    onChange={(e) => setPatientPhone(e.target.value)}
                    placeholder="e.g. +1 (555) 304-4890"
                    className="mt-1 w-full border border-slate-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-teal-500 focus:ring-1 focus:ring-teal-500 font-mono bg-white text-slate-800"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">Daily Call Timing</label>
                    <input 
                      type="text"
                      value={scheduledTime}
                      onChange={(e) => setScheduledTime(e.target.value)}
                      placeholder="e.g. 08:30 AM"
                      className="mt-1 w-full border border-slate-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-teal-500 focus:ring-1 focus:ring-teal-500 bg-white text-slate-800"
                    />
                  </div>

                  <div className="flex flex-col justify-end">
                    <button
                      type="button"
                      onClick={() => {
                        const newId = `sh_${Date.now()}`;
                        setScheduledCalls(prev => [
                          ...prev,
                          {
                            id: newId,
                            phone: patientPhone,
                            time: scheduledTime,
                            status: "scheduled",
                            timestamp: new Date().toLocaleDateString()
                          }
                        ]);
                        
                        // If auto call on trigger is enabled, run dialer alert immediately
                        if (autoCallOnTrigger) {
                          triggerAutomatedCallAlert(patientPhone);
                        }
                      }}
                      className="w-full text-white bg-teal-600 hover:bg-teal-700 font-semibold font-display text-xs py-2 rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1 h-[34px] shadow-xs"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      Save & Dial
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between bg-slate-50 border border-slate-100 px-3 py-2 rounded-xl text-xs">
                  <div className="flex items-center gap-2">
                    <Radio className="h-3.5 w-3.5 text-teal-600 animate-pulse" />
                    <span className="font-semibold text-slate-650">Simulate call ring on creation</span>
                  </div>
                  <input 
                    type="checkbox"
                    checked={autoCallOnTrigger}
                    onChange={(e) => setAutoCallOnTrigger(e.target.checked)}
                    className="h-4 w-4 border border-slate-200 rounded focus:ring-teal-500 text-teal-600 cursor-pointer"
                  />
                </div>
              </div>

              {/* Scheduled Queued Check-ins list */}
              <div className="mt-2.5">
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block mb-1.5">Scheduled Call Queues</span>
                <div className="flex flex-col gap-1.5 max-h-[140px] overflow-y-auto">
                  {scheduledCalls.map((sc) => (
                    <div key={sc.id} className="bg-slate-50 border border-slate-150 p-2.5 rounded-xl flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2">
                        <Bell className="h-3.5 w-3.5 text-teal-600" />
                        <div>
                          <p className="font-bold text-slate-800 font-mono text-[11px]">{sc.phone}</p>
                          <p className="text-[10px] text-slate-400">Repeats daily at {sc.time}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span className="bg-emerald-50 text-emerald-700 text-[9px] font-bold px-2 py-0.5 rounded-full border border-emerald-100">
                          Active Ready
                        </span>
                        <button
                          onClick={() => triggerAutomatedCallAlert(sc.phone)}
                          className="bg-white hover:bg-teal-50 border border-slate-200 text-teal-600 hover:text-teal-700 p-1 rounded-lg cursor-pointer transition-colors"
                          title="Trigger Outbound Call Now"
                        >
                          <PhoneCall className="h-3 w-3" />
                        </button>
                        <button
                          onClick={() => setScheduledCalls(prev => prev.filter(p => p.id !== sc.id))}
                          className="text-slate-350 hover:text-red-500 p-1 rounded-lg cursor-pointer transition-colors"
                          title="Remove Schedule"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Call Simulation History logs */}
              <div className="mt-2 text-xs border-t border-slate-100 pt-3">
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block mb-1.5">Simulation Outbound Telephony Logs</span>
                <div className="flex flex-col gap-1.5 max-h-[160px] overflow-y-auto">
                  {phoneCallLogs.length === 0 ? (
                    <p className="text-[10px] text-slate-400 italic text-center py-2">No audio telemetry logs yet.</p>
                  ) : (
                    phoneCallLogs.map((log) => (
                      <div key={log.id} className="bg-slate-50 border border-slate-100 p-2.5 rounded-xl flex items-center justify-between text-[11px]">
                        <div>
                          <div className="flex items-center gap-1">
                            <span className="font-bold text-slate-750 font-mono text-[10px]">{log.phone}</span>
                            <span className="text-[9px] text-slate-450">• {log.time}</span>
                          </div>
                          <span className="text-[9px] text-slate-400 font-semibold uppercase tracking-wider">Dur: {log.duration}</span>
                        </div>
                        <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full border ${
                          log.status === "Completed Check-in" 
                            ? "bg-emerald-50 text-emerald-700 border-emerald-100" 
                            : log.status === "Declined" 
                            ? "bg-amber-50 text-amber-700 border-amber-100"
                            : "bg-red-50 text-red-700 border-red-100"
                        }`}>
                          {log.status}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>

            {/* MANUAL LOG DIALOG BOX SHEET */}
            {showManualForm && (
              <div className="bg-white border border-slate-200 rounded-3xl p-5 shadow-xs relative">
                <button 
                  onClick={() => setShowManualForm(false)}
                  className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 p-1 rounded-full hover:bg-slate-100 cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
                <h3 className="font-bold text-base font-display text-slate-900 tracking-tight flex items-center gap-1.5">
                  <Plus className="h-5 w-5 text-teal-600" />
                  Manual Check-in Form
                </h3>
                <p className="text-xs text-slate-505 mt-1">If Nurse Ivy is offline or busy, you can manually file your daily logs below.</p>
                
                <form onSubmit={handleManualSubmit} className="mt-4 flex flex-col gap-3.5">
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide">General wellness status</label>
                    <input 
                      type="text" 
                      value={manualCondition}
                      onChange={(e) => setManualCondition(e.target.value)}
                      placeholder="e.g. Good but slight fever" 
                      className="mt-1 w-full border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-teal-500 focus:ring-1 focus:ring-teal-500"
                      required
                    />
                  </div>

                  <div className="flex items-center justify-between bg-slate-50 border border-slate-100 px-3.5 py-2.5 rounded-xl">
                    <span className="text-xs font-bold text-slate-500 uppercase tracking-wide">Took expected medications today?</span>
                    <input 
                      type="checkbox" 
                      checked={manualMeds}
                      onChange={(e) => setManualMeds(e.target.checked)}
                      className="h-5 w-5 border border-slate-200 rounded-xl focus:ring-teal-500 text-teal-600 cursor-pointer"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide">Pain level (1-10)</label>
                      <input 
                        type="number" 
                        min="1" 
                        max="10"
                        value={manualPain}
                        onChange={(e) => setManualPain(e.target.value !== "" ? Number(e.target.value) : "")}
                        placeholder="None, or 1 to 10" 
                        className="mt-1 w-full border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-teal-500 focus:ring-1 focus:ring-teal-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide">Active Symptoms</label>
                      <input 
                        type="text" 
                        value={manualSymptoms}
                        onChange={(e) => setManualSymptoms(e.target.value)}
                        placeholder="comma separated pills" 
                        className="mt-1 w-full border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-teal-500 focus:ring-1 focus:ring-teal-500"
                      />
                    </div>
                  </div>

                   <div className="border-t border-slate-100 pt-3.5 mt-1.5">
                    <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2.5">Biometric Telemetry Indicators (Optional)</span>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-500">Blood Glucose (mg/dL)</label>
                        <input 
                          type="number" 
                          value={manualGlucose}
                          onChange={(e) => setManualGlucose(e.target.value !== "" ? Number(e.target.value) : "")}
                          placeholder="e.g. 112" 
                          className="mt-1 w-full border border-slate-200 rounded-xl px-2.5 py-1.5 text-xs focus:outline-none focus:border-teal-500 focus:ring-1 focus:ring-teal-500 bg-white"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-500">Blood Pressure (mmHg)</label>
                        <input 
                          type="text" 
                          value={manualBP}
                          onChange={(e) => setManualBP(e.target.value)}
                          placeholder="e.g. 120/80" 
                          className="mt-1 w-full border border-slate-200 rounded-xl px-2.5 py-1.5 text-xs focus:outline-none focus:border-teal-500 focus:ring-1 focus:ring-teal-500 bg-white font-mono"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-500">Scale Weight (lbs)</label>
                        <input 
                          type="number" 
                          value={manualWeight}
                          onChange={(e) => setManualWeight(e.target.value !== "" ? Number(e.target.value) : "")}
                          placeholder="e.g. 168.4" 
                          className="mt-1 w-full border border-slate-200 rounded-xl px-2.5 py-1.5 text-xs focus:outline-none focus:border-teal-500 focus:ring-1 focus:ring-teal-500 bg-white"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-500">Cognitive Score (1-10)</label>
                        <input 
                          type="number" 
                          min="1"
                          max="10"
                          value={manualCognitive}
                          onChange={(e) => setManualCognitive(e.target.value !== "" ? Number(e.target.value) : "")}
                          placeholder="1 to 10" 
                          className="mt-1 w-full border border-slate-200 rounded-xl px-2.5 py-1.5 text-xs focus:outline-none focus:border-teal-500 focus:ring-1 focus:ring-teal-500 bg-white"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-500">Time-In-Range (%)</label>
                        <input 
                          type="number" 
                          min="0"
                          max="100"
                          value={manualTimeInRange}
                          onChange={(e) => setManualTimeInRange(e.target.value !== "" ? Number(e.target.value) : "")}
                          placeholder="e.g. 92" 
                          className="mt-1 w-full border border-slate-200 rounded-xl px-2.5 py-1.5 text-xs focus:outline-none focus:border-teal-500 focus:ring-1 focus:ring-teal-500 bg-white"
                        />
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide">Extra logs clinical notes</label>
                    <textarea 
                      rows={2}
                      value={manualNotes}
                      onChange={(e) => setManualNotes(e.target.value)}
                      placeholder="Enter details..." 
                      className="mt-1 w-full border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-teal-500 focus:ring-1 focus:ring-teal-500 text-slate-700 bg-white"
                    />
                  </div>

                  <button 
                    type="submit"
                    className="mt-2 text-white bg-teal-600 hover:bg-teal-700 font-semibold font-display text-sm py-2.5 rounded-xl shadow-xs transition-all cursor-pointer"
                  >
                    Submit Vitals Log
                  </button>
                </form>
              </div>
            )}

            {/* CLINICAL WELLNESS LOGS CHECKLIST */}
            <div className="bg-white border border-slate-200 rounded-3xl p-5 shadow-xs flex flex-col gap-4">
              <div className="flex items-center justify-between border-b border-slate-150 pb-3">
                <h3 className="font-bold text-base text-slate-900 font-display tracking-tight flex items-center gap-1.5">
                  <FileText className="h-5 w-5 text-teal-600" />
                  Past Wellness Logs Database
                </h3>
                <span className="bg-slate-100 text-slate-600 font-bold text-xs px-2.5 py-1 rounded-full font-mono">
                  {checkIns.length} Logs Filed
                </span>
              </div>

              {/* Patient checklist item listings */}
              <div className="flex flex-col gap-4 overflow-y-auto max-h-[500px]">
                {checkIns.length === 0 ? (
                  <div className="text-center p-8 select-none">
                    <Activity className="h-8 w-8 text-slate-300 mx-auto mb-2" />
                    <p className="text-sm font-semibold text-slate-400">No health logs filed yet</p>
                    <p className="text-xs text-slate-400 mt-1">Activate Nurse Ivy or log manually to populate vitals checklists.</p>
                  </div>
                ) : (
                  checkIns.map((item) => (
                    <div 
                      key={item.id} 
                      className="bg-slate-50 hover:bg-slate-100/75 border border-slate-150 rounded-2xl p-4 flex flex-col gap-3 transition-colors shadow-2xs relative group"
                    >
                      {/* Timestamp & compliance badge details */}
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <span className="text-[10px] text-slate-400 font-bold tracking-wide font-mono flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5 text-slate-400" />
                          {new Date(item.timestamp).toLocaleString("en-US", {
                            month: "short",
                            day: "numeric",
                            hour: "numeric",
                            minute: "numeric",
                            hour12: true
                          })}
                        </span>

                        <div className="flex flex-wrap gap-1.5 items-center">
                          {/* Medication indicator */}
                          <span className={`text-[9px] font-bold px-2.5 py-0.5 rounded-full border flex items-center gap-0.5 uppercase tracking-wide font-display ${
                            item.medicationsTaken 
                              ? "bg-emerald-50 text-emerald-700 border-emerald-100" 
                              : "bg-red-50 text-red-700 border-red-100"
                          }`}>
                            <Pill className="h-2.5 w-2.5" />
                            {item.medicationsTaken ? "Meds compliant" : "Meds Missed"}
                          </span>

                          {/* Pain indicator badge */}
                          {item.painLevel !== null && item.painLevel !== undefined && (
                            <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full border ${
                              item.painLevel >= 7 ? "bg-red-50 text-red-700 border-red-100" :
                              item.painLevel >= 4 ? "bg-amber-50 text-amber-700 border-amber-100" :
                              "bg-emerald-50 text-emerald-700 border-emerald-100"
                            }`}>
                              PAIN: {item.painLevel}/10
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Main health parameters details */}
                      <div className="text-xs">
                        <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">REPORTED CONDITION</span>
                        <strong className="text-slate-800 font-bold block mt-0.5 leading-tight tracking-wide font-display text-sm">
                          {item.generalCondition}
                        </strong>
                      </div>

                      {/* Symptoms logs */}
                      {item.symptoms && item.symptoms.length > 0 && item.symptoms[0] !== "none" && (
                        <div className="flex flex-wrap gap-1">
                          {item.symptoms.map((s, idx) => (
                            <span key={idx} className="bg-slate-205 text-slate-650 text-[9px] font-semibold px-2 py-0.5 rounded-full border border-slate-300 uppercase tracking-wider">
                              {s}
                            </span>
                          ))}
                        </div>
                      )}

                      {/* Nurse notes text if available */}
                      {item.notes && (
                        <div className="bg-white/80 border border-slate-100 rounded-xl p-2.5 text-xs text-slate-600 italic">
                          "{item.notes}"
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          </section>

        </div>
      </main>

      {/* --- HIGH-FIDELITY SMARTPHONE VOICE DISPATCH SIMULATOR --- */}
      <AnimatePresence>
        {isPhoneModeActive && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 backdrop-blur-md p-4"
          >
            {/* Smartphone Device Chassis */}
            <motion.div
              initial={{ scale: 0.9, y: 30 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 30 }}
              transition={{ type: "spring", damping: 25, stiffness: 350 }}
              className="relative w-full max-w-[340px] aspect-[9/19] bg-slate-950 rounded-[48px] border-[10px] border-slate-900 shadow-2xl flex flex-col justify-between overflow-hidden text-white font-sans ring-4 ring-teal-500/20"
            >
              {/* Device Dynamic Island Notch */}
              <div className="absolute top-2 left-1/2 -translate-x-1/2 w-32 h-6 bg-black rounded-full flex items-center justify-center z-50 px-3">
                <div className="w-2 h-2 bg-teal-500 rounded-full mr-2 animate-pulse"></div>
                <div className="w-1.5 h-1.5 bg-slate-900 rounded-full ml-auto"></div>
              </div>

              {/* Smartphone Application Screen Canvas */}
              <div className="flex-1 bg-gradient-to-b from-slate-900 via-slate-950 to-slate-900 pt-10 pb-6 px-5 flex flex-col justify-between relative">
                
                {/* Visual Ambient Background Glow */}
                <div className="absolute top-20 left-1/2 -translate-x-1/2 w-44 h-44 bg-teal-500/10 rounded-full blur-3xl pointer-events-none"></div>

                {isRinging ? (
                  /* STATE 1: PHONE INCOMING BELL RINGING OVERLAY */
                  <div className="flex-1 flex flex-col justify-between py-6 z-10">
                    <div className="text-center mt-6">
                      <span className="text-[9px] uppercase font-bold tracking-widest text-teal-400/90 font-mono bg-teal-950/50 px-3 py-1 rounded-full border border-teal-550/20">
                        CareBridge Outbound Call
                      </span>
                      <h2 className="text-xl font-bold font-display mt-4 tracking-tight">Virtual Nurse Ivy</h2>
                      <p className="text-xs text-slate-400 mt-1 font-mono tracking-wider">{patientPhone}</p>
                      <p className="text-[11px] text-slate-400 mt-3">Interactive Daily Health Vitals Check</p>
                    </div>

                    {/* Animated Pulsing Care Core Avatar */}
                    <div className="my-8 flex justify-center">
                      <div className="relative h-24 w-24 rounded-full bg-teal-500/10 flex items-center justify-center border border-teal-500/40">
                        {/* Audio shockwave loops */}
                        <div className="absolute inset-x-0 inset-y-0 rounded-full border border-teal-400 animate-ping opacity-25"></div>
                        <div className="absolute -inset-3 rounded-full border border-teal-500/30 animate-pulse opacity-20"></div>
                        <Bot className="h-10 w-10 text-teal-400" />
                      </div>
                    </div>

                    {/* Ringing Control buttons block */}
                    <div className="flex items-center justify-around px-2">
                      <button
                        onClick={declinePhoneCall}
                        className="flex flex-col items-center gap-1.5 cursor-pointer group"
                      >
                        <div className="w-14 h-14 rounded-full bg-red-650 hover:bg-red-700 flex items-center justify-center transition-all shadow-lg active:scale-95">
                          <PhoneOff className="h-6 w-6 text-white" />
                        </div>
                        <span className="text-[9.5px] font-bold text-slate-400 tracking-wider uppercase">Decline</span>
                      </button>

                      <button
                        onClick={answerPhoneCall}
                        className="flex flex-col items-center gap-1.5 cursor-pointer group"
                      >
                        <div className="w-14 h-14 rounded-full bg-emerald-500 hover:bg-emerald-600 flex items-center justify-center transition-all shadow-lg animate-pulse active:scale-95">
                          <Phone className="h-6 w-6 text-white" />
                        </div>
                        <span className="text-[9.5px] font-bold text-slate-400 tracking-wider uppercase">Accept</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  /* STATE 2: PHONE ACTIVE HEALTH CHECK DIALOGUE SCREEN */
                  <div className="flex-1 flex flex-col justify-between py-4 z-10">
                    <div className="text-center">
                      <span className="bg-teal-500/10 border border-teal-500/20 text-teal-400 text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider inline-block font-mono">
                        {status === "connecting" ? "CONNECTING DIRECT..." : "SECURE HIPPA LINE"}
                      </span>
                      <h2 className="text-lg font-bold font-display mt-2 tracking-tight">Virtual Nurse Ivy</h2>
                      <p className="text-[10px] text-slate-400 font-mono mt-0.5">{patientPhone}</p>
                      
                      {/* Interactive elapsed call seconds */}
                      <p className="mt-1.5 text-xl font-mono text-teal-400 font-bold tracking-widest">
                        {formatDuration(callDuration)}
                      </p>
                    </div>

                    {/* Interactive Animated Waveform */}
                    <div className="flex items-center justify-center gap-1.5 my-4 h-10">
                      {status === "speaking" ? (
                        <div className="flex items-end gap-1 h-6">
                          <div className="w-1 h-3 bg-teal-400 rounded-full animate-wave-1"></div>
                          <div className="w-1.5 h-6 bg-teal-300 rounded-full animate-wave-2"></div>
                          <div className="w-1 h-4 bg-teal-400 rounded-full animate-wave-3"></div>
                          <div className="w-1.5 h-5 bg-teal-300 rounded-full animate-wave-4"></div>
                          <div className="w-1 h-2 bg-teal-400 rounded-full animate-wave-5"></div>
                        </div>
                      ) : status === "listening" ? (
                        <div className="flex items-end gap-1 h-6">
                          <div className="w-1 h-2 bg-amber-400 rounded-full animate-wave-5"></div>
                          <div className="w-1.5 h-5 bg-amber-300 rounded-full animate-wave-3"></div>
                          <div className="w-1 h-6 bg-amber-400 rounded-full animate-wave-2"></div>
                          <div className="w-1.5 h-4 bg-amber-300 rounded-full animate-wave-4"></div>
                          <div className="w-1 h-1 bg-amber-400 rounded-full animate-wave-1"></div>
                        </div>
                      ) : (
                        <span className="text-[10.5px] text-slate-500 font-medium tracking-widest uppercase animate-pulse">
                          {status === "fetching_token" ? "Acquiring line..." : "Microphone active..."}
                        </span>
                      )}
                    </div>

                    {/* Integrated mini dialogue transcript reader directly on the device */}
                    <div className="bg-black/35 border border-slate-800/80 rounded-2xl p-3 flex-1 flex flex-col justify-end text-xs overflow-hidden max-h-[150px] my-2">
                      <span className="text-[8.5px] text-slate-400 block font-bold uppercase tracking-wider border-b border-slate-850 pb-1 mb-1.5 text-center font-mono">
                        Telehealth Live Console
                      </span>
                      <div className="flex flex-col gap-2.5 overflow-y-auto max-h-[110px] pr-1 scrollbar-none">
                        {messages.filter(m => m.sender !== "system").slice(-3).map((m) => (
                          <div key={m.id} className="text-[10px] bg-slate-900/40 p-1.5 rounded-lg border border-slate-850">
                            <span className={`font-bold uppercase text-[8px] tracking-wide block ${
                              m.sender === "patient" ? "text-indigo-400" : "text-teal-400"
                            }`}>
                              {m.sender === "patient" ? "You" : "Nurse Ivy"}
                            </span>
                            <p className="text-slate-200 mt-0.5 leading-tight">{m.text}</p>
                          </div>
                        ))}
                        {messages.filter(m => m.sender !== "system").length === 0 && (
                          <p className="text-[9.5px] text-slate-500 italic text-center py-4 leading-relaxed">
                            Simulated tele-network connected. Speak into browser microphone...
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Checkin logged synchronization indicators */}
                    {checkInLoggedSuccess && (
                      <div className="bg-teal-900/20 border border-teal-500/20 rounded-xl p-2 text-center text-[10px] mb-3 text-teal-300 flex items-center justify-center gap-1.5">
                        <CheckCircle2 className="h-4 w-4 text-teal-400 flex-shrink-0" />
                        <span className="font-bold uppercase tracking-wider">Parameters Saved Successfully!</span>
                      </div>
                    )}

                    {/* Interactive tool widgets row inside phone */}
                    <div className="grid grid-cols-3 gap-2 px-1 mb-3">
                      <button
                        onClick={toggleMute}
                        className={`flex flex-col items-center gap-1 py-1.5 rounded-xl transition-all cursor-pointer bg-slate-800/40 hover:bg-slate-800 ${
                          isMuted ? "bg-red-950/40 text-red-400 border border-red-500/20" : ""
                        }`}
                      >
                        {isMuted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
                        <span className="text-[8px] font-bold text-slate-400 uppercase tracking-widest">Mute</span>
                      </button>

                      <div className="flex flex-col items-center justify-center gap-1 py-1.5 rounded-xl bg-slate-800/40 text-slate-400 border border-slate-700/5">
                        <Loader2 className={`h-3.5 w-3.5 ${status === "listening" ? "animate-spin text-teal-400" : ""}`} />
                        <span className="text-[8px] font-bold uppercase tracking-widest text-slate-400">
                          {status === "listening" ? "LISTENING" : "MONITOR"}
                        </span>
                      </div>

                      <button
                        onClick={declinePhoneCall}
                        className="flex flex-col items-center gap-1 py-1.5 rounded-xl bg-slate-800/40 hover:bg-slate-800 text-slate-400 transition-all cursor-pointer"
                      >
                        <X className="h-3.5 w-3.5 text-slate-400" />
                        <span className="text-[8px] font-bold uppercase tracking-widest">Dismiss</span>
                      </button>
                    </div>

                    {/* Red Hangup Circular Dial */}
                    <div className="flex justify-center">
                      <button
                        onClick={() => {
                          cleanupAudioAndConnection();
                          setStatus("idle");
                          declinePhoneCall();
                        }}
                        className="w-12 h-12 rounded-full bg-red-600 hover:bg-red-700 flex items-center justify-center transition-all cursor-pointer shadow-lg shadow-red-900/40 active:scale-90"
                      >
                        <PhoneOff className="h-5 w-5 text-white" />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
