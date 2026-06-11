export interface CheckIn {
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

export interface ChatMessage {
  id: string;
  sender: "agent" | "patient" | "system";
  text: string;
  timestamp: string;
}

export type ConnectionStatus = 
  | "idle"
  | "fetching_token"
  | "connecting"
  | "ready"
  | "speaking"
  | "listening"
  | "completed"
  | "error";

export interface ToolCallData {
  callId: string;
  name: string;
  arguments: any;
}
