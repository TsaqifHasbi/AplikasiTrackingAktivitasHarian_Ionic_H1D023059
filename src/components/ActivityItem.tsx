/**
 * ActivityItem Component
 * Menampilkan satu item aktivitas dengan aksi
 */

import React from 'react';
import {
    IonItem,
    IonLabel,
    IonIcon,
    IonItemSliding,
    IonItemOptions,
    IonItemOption,
    IonBadge,
    IonRippleEffect
} from '@ionic/react';
import {
    playCircleOutline,
    trashOutline,
    createOutline,
    timeOutline
} from 'ionicons/icons';
import { Activity } from '../models/Activity';
import { formatDurationReadable } from '../utils/format';
import './ActivityItem.css';

interface ActivityItemProps {
    activity: Activity;
    totalDuration?: number;
    onStart?: (activity: Activity) => void;
    onEdit?: (activity: Activity) => void;
    onDelete?: (activity: Activity) => void;
    showDuration?: boolean;
}

const ActivityItem: React.FC<ActivityItemProps> = ({
    activity,
    totalDuration = 0,
    onStart,
    onEdit,
    onDelete,
    showDuration = true
}) => {
    const handleStart = () => {
        if (onStart) {
            onStart(activity);
        }
    };

    return (
        <IonItemSliding className="activity-item-sliding">
            <IonItem
                className="activity-item ion-activatable"
                button
                onClick={handleStart}
                detail={false}
            >
                <IonRippleEffect />
                <div className="activity-icon-wrapper">
                    <IonIcon icon={timeOutline} className="activity-icon" />
                </div>
                <IonLabel className="activity-label">
                    <h2 className="activity-name">{activity.name}</h2>
                    {showDuration && totalDuration > 0 && (
                        <p className="activity-duration">
                            Total: {formatDurationReadable(totalDuration)}
                        </p>
                    )}
                </IonLabel>
                <div className="activity-action" slot="end">
                    <IonIcon
                        icon={playCircleOutline}
                        className="play-icon"
                    />
                </div>
            </IonItem>

            <IonItemOptions side="end">
                {onEdit && (
                    <IonItemOption
                        color="primary"
                        onClick={() => onEdit(activity)}
                    >
                        <IonIcon slot="icon-only" icon={createOutline} />
                    </IonItemOption>
                )}
                {onDelete && (
                    <IonItemOption
                        color="danger"
                        onClick={() => onDelete(activity)}
                    >
                        <IonIcon slot="icon-only" icon={trashOutline} />
                    </IonItemOption>
                )}
            </IonItemOptions>
        </IonItemSliding>
    );
};

export default ActivityItem;
