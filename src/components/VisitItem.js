import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { colors, shadows } from '../theme/colors';

const VisitItem = ({ visit, onEdit, onDelete, onAddToCalendar }) => {
    const formatDate = (dateString) => {
        if (!dateString) return '-';
        const date = new Date(dateString);
        return date.toLocaleDateString('es-ES', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
        });
    };

    return (
        <View style={[styles.container, shadows.small]}>
            <View style={styles.header}>
                <View style={styles.dateContainer}>
                    <MaterialCommunityIcons
                        name="calendar"
                        size={18}
                        color={colors.primary}
                    />
                    <Text style={styles.date}>{formatDate(visit.date)}</Text>
                </View>
                <View style={styles.actions}>
                    {visit.nextAppointment && (
                        <TouchableOpacity
                            style={[styles.actionButton, { marginRight: 4 }]}
                            onPress={onAddToCalendar}
                        >
                            <MaterialCommunityIcons
                                name="calendar-plus"
                                size={20}
                                color={colors.secondaryDark}
                            />
                        </TouchableOpacity>
                    )}
                    <TouchableOpacity style={styles.actionButton} onPress={onEdit}>
                        <MaterialCommunityIcons
                            name="pencil"
                            size={20}
                            color={colors.primary}
                        />
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.actionButton} onPress={onDelete}>
                        <MaterialCommunityIcons
                            name="delete"
                            size={20}
                            color={colors.danger}
                        />
                    </TouchableOpacity>
                </View>
            </View>

            <View style={styles.content}>
                <View style={styles.row}>
                    <MaterialCommunityIcons
                        name="doctor"
                        size={18}
                        color={colors.textLight}
                    />
                    <Text style={styles.label}>Doctor:</Text>
                    <Text style={styles.value}>{visit.doctor || '-'}</Text>
                </View>

                {visit.diagnosis && (
                    <View style={styles.diagnosisContainer}>
                        <MaterialCommunityIcons
                            name="clipboard-text"
                            size={18}
                            color={colors.textLight}
                        />
                        <Text style={styles.label}>Notas:</Text>
                    </View>
                )}
                {visit.diagnosis && (
                    <Text style={styles.diagnosis}>{visit.diagnosis}</Text>
                )}

                {visit.nextAppointment && (
                    <View style={styles.nextContainer}>
                        <MaterialCommunityIcons
                            name="calendar-arrow-right"
                            size={18}
                            color={colors.secondary}
                        />
                        <Text style={styles.nextLabel}>Próxima cita:</Text>
                        <Text style={styles.nextDate}>{formatDate(visit.nextAppointment)}</Text>
                    </View>
                )}
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        backgroundColor: colors.white,
        borderRadius: 12,
        padding: 16,
        marginBottom: 12,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 12,
        paddingBottom: 12,
        borderBottomWidth: 1,
        borderBottomColor: colors.greyLight,
    },
    dateContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    date: {
        fontSize: 16,
        fontWeight: '600',
        color: colors.text,
    },
    actions: {
        flexDirection: 'row',
        gap: 8,
    },
    actionButton: {
        padding: 6,
        backgroundColor: colors.background,
        borderRadius: 8,
    },
    content: {
        gap: 8,
    },
    row: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    label: {
        fontSize: 14,
        color: colors.textLight,
    },
    value: {
        fontSize: 14,
        fontWeight: '500',
        color: colors.text,
        flex: 1,
    },
    diagnosisContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        marginTop: 4,
    },
    diagnosis: {
        fontSize: 14,
        color: colors.text,
        marginLeft: 26,
        lineHeight: 20,
    },
    nextContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        marginTop: 8,
        paddingTop: 10,
        borderTopWidth: 1,
        borderTopColor: colors.greyLight,
    },
    nextLabel: {
        fontSize: 14,
        color: colors.secondaryDark,
        fontWeight: '500',
    },
    nextDate: {
        fontSize: 14,
        fontWeight: '600',
        color: colors.secondaryDark,
    },
});

export default VisitItem;
