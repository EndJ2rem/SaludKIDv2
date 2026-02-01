import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { colors, shadows } from '../theme/colors';

const VaccineItem = ({ vaccine, status, onToggle, onDatePress, isAutoMarked }) => {
    const isApplied = status?.applied;
    const appliedDate = status?.date ? new Date(status.date) : null;

    const formatDate = (date) => {
        return date.toLocaleDateString('es-ES', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
        });
    };

    // Determine checkbox style based on status
    const getCheckboxStyle = () => {
        if (isAutoMarked) {
            return [styles.checkbox, styles.checkboxAutoMarked];
        }
        return [styles.checkbox, isApplied && styles.checkboxApplied];
    };

    // Determine icon and color
    const getIconDetails = () => {
        if (isAutoMarked) {
            return { name: 'check-all', color: colors.primary };
        }
        if (isApplied) {
            return { name: 'check', color: colors.white };
        }
        return { name: 'circle-outline', color: colors.grey };
    };

    const iconDetails = getIconDetails();

    return (
        <View style={[styles.container, shadows.small]}>
            <TouchableOpacity
                style={getCheckboxStyle()}
                onPress={onToggle}
                disabled={isAutoMarked} // Prevent manual toggle for auto-marked vaccines
            >
                <MaterialCommunityIcons
                    name={iconDetails.name}
                    size={24}
                    color={iconDetails.color}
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
                {isAutoMarked && (
                    <View style={styles.autoMarkedIndicator}>
                        <MaterialCommunityIcons
                            name="robot"
                            size={12}
                            color={colors.primary}
                        />
                        <Text style={styles.autoMarkedText}>Marcada automáticamente por edad</Text>
                    </View>
                )}
            </View>

            <TouchableOpacity
                style={styles.dateButton}
                onPress={onDatePress}
                disabled={!isApplied || isAutoMarked}
            >
                {isApplied && appliedDate ? (
                    <View style={styles.dateApplied}>
                        <MaterialCommunityIcons
                            name={isAutoMarked ? "calendar-check" : "calendar-edit"}
                            size={18}
                            color={isAutoMarked ? colors.primary : colors.success}
                        />
                        <Text style={[
                            styles.dateText, 
                            isAutoMarked && styles.dateTextAutoMarked
                        ]}>
                            {formatDate(appliedDate)}
                        </Text>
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
    checkboxAutoMarked: {
        backgroundColor: colors.primary,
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
    autoMarkedIndicator: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        marginTop: 4,
    },
    autoMarkedText: {
        fontSize: 11,
        color: colors.primary,
        fontStyle: 'italic',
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
    dateTextAutoMarked: {
        color: colors.primary,
    },
});

export default VaccineItem;