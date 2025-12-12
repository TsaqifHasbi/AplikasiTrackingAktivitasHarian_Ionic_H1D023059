/**
 * Model Activity
 * Representasi aktivitas yang bisa di-tracking
 * Termasuk kategori: Olahraga, Bekerja, Membaca, dll
 */

export interface Activity {
    id?: number;
    name: string;
    category: ActivityCategory;
    created_at?: string;
}

export type ActivityCategory = 'Olahraga' | 'Bekerja' | 'Membaca' | 'Belajar' | 'Lainnya';

export const ACTIVITY_CATEGORIES: ActivityCategory[] = [
    'Olahraga',
    'Bekerja',
    'Membaca',
    'Belajar',
    'Lainnya'
];

export const CATEGORY_COLORS: Record<ActivityCategory, string> = {
    'Olahraga': '#ef4444',
    'Bekerja': '#f59e0b',
    'Membaca': '#3b82f6',
    'Belajar': '#22c55e',
    'Lainnya': '#8b5cf6'
};

export const CATEGORY_ICONS: Record<ActivityCategory, string> = {
    'Olahraga': 'fitness-outline',
    'Bekerja': 'briefcase-outline',
    'Membaca': 'book-outline',
    'Belajar': 'school-outline',
    'Lainnya': 'apps-outline'
};

export interface CreateActivityDTO {
    name: string;
    category: ActivityCategory;
}

export interface UpdateActivityDTO {
    id: number;
    name: string;
    category: ActivityCategory;
}
