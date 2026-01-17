import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    Image,
    Dimensions,
    TouchableOpacity,
    Share,
    Alert,
    Animated,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useAppContext } from '../context/AppContext';
import { colors, shadows } from '../theme/colors';

const { width } = Dimensions.get('window');
const isSmallScreen = width < 375;

const HomeScreen = ({ navigation }) => {
    const { childData, getUpcomingEvents, vaccinations, getAppliedVaccines } = useAppContext();
    const [greeting, setGreeting] = useState('');

    useEffect(() => {
        const hour = new Date().getHours();
        if (hour < 12) setGreeting('Buenos días');
        else if (hour < 18) setGreeting('Buenas tardes');
        else setGreeting('Buenas noches');
    }, []);

    const upcomingEvents = getUpcomingEvents();
    const nextEvent = upcomingEvents.length > 0 ? upcomingEvents[0] : null;

    // Calculate vaccine progress
    const totalVaccines = 20; // Approximate total to check against (major ones)
    const appliedCount = getAppliedVaccines().length;
    const progress = Math.min(100, Math.round((appliedCount / totalVaccines) * 100));

    const handleExport = async () => {
        if (!childData) {
            Alert.alert('Sin Datos', 'Registra al niño primero para compartir su historial.');
            return;
        }

        const today = new Date().toLocaleDateString('es-ES');
        let message = `🏥 REPORTE SALUDKID\n\n`;
        message += `📅 Fecha: ${today}\n\n`;
        message += `PERSONAL:\n`;
        message += `👤 Nombre: ${childData.name}\n`;
        message += `🎂 Nacimiento: ${new Date(childData.birthDate).toLocaleDateString('es-ES')}\n`;
        message += `🩸 Grupo: ${childData.bloodType}\n`;
        message += `🦠 Alergias: ${childData.allergies || 'Ninguna'}\n\n`;

        // Vaccines
        message += `💉 VACUNAS APLICADAS (${appliedCount}):\n`;
        const applied = getAppliedVaccines();
        if (applied.length > 0) {
            applied.forEach(v => {
                message += `✓ ${v.name}\n`;
            });
        } else {
            message += `(Ninguna registrada)\n`;
        }

        message += `\n📱 Generado por SaludKid App`;

        try {
            await Share.share({ message, title: `Reporte SaludKid - ${childData.name}` });
        } catch (error) {
            console.error(error);
        }
    };

    return (
        <SafeAreaView style={styles.safeArea}>
            <ScrollView
                style={styles.container}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.scrollContent}
            >
                {/* Header */}
                <View style={styles.header}>
                    <View>
                        <Text style={styles.greeting}>{greeting},</Text>
                        <Text style={styles.userName}>{childData?.name || 'Mamá/Papá'}</Text>
                    </View>
                    <TouchableOpacity
                        style={[styles.profileButton, shadows.small]}
                        onPress={() => navigation.navigate('Datos')}
                    >
                        {childData?.gender === 'Femenino' ? (
                            <MaterialCommunityIcons name="face-woman" size={30} color={colors.primary} />
                        ) : (
                            <MaterialCommunityIcons name="face-man" size={30} color={colors.primary} />
                        )}
                    </TouchableOpacity>
                </View>

                {/* Status Card */}
                <View style={[styles.statusCard, shadows.medium]}>
                    <View style={styles.statusHeader}>
                        <Text style={styles.statusTitle}>Estado General</Text>
                        {childData && (
                            <View style={styles.badgeContainer}>
                                <Text style={styles.badgeText}>{progress}% Completado</Text>
                            </View>
                        )}
                    </View>

                    {!childData ? (
                        <TouchableOpacity
                            style={styles.ctaButton}
                            onPress={() => navigation.navigate('Datos')}
                        >
                            <Text style={styles.ctaText}>Registrar Niño</Text>
                            <MaterialCommunityIcons name="arrow-right" size={20} color={colors.white} />
                        </TouchableOpacity>
                    ) : (
                        <>
                            {nextEvent ? (
                                <View style={styles.eventContainer}>
                                    <View style={[styles.iconBox, { backgroundColor: nextEvent.type === 'vaccine' ? '#E3F2FD' : '#FFF3E0' }]}>
                                        <MaterialCommunityIcons
                                            name={nextEvent.icon}
                                            size={24}
                                            color={nextEvent.type === 'vaccine' ? colors.primary : colors.warning}
                                        />
                                    </View>
                                    <View style={styles.eventInfo}>
                                        <Text style={styles.eventLabel}>Próximo Evento</Text>
                                        <Text style={styles.eventTitle} numberOfLines={1}>{nextEvent.title}</Text>
                                        <Text style={styles.eventDesc} numberOfLines={1}>{nextEvent.description}</Text>
                                    </View>
                                </View>
                            ) : (
                                <View style={styles.allGoodContainer}>
                                    <MaterialCommunityIcons name="check-circle" size={40} color={colors.success} />
                                    <Text style={styles.allGoodText}>¡Todo al día! No hay eventos próximos.</Text>
                                </View>
                            )}
                        </>
                    )}
                </View>

                {/* Quick Actions */}
                <Text style={styles.sectionTitle}>Acciones Rápidas</Text>
                <View style={styles.gridContainer}>
                    <TouchableOpacity
                        style={[styles.actionCard, shadows.small]}
                        onPress={() => navigation.navigate('Vacunas')}
                    >
                        <View style={[styles.actionIcon, { backgroundColor: '#E3F2FD' }]}>
                            <MaterialCommunityIcons name="needle" size={24} color={colors.primary} />
                        </View>
                        <Text style={styles.actionText}>Vacunas</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={[styles.actionCard, shadows.small]}
                        onPress={() => navigation.navigate('Controles')}
                    >
                        <View style={[styles.actionIcon, { backgroundColor: '#E8F5E9' }]}>
                            <MaterialCommunityIcons name="stethoscope" size={24} color={colors.success} />
                        </View>
                        <Text style={styles.actionText}>Controles</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={[styles.actionCard, shadows.small]}
                        onPress={() => navigation.navigate('Desarrollo')}
                    >
                        <View style={[styles.actionIcon, { backgroundColor: '#F3E5F5' }]}>
                            <MaterialCommunityIcons name="chart-line" size={24} color={colors.accent} />
                        </View>
                        <Text style={styles.actionText}>Desarrollo</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={[styles.actionCard, shadows.small]}
                        onPress={handleExport}
                    >
                        <View style={[styles.actionIcon, { backgroundColor: '#FFF3E0' }]}>
                            <MaterialCommunityIcons name="file-export" size={24} color={colors.warning} />
                        </View>
                        <Text style={styles.actionText}>Reporte</Text>
                    </TouchableOpacity>
                </View>
            </ScrollView>

            {/* Floating Emergency Button */}
            <TouchableOpacity
                style={[styles.emergencyFab, shadows.large]}
                onPress={() => navigation.navigate('Emergencia')}
                activeOpacity={0.8}
            >
                <MaterialCommunityIcons name="phone-alert" size={28} color={colors.white} />
                <Text style={styles.emergencyFabText}>SOS</Text>
            </TouchableOpacity>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: colors.background,
    },
    container: {
        paddingHorizontal: 20,
    },
    scrollContent: {
        paddingBottom: 20,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: 20,
        marginBottom: 24,
    },
    greeting: {
        fontSize: 16,
        color: colors.textLight,
    },
    userName: {
        fontSize: 24,
        fontWeight: '700',
        color: colors.text,
    },
    profileButton: {
        width: 50,
        height: 50,
        borderRadius: 25,
        backgroundColor: colors.white,
        justifyContent: 'center',
        alignItems: 'center',
    },
    statusCard: {
        backgroundColor: colors.white,
        borderRadius: 20,
        padding: 20,
        marginBottom: 28,
    },
    statusHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 16,
    },
    statusTitle: {
        fontSize: 16,
        fontWeight: '700',
        color: colors.text,
    },
    badgeContainer: {
        backgroundColor: '#E3F2FD',
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 12,
    },
    badgeText: {
        fontSize: 12,
        fontWeight: '600',
        color: colors.primary,
    },
    eventContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: colors.background,
        padding: 12,
        borderRadius: 14,
    },
    iconBox: {
        width: 48,
        height: 48,
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 14,
    },
    eventInfo: {
        flex: 1,
    },
    eventLabel: {
        fontSize: 12,
        color: colors.textLight,
        marginBottom: 2,
    },
    eventTitle: {
        fontSize: 16,
        fontWeight: '700',
        color: colors.text,
        marginBottom: 2,
    },
    eventDesc: {
        fontSize: 13,
        color: colors.textLight,
    },
    ctaButton: {
        backgroundColor: colors.primary,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 16,
        borderRadius: 14,
        gap: 8,
    },
    ctaText: {
        color: colors.white,
        fontWeight: '600',
        fontSize: 16,
    },
    allGoodContainer: {
        alignItems: 'center',
        padding: 20,
        gap: 12,
    },
    allGoodText: {
        fontSize: 14,
        color: colors.textLight,
        textAlign: 'center',
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: colors.text,
        marginBottom: 16,
    },
    gridContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
        marginBottom: 24,
        gap: 12,
    },
    actionCard: {
        width: '48%',
        backgroundColor: colors.white,
        padding: 16,
        borderRadius: 16,
        alignItems: 'center',
        justifyContent: 'center',
        gap: 12,
    },
    actionIcon: {
        width: 48,
        height: 48,
        borderRadius: 24,
        justifyContent: 'center',
        alignItems: 'center',
    },
    actionText: {
        fontSize: 14,
        fontWeight: '600',
        color: colors.text,
    },
    infoCard: {
        flexDirection: 'row',
        backgroundColor: '#FFF8E1',
        borderRadius: 16,
        padding: 16,
        alignItems: 'center',
        gap: 16,
        marginBottom: 20,
    },
    infoImg: {
        width: 50,
        height: 50,
    },
    infoContent: {
        flex: 1,
    },
    infoTitle: {
        fontSize: 16,
        fontWeight: '700',
        color: '#F57F17',
        marginBottom: 4,
    },
    infoText: {
        fontSize: 12,
        color: '#F9A825',
        lineHeight: 16,
    },
    emergencyFab: {
        position: 'absolute',
        bottom: 90,
        right: 20,
        backgroundColor: colors.danger,
        borderRadius: 16,
        paddingVertical: 12,
        paddingHorizontal: 16,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        zIndex: 100,
    },
    emergencyFabText: {
        color: colors.white,
        fontSize: 14,
        fontWeight: '700',
    },
});

export default HomeScreen;
