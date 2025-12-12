/**
 * Model ActivityLog
 * Log pencatatan durasi aktivitas
 * Menyimpan berapa lama aktivitas dilakukan
 */

import { ActivityCategory } from './Activity';

export type LogStatus = 'running' | 'completed';

export interface ActivityLog {
    id?: number;
    activity_id: number;
    duration_seconds: number;
    date: string;
    start_time?: string;
    status: LogStatus;
}

export interface ActivityLogWithName extends ActivityLog {
    activity_name?: string;
    category?: ActivityCategory;
}

export interface CreateActivityLogDTO {
    activity_id: number;
    duration_seconds: number;
    date: string;
    start_time?: string;
    status?: LogStatus;
}

export interface DailyStats {
    activity_id: number;
    activity_name: string;
    category: ActivityCategory;
    total_duration: number;
    date: string;
}

export interface WeeklyStats {
    activity_id: number;
    activity_name: string;
    category: ActivityCategory;
    total_duration: number;
    day_of_week: string;
    date: string;
}

export interface CategoryStats {
    category: ActivityCategory;
    total_duration: number;
    percentage: number;
}
