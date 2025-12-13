/**
 * AddActivity Page
 * Halaman untuk menambah atau edit aktivitas dengan kategori
 */

import React, { useState, useEffect } from 'react';
import {
    IonContent,
    IonHeader,
    IonPage,
    IonTitle,
    IonToolbar,
    IonButtons,
    IonBackButton,
    IonButton,
    IonInput,
    IonLabel,
    IonToast,
    IonIcon
} from '@ionic/react';
import {
    checkmarkCircle,
    alertCircle,
    fitnessOutline,
    briefcaseOutline,
    bookOutline,
    schoolOutline,
    appsOutline,
    heartOutline,
    bedOutline,
    colorPaletteOutline
} from 'ionicons/icons';
import { useHistory, useParams, useLocation } from 'react-router-dom';
import { activityService } from '../../services/activityService';
import { Activity, ActivityCategory, ACTIVITY_CATEGORIES, CATEGORY_COLORS } from '../../models/Activity';
import './AddActivity.css';

interface RouteParams {
    id?: string;
}

interface LocationState {
    activity?: Activity;
}

const getCategoryIcon = (category: ActivityCategory) => {
    const icons: Record<ActivityCategory, string> = {
        'Olahraga': fitnessOutline,
        'Membaca': bookOutline,
        'Belajar': schoolOutline,
        'Beribadah': heartOutline,
        'Bekerja': briefcaseOutline,
        'Istirahat': bedOutline,
        'Hobi': colorPaletteOutline,
        'Lainnya': appsOutline
    };
    return icons[category] || appsOutline;
};

const AddActivity: React.FC = () => {
    const history = useHistory();
    const { id } = useParams<RouteParams>();
    const location = useLocation<LocationState>();

    const isEditMode = !!id;
    const existingActivity = location.state?.activity;

    const [name, setName] = useState<string>('');
    const [category, setCategory] = useState<ActivityCategory>('Lainnya');
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [showToast, setShowToast] = useState<boolean>(false);
    const [toastMessage, setToastMessage] = useState<string>('');
    const [toastColor, setToastColor] = useState<string>('danger');
    const [nameError, setNameError] = useState<string>('');

    useEffect(() => {
        if (isEditMode && existingActivity) {
            setName(existingActivity.name);
            setCategory(existingActivity.category);
        }
    }, [isEditMode, existingActivity]);

    const validateName = (value: string): boolean => {
        if (!value.trim()) {
            setNameError('Nama aktivitas tidak boleh kosong');
            return false;
        }
        if (value.trim().length < 2) {
            setNameError('Nama aktivitas minimal 2 karakter');
            return false;
        }
        if (value.trim().length > 50) {
            setNameError('Nama aktivitas maksimal 50 karakter');
            return false;
        }
        setNameError('');
        return true;
    };

    const handleNameChange = (value: string) => {
        setName(value);
        if (value) {
            validateName(value);
        } else {
            setNameError('');
        }
    };

    const handleSubmit = async () => {
        if (!validateName(name)) {
            return;
        }

        setIsLoading(true);

        try {
            const isExists = await activityService.isNameExists(
                name.trim(),
                isEditMode && existingActivity?.id ? existingActivity.id : undefined
            );

            if (isExists) {
                setToastMessage('Nama aktivitas sudah ada');
                setToastColor('danger');
                setShowToast(true);
                setIsLoading(false);
                return;
            }

            if (isEditMode && existingActivity?.id) {
                await activityService.update({
                    id: existingActivity.id,
                    name: name.trim(),
                    category
                });
                setToastMessage('Aktivitas berhasil diperbarui');
            } else {
                await activityService.create({
                    name: name.trim(),
                    category
                });
                setToastMessage('Aktivitas berhasil ditambahkan');
            }

            setToastColor('success');
            setShowToast(true);

            setTimeout(() => {
                history.goBack();
            }, 500);
        } catch (error) {
            console.error('Error saving activity:', error);
            setToastMessage('Gagal menyimpan aktivitas');
            setToastColor('danger');
            setShowToast(true);
        } finally {
            setIsLoading(false);
        }
    };

    // Template aktivitas populer dengan kategori
    const popularActivities = [
        { name: 'Gym', category: 'Olahraga' as ActivityCategory },
        { name: 'Joging', category: 'Olahraga' as ActivityCategory },
        { name: 'Membaca Buku', category: 'Membaca' as ActivityCategory },
        { name: 'Belajar Coding', category: 'Belajar' as ActivityCategory },
        { name: 'Meeting', category: 'Bekerja' as ActivityCategory },
        { name: 'Meditasi', category: 'Lainnya' as ActivityCategory },
    ];

    const handleSelectPopular = (activity: { name: string; category: ActivityCategory }) => {
        setName(activity.name);
        setCategory(activity.category);
        validateName(activity.name);
    };

    return (
        <IonPage>
            <IonHeader className="ion-no-border">
                <IonToolbar className="add-activity-toolbar">
                    <IonButtons slot="start">
                        <IonBackButton defaultHref="/home" text="" color="dark" />
                    </IonButtons>
                    <IonTitle>{isEditMode ? 'Edit Aktivitas' : 'Tambah Aktivitas'}</IonTitle>
                    <IonButtons slot="end">
                        <IonButton
                            onClick={handleSubmit}
                            disabled={isLoading || !name.trim()}
                        >
                            <IonIcon slot="icon-only" icon={checkmarkCircle} color="primary" />
                        </IonButton>
                    </IonButtons>
                </IonToolbar>
            </IonHeader>

            <IonContent fullscreen className="add-activity-content">
                <div className="form-container">
                    {/* Name Input */}
                    <div className="input-section">
                        <IonLabel className="input-label">Nama Aktivitas</IonLabel>
                        <div className={`input-wrapper ${nameError ? 'has-error' : ''}`}>
                            <IonInput
                                value={name}
                                placeholder="Contoh: Gym, Membaca, Meeting..."
                                onIonInput={(e) => handleNameChange(e.detail.value || '')}
                                className="activity-input"
                                maxlength={50}
                                clearInput
                            />
                        </div>
                        {nameError && (
                            <div className="error-message">
                                <IonIcon icon={alertCircle} />
                                <span>{nameError}</span>
                            </div>
                        )}
                        <div className="input-hint">{name.length}/50 karakter</div>
                    </div>

                    {/* Category Select */}
                    <div className="input-section">
                        <IonLabel className="input-label">Kategori</IonLabel>
                        <div className="category-grid">
                            {ACTIVITY_CATEGORIES.map((cat) => (
                                <button
                                    key={cat}
                                    className={`category-btn ${category === cat ? 'selected' : ''}`}
                                    onClick={() => setCategory(cat)}
                                    style={{
                                        borderColor: category === cat ? CATEGORY_COLORS[cat] : 'transparent',
                                        backgroundColor: category === cat ? `${CATEGORY_COLORS[cat]}15` : '#f3f4f6'
                                    }}
                                >
                                    <IonIcon
                                        icon={getCategoryIcon(cat)}
                                        style={{ color: CATEGORY_COLORS[cat] }}
                                    />
                                    <span style={{ color: category === cat ? CATEGORY_COLORS[cat] : '#6b7280' }}>
                                        {cat}
                                    </span>
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Popular Activities */}
                    {!isEditMode && (
                        <div className="popular-section">
                            <IonLabel className="section-label">Atau pilih aktivitas populer:</IonLabel>
                            <div className="popular-grid">
                                {popularActivities.map((activity, index) => (
                                    <button
                                        key={index}
                                        className="popular-chip"
                                        onClick={() => handleSelectPopular(activity)}
                                        style={{
                                            backgroundColor: `${CATEGORY_COLORS[activity.category]}15`,
                                            borderColor: `${CATEGORY_COLORS[activity.category]}30`
                                        }}
                                    >
                                        <IonIcon
                                            icon={getCategoryIcon(activity.category)}
                                            style={{ color: CATEGORY_COLORS[activity.category] }}
                                        />
                                        <span>{activity.name}</span>
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Submit Button */}
                    <IonButton
                        expand="block"
                        className="submit-button"
                        onClick={handleSubmit}
                        disabled={isLoading || !name.trim()}
                    >
                        {isLoading ? 'Menyimpan...' : (isEditMode ? 'Simpan Perubahan' : 'Tambah Aktivitas')}
                    </IonButton>
                </div>

                <IonToast
                    isOpen={showToast}
                    onDidDismiss={() => setShowToast(false)}
                    message={toastMessage}
                    duration={2000}
                    position="bottom"
                    color={toastColor}
                />
            </IonContent>
        </IonPage>
    );
};

export default AddActivity;
