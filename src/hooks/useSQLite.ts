/**
 * useSQLite Hook
 * React hook untuk mengelola koneksi SQLite
 */

import { useState, useEffect, useCallback } from 'react';
import { sqliteService } from '../database/sqlite';

interface UseSQLiteReturn {
    isReady: boolean;
    isLoading: boolean;
    error: string | null;
    platform: string;
    isNative: boolean;
    initialize: () => Promise<void>;
}

export const useSQLite = (): UseSQLiteReturn => {
    const [isReady, setIsReady] = useState<boolean>(false);
    const [isLoading, setIsLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);

    const initialize = useCallback(async () => {
        setIsLoading(true);
        setError(null);

        try {
            await sqliteService.initialize();
            setIsReady(true);
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : 'Failed to initialize database';
            console.error('SQLite initialization error:', err);
            setError(errorMessage);
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        initialize();
    }, [initialize]);

    return {
        isReady,
        isLoading,
        error,
        platform: sqliteService.getPlatform(),
        isNative: sqliteService.isUsingNative(),
        initialize
    };
};

export default useSQLite;
