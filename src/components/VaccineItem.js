import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { colors, shadows } from '../theme/colors';

const VaccineItem = ({ vaccine, status, onToggle, onDatePress }) => {
    const isApplied = status?.applied;
    const appliedDate = status?.date ? new Date(status.date) : null;

    const formatDate = (date) => {
        return date.toLocaleDateString('es-ES', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
        });
    };

    return (
        <View style={[styles.container, shadows.small]}>
            <TouchableOpacity
                style={[styles.checkbox, isApplied && styles.checkboxApplied]}
                onPress={onToggle}
            >
                <MaterialCommunityIcons
                    name={isApplied ? 'check' : 'circle-outline'}
                    size={24}
                    color={isApplied ? colors.white : colors.grey}
                />
            </TouchableOpacity>

            <View style={styles.content}>
                <Text style={[styles.name, isApplied && styles.nameApplied]}>
                    {vaccine.name}
                </Text>
                <Text style={styles.description}>{vaccine.description}</Text>
                <View style={styles.ageContainer}>
                    <MaterialCommunityIcons
                        name="calendar-clock"
                        size={14}
                        color={colors.textLight}
                    />
                    <Text style={styles.ageText}>{vaccine.ageRecommended}</Text>
                </View>
            </View>

            <TouchableOpacity
                style={styles.dateButton}
                onPress={onDatePress}
                disabled={!isApplied}
            >
                {isApplied && appliedDate ? (
                    <View style={styles.dateApplied}>
                        <MaterialCommunityIcons
                            name="calendar-check"
                            size={18}
                            color={colors.success}
                        />
                        <Text style={styles.dateText}>{formatDate(appliedDate)}</Text>
                    </View>
                ) : (
                    <MaterialCommunityIcons
                        name="calendar-edit"
                        size={22}
                        color={colors.textMuted}
                    />
                )}
            </TouchableOpacity>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: colors.white,
        borderRadius: 12,
        padding: 14,
        marginBottom: 10,
    },
    checkbox: {
        width: 36,
        height: 36,
        borderRadius: 18,
        backgroundColor: colors.greyLight,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 12,
    },
    checkboxApplied: {
        backgroundColor: colors.success,
    },
    content: {
        flex: 1,
    },
    name: {
        fontSize: 15,
        fontWeight: '600',
        color: colors.text,
        marginBottom: 2,
    },
    nameApplied: {
        color: colors.successDark,
    },
    description: {
        fontSize: 13,
        color: colors.textLight,
        marginBottom: 4,
    },
    ageContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    ageText: {
        fontSize: 12,
        color: colors.textLight,
    },
    dateButton: {
        padding: 8,
    },
    dateApplied: {
        alignItems: 'center',
    },
    dateText: {
        fontSize: 11,
        color: colors.success,
        marginTop: 2,
    },
});

export default VaccineItem;
