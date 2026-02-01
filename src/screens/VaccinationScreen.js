import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    FlatList,
    TouchableOpacity,
    Alert,
    Platform,
    Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useAppContext } from '../context/AppContext';
import VaccineItem from '../components/VaccineItem';
import { colors, shadows } from '../theme/colors';
import { getVaccinesByAge, getAgeInMonths } from '../data/vaccines';

const { width } = Dimensions.get('window');
const isSmallScreen = width < 375;

const VaccinationScreen = () => {
    const { 
        vaccinesData, 
        vaccinations, 
        updateVaccination, 
        childData, 
        clearAllData,
        autoMarkVaccinesByAge 
    } = useAppContext();

    const [filter, setFilter] = useState('all'); // 'all', 'overdue', 'dueNow', 'upcoming', 'applied'
    const [selectedVaccine, setSelectedVaccine] = useState(null);
    const [showDatePicker, setShowDatePicker] = useState(false);
    const [tempDate, setTempDate] = useState(new Date());
    const [showResetConfirmation, setShowResetConfirmation] = useState(false);

    // Auto-mark vaccines when child data is available
    useEffect(() => {
        if (childData?.birthDate && vaccinations) {
            autoMarkVaccinesByAge(childData.birthDate);
        }
    }, [childData?.birthDate]);

    // Get age-based vaccine filtering
    const ageInMonths = childData?.birthDate ? getAgeInMonths(childData.birthDate) : 0;
    const ageBasedVaccines = childData?.birthDate
        ? getVaccinesByAge(childData.birthDate, vaccinations)
        : { overdue: [], dueNow: [], upcoming: [] };

    const appliedVaccines = vaccinesData.filter(v => vaccinations[v.id]?.applied);

    const getFilteredVaccines = () => {
        switch (filter) {
            case 'overdue':
                return ageBasedVaccines.overdue;
            case 'dueNow':
                return ageBasedVaccines.dueNow;
            case 'upcoming':
                return ageBasedVaccines.upcoming;
            case 'applied':
                return appliedVaccines;
            default:
                return vaccinesData;
        }
    };

    const handleToggle = async (vaccine) => {
        const isCurrentlyApplied = vaccinations[vaccine.id]?.applied;

        if (isCurrentlyApplied) {
            Alert.alert(
                'Confirmar',
                `¿Deseas desmarcar la vacuna "${vaccine.name}" como no aplicada?`,
                [
                    { text: 'Cancelar', style: 'cancel' },
                    {
                        text: 'Confirmar',
                        onPress: async () => {
                            await updateVaccination(vaccine.id, false, null);
                        },
                    },
                ]
            );
        } else {
            // Validate date is not before birth
            setSelectedVaccine(vaccine);
            setTempDate(new Date());
            setShowDatePicker(true);
        }
    };

    const handleDateConfirm = async (event, selectedDate) => {
        if (Platform.OS === 'android') {
            setShowDatePicker(false);
        }

        if (selectedDate && selectedVaccine) {
            // Validate date is not before birth
            if (childData?.birthDate && selectedDate < new Date(childData.birthDate)) {
                Alert.alert(
                    'Fecha inválida',
                    'La fecha de aplicación no puede ser anterior a la fecha de nacimiento del niño.',
                    [{ text: 'Entendido' }]
                );
                return;
            }

            // Validate date is not in the future
            if (selectedDate > new Date()) {
                Alert.alert(
                    'Fecha inválida',
                    'La fecha de aplicación no puede ser en el futuro.',
                    [{ text: 'Entendido' }]
                );
                return;
            }

            setTempDate(selectedDate);

            if (Platform.OS === 'android') {
                await updateVaccination(selectedVaccine.id, true, selectedDate);
                setSelectedVaccine(null);
            }
        }
    };

    const confirmIOSDate = async () => {
        if (selectedVaccine) {
            // Validate date
            if (childData?.birthDate && tempDate < new Date(childData.birthDate)) {
                Alert.alert(
                    'Fecha inválida',
                    'La fecha de aplicación no puede ser anterior a la fecha de nacimiento del niño.',
                    [{ text: 'Entendido' }]
                );
                return;
            }

            await updateVaccination(selectedVaccine.id, true, tempDate);
            setShowDatePicker(false);
            setSelectedVaccine(null);
        }
    };

    const handleEditDate = (vaccine) => {
        const currentDate = vaccinations[vaccine.id]?.date
            ? new Date(vaccinations[vaccine.id].date)
            : new Date();

        setSelectedVaccine(vaccine);
        setTempDate(currentDate);
        setShowDatePicker(true);
    };

    const handleResetAllData = async () => {
        Alert.alert(
            'Finalizar Registro',
            '¿Estás seguro de que deseas finalizar el registro? Esta acción eliminará todos los datos del niño, vacunas, visitas y registros de crecimiento. La app quedará lista para un nuevo uso.',
            [
                { text: 'Cancelar', style: 'cancel' },
                {
                    text: 'Finalizar',
                    style: 'destructive',
                    onPress: async () => {
                        const success = await clearAllData();
                        if (success) {
                            setFilter('all');
                            Alert.alert(
                                'Registro Finalizado',
                                'Todos los datos han sido eliminados correctamente. La app está lista para un nuevo registro.',
                                [{ text: 'OK' }]
                            );
                        } else {
                            Alert.alert(
                                'Error',
                                'No se pudieron eliminar los datos. Por favor, intenta nuevamente.',
                                [{ text: 'OK' }]
                            );
                        }
                    },
                },
            ]
        );
    };

    const formatAgeInMonths = (months) => {
        if (months < 12) {
            return `${months} mes${months !== 1 ? 'es' : ''}`;
        }
        const years = Math.floor(months / 12);
        const remainingMonths = months % 12;
        if (remainingMonths === 0) {
            return `${years} año${years > 1 ? 's' : ''}`;
        }
        return `${years} año${years > 1 ? 's' : ''} y ${remainingMonths} mes${remainingMonths !== 1 ? 'es' : ''}`;
    };

    const renderHeader = () => (
        <View style={styles.header}>
            <Text style={styles.title}>Control de Vacunación</Text>
            <Text style={styles.subtitle}>
                {childData?.name
                    ? `Vacunas de ${childData.name} (${formatAgeInMonths(ageInMonths)})`
                    : 'Registra primero los datos del niño'
                }
            </Text>

            {/* Stats */}
            <View style={styles.statsContainer}>
                <TouchableOpacity
                    style={[styles.statCard, { backgroundColor: '#FFEBEE' }, filter === 'overdue' && styles.statCardActive]}
                    onPress={() => setFilter(filter === 'overdue' ? 'all' : 'overdue')}
                >
                    <MaterialCommunityIcons name="alert-circle" size={isSmallScreen ? 20 : 24} color={colors.danger} />
                    <Text style={styles.statNumber}>{ageBasedVaccines.overdue.length}</Text>
                    <Text style={styles.statLabel}>Atrasadas</Text>
                </TouchableOpacity>
                <TouchableOpacity
                    style={[styles.statCard, { backgroundColor: '#FFF3E0' }, filter === 'dueNow' && styles.statCardActive]}
                    onPress={() => setFilter(filter === 'dueNow' ? 'all' : 'dueNow')}
                >
                    <MaterialCommunityIcons name="clock-alert" size={isSmallScreen ? 20 : 24} color={colors.warning} />
                    <Text style={styles.statNumber}>{ageBasedVaccines.dueNow.length}</Text>
                    <Text style={styles.statLabel}>Ahora</Text>
                </TouchableOpacity>
                <TouchableOpacity
                    style={[styles.statCard, { backgroundColor: '#E8F5E9' }, filter === 'applied' && styles.statCardActive]}
                    onPress={() => setFilter(filter === 'applied' ? 'all' : 'applied')}
                >
                    <MaterialCommunityIcons name="check-circle" size={isSmallScreen ? 20 : 24} color={colors.success} />
                    <Text style={styles.statNumber}>{appliedVaccines.length}</Text>
                    <Text style={styles.statLabel}>Aplicadas</Text>
                </TouchableOpacity>
            </View>

            {/* Alert for overdue vaccines */}
            {ageBasedVaccines.overdue.length > 0 && (
                <View style={styles.alertBanner}>
                    <MaterialCommunityIcons name="alert" size={20} color={colors.danger} />
                    <Text style={styles.alertText}>
                        ¡{ageBasedVaccines.overdue.length} vacuna{ageBasedVaccines.overdue.length > 1 ? 's' : ''} atrasada{ageBasedVaccines.overdue.length > 1 ? 's' : ''}!
                        Consulta con tu pediatra.
                    </Text>
                </View>
            )}

            {/* Auto-marked vaccines indicator */}
            {Object.values(vaccinations).some(v => v.autoMarked) && (
                <View style={styles.infoBanner}>
                    <MaterialCommunityIcons name="information" size={20} color={colors.primary} />
                    <Text style={styles.infoText}>
                        Las vacunas completadas automáticamente aparecen marcadas según la edad del bebé.
                    </Text>
                </View>
            )}

            {/* Filter Info */}
            {filter !== 'all' && (
                <View style={styles.filterInfo}>
                    <Text style={styles.filterInfoText}>
                        Mostrando: {
                            filter === 'overdue' ? 'Vacunas atrasadas' :
                                filter === 'dueNow' ? 'Vacunas para aplicar ahora' :
                                    filter === 'upcoming' ? 'Próximas vacunas' :
                                        'Vacunas aplicadas'
                        }
                    </Text>
                    <TouchableOpacity onPress={() => setFilter('all')}>
                        <Text style={styles.filterClear}>Ver todas</Text>
                    </TouchableOpacity>
                </View>
            )}

            {/* Reset Button */}
            {childData && (
                <TouchableOpacity style={styles.resetButton} onPress={handleResetAllData}>
                    <MaterialCommunityIcons name="restart-alert" size={20} color={colors.white} />
                    <Text style={styles.resetButtonText}>Finalizar Registro</Text>
                </TouchableOpacity>
            )}
        </View>
    );

    const filteredVaccines = getFilteredVaccines();

    // Determine vaccine status for visual indication
    const getVaccineStatus = (vaccine) => {
        if (vaccinations[vaccine.id]?.applied) return 'applied';
        if (ageBasedVaccines.overdue.some(v => v.id === vaccine.id)) return 'overdue';
        if (ageBasedVaccines.dueNow.some(v => v.id === vaccine.id)) return 'dueNow';
        return 'upcoming';
    };

    return (
        <SafeAreaView style={styles.safeArea} edges={['top']}>
            <FlatList
                data={filteredVaccines}
                keyExtractor={(item) => item.id}
                ListHeaderComponent={renderHeader}
                renderItem={({ item }) => (
                    <View style={styles.itemContainer}>
                        <View style={[
                            styles.vaccineWrapper,
                            getVaccineStatus(item) === 'overdue' && styles.vaccineOverdue,
                            getVaccineStatus(item) === 'dueNow' && styles.vaccineDueNow,
                        ]}>
                            <VaccineItem
                                vaccine={item}
                                status={vaccinations[item.id]}
                                onToggle={() => handleToggle(item)}
                                onDatePress={() => {
                                    if (vaccinations[item.id]?.applied) {
                                        handleEditDate(item);
                                    }
                                }}
                                isAutoMarked={vaccinations[item.id]?.autoMarked}
                            />
                            {getVaccineStatus(item) === 'overdue' && (
                                <View style={styles.statusBadge}>
                                    <Text style={styles.statusBadgeText}>⚠️ Atrasada</Text>
                                </View>
                            )}
                            {getVaccineStatus(item) === 'dueNow' && (
                                <View style={[styles.statusBadge, { backgroundColor: '#FFF3E0' }]}>
                                    <Text style={[styles.statusBadgeText, { color: colors.warning }]}>🕐 Toca aplicar</Text>
                                </View>
                            )}
                            {vaccinations[item.id]?.autoMarked && (
                                <View style={[styles.statusBadge, { backgroundColor: '#E3F2FD' }]}>
                                    <Text style={[styles.statusBadgeText, { color: colors.primary }]}>✓ Auto-marcada</Text>
                                </View>
                            )}
                        </View>
                    </View>
                )}
                ListEmptyComponent={
                    <View style={styles.emptyContainer}>
                        <MaterialCommunityIcons
                            name={!childData ? 'account-alert' : 'needle-off'}
                            size={50}
                            color={colors.grey}
                        />
                        <Text style={styles.emptyText}>
                            {!childData
                                ? 'Registra los datos del niño para ver las vacunas recomendadas por edad'
                                : filter === 'overdue' ? 'No hay vacunas atrasadas ¡Excelente!'
                                    : filter === 'dueNow' ? 'No hay vacunas por aplicar en este momento'
                                        : filter === 'applied' ? 'Aún no hay vacunas aplicadas'
                                            : 'No hay vacunas'
                            }
                        </Text>
                    </View>
                }
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.listContent}
            />

            {/* Date Picker Modal for iOS */}
            {showDatePicker && Platform.OS === 'ios' && (
                <View style={styles.dateModalOverlay}>
                    <View style={[styles.dateModal, shadows.large]}>
                        <Text style={styles.dateModalTitle} numberOfLines={2}>
                            Fecha de aplicación: {selectedVaccine?.name}
                        </Text>
                        <DateTimePicker
                            value={tempDate}
                            mode="date"
                            display="spinner"
                            onChange={handleDateConfirm}
                            maximumDate={new Date()}
                            minimumDate={childData?.birthDate ? new Date(childData.birthDate) : undefined}
                            locale="es"
                        />
                        <View style={styles.dateModalButtons}>
                            <TouchableOpacity
                                style={[styles.dateModalButton, styles.dateModalCancel]}
                                onPress={() => {
                                    setShowDatePicker(false);
                                    setSelectedVaccine(null);
                                }}
                            >
                                <Text style={styles.dateModalButtonText}>Cancelar</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={[styles.dateModalButton, styles.dateModalConfirm]}
                                onPress={confirmIOSDate}
                            >
                                <Text style={[styles.dateModalButtonText, { color: colors.white }]}>
                                    Confirmar
                                </Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            )}

            {/* Date Picker for Android */}
            {showDatePicker && Platform.OS === 'android' && (
                <DateTimePicker
                    value={tempDate}
                    mode="date"
                    display="default"
                    onChange={handleDateConfirm}
                    maximumDate={new Date()}
                    minimumDate={childData?.birthDate ? new Date(childData.birthDate) : undefined}
                />
            )}
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: colors.background,
    },
    listContent: {
        paddingBottom: 20,
    },
    header: {
        paddingHorizontal: isSmallScreen ? 16 : 20,
        paddingTop: 20,
        paddingBottom: 10,
    },
    title: {
        fontSize: isSmallScreen ? 24 : 28,
        fontWeight: '700',
        color: colors.text,
        marginBottom: 4,
    },
    subtitle: {
        fontSize: isSmallScreen ? 14 : 15,
        color: colors.textLight,
        marginBottom: 20,
    },
    statsContainer: {
        flexDirection: 'row',
        gap: 8,
        marginBottom: 16,
    },
    statCard: {
        flex: 1,
        borderRadius: 14,
        padding: isSmallScreen ? 10 : 12,
        alignItems: 'center',
    },
    statCardActive: {
        borderWidth: 2,
        borderColor: colors.primary,
    },
    statNumber: {
        fontSize: isSmallScreen ? 18 : 20,
        fontWeight: '700',
        color: colors.text,
        marginTop: 4,
    },
    statLabel: {
        fontSize: isSmallScreen ? 10 : 11,
        color: colors.textLight,
        marginTop: 2,
    },
    alertBanner: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#FFEBEE',
        borderRadius: 12,
        padding: 14,
        gap: 10,
        marginBottom: 16,
        borderWidth: 1,
        borderColor: colors.danger,
    },
    alertText: {
        flex: 1,
        fontSize: 13,
        color: colors.danger,
        fontWeight: '600',
    },
    infoBanner: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#E3F2FD',
        borderRadius: 12,
        padding: 12,
        gap: 10,
        marginBottom: 16,
        borderWidth: 1,
        borderColor: colors.primary,
    },
    infoText: {
        flex: 1,
        fontSize: 12,
        color: colors.primary,
        fontWeight: '500',
    },
    filterInfo: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        backgroundColor: colors.white,
        borderRadius: 10,
        padding: 12,
        marginBottom: 12,
    },
    filterInfoText: {
        fontSize: 13,
        color: colors.textLight,
    },
    filterClear: {
        fontSize: 13,
        color: colors.primary,
        fontWeight: '600',
    },
    resetButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: colors.danger,
        borderRadius: 12,
        padding: 14,
        gap: 8,
        marginTop: 8,
        marginBottom: 8,
    },
    resetButtonText: {
        fontSize: 15,
        fontWeight: '600',
        color: colors.white,
    },
    itemContainer: {
        paddingHorizontal: isSmallScreen ? 16 : 20,
    },
    vaccineWrapper: {
        position: 'relative',
    },
    vaccineOverdue: {
        borderLeftWidth: 4,
        borderLeftColor: colors.danger,
        borderRadius: 12,
        marginBottom: 2,
    },
    vaccineDueNow: {
        borderLeftWidth: 4,
        borderLeftColor: colors.warning,
        borderRadius: 12,
        marginBottom: 2,
    },
    statusBadge: {
        position: 'absolute',
        top: 8,
        right: 8,
        backgroundColor: '#FFEBEE',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 6,
    },
    statusBadgeText: {
        fontSize: 10,
        fontWeight: '600',
        color: colors.danger,
    },
    emptyContainer: {
        alignItems: 'center',
        paddingVertical: 60,
        paddingHorizontal: 30,
    },
    emptyText: {
        fontSize: 14,
        color: colors.textLight,
        marginTop: 16,
        textAlign: 'center',
        lineHeight: 20,
    },
    dateModalOverlay: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
    },
    dateModal: {
        backgroundColor: colors.white,
        borderRadius: 20,
        padding: 20,
        width: '100%',
        maxWidth: 340,
    },
    dateModalTitle: {
        fontSize: 16,
        fontWeight: '600',
        color: colors.text,
        textAlign: 'center',
        marginBottom: 10,
    },
    dateModalButtons: {
        flexDirection: 'row',
        gap: 12,
        marginTop: 10,
    },
    dateModalButton: {
        flex: 1,
        paddingVertical: 14,
        borderRadius: 10,
        alignItems: 'center',
    },
    dateModalCancel: {
        backgroundColor: colors.greyLight,
    },
    dateModalConfirm: {
        backgroundColor: colors.primary,
    },
    dateModalButtonText: {
        fontSize: 15,
        fontWeight: '600',
        color: colors.text,
    },
});

export default VaccinationScreen;