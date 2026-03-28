import { useEffect, useRef } from "react";

export function useAudioNotification(currentlyCalledNumbers: Record<number, number | null>) {
  const previousState = useRef<Record<number, number | null>>({});

  useEffect(() => {
    // Only run if we have a previous state to compare against
    if (Object.keys(previousState.current).length > 0) {
      let shouldPlay = false;

      for (const [tableId, currentNum] of Object.entries(currentlyCalledNumbers)) {
        const prevNum = previousState.current[Number(tableId)];
        
        // If the number changed and is not null (meaning a new queue was called)
        if (currentNum !== null && currentNum !== prevNum) {
          shouldPlay = true;
          break;
        }
      }

      if (shouldPlay) {
        playChime();
      }
    }

    // Update previous state
    previousState.current = currentlyCalledNumbers;
  }, [currentlyCalledNumbers]);

  const playChime = () => {
    try {
      const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContext) return;
      
      const ctx = new AudioContext();
      
      // Play a pleasant 2-note ding-dong
      const playNote = (frequency: number, startTime: number, duration: number) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        
        osc.type = "sine";
        osc.frequency.setValueAtTime(frequency, startTime);
        
        gain.gain.setValueAtTime(0, startTime);
        gain.gain.linearRampToValueAtTime(0.5, startTime + 0.05);
        gain.gain.exponentialRampToValueAtTime(0.01, startTime + duration);
        
        osc.connect(gain);
        gain.connect(ctx.destination);
        
        osc.start(startTime);
        osc.stop(startTime + duration);
      };

      const now = ctx.currentTime;
      playNote(523.25, now, 0.8);       // C5
      playNote(659.25, now + 0.3, 1.2); // E5
    } catch (err) {
      console.error("Audio playback failed", err);
    }
  };

  return { playChime };
}
