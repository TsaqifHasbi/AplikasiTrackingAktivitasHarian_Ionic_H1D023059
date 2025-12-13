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


export type ActivityCategory =
    | 'Olahraga'
    | 'Membaca'
    | 'Belajar'
    | 'Beribadah'
    | 'Bekerja'
    | 'Istirahat'
    | 'Hobi'
    | 'Lainnya';

export const ACTIVITY_CATEGORIES: ActivityCategory[] = [
    'Olahraga',
    'Membaca',
    'Belajar',
    'Beribadah',
    'Bekerja',
    'Istirahat',
    'Hobi',
    'Lainnya'
];

export const CATEGORY_COLORS: Record<ActivityCategory, string> = {
    'Olahraga': '#ef4444',
    'Membaca': '#3b82f6',
    'Belajar': '#8b5cf6',
    'Beribadah': '#10b981',
    'Bekerja': '#f59e0b',
    'Istirahat': '#06b6d4',
    'Hobi': '#ec4899',
    'Lainnya': '#64748b'
};

export const CATEGORY_ICONS: Record<ActivityCategory, string> = {
    'Olahraga': 'fitness-outline',
    'Membaca': 'book-outline',
    'Belajar': 'school-outline',
    'Beribadah': 'heart-outline',
    'Bekerja': 'briefcase-outline',
    'Istirahat': 'bed-outline',
    'Hobi': 'color-palette-outline',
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
