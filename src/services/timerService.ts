/**
 * Timer Service
 * Service tambahan untuk logika timer yang kompleks
 * Dapat digunakan untuk background timer atau notifikasi
 */

import { activityLogService } from './activityLogService';
import { getTodayDate } from '../utils/date';

export interface TimerSession {
    activityId: number;
    activityName: string;
    startTime: Date;
    isRunning: boolean;
}

class TimerService {
    private currentSession: TimerSession | null = null;

    /**
     * Memulai sesi timer baru
     */
    startSession(activityId: number, activityName: string): TimerSession {
        this.currentSession = {
            activityId,
            activityName,
            startTime: new Date(),
            isRunning: true
        };
        return this.currentSession;
    }

    /**
     * Mendapatkan sesi aktif
     */
    getCurrentSession(): TimerSession | null {
        return this.currentSession;
    }

    /**
     * Mengakhiri sesi dan menyimpan ke database
     */
    async endSession(durationSeconds: number): Promise<number | null> {
        if (!this.currentSession) {
            return null;
        }

        const logId = await activityLogService.create({
            activity_id: this.currentSession.activityId,
            duration_seconds: durationSeconds,
            date: getTodayDate()
        });

        this.currentSession = null;
        return logId;
    }

    /**
     * Membatalkan sesi tanpa menyimpan
     */
    cancelSession(): void {
        this.currentSession = null;
    }

    /**
     * Cek apakah ada sesi aktif
     */
    hasActiveSession(): boolean {
        return this.currentSession !== null && this.currentSession.isRunning;
    }

    /**
     * Menghitung elapsed time dari session
     */
    getSessionElapsedSeconds(): number {
        if (!this.currentSession) {
            return 0;
        }
        const now = new Date();
        return Math.floor((now.getTime() - this.currentSession.startTime.getTime()) / 1000);
    }
}

export const timerService = new TimerService();
export default timerService;
