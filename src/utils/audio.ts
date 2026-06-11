/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * PcmPlayer queues and plays 24 kHz Int16 Mono PCM base64 chunks from the AssemblyAI Voice Agent.
 * It uses the Web Audio API to schedule playbacks and prevent audio gaps.
 */
export class PcmPlayer {
  private audioContext: AudioContext | null = null;
  private nextPlayTime: number = 0;
  private sampleRate: number;
  private isMuted: boolean = false;

  constructor(sampleRate = 24000) {
    this.sampleRate = sampleRate;
  }

  start() {
    this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)({
      sampleRate: this.sampleRate,
    });
    this.nextPlayTime = this.audioContext.currentTime;
    this.isMuted = false;
  }

  appendBase64(base64Data: string) {
    if (!this.audioContext || this.isMuted) return;

    try {
      // Decode base64 to binary string
      const binary = window.atob(base64Data);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) {
        bytes[i] = binary.charCodeAt(i);
      }

      // Read binary buffer as 16-bit integers
      const int16 = new Int16Array(bytes.buffer);

      // Convert 16-bit Int16 range [-32768, 32767] to standard Float32 [-1.0, 1.0]
      const float32 = new Float32Array(int16.length);
      for (let i = 0; i < int16.length; i++) {
        float32[i] = int16[i] / 32768.0;
      }

      this.playFloat32Chunk(float32);
    } catch (err) {
      console.error("Failed to decode and play base64 PCM audio chunk:", err);
    }
  }

  private playFloat32Chunk(samples: Float32Array) {
    if (!this.audioContext) return;

    // Create a 1-channel mono audio buffer
    const buffer = this.audioContext.createBuffer(1, samples.length, this.sampleRate);
    buffer.copyToChannel(samples, 0);

    const source = this.audioContext.createBufferSource();
    source.buffer = buffer;
    source.connect(this.audioContext.destination);

    const now = this.audioContext.currentTime;
    
    // Schedule buffer playback sequence with a slight forward buffer
    if (this.nextPlayTime < now) {
      this.nextPlayTime = now + 0.05; // 50ms startup window to prevent initial clipping
    }

    source.start(this.nextPlayTime);
    this.nextPlayTime += buffer.duration;
  }

  mute() {
    this.isMuted = true;
  }

  unmute() {
    this.isMuted = false;
  }

  stop() {
    if (this.audioContext) {
      try {
        this.audioContext.close();
      } catch (err) {
        console.error("Failed to close audio playback context:", err);
      }
      this.audioContext = null;
    }
    this.nextPlayTime = 0;
  }
}

/**
 * PcmRecorder captures mic audio, downsamples it to 24 kHz Mono, and exports Int16 PCM chunks encoded in base64.
 */
export class PcmRecorder {
  private audioContext: AudioContext | null = null;
  private stream: MediaStream | null = null;
  private processor: ScriptProcessorNode | null = null;
  private onAudioChunk: (base64Chunk: string) => void;
  private sampleRate: number;

  constructor(onAudioChunk: (base64Chunk: string) => void, sampleRate = 24000) {
    this.onAudioChunk = onAudioChunk;
    this.sampleRate = sampleRate;
  }

  async start() {
    // 1. Request microphone inputs with noise/echo management
    this.stream = await navigator.mediaDevices.getUserMedia({
      audio: {
        channelCount: 1,
        sampleRate: this.sampleRate,
        echoCancellation: true,
        noiseSuppression: true,
        autoGainControl: true,
      },
    });

    // 2. Instantiate AudioContext downsampled to native 24 kHz
    this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)({
      sampleRate: this.sampleRate,
    });

    const source = this.audioContext.createMediaStreamSource(this.stream);

    // 3. Create a ScriptProcessorNode to capture chunks of audio samples
    // 2048 samples at 24000Hz is exactly 85ms chunks, ideal for the 50-1000ms WebSocket window
    this.processor = this.audioContext.createScriptProcessor(2048, 1, 1);

    source.connect(this.processor);
    this.processor.connect(this.audioContext.destination);

    this.processor.onaudioprocess = (e) => {
      const inputData = e.inputBuffer.getChannelData(0);

      // Convert Float32Array samples down to 16-bit Signed PCM Buffer
      const buffer = new ArrayBuffer(inputData.length * 2);
      const view = new DataView(buffer);
      for (let i = 0; i < inputData.length; i++) {
        const s = Math.max(-1, Math.min(1, inputData[i]));
        const val = s < 0 ? s * 0x8000 : s * 0x7FFF;
        view.setInt16(i * 2, val, true);
      }

      // Convert Int16 byte buffer to base64
      const bytes = new Uint8Array(buffer);
      let binary = "";
      for (let i = 0; i < bytes.byteLength; i++) {
        binary += String.fromCharCode(bytes[i]);
      }
      const base64 = window.btoa(binary);

      this.onAudioChunk(base64);
    };
  }

  stop() {
    if (this.processor) {
      this.processor.disconnect();
      this.processor = null;
    }
    if (this.stream) {
      this.stream.getTracks().forEach((track) => {
        try {
          track.stop();
        } catch (_) {}
      });
      this.stream = null;
    }
    if (this.audioContext) {
      try {
        this.audioContext.close();
      } catch (_) {}
      this.audioContext = null;
    }
  }
}
