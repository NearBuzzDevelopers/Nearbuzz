import { useState, useEffect, useRef } from 'react';
import { Mic, MicOff } from 'lucide-react';

/**
 * VoiceMicButton — Reusable Burnished Copper Voice-to-Text microphone button
 * using Web Speech API (en-IN) with pulsing animation and graceful fallback.
 */
export default function VoiceMicButton({
  onTranscript,
  onError,
  ariaLabel = 'Voice to text',
  className = '',
  compact = false,
}) {
  const [listening, setListening] = useState(false);
  const recognitionRef = useRef(null);

  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.abort();
      }
    };
  }, []);

  function handleClick() {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      if (onError) {
        onError('Voice typing is not supported in this browser. Please type normally.');
      }
      return;
    }

    if (listening && recognitionRef.current) {
      recognitionRef.current.stop();
      setListening(false);
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.lang = 'en-IN';
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;
      recognitionRef.current = recognition;

      setListening(true);

      recognition.onresult = (event) => {
        const spoken = event.results?.[0]?.[0]?.transcript?.trim();
        if (spoken && onTranscript) {
          onTranscript(spoken);
        }
        setListening(false);
      };

      recognition.onerror = () => {
        setListening(false);
        if (onError) {
          onError('Could not hear clearly. Please tap Speak again or type.');
        }
      };

      recognition.onend = () => {
        setListening(false);
      };

      recognition.start();
    } catch {
      setListening(false);
      if (onError) {
        onError('Microphone access unavailable. Please type instead.');
      }
    }
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label={ariaLabel}
      title="Speak to type"
      className={`min-h-[52px] rounded-xl border font-bold text-sm flex items-center justify-center gap-2 cursor-pointer transition ${
        listening
          ? 'bg-rose-600 border-rose-500 text-white mic-pulse'
          : 'bg-[#F97316]/15 hover:bg-[#F97316]/25 border-[#F97316]/45 text-[#FB923C]'
      } ${compact ? 'min-w-[52px] px-3.5' : 'px-4'} ${className}`}
    >
      {listening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
      <span className={compact ? 'hidden sm:inline' : ''}>
        {listening ? 'Listening...' : 'Speak'}
      </span>
    </button>
  );
}
