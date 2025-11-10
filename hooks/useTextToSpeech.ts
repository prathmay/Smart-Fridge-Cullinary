
import { useState, useCallback, useEffect, useRef } from 'react';
import { getTextToSpeechAudio } from '../services/geminiService';

function decode(base64: string) {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

async function decodeAudioData(
  data: Uint8Array,
  ctx: AudioContext,
  sampleRate: number,
  numChannels: number,
): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
}


export const useTextToSpeech = () => {
    const [isSpeaking, setIsSpeaking] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const audioContextRef = useRef<AudioContext | null>(null);
    const sourceRef = useRef<AudioBufferSourceNode | null>(null);

    const cancel = useCallback(() => {
        if (sourceRef.current) {
            try {
                sourceRef.current.stop();
            } catch (e) {
                // Ignore errors if the source is already stopped
            }
            sourceRef.current = null;
        }
        setIsSpeaking(false);
        setIsLoading(false);
    }, []);

    useEffect(() => {
        return () => {
            cancel();
            if (audioContextRef.current) {
                audioContextRef.current.close();
            }
        };
    }, [cancel]);

    const speak = useCallback(async (text: string) => {
        if (isLoading) {
            return;
        }
        
        cancel();

        setIsLoading(true);
        
        try {
            if (!audioContextRef.current || audioContextRef.current.state === 'closed') {
                audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
            }
            const audioContext = audioContextRef.current;
            if (audioContext.state === 'suspended') {
                await audioContext.resume();
            }
            
            const base64Audio = await getTextToSpeechAudio(text);
            const audioBuffer = await decodeAudioData(
                decode(base64Audio),
                audioContext,
                24000,
                1,
            );

            const source = audioContext.createBufferSource();
            source.buffer = audioBuffer;
            source.connect(audioContext.destination);
            
            source.onended = () => {
                setIsSpeaking(false);
                sourceRef.current = null;
            };

            source.start();
            sourceRef.current = source;
            setIsSpeaking(true);

        } catch (error) {
            console.error("Failed to play audio:", error);
            setIsSpeaking(false);
        } finally {
            setIsLoading(false);
        }
    }, [isLoading, cancel]);

    return { isSpeaking, isLoading, speak, cancel };
};
