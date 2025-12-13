/**
 * Activity Log Service
 * Service untuk operasi CRUD log aktivitas (durasi tracking)
 */

import { sqliteService } from '../database/sqlite';
import {
  ActivityLogWithName,
  CreateActivityLogDTO,
  DailyStats,
  WeeklyStats,
  CategoryStats,
  LogStatus
} from '../models/ActivityLog';
import { ActivityCategory } from '../models/Activity';
import { getTodayDate, getLast7Days } from '../utils/date';

class ActivityLogService {
  /**
   * Menyimpan log aktivitas baru
   */
  async create(data: CreateActivityLogDTO): Promise<number> {
    const sql = `INSERT INTO activity_logs (activity_id, duration_seconds, date, start_time, status) VALUES (?, ?, ?, ?, ?)`;
    const result = await sqliteService.run(sql, [
      data.activity_id,
      data.duration_seconds,
      data.date,
      data.start_time || null,
      data.status || 'completed'
    ]);
    return result.lastId;
  }

  /**
   * Mendapatkan semua log
   */
  async getAll(): Promise<ActivityLogWithName[]> {
    const sql = `
      SELECT 
        al.id, 
        al.activity_id, 
        al.duration_seconds, 
        al.date,
        al.start_time,
        al.status,
        a.name as activity_name,
        a.category
      FROM activity_logs al
      LEFT JOIN activities a ON al.activity_id = a.id
      ORDER BY al.date DESC, al.id DESC
    `;
    return await sqliteService.query<ActivityLogWithName>(sql);
  }

  /**
   * Mendapatkan log hari ini
   */
  async getTodayLogs(): Promise<ActivityLogWithName[]> {
    const today = getTodayDate();
    const sql = `
      SELECT 
        al.id, 
        al.activity_id, 
        al.duration_seconds, 
        al.date,
        al.start_time,
        al.status,
        a.name as activity_name,
        a.category
      FROM activity_logs al
      LEFT JOIN activities a ON al.activity_id = a.id
      WHERE al.date = ?
      ORDER BY al.id DESC
    `;
    return await sqliteService.query<ActivityLogWithName>(sql, [today]);
  }

  /**
   * Mendapatkan statistik harian (total durasi per aktivitas untuk hari ini)
   */
  async getTodayStats(): Promise<DailyStats[]> {
    const today = getTodayDate();
    const sql = `
      SELECT 
        al.activity_id,
        a.name as activity_name,
        a.category,
        SUM(al.duration_seconds) as total_duration,
        al.date
      FROM activity_logs al
      LEFT JOIN activities a ON al.activity_id = a.id
      WHERE al.date = ?
      GROUP BY al.activity_id
      ORDER BY total_duration DESC
    `;
    return await sqliteService.query<DailyStats>(sql, [today]);
  }

  /**
   * Mendapatkan log berdasarkan tanggal tertentu
   */
  async getLogsByDate(date: string): Promise<ActivityLogWithName[]> {
    const sql = `
      SELECT 
        al.id, 
        al.activity_id, 
        al.duration_seconds, 
        al.date,
        al.start_time,
        al.status,
        a.name as activity_name,
        a.category
      FROM activity_logs al
      LEFT JOIN activities a ON al.activity_id = a.id
      WHERE al.date = ?
      ORDER BY al.id DESC
    `;
    return await sqliteService.query<ActivityLogWithName>(sql, [date]);
  }

  /**
   * Mendapatkan statistik berdasarkan tanggal
   */
  async getStatsByDate(date: string): Promise<DailyStats[]> {
    const sql = `
      SELECT 
        al.activity_id,
        a.name as activity_name,
        a.category,
        SUM(al.duration_seconds) as total_duration,
        al.date
      FROM activity_logs al
      LEFT JOIN activities a ON al.activity_id = a.id
      WHERE al.date = ?
      GROUP BY al.activity_id
      ORDER BY total_duration DESC
    `;
    return await sqliteService.query<DailyStats>(sql, [date]);
  }

  /**
   * Mendapatkan statistik mingguan (7 hari terakhir)
   */
  async getWeeklyStats(): Promise<WeeklyStats[]> {
    const dates = getLast7Days();
    const placeholders = dates.map(() => '?').join(', ');

    const sql = `
      SELECT 
        al.activity_id,
        a.name as activity_name,
        a.category,
        SUM(al.duration_seconds) as total_duration,
        al.date
      FROM activity_logs al
      LEFT JOIN activities a ON al.activity_id = a.id
      WHERE al.date IN (${placeholders})
      GROUP BY al.activity_id, al.date
      ORDER BY al.date ASC
    `;

    return await sqliteService.query<WeeklyStats>(sql, dates);
  }

  /**
   * Mendapatkan total durasi mingguan per aktivitas
   */
  async getWeeklyTotalByActivity(): Promise<{ activity_id: number; activity_name: string; category: ActivityCategory; total_duration: number }[]> {
    const dates = getLast7Days();
    const placeholders = dates.map(() => '?').join(', ');

    const sql = `
      SELECT 
        al.activity_id,
        a.name as activity_name,
        a.category,
        SUM(al.duration_seconds) as total_duration
      FROM activity_logs al
      LEFT JOIN activities a ON al.activity_id = a.id
      WHERE al.date IN (${placeholders})
      GROUP BY al.activity_id
      ORDER BY total_duration DESC
    `;

    return await sqliteService.query(sql, dates);
  }

  /**
   * Mendapatkan statistik per kategori (mingguan)
   */
  async getWeeklyCategoryStats(): Promise<CategoryStats[]> {
    const dates = getLast7Days();
    const placeholders = dates.map(() => '?').join(', ');

    const sql = `
      SELECT 
        a.category,
        SUM(al.duration_seconds) as total_duration
      FROM activity_logs al
      LEFT JOIN activities a ON al.activity_id = a.id
      WHERE al.date IN (${placeholders})
      GROUP BY a.category
      ORDER BY total_duration DESC
    `;

    const results = await sqliteService.query<{ category: ActivityCategory; total_duration: number }>(sql, dates);

    // Calculate total and percentage
    const total = results.reduce((sum, r) => sum + r.total_duration, 0);

    return results.map(r => ({
      category: r.category,
      total_duration: r.total_duration,
      percentage: total > 0 ? (r.total_duration / total) * 100 : 0
    }));
  }

  /**
   * Mendapatkan total durasi harian untuk chart (7 hari terakhir)
   */
  async getDailyTotals(): Promise<{ date: string; total_duration: number }[]> {
    const dates = getLast7Days();
    const placeholders = dates.map(() => '?').join(', ');

    const sql = `
      SELECT 
        date,
        SUM(duration_seconds) as total_duration
      FROM activity_logs
      WHERE date IN (${placeholders})
      GROUP BY date
      ORDER BY date ASC
    `;

    return await sqliteService.query(sql, dates);
  }

  /**
   * Mendapatkan log yang sedang berjalan
   */
  async getRunningLog(): Promise<ActivityLogWithName | null> {
    const sql = `
      SELECT 
        al.id, 
        al.activity_id, 
        al.duration_seconds, 
        al.date,
        al.start_time,
        al.status,
        a.name as activity_name,
        a.category
      FROM activity_logs al
      LEFT JOIN activities a ON al.activity_id = a.id
      WHERE al.status = 'running'
      LIMIT 1
    `;
    const results = await sqliteService.query<ActivityLogWithName>(sql);
    return results.length > 0 ? results[0] : null;
  }

  /**
   * Update status log
   */
  async updateStatus(id: number, status: LogStatus, duration_seconds?: number): Promise<boolean> {
    let sql = `UPDATE activity_logs SET status = ?`;
    const params: (LogStatus | number)[] = [status];

    if (duration_seconds !== undefined) {
      sql += `, duration_seconds = ?`;
      params.push(duration_seconds);
    }

    sql += ` WHERE id = ?`;
    params.push(id);

    const result = await sqliteService.run(sql, params);
    return result.changes > 0;
  }

  /**
   * Hapus log aktivitas
   */
  async delete(id: number): Promise<boolean> {
    const sql = `DELETE FROM activity_logs WHERE id = ?`;
    const result = await sqliteService.run(sql, [id]);
    return result.changes > 0;
  }

  /**
   * Mendapatkan jumlah aktivitas selesai hari ini
   */
  async getTodayCompletedCount(): Promise<number> {
    const today = getTodayDate();
    const sql = `SELECT COUNT(*) as count FROM activity_logs WHERE date = ? AND status = 'completed'`;
    const results = await sqliteService.query<{ count: number }>(sql, [today]);
    return results[0]?.count || 0;
  }

  /**
   * Mendapatkan total durasi hari ini
   */
  async getTodayTotalDuration(): Promise<number> {
    const today = getTodayDate();
    const sql = `SELECT SUM(duration_seconds) as total FROM activity_logs WHERE date = ?`;
    const results = await sqliteService.query<{ total: number }>(sql, [today]);
    return results[0]?.total || 0;
  }

  /**
   * Mendapatkan total durasi mingguan
   */
  async getWeeklyTotalDuration(): Promise<number> {
    const dates = getLast7Days();
    const placeholders = dates.map(() => '?').join(', ');
    const sql = `SELECT SUM(duration_seconds) as total FROM activity_logs WHERE date IN (${placeholders})`;
    const results = await sqliteService.query<{ total: number }>(sql, dates);
    return results[0]?.total || 0;
  }

  /**
   * Mendapatkan rata-rata durasi per hari (mingguan)
   */
  async getWeeklyAverageDuration(): Promise<number> {
    const total = await this.getWeeklyTotalDuration();
    return Math.round(total / 7);
  }
}

export const activityLogService = new ActivityLogService();
export default activityLogService;
