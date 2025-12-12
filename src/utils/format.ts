/**
 * Format Utilities
 * Helper functions untuk format display
 */

/**
 * Format durasi detik ke format HH:MM:SS
 */
export const formatDuration = (seconds: number): string => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;

    const parts: string[] = [];

    if (hrs > 0) {
        parts.push(hrs.toString().padStart(2, '0'));
    }
    parts.push(mins.toString().padStart(2, '0'));
    parts.push(secs.toString().padStart(2, '0'));

    return parts.join(':');
};

/**
 * Format durasi ke format yang lebih readable
 * Contoh: "1j 30m", "45m", "30d"
 */
export const formatDurationReadable = (seconds: number): string => {
    if (seconds < 60) {
        return `${seconds}d`;
    }

    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);

    if (hrs > 0) {
        return mins > 0 ? `${hrs}j ${mins}m` : `${hrs}j`;
    }

    return `${mins}m`;
};

/**
 * Format durasi ke menit (untuk chart)
 */
export const secondsToMinutes = (seconds: number): number => {
    return Math.round(seconds / 60);
};

/**
 * Format durasi ke jam (untuk chart)
 */
export const secondsToHours = (seconds: number): number => {
    return Math.round((seconds / 3600) * 100) / 100;
};

/**
 * Capitalize first letter
 */
export const capitalize = (str: string): string => {
    return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
};

/**
 * Truncate text dengan ellipsis
 */
export const truncate = (str: string, maxLength: number): string => {
    if (str.length <= maxLength) return str;
    return str.slice(0, maxLength - 3) + '...';
};
