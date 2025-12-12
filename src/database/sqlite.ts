/**
 * SQLite Database Connection Manager
 * Dengan fallback mock storage untuk web development
 * Mendukung kategori aktivitas
 */

import { Capacitor } from '@capacitor/core';
import { DATABASE_NAME, getMigrationSQL } from './migrations';

interface DBResult {
    changes: number;
    lastId: number;
}

// In-memory storage untuk web development fallback
class MockStorage {
    private data: Map<string, any[]> = new Map();
    private autoIncrements: Map<string, number> = new Map();

    constructor() {
        this.data.set('activities', []);
        this.data.set('activity_logs', []);
        this.autoIncrements.set('activities', 1);
        this.autoIncrements.set('activity_logs', 1);
    }

    getTable(name: string): any[] {
        return this.data.get(name) || [];
    }

    insert(table: string, record: any): number {
        const id = this.autoIncrements.get(table) || 1;
        const data = this.data.get(table) || [];
        data.push({ ...record, id });
        this.data.set(table, data);
        this.autoIncrements.set(table, id + 1);
        return id;
    }

    update(table: string, id: number, updates: any): boolean {
        const data = this.data.get(table) || [];
        const index = data.findIndex(item => item.id === id);
        if (index >= 0) {
            data[index] = { ...data[index], ...updates };
            return true;
        }
        return false;
    }

    delete(table: string, id: number): boolean {
        const data = this.data.get(table) || [];
        const index = data.findIndex(item => item.id === id);
        if (index >= 0) {
            data.splice(index, 1);
            return true;
        }
        return false;
    }

    deleteWhere(table: string, condition: (item: any) => boolean): number {
        const data = this.data.get(table) || [];
        const filtered = data.filter(item => !condition(item));
        const deleted = data.length - filtered.length;
        this.data.set(table, filtered);
        return deleted;
    }

    query(table: string, condition?: (item: any) => boolean): any[] {
        const data = this.data.get(table) || [];
        return condition ? data.filter(condition) : [...data];
    }
}

class SQLiteService {
    private isInitialized: boolean = false;
    private platform: string;
    private useNative: boolean = false;
    private nativeDb: any = null;
    private mockStorage: MockStorage = new MockStorage();
    private sqliteConnection: any = null;

    constructor() {
        this.platform = Capacitor.getPlatform();
        this.useNative = this.platform !== 'web';
    }

    async initialize(): Promise<boolean> {
        if (this.isInitialized) return true;

        try {
            if (this.useNative) {
                await this.initNativeDatabase();
            } else {
                console.log('🌐 Running on web - using in-memory storage');
            }
            this.isInitialized = true;
            console.log('✅ Database initialized successfully');
            return true;
        } catch (error) {
            console.error('❌ Error initializing database:', error);
            this.useNative = false;
            this.isInitialized = true;
            return true;
        }
    }

    private async initNativeDatabase(): Promise<void> {
        const { CapacitorSQLite, SQLiteConnection } = await import('@capacitor-community/sqlite');
        this.sqliteConnection = new SQLiteConnection(CapacitorSQLite);

        const ret = await this.sqliteConnection.checkConnectionsConsistency();
        const isConn = (await this.sqliteConnection.isConnection(DATABASE_NAME, false)).result;

        if (ret.result && isConn) {
            this.nativeDb = await this.sqliteConnection.retrieveConnection(DATABASE_NAME, false);
        } else {
            this.nativeDb = await this.sqliteConnection.createConnection(DATABASE_NAME, false, 'no-encryption', 1, false);
        }

        await this.nativeDb.open();
        await this.runNativeMigrations();
    }

    private async runNativeMigrations(): Promise<void> {
        const migrationSQL = getMigrationSQL();
        const statements = migrationSQL.split(';').map(s => s.trim()).filter(s => s.length > 0);
        for (const statement of statements) {
            try {
                await this.nativeDb.execute(statement + ';');
            } catch (error) {
                console.log('Migration note:', error);
            }
        }
    }

    async query<T>(sql: string, values: any[] = []): Promise<T[]> {
        if (!this.isInitialized) throw new Error('Database not initialized');
        if (this.useNative && this.nativeDb) {
            const result = await this.nativeDb.query(sql, values);
            return (result.values || []) as T[];
        }
        return this.mockQuery<T>(sql, values);
    }

    private mockQuery<T>(sql: string, values: any[]): T[] {
        const lowerSql = sql.toLowerCase();

        let table = '';
        if (lowerSql.includes('from activities')) table = 'activities';
        else if (lowerSql.includes('from activity_logs')) table = 'activity_logs';

        let results = this.mockStorage.getTable(table);

        // Handle JOINs
        if (lowerSql.includes('left join activities')) {
            const activities = this.mockStorage.getTable('activities');
            results = results.map(log => {
                const activity = activities.find(a => a.id === log.activity_id);
                return { ...log, activity_name: activity?.name || 'Unknown', category: activity?.category || 'Lainnya' };
            });
        }

        // Handle WHERE
        if (lowerSql.includes('where')) {
            if (lowerSql.includes('id = ?') && !lowerSql.includes('activity_id')) {
                results = results.filter(r => r.id === values[0]);
            }
            if (lowerSql.includes('date = ?')) {
                const dateValue = values.find(v => typeof v === 'string' && v.match(/^\d{4}-\d{2}-\d{2}$/));
                if (dateValue) results = results.filter(r => r.date === dateValue);
            }
            if (lowerSql.includes('activity_id = ?')) {
                results = results.filter(r => r.activity_id === values[0]);
            }
            if (lowerSql.includes('status = ?')) {
                const statusValue = values.find(v => v === 'running' || v === 'completed');
                if (statusValue) results = results.filter(r => r.status === statusValue);
            }
            if (lowerSql.includes('date in')) {
                results = results.filter(r => values.includes(r.date));
            }
            if (lowerSql.includes('category = ?')) {
                results = results.filter(r => r.category === values[0]);
            }
        }

        // Handle GROUP BY
        if (lowerSql.includes('group by')) {
            const grouped = new Map<string, any>();

            if (lowerSql.includes('group by a.category') || lowerSql.includes('group by category')) {
                results.forEach(r => {
                    const key = r.category || 'Lainnya';
                    if (grouped.has(key)) {
                        grouped.get(key).total_duration += r.duration_seconds || 0;
                    } else {
                        grouped.set(key, { category: key, total_duration: r.duration_seconds || 0 });
                    }
                });
            } else if (lowerSql.includes('group by al.activity_id, al.date')) {
                results.forEach(r => {
                    const key = `${r.activity_id}-${r.date}`;
                    if (grouped.has(key)) {
                        grouped.get(key).total_duration += r.duration_seconds;
                    } else {
                        grouped.set(key, { activity_id: r.activity_id, activity_name: r.activity_name, category: r.category, total_duration: r.duration_seconds, date: r.date });
                    }
                });
            } else if (lowerSql.includes('group by al.activity_id')) {
                results.forEach(r => {
                    const key = `${r.activity_id}`;
                    if (grouped.has(key)) {
                        grouped.get(key).total_duration += r.duration_seconds;
                    } else {
                        grouped.set(key, { activity_id: r.activity_id, activity_name: r.activity_name, category: r.category, total_duration: r.duration_seconds, date: r.date });
                    }
                });
            } else if (lowerSql.includes('group by date')) {
                results.forEach(r => {
                    const key = r.date;
                    if (grouped.has(key)) {
                        grouped.get(key).total_duration += r.duration_seconds;
                    } else {
                        grouped.set(key, { date: r.date, total_duration: r.duration_seconds });
                    }
                });
            }
            results = Array.from(grouped.values());
        }

        // Handle aggregate functions
        if (lowerSql.includes('count(*)')) return [{ count: results.length }] as T[];
        if (lowerSql.includes('count(distinct category)')) {
            const cats = new Set(results.map(r => r.category));
            return [{ count: cats.size }] as T[];
        }
        if (lowerSql.includes('distinct date')) return [...new Set(results.map(r => r.date))].map(date => ({ date })) as T[];
        if (lowerSql.includes('sum(duration_seconds)') || lowerSql.includes('sum(al.duration_seconds)')) {
            const total = results.reduce((sum, r) => sum + (r.duration_seconds || r.total_duration || 0), 0);
            return [{ total }] as T[];
        }

        // Handle ORDER BY
        if (lowerSql.includes('order by') && lowerSql.includes('desc')) {
            results = results.sort((a, b) => (b.id || 0) - (a.id || 0));
        }

        // Handle LIMIT
        if (lowerSql.includes('limit 1')) {
            results = results.slice(0, 1);
        }

        return results as T[];
    }

    async run(sql: string, values: any[] = []): Promise<DBResult> {
        if (!this.isInitialized) throw new Error('Database not initialized');
        if (this.useNative && this.nativeDb) {
            const result = await this.nativeDb.run(sql, values);
            return { changes: result.changes?.changes || 0, lastId: result.changes?.lastId || 0 };
        }
        return this.mockRun(sql, values);
    }

    private mockRun(sql: string, values: any[]): DBResult {
        const lowerSql = sql.toLowerCase();

        // INSERT activities (name, category)
        if (lowerSql.startsWith('insert into activities')) {
            const id = this.mockStorage.insert('activities', {
                name: values[0],
                category: values[1] || 'Lainnya',
                created_at: new Date().toISOString()
            });
            return { changes: 1, lastId: id };
        }

        // INSERT activity_logs (activity_id, duration_seconds, date, start_time, status)
        if (lowerSql.startsWith('insert into activity_logs')) {
            const id = this.mockStorage.insert('activity_logs', {
                activity_id: values[0],
                duration_seconds: values[1],
                date: values[2],
                start_time: values[3] || null,
                status: values[4] || 'completed'
            });
            return { changes: 1, lastId: id };
        }

        // UPDATE activities
        if (lowerSql.startsWith('update activities')) {
            const success = this.mockStorage.update('activities', values[2], { name: values[0], category: values[1] });
            return { changes: success ? 1 : 0, lastId: 0 };
        }

        // UPDATE activity_logs status
        if (lowerSql.startsWith('update activity_logs')) {
            if (lowerSql.includes('status = ?')) {
                // Find the id in values (last value typically)
                const id = values[values.length - 1];
                const updates: any = { status: values[0] };
                if (lowerSql.includes('duration_seconds = ?')) {
                    updates.duration_seconds = values[1];
                }
                const success = this.mockStorage.update('activity_logs', id, updates);
                return { changes: success ? 1 : 0, lastId: 0 };
            }
        }

        // DELETE
        if (lowerSql.includes('delete from activities') && lowerSql.includes('where id = ?')) {
            const success = this.mockStorage.delete('activities', values[0]);
            return { changes: success ? 1 : 0, lastId: 0 };
        }

        if (lowerSql.includes('delete from activity_logs')) {
            if (lowerSql.includes('where id = ?')) {
                const success = this.mockStorage.delete('activity_logs', values[0]);
                return { changes: success ? 1 : 0, lastId: 0 };
            }
            if (lowerSql.includes('where activity_id = ?')) {
                const deleted = this.mockStorage.deleteWhere('activity_logs', item => item.activity_id === values[0]);
                return { changes: deleted, lastId: 0 };
            }
        }

        return { changes: 0, lastId: 0 };
    }

    async execute(sql: string): Promise<void> {
        if (this.useNative && this.nativeDb) await this.nativeDb.execute(sql);
    }

    async close(): Promise<void> {
        if (this.useNative && this.nativeDb && this.sqliteConnection) {
            await this.sqliteConnection.closeConnection(DATABASE_NAME, false);
            this.nativeDb = null;
        }
        this.isInitialized = false;
    }

    isReady(): boolean { return this.isInitialized; }
    getPlatform(): string { return this.platform; }
    isUsingNative(): boolean { return this.useNative && this.nativeDb !== null; }
}

export const sqliteService = new SQLiteService();
export default sqliteService;
