import { createClient, LiveTranscriptionEvents } from "@deepgram/sdk";

class DeepgramService {
  constructor() {
    this.deepgram = null;
    this.connection = null;
    this.mediaRecorder = null;
    this.isConnected = false;
    this.reconnectAttempts = 0;
    this.maxReconnectAttempts = 3;
    this.reconnectDelay = 2000;
    this.currentStream = null;
    this.onTranscriptCallback = null;
    this.onErrorCallback = null;
  }

  initialize(apiKey) {
    if (!apiKey) {
      throw new Error("Deepgram API Key not provided");
    }
    this.deepgram = createClient(apiKey);
  }

  async startTranscription(onTranscript, onError) {
    this.onTranscriptCallback = onTranscript;
    this.onErrorCallback = onError;

    try {
      if (!this.currentStream) {
        try {
          this.currentStream = await navigator.mediaDevices.getUserMedia({
            audio: {
              echoCancellation: true,
              noiseSuppression: true,
              sampleRate: 16000,
            },
          });
        } catch (micError) {
          if (micError.name === 'NotAllowedError' || micError.name === 'PermissionDeniedError') {
            const error = new Error('Microphone access denied. Please allow microphone permissions in your browser settings.');
            error.code = 'MIC_PERMISSION_DENIED';
            onError(error);
            throw error;
          } else if (micError.name === 'NotFoundError') {
            const error = new Error('No microphone found. Please connect a microphone device.');
            error.code = 'MIC_NOT_FOUND';
            onError(error);
            throw error;
          } else {
            throw micError;
          }
        }
      }

      await this._setupConnection(this.currentStream);

    } catch (error) {
      console.error("Failed to start transcription:", error);
      if (!error.code && onError && typeof onError === 'function') {
        onError(error);
      }
      throw error;
    }
  }

  async _setupConnection(stream) {
    this.connection = this.deepgram.listen.live({
      model: "nova-2",
      language: "en-US",
      smart_format: true,
      punctuate: true,
      interim_results: true,
      endpointing: 300,
    });

    this.connection.on(LiveTranscriptionEvents.Open, () => {
      this.isConnected = true;
      this.reconnectAttempts = 0;

      this.mediaRecorder = new MediaRecorder(stream, {
        mimeType: "audio/webm",
      });

      this.mediaRecorder.addEventListener("dataavailable", (event) => {
        if (event.data.size > 0 && this.connection) {
          this.connection.send(event.data);
        }
      });

      this.mediaRecorder.start(250);
    });

    this.connection.on(LiveTranscriptionEvents.Transcript, (data) => {
      const transcript = data.channel.alternatives[0];
      const text = transcript.transcript;
      const isFinal = data.is_final;

      if (text && text.trim().length > 0 && this.onTranscriptCallback && typeof this.onTranscriptCallback === 'function') {
        this.onTranscriptCallback({
          text: text,
          isFinal: isFinal,
          confidence: transcript.confidence,
        });
      }
    });

    this.connection.on(LiveTranscriptionEvents.Error, (error) => {
      console.error("Deepgram error:", error);
      if (this.onErrorCallback && typeof this.onErrorCallback === 'function') {
        this.onErrorCallback(error);
      }
    });

    this.connection.on(LiveTranscriptionEvents.Close, () => {
      this.isConnected = false;

      if (this.currentStream && this.reconnectAttempts < this.maxReconnectAttempts) {
        this.reconnectAttempts++;
        
        setTimeout(() => {
          if (this.currentStream) {
            this._setupConnection(this.currentStream).catch((error) => {
              console.error("Reconnection failed:", error);
              if (this.reconnectAttempts >= this.maxReconnectAttempts) {
                const reconnectError = new Error('Connection lost. Maximum reconnection attempts reached.');
                reconnectError.code = 'MAX_RECONNECT_REACHED';
                if (this.onErrorCallback && typeof this.onErrorCallback === 'function') {
                  this.onErrorCallback(reconnectError);
                }
              }
            });
          }
        }, this.reconnectDelay);
      }
    });
  }

  stopTranscription() {
    if (this.mediaRecorder && this.mediaRecorder.state !== "inactive") {
      this.mediaRecorder.stop();
    }

    if (this.currentStream) {
      this.currentStream.getTracks().forEach((track) => track.stop());
      this.currentStream = null;
    }

    if (this.connection) {
      this.connection.finish();
      this.connection = null;
    }

    this.isConnected = false;
    this.reconnectAttempts = 0;
    this.onTranscriptCallback = null;
    this.onErrorCallback = null;
  }

  getConnectionStatus() {
    return this.isConnected;
  }
}

export default new DeepgramService();
