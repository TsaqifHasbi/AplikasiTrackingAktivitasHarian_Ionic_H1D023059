/**
 * Activity Service
 * Service untuk operasi CRUD aktivitas
 */

import { sqliteService } from '../database/sqlite';
import { Activity, CreateActivityDTO, UpdateActivityDTO, ActivityCategory } from '../models/Activity';

class ActivityService {
    /**
     * Membuat aktivitas baru
     */
    async create(data: CreateActivityDTO): Promise<number> {
        const sql = `INSERT INTO activities (name, category, created_at) VALUES (?, ?, datetime('now'))`;
        const result = await sqliteService.run(sql, [data.name, data.category]);
        return result.lastId;
    }

    /**
     * Mendapatkan semua aktivitas
     */
    async getAll(): Promise<Activity[]> {
        const sql = `SELECT id, name, category, created_at FROM activities ORDER BY created_at DESC`;
        return await sqliteService.query<Activity>(sql);
    }

    /**
     * Mendapatkan aktivitas berdasarkan ID
     */
    async getById(id: number): Promise<Activity | null> {
        const sql = `SELECT id, name, category, created_at FROM activities WHERE id = ?`;
        const results = await sqliteService.query<Activity>(sql, [id]);
        return results.length > 0 ? results[0] : null;
    }

    /**
     * Mendapatkan aktivitas berdasarkan kategori
     */
    async getByCategory(category: ActivityCategory): Promise<Activity[]> {
        const sql = `SELECT id, name, category, created_at FROM activities WHERE category = ? ORDER BY name`;
        return await sqliteService.query<Activity>(sql, [category]);
    }

    /**
     * Update aktivitas
     */
    async update(data: UpdateActivityDTO): Promise<boolean> {
        const sql = `UPDATE activities SET name = ?, category = ? WHERE id = ?`;
        const result = await sqliteService.run(sql, [data.name, data.category, data.id]);
        return result.changes > 0;
    }

    /**
     * Hapus aktivitas
     */
    async delete(id: number): Promise<boolean> {
        // Hapus juga semua logs terkait
        await sqliteService.run(`DELETE FROM activity_logs WHERE activity_id = ?`, [id]);

        const sql = `DELETE FROM activities WHERE id = ?`;
        const result = await sqliteService.run(sql, [id]);
        return result.changes > 0;
    }

    /**
     * Cari aktivitas berdasarkan nama
     */
    async searchByName(name: string): Promise<Activity[]> {
        const sql = `SELECT id, name, category, created_at FROM activities WHERE name LIKE ? ORDER BY name`;
        return await sqliteService.query<Activity>(sql, [`%${name}%`]);
    }

    /**
     * Cek apakah nama aktivitas sudah ada
     */
    async isNameExists(name: string, excludeId?: number): Promise<boolean> {
        let sql = `SELECT COUNT(*) as count FROM activities WHERE LOWER(name) = LOWER(?)`;
        const params: (string | number)[] = [name];

        if (excludeId) {
            sql += ` AND id != ?`;
            params.push(excludeId);
        }

        const results = await sqliteService.query<{ count: number }>(sql, params);
        return results[0]?.count > 0;
    }

    /**
     * Mendapatkan jumlah total aktivitas
     */
    async getCount(): Promise<number> {
        const sql = `SELECT COUNT(*) as count FROM activities`;
        const results = await sqliteService.query<{ count: number }>(sql);
        return results[0]?.count || 0;
    }

    /**
     * Mendapatkan jumlah kategori unik yang digunakan
     */
    async getUniqueCategoryCount(): Promise<number> {
        const sql = `SELECT COUNT(DISTINCT category) as count FROM activities`;
        const results = await sqliteService.query<{ count: number }>(sql);
        return results[0]?.count || 0;
    }
}

export const activityService = new ActivityService();
export default activityService;
