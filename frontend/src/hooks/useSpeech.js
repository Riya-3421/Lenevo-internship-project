import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Wraps the browser's native Web Speech API.
 * - Speech-to-text: window.SpeechRecognition / webkitSpeechRecognition
 * - Text-to-speech: window.speechSynthesis
 *
 * No API key needed — this runs entirely client-side in the browser.
 * Best support: Chrome/Edge (desktop + Android). Safari has partial support.
 * Firefox does not support SpeechRecognition as of now.
 */
export function useSpeech({ lang = "hi-IN" } = {}) {
  const RecognitionCtor =
    typeof window !== "undefined"
      ? window.SpeechRecognition || window.webkitSpeechRecognition
      : null;

  const supported = {
    listen: Boolean(RecognitionCtor),
    speak: typeof window !== "undefined" && "speechSynthesis" in window,
  };

  const recognitionRef = useRef(null);
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [interimTranscript, setInterimTranscript] = useState("");

  const startListening = useCallback(
    ({ onResult, onEnd } = {}) => {
      if (!supported.listen) return;

      // Stop any ongoing speech before we start listening again.
      window.speechSynthesis?.cancel();

      const recognition = new RecognitionCtor();
      recognition.lang = lang;
      recognition.continuous = false;
      recognition.interimResults = true;

      recognition.onresult = (event) => {
        let finalText = "";
        let interimText = "";
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const transcript = event.results[i][0].transcript;
          if (event.results[i].isFinal) finalText += transcript;
          else interimText += transcript;
        }
        setInterimTranscript(interimText);
        if (finalText) onResult?.(finalText.trim());
      };

      recognition.onerror = () => {
        setIsListening(false);
        setInterimTranscript("");
      };

      recognition.onend = () => {
        setIsListening(false);
        setInterimTranscript("");
        onEnd?.();
      };

      recognitionRef.current = recognition;
      setIsListening(true);
      recognition.start();
    },
    [RecognitionCtor, lang, supported.listen]
  );

  const stopListening = useCallback(() => {
    recognitionRef.current?.stop();
  }, []);

  const speak = useCallback(
    (text, { onEnd } = {}) => {
      if (!supported.speak || !text) return;
      window.speechSynthesis.cancel();

      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = lang;
      utterance.rate = 1;
      utterance.onstart = () => setIsSpeaking(true);
      utterance.onend = () => {
        setIsSpeaking(false);
        onEnd?.();
      };
      utterance.onerror = () => setIsSpeaking(false);

      window.speechSynthesis.speak(utterance);
    },
    [lang, supported.speak]
  );

  const stopSpeaking = useCallback(() => {
    window.speechSynthesis?.cancel();
    setIsSpeaking(false);
  }, []);

  useEffect(() => {
    return () => {
      recognitionRef.current?.stop();
      window.speechSynthesis?.cancel();
    };
  }, []);

  return {
    supported,
    isListening,
    isSpeaking,
    interimTranscript,
    startListening,
    stopListening,
    speak,
    stopSpeaking,
  };
}
