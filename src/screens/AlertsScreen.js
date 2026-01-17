import React from 'react';
import {
    View,
    Text,
    StyleSheet,
    FlatList,
    Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useAppContext } from '../context/AppContext';
import { colors, shadows } from '../theme/colors';
import { getVaccinesByAge, getAgeInMonths } from '../data/vaccines';

const { width } = Dimensions.get('window');
const isSmallScreen = width < 375;

const AlertsScreen = () => {
    const { getUpcomingEvents, childData, vaccinations, visits } = useAppContext();

    const upcomingEvents = getUpcomingEvents();

    // Get age-based vaccine info
    const ageInMonths = childData?.birthDate ? getAgeInMonths(childData.birthDate) : 0;
    const ageBasedVaccines = childData?.birthDate
        ? getVaccinesByAge(childData.birthDate, vaccinations)
        : { overdue: [], dueNow: [], upcoming: [] };

    const formatDate = (dateString) => {
        if (!dateString) return '';
        const date = new Date(dateString);
        return date.toLocaleDateString('es-ES', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
        });
    };

    // Build alerts list
    const getAlerts = () => {
        const alerts = [];

        // Alert: No child registered
        if (!childData) {
            alerts.push({
                id: 'no_child',
                type: 'warning',
                icon: 'account-alert',
                title: 'Sin niño registrado',
                description: 'Registra los datos del niño para ver alertas personalizadas',
                priority: 1,
            });
        }

        // Alert: Overdue vaccines (high priority)
        if (ageBasedVaccines.overdue.length > 0) {
            alerts.push({
                id: 'overdue_vaccines',
                type: 'danger',
                icon: 'needle',
                title: `${ageBasedVaccines.overdue.length} Vacuna${ageBasedVaccines.overdue.length > 1 ? 's' : ''} Atrasada${ageBasedVaccines.overdue.length > 1 ? 's' : ''}`,
                description: ageBasedVaccines.overdue.slice(0, 3).map(v => v.name).join(', ') +
                    (ageBasedVaccines.overdue.length > 3 ? ` y ${ageBasedVaccines.overdue.length - 3} más` : ''),
                priority: 2,
            });
        }

        // Alert: Vaccines due now
        if (ageBasedVaccines.dueNow.length > 0) {
            alerts.push({
                id: 'due_vaccines',
                type: 'warning',
                icon: 'clock-alert',
                title: `${ageBasedVaccines.dueNow.length} Vacuna${ageBasedVaccines.dueNow.length > 1 ? 's' : ''} por Aplicar`,
                description: ageBasedVaccines.dueNow.slice(0, 3).map(v => v.name).join(', ') +
                    (ageBasedVaccines.dueNow.length > 3 ? ` y ${ageBasedVaccines.dueNow.length - 3} más` : ''),
                priority: 3,
            });
        }

        // Alert: Upcoming appointments
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const upcomingAppointments = visits.filter(v =>
            v.nextAppointment && new Date(v.nextAppointment) >= today
        ).sort((a, b) => new Date(a.nextAppointment) - new Date(b.nextAppointment));

        if (upcomingAppointments.length > 0) {
            const nextAppt = upcomingAppointments[0];
            const apptDate = new Date(nextAppt.nextAppointment);
            const daysUntil = Math.ceil((apptDate - today) / (1000 * 60 * 60 * 24));

            alerts.push({
                id: 'next_appointment',
                type: daysUntil <= 3 ? 'warning' : 'info',
                icon: 'calendar-check',
                title: 'Próxima Cita Médica',
                description: `${formatDate(nextAppt.nextAppointment)} con ${nextAppt.doctor}${daysUntil <= 3 ? ' - ¡Pronto!' : ''}`,
                priority: 4,
            });
        }

        // Alert: No recent checkups
        if (childData && visits.length === 0) {
            alerts.push({
                id: 'no_visits',
                type: 'info',
                icon: 'stethoscope',
                title: 'Sin controles registrados',
                description: 'Registra las visitas médicas del niño para llevar un seguimiento',
                priority: 5,
            });
        }

        // Info: All vaccines up to date
        if (childData && ageBasedVaccines.overdue.length === 0 && ageBasedVaccines.dueNow.length === 0) {
            alerts.push({
                id: 'vaccines_ok',
                type: 'success',
                icon: 'check-circle',
                title: '¡Vacunas al día!',
                description: 'Todas las vacunas correspondientes a la edad están aplicadas',
                priority: 6,
            });
        }

        return alerts.sort((a, b) => a.priority - b.priority);
    };

    const alerts = getAlerts();

    const getAlertStyle = (type) => {
        switch (type) {
            case 'danger':
                return { bg: '#FFEBEE', color: colors.danger, borderColor: colors.danger };
            case 'warning':
                return { bg: '#FFF3E0', color: colors.warning, borderColor: colors.warning };
            case 'success':
                return { bg: '#E8F5E9', color: colors.success, borderColor: colors.success };
            default:
                return { bg: '#E3F2FD', color: colors.primary, borderColor: colors.primary };
        }
    };

    const renderAlertItem = ({ item }) => {
        const style = getAlertStyle(item.type);

        return (
            <View style={[styles.alertCard, shadows.small, { backgroundColor: style.bg, borderLeftColor: style.borderColor }]}>
                <View style={[styles.alertIcon, { backgroundColor: style.bg }]}>
                    <MaterialCommunityIcons
                        name={item.icon}
                        size={24}
                        color={style.color}
                    />
                </View>
                <View style={styles.alertContent}>
                    <Text style={[styles.alertTitle, { color: style.color }]}>{item.title}</Text>
                    <Text style={styles.alertDescription}>{item.description}</Text>
                </View>
            </View>
        );
    };

    const renderHeader = () => (
        <View style={styles.header}>
            <Text style={styles.title}>Alertas y Recordatorios</Text>
            <Text style={styles.subtitle}>
                {childData?.name ? `Estado de salud de ${childData.name}` : 'Próximos eventos de salud'}
            </Text>

            {/* Privacy reminder */}
            <View style={[styles.privacyCard, shadows.small]}>
                <MaterialCommunityIcons name="shield-check" size={24} color={colors.primary} />
                <View style={styles.privacyContent}>
                    <Text style={styles.privacyTitle}>Tus datos están seguros</Text>
                    <Text style={styles.privacyText}>
                        Toda la información se guarda únicamente en tu dispositivo
                    </Text>
                </View>
            </View>

            {/* Summary Stats */}
            {childData && (
                <View style={styles.statsContainer}>
                    <View style={[styles.statCard, { backgroundColor: ageBasedVaccines.overdue.length > 0 ? '#FFEBEE' : '#E8F5E9' }]}>
                        <MaterialCommunityIcons
                            name={ageBasedVaccines.overdue.length > 0 ? 'alert-circle' : 'check-circle'}
                            size={isSmallScreen ? 20 : 24}
                            color={ageBasedVaccines.overdue.length > 0 ? colors.danger : colors.success}
                        />
                        <Text style={styles.statNumber}>{ageBasedVaccines.overdue.length}</Text>
                        <Text style={styles.statLabel}>Atrasadas</Text>
                    </View>
                    <View style={[styles.statCard, { backgroundColor: '#FFF3E0' }]}>
                        <MaterialCommunityIcons name="clock-alert" size={isSmallScreen ? 20 : 24} color={colors.warning} />
                        <Text style={styles.statNumber}>{ageBasedVaccines.dueNow.length}</Text>
                        <Text style={styles.statLabel}>Por aplicar</Text>
                    </View>
                    <View style={[styles.statCard, { backgroundColor: '#E3F2FD' }]}>
                        <MaterialCommunityIcons name="calendar" size={isSmallScreen ? 20 : 24} color={colors.primary} />
                        <Text style={styles.statNumber}>
                            {visits.filter(v => v.nextAppointment && new Date(v.nextAppointment) >= new Date()).length}
                        </Text>
                        <Text style={styles.statLabel}>Citas</Text>
                    </View>
                </View>
            )}

            <Text style={styles.sectionTitle}>Alertas Activas</Text>
        </View>
    );

    return (
        <SafeAreaView style={styles.safeArea} edges={['top']}>
            <FlatList
                data={alerts}
                keyExtractor={(item) => item.id}
                ListHeaderComponent={renderHeader}
                renderItem={renderAlertItem}
                ListEmptyComponent={
                    <View style={styles.emptyContainer}>
                        <MaterialCommunityIcons
                            name="bell-check"
                            size={60}
                            color={colors.success}
                        />
                        <Text style={styles.emptyTitle}>¡Todo en orden!</Text>
                        <Text style={styles.emptyText}>
                            No hay alertas pendientes. Sigue así.
                        </Text>
                    </View>
                }
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.listContent}
            />
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: colors.background,
    },
    listContent: {
        paddingBottom: 100,
        paddingHorizontal: isSmallScreen ? 16 : 20,
    },
    header: {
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
    privacyCard: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: colors.white,
        borderRadius: 14,
        padding: 16,
        marginBottom: 16,
        gap: 12,
    },
    privacyContent: {
        flex: 1,
    },
    privacyTitle: {
        fontSize: 14,
        fontWeight: '600',
        color: colors.text,
        marginBottom: 2,
    },
    privacyText: {
        fontSize: 12,
        color: colors.textLight,
    },
    statsContainer: {
        flexDirection: 'row',
        gap: 8,
        marginBottom: 20,
    },
    statCard: {
        flex: 1,
        borderRadius: 14,
        padding: isSmallScreen ? 10 : 12,
        alignItems: 'center',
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
    sectionTitle: {
        fontSize: isSmallScreen ? 16 : 18,
        fontWeight: '600',
        color: colors.text,
        marginBottom: 14,
    },
    alertCard: {
        flexDirection: 'row',
        alignItems: 'center',
        borderRadius: 12,
        padding: 14,
        marginBottom: 10,
        gap: 12,
        borderLeftWidth: 4,
    },
    alertIcon: {
        width: 44,
        height: 44,
        borderRadius: 22,
        alignItems: 'center',
        justifyContent: 'center',
    },
    alertContent: {
        flex: 1,
    },
    alertTitle: {
        fontSize: 15,
        fontWeight: '700',
        marginBottom: 2,
    },
    alertDescription: {
        fontSize: 13,
        color: colors.textLight,
        lineHeight: 18,
    },
    emptyContainer: {
        alignItems: 'center',
        paddingVertical: 60,
        paddingHorizontal: 30,
    },
    emptyTitle: {
        fontSize: 20,
        fontWeight: '600',
        color: colors.success,
        marginTop: 16,
        marginBottom: 8,
    },
    emptyText: {
        fontSize: 14,
        color: colors.textLight,
        textAlign: 'center',
        lineHeight: 20,
    },
});

export default AlertsScreen;
