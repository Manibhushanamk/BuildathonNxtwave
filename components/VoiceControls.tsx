"use client";

import { useState } from "react";
import { Mic, MicOff } from "lucide-react";

export default function VoiceControls({
  onTranscript,
}: {
  onTranscript: (text: string) => void;
}) {
  const [isListening, setIsListening] = useState(false);

  const startListening = () => {
    if ("webkitSpeechRecognition" in window || "SpeechRecognition" in window) {
      const SpeechRecognition =
        (window as any).webkitSpeechRecognition ||
        (window as any).SpeechRecognition;
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = "en-IN";

      recognition.onstart = () => setIsListening(true);
      recognition.onend = () => setIsListening(false);
      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        onTranscript(transcript);
      };

      recognition.start();
    } else {
      alert("Voice recognition not supported in this browser.");
    }
  };

  return (
    <button
      onClick={startListening}
      className={`p-2 rounded-full transition-colors ${
        isListening
          ? "bg-red-100 text-red-600 animate-pulse"
          : "bg-gray-100 text-gray-600 hover:bg-gray-200"
      }`}
      title="Voice Input"
    >
      {isListening ? (
        <MicOff className="w-5 h-5" />
      ) : (
        <Mic className="w-5 h-5" />
      )}
    </button>
  );
}
