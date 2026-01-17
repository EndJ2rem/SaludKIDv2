import React from 'react';
import {
    View,
    Text,
    StyleSheet,
    Modal,
    TouchableOpacity,
    Dimensions,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { colors, shadows } from '../theme/colors';

const { width } = Dimensions.get('window');

const AlertModal = ({ visible, alerts, onClose, onNavigate }) => {
    if (!alerts || alerts.length === 0) return null;

    const getAlertStyle = (type) => {
        switch (type) {
            case 'danger':
                return { bg: '#FFEBEE', color: colors.danger, icon: 'alert-circle' };
            case 'warning':
                return { bg: '#FFF3E0', color: colors.warning, icon: 'clock-alert' };
            case 'today':
                return { bg: '#E3F2FD', color: colors.primary, icon: 'calendar-today' };
            default:
                return { bg: '#E8F5E9', color: colors.success, icon: 'information' };
        }
    };

    const priorityAlert = alerts[0];
    const style = getAlertStyle(priorityAlert.type);

    return (
        <Modal
            visible={visible}
            transparent={true}
            animationType="fade"
            onRequestClose={onClose}
        >
            <View style={styles.overlay}>
                <View style={[styles.modalContent, shadows.large]}>
                    {/* Header */}
                    <View style={[styles.header, { backgroundColor: style.bg }]}>
                        <MaterialCommunityIcons name={style.icon} size={48} color={style.color} />
                        <Text style={styles.headerTitle}>¡Atención!</Text>
                    </View>

                    {/* Alerts List */}
                    <View style={styles.alertsList}>
                        {alerts.slice(0, 3).map((alert, index) => {
                            const alertStyle = getAlertStyle(alert.type);
                            return (
                                <View key={index} style={[styles.alertItem, { borderLeftColor: alertStyle.color }]}>
                                    <MaterialCommunityIcons
                                        name={alertStyle.icon}
                                        size={24}
                                        color={alertStyle.color}
                                    />
                                    <View style={styles.alertContent}>
                                        <Text style={[styles.alertTitle, { color: alertStyle.color }]}>
                                            {alert.title}
                                        </Text>
                                        <Text style={styles.alertDescription}>{alert.description}</Text>
                                    </View>
                                </View>
                            );
                        })}
                    </View>

                    {/* Actions */}
                    <View style={styles.actions}>
                        <TouchableOpacity
                            style={styles.secondaryButton}
                            onPress={onClose}
                        >
                            <Text style={styles.secondaryButtonText}>Cerrar</Text>
                        </TouchableOpacity>

                        {priorityAlert.screen && (
                            <TouchableOpacity
                                style={[styles.primaryButton, { backgroundColor: style.color }]}
                                onPress={() => {
                                    onClose();
                                    onNavigate(priorityAlert.screen);
                                }}
                            >
                                <Text style={styles.primaryButtonText}>Ver detalles</Text>
                                <MaterialCommunityIcons name="chevron-right" size={20} color={colors.white} />
                            </TouchableOpacity>
                        )}
                    </View>

                    {alerts.length > 3 && (
                        <Text style={styles.moreAlerts}>
                            +{alerts.length - 3} alerta{alerts.length - 3 > 1 ? 's' : ''} más
                        </Text>
                    )}
                </View>
            </View>
        </Modal>
    );
};

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.6)',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
    },
    modalContent: {
        backgroundColor: colors.white,
        borderRadius: 24,
        width: '100%',
        maxWidth: 360,
        overflow: 'hidden',
    },
    header: {
        alignItems: 'center',
        paddingVertical: 28,
        paddingHorizontal: 20,
    },
    headerTitle: {
        fontSize: 22,
        fontWeight: '700',
        color: colors.text,
        marginTop: 12,
    },
    alertsList: {
        padding: 20,
        gap: 12,
    },
    alertItem: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: colors.background,
        borderRadius: 12,
        padding: 14,
        gap: 12,
        borderLeftWidth: 4,
    },
    alertContent: {
        flex: 1,
    },
    alertTitle: {
        fontSize: 14,
        fontWeight: '700',
        marginBottom: 2,
    },
    alertDescription: {
        fontSize: 12,
        color: colors.textLight,
        lineHeight: 16,
    },
    actions: {
        flexDirection: 'row',
        padding: 20,
        paddingTop: 0,
        gap: 12,
    },
    secondaryButton: {
        flex: 1,
        paddingVertical: 14,
        borderRadius: 12,
        backgroundColor: colors.greyLight,
        alignItems: 'center',
    },
    secondaryButtonText: {
        fontSize: 15,
        fontWeight: '600',
        color: colors.text,
    },
    primaryButton: {
        flex: 1,
        flexDirection: 'row',
        paddingVertical: 14,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
        gap: 4,
    },
    primaryButtonText: {
        fontSize: 15,
        fontWeight: '600',
        color: colors.white,
    },
    moreAlerts: {
        fontSize: 12,
        color: colors.textLight,
        textAlign: 'center',
        paddingBottom: 16,
    },
});

export default AlertModal;
