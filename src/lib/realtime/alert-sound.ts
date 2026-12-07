'use client';

/**
 * The new-order alert. Browsers block audio until the user interacts with the page, so the sound is
 * unlocked by one click ("تفعيل صوت التنبيه"), which creates and resumes the AudioContext.
 * The tone is generated, so there is no audio file to load.
 */
let context: AudioContext | null = null;

export async function unlockAlertSound() {
  context ??= new AudioContext();
  if (context.state === 'suspended') await context.resume();
  return context.state === 'running';
}

export const isAlertSoundUnlocked = () => context?.state === 'running';

/** Two short beeps. Does nothing until the sound is unlocked. */
export function playAlertSound() {
  if (!context || context.state !== 'running') return;
  const start = context.currentTime;
  for (const [offset, frequency] of [
    [0, 880],
    [0.25, 1175],
  ] as const) {
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = 'sine';
    oscillator.frequency.value = frequency;
    gain.gain.setValueAtTime(0.0001, start + offset);
    gain.gain.exponentialRampToValueAtTime(0.4, start + offset + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + offset + 0.2);
    oscillator.connect(gain).connect(context.destination);
    oscillator.start(start + offset);
    oscillator.stop(start + offset + 0.22);
  }
}
