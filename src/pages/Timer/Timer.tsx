/**
 * Timer Page
 * Halaman untuk tracking waktu aktivitas dengan timer
 */

import React, { useState, useEffect, useCallback } from 'react';
import {
    IonContent,
    IonHeader,
    IonPage,
    IonTitle,
    IonToolbar,
    IonButtons,
    IonBackButton,
    IonButton,
    IonIcon,
    IonToast,
    IonAlert
} from '@ionic/react';
import {
    playOutline,
    pauseOutline,
    stopOutline,
    refreshOutline,
    checkmarkCircleOutline
} from 'ionicons/icons';
import { useHistory, useParams, useLocation } from 'react-router-dom';
import { useTimer } from '../../hooks/useTimer';
import { activityService } from '../../services/activityService';
import { activityLogService } from '../../services/activityLogService';
import { Activity } from '../../models/Activity';
import { getTodayDate } from '../../utils/date';
import { formatDurationReadable } from '../../utils/format';
import './Timer.css';

interface RouteParams {
    activityId: string;
}

interface LocationState {
    activity?: Activity;
}

const Timer: React.FC = () => {
    const history = useHistory();
    const { activityId } = useParams<RouteParams>();
    const location = useLocation<LocationState>();

    const [activity, setActivity] = useState<Activity | null>(location.state?.activity || null);
    const [showToast, setShowToast] = useState<boolean>(false);
    const [toastMessage, setToastMessage] = useState<string>('');
    const [showSaveAlert, setShowSaveAlert] = useState<boolean>(false);
    const [showDiscardAlert, setShowDiscardAlert] = useState<boolean>(false);
    const [, setIsSaving] = useState<boolean>(false);

    const {
        elapsedTime,
        status,
        isRunning,
        start,
        pause,
        resume,
        stop,
        reset,
        formattedTime
    } = useTimer();

    // Load activity if not passed via state
    useEffect(() => {
        const loadActivity = async () => {
            if (!activity && activityId) {
                try {
                    const data = await activityService.getById(parseInt(activityId));
                    if (data) {
                        setActivity(data);
                    } else {
                        setToastMessage('Aktivitas tidak ditemukan');
                        setShowToast(true);
                        setTimeout(() => history.goBack(), 1500);
                    }
                } catch (error) {
                    console.error('Error loading activity:', error);
                    setToastMessage('Gagal memuat aktivitas');
                    setShowToast(true);
                }
            }
        };

        loadActivity();
    }, [activityId, activity, history]);

    const handleStartPause = () => {
        if (status === 'idle') {
            start();
        } else if (status === 'running') {
            pause();
        } else if (status === 'paused') {
            resume();
        }
    };

    const handleStop = () => {
        if (elapsedTime > 0) {
            setShowSaveAlert(true);
        } else {
            reset();
        }
    };

    const handleSave = async () => {
        if (!activity?.id) return;

        setIsSaving(true);
        const duration = stop();

        try {
            await activityLogService.create({
                activity_id: activity.id,
                duration_seconds: duration,
                date: getTodayDate()
            });

            setToastMessage(`Tersimpan! ${formatDurationReadable(duration)}`);
            setShowToast(true);

            setTimeout(() => {
                history.goBack();
            }, 1000);
        } catch (error) {
            console.error('Error saving log:', error);
            setToastMessage('Gagal menyimpan');
            setShowToast(true);
        } finally {
            setIsSaving(false);
            setShowSaveAlert(false);
        }
    };

    const handleDiscard = () => {
        reset();
        setShowSaveAlert(false);
    };

    const handleReset = () => {
        if (elapsedTime > 0) {
            setShowDiscardAlert(true);
        }
    };

    const confirmReset = () => {
        reset();
        setShowDiscardAlert(false);
    };

    // Handler untuk back press (bisa digunakan untuk hardware back button)
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const _handleBackPress = useCallback(() => {
        if (elapsedTime > 0 && status !== 'idle') {
            setShowSaveAlert(true);
            return false;
        }
        return true;
    }, [elapsedTime, status]);

    // Get timer display color based on status
    const getTimerColor = () => {
        switch (status) {
            case 'running':
                return 'timer-running';
            case 'paused':
                return 'timer-paused';
            default:
                return 'timer-idle';
        }
    };

    return (
        <IonPage>
            <IonHeader className="ion-no-border">
                <IonToolbar className="timer-toolbar">
                    <IonButtons slot="start">
                        <IonBackButton
                            defaultHref="/home"
                            text=""
                        />
                    </IonButtons>
                    <IonTitle>Timer</IonTitle>
                </IonToolbar>
            </IonHeader>

            <IonContent fullscreen className="timer-content">
                <div className="timer-container">
                    {/* Activity Name */}
                    <div className="activity-header">
                        <div className="activity-badge">
                            {activity?.name || 'Memuat...'}
                        </div>
                    </div>

                    {/* Timer Display */}
                    <div className={`timer-display ${getTimerColor()}`}>
                        <div className="timer-ring">
                            <svg className="timer-svg" viewBox="0 0 200 200">
                                <circle
                                    className="timer-circle-bg"
                                    cx="100"
                                    cy="100"
                                    r="90"
                                    fill="none"
                                    strokeWidth="8"
                                />
                                <circle
                                    className={`timer-circle-progress ${status === 'running' ? 'animating' : ''}`}
                                    cx="100"
                                    cy="100"
                                    r="90"
                                    fill="none"
                                    strokeWidth="8"
                                    strokeLinecap="round"
                                    style={{
                                        strokeDasharray: `${(elapsedTime % 60) * 9.42} 565.48`
                                    }}
                                />
                            </svg>
                            <div className="timer-text">
                                <span className="timer-value">{formattedTime}</span>
                                <span className="timer-status">
                                    {status === 'running' && 'Berjalan'}
                                    {status === 'paused' && 'Dijeda'}
                                    {status === 'idle' && 'Siap'}
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Control Buttons */}
                    <div className="timer-controls">
                        {/* Reset Button */}
                        <button
                            className="control-btn secondary"
                            onClick={handleReset}
                            disabled={elapsedTime === 0}
                            aria-label="Reset timer"
                        >
                            <IonIcon icon={refreshOutline} />
                        </button>

                        {/* Main Play/Pause Button */}
                        <button
                            className={`control-btn primary ${isRunning ? 'running' : ''}`}
                            onClick={handleStartPause}
                            aria-label={isRunning ? 'Jeda timer' : 'Mulai timer'}
                        >
                            <IonIcon icon={isRunning ? pauseOutline : playOutline} />
                        </button>

                        {/* Stop/Save Button */}
                        <button
                            className="control-btn secondary danger"
                            onClick={handleStop}
                            disabled={elapsedTime === 0}
                            aria-label="Hentikan dan simpan"
                        >
                            <IonIcon icon={stopOutline} />
                        </button>
                    </div>

                    {/* Quick Save Button (when paused with time) */}
                    {status === 'paused' && elapsedTime > 0 && (
                        <IonButton
                            expand="block"
                            className="save-button"
                            onClick={() => setShowSaveAlert(true)}
                        >
                            <IonIcon slot="start" icon={checkmarkCircleOutline} />
                            Simpan ({formatDurationReadable(elapsedTime)})
                        </IonButton>
                    )}

                    {/* Instructions */}
                    <div className="timer-instructions">
                        <p>
                            {status === 'idle' && 'Tap tombol play untuk mulai tracking'}
                            {status === 'running' && 'Timer sedang berjalan...'}
                            {status === 'paused' && 'Timer dijeda. Lanjutkan atau simpan.'}
                        </p>
                    </div>
                </div>

                {/* Save Confirmation Alert */}
                <IonAlert
                    isOpen={showSaveAlert}
                    onDidDismiss={() => setShowSaveAlert(false)}
                    header="Simpan Aktivitas?"
                    message={`Simpan durasi ${formatDurationReadable(elapsedTime)} untuk "${activity?.name}"?`}
                    buttons={[
                        {
                            text: 'Buang',
                            role: 'destructive',
                            handler: handleDiscard
                        },
                        {
                            text: 'Simpan',
                            handler: handleSave
                        }
                    ]}
                />

                {/* Discard Confirmation Alert */}
                <IonAlert
                    isOpen={showDiscardAlert}
                    onDidDismiss={() => setShowDiscardAlert(false)}
                    header="Reset Timer?"
                    message="Semua waktu yang tercatat akan hilang."
                    buttons={[
                        {
                            text: 'Batal',
                            role: 'cancel'
                        },
                        {
                            text: 'Reset',
                            role: 'destructive',
                            handler: confirmReset
                        }
                    ]}
                />

                {/* Toast */}
                <IonToast
                    isOpen={showToast}
                    onDidDismiss={() => setShowToast(false)}
                    message={toastMessage}
                    duration={2000}
                    position="bottom"
                />
            </IonContent>
        </IonPage>
    );
};

export default Timer;
