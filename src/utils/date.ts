/**
 * Date Utilities
 * Helper functions untuk manipulasi tanggal
 */

/**
 * Mendapatkan tanggal hari ini dalam format YYYY-MM-DD
 */
export const getTodayDate = (): string => {
    const today = new Date();
    return today.toISOString().split('T')[0];
};

/**
 * Mendapatkan tanggal N hari yang lalu
 */
export const getDateDaysAgo = (days: number): string => {
    const date = new Date();
    date.setDate(date.getDate() - days);
    return date.toISOString().split('T')[0];
};

/**
 * Mendapatkan array tanggal untuk 7 hari terakhir
 */
export const getLast7Days = (): string[] => {
    const dates: string[] = [];
    for (let i = 6; i >= 0; i--) {
        dates.push(getDateDaysAgo(i));
    }
    return dates;
};

/**
 * Format tanggal untuk display
 */
export const formatDisplayDate = (dateString: string): string => {
    const date = new Date(dateString);
    return date.toLocaleDateString('id-ID', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
};

/**
 * Mendapatkan nama hari dari tanggal
 */
export const getDayName = (dateString: string): string => {
    const date = new Date(dateString);
    return date.toLocaleDateString('id-ID', { weekday: 'short' });
};

/**
 * Mendapatkan nama hari singkat (Sen, Sel, Rab, dll)
 */
export const getShortDayName = (dateString: string): string => {
    const days = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
    const date = new Date(dateString);
    return days[date.getDay()];
};

/**
 * Parse ISO date string ke Date object
 */
export const parseISODate = (dateString: string): Date => {
    return new Date(dateString);
};

/**
 * Cek apakah tanggal adalah hari ini
 */
export const isToday = (dateString: string): boolean => {
    return dateString === getTodayDate();
};
