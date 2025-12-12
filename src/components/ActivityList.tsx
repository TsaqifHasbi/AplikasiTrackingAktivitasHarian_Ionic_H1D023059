/**
 * ActivityList Component
 * Menampilkan daftar aktivitas
 */

import React from 'react';
import { IonList, IonText, IonSpinner } from '@ionic/react';
import { Activity } from '../models/Activity';
import { DailyStats } from '../models/ActivityLog';
import ActivityItem from './ActivityItem';
import './ActivityList.css';

interface ActivityListProps {
    activities: Activity[];
    stats?: DailyStats[];
    loading?: boolean;
    emptyMessage?: string;
    onStart?: (activity: Activity) => void;
    onEdit?: (activity: Activity) => void;
    onDelete?: (activity: Activity) => void;
    showDuration?: boolean;
}

const ActivityList: React.FC<ActivityListProps> = ({
    activities,
    stats = [],
    loading = false,
    emptyMessage = 'Belum ada aktivitas',
    onStart,
    onEdit,
    onDelete,
    showDuration = true
}) => {
    // Membuat map untuk total durasi per aktivitas
    const durationMap = stats.reduce((acc, stat) => {
        acc[stat.activity_id] = stat.total_duration;
        return acc;
    }, {} as Record<number, number>);

    if (loading) {
        return (
            <div className="activity-list-loading">
                <IonSpinner name="crescent" color="primary" />
                <IonText color="medium">
                    <p>Memuat aktivitas...</p>
                </IonText>
            </div>
        );
    }

    if (activities.length === 0) {
        return (
            <div className="activity-list-empty">
                <div className="empty-icon">📋</div>
                <IonText color="medium">
                    <h3>{emptyMessage}</h3>
                    <p>Tap tombol + untuk menambah aktivitas baru</p>
                </IonText>
            </div>
        );
    }

    return (
        <IonList className="activity-list" lines="none">
            {activities.map((activity) => (
                <ActivityItem
                    key={activity.id}
                    activity={activity}
                    totalDuration={activity.id ? durationMap[activity.id] : 0}
                    onStart={onStart}
                    onEdit={onEdit}
                    onDelete={onDelete}
                    showDuration={showDuration}
                />
            ))}
        </IonList>
    );
};

export default ActivityList;
