/**
 * useTimer Hook
 * React hook untuk logika timer aktivitas
 * Features: start, pause, resume, stop, reset
 */

import { useState, useRef, useCallback, useEffect } from 'react';

export type TimerStatus = 'idle' | 'running' | 'paused';

interface UseTimerReturn {
    /** Waktu yang sudah berlalu dalam detik */
    elapsedTime: number;
    /** Status timer saat ini */
    status: TimerStatus;
    /** Apakah timer sedang berjalan */
    isRunning: boolean;
    /** Memulai timer */
    start: () => void;
    /** Pause timer */
    pause: () => void;
    /** Resume timer dari pause */
    resume: () => void;
    /** Stop timer dan return elapsed time */
    stop: () => number;
    /** Reset timer ke 0 */
    reset: () => void;
    /** Format elapsed time ke HH:MM:SS */
    formattedTime: string;
}

export const useTimer = (initialSeconds: number = 0): UseTimerReturn => {
    const [elapsedTime, setElapsedTime] = useState<number>(initialSeconds);
    const [status, setStatus] = useState<TimerStatus>('idle');
    const intervalRef = useRef<NodeJS.Timeout | null>(null);
    const startTimeRef = useRef<number>(0);
    const accumulatedTimeRef = useRef<number>(initialSeconds);

    // Cleanup interval when component unmounts
    useEffect(() => {
        return () => {
            if (intervalRef.current) {
                clearInterval(intervalRef.current);
            }
        };
    }, []);

    const startInterval = useCallback(() => {
        if (intervalRef.current) {
            clearInterval(intervalRef.current);
        }

        startTimeRef.current = Date.now();

        intervalRef.current = setInterval(() => {
            const now = Date.now();
            const deltaSeconds = Math.floor((now - startTimeRef.current) / 1000);
            setElapsedTime(accumulatedTimeRef.current + deltaSeconds);
        }, 100); // Update setiap 100ms untuk akurasi lebih baik
    }, []);

    const start = useCallback(() => {
        if (status !== 'idle') return;

        accumulatedTimeRef.current = 0;
        setElapsedTime(0);
        setStatus('running');
        startInterval();
    }, [status, startInterval]);

    const pause = useCallback(() => {
        if (status !== 'running') return;

        if (intervalRef.current) {
            clearInterval(intervalRef.current);
            intervalRef.current = null;
        }

        // Simpan accumulated time
        const now = Date.now();
        const deltaSeconds = Math.floor((now - startTimeRef.current) / 1000);
        accumulatedTimeRef.current += deltaSeconds;
        setElapsedTime(accumulatedTimeRef.current);
        setStatus('paused');
    }, [status]);

    const resume = useCallback(() => {
        if (status !== 'paused') return;

        setStatus('running');
        startInterval();
    }, [status, startInterval]);

    const stop = useCallback((): number => {
        if (intervalRef.current) {
            clearInterval(intervalRef.current);
            intervalRef.current = null;
        }

        // Calculate final time
        let finalTime = accumulatedTimeRef.current;
        if (status === 'running') {
            const now = Date.now();
            const deltaSeconds = Math.floor((now - startTimeRef.current) / 1000);
            finalTime += deltaSeconds;
        }

        setElapsedTime(finalTime);
        setStatus('idle');
        accumulatedTimeRef.current = 0;

        return finalTime;
    }, [status]);

    const reset = useCallback(() => {
        if (intervalRef.current) {
            clearInterval(intervalRef.current);
            intervalRef.current = null;
        }

        setElapsedTime(0);
        setStatus('idle');
        accumulatedTimeRef.current = 0;
    }, []);

    // Format time to HH:MM:SS
    const formattedTime = useCallback((): string => {
        const hrs = Math.floor(elapsedTime / 3600);
        const mins = Math.floor((elapsedTime % 3600) / 60);
        const secs = elapsedTime % 60;

        if (hrs > 0) {
            return `${hrs.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
        }
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }, [elapsedTime])();

    return {
        elapsedTime,
        status,
        isRunning: status === 'running',
        start,
        pause,
        resume,
        stop,
        reset,
        formattedTime
    };
};

export default useTimer;
