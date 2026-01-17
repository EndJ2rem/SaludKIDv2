import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { colors, shadows } from '../theme/colors';

const GrowthItem = ({ record, onDelete }) => {
    const formatDate = (dateString) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('es-ES', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
        });
    };

    return (
        <View style={[styles.container, shadows.small]}>
            <View style={styles.dateSection}>
                <MaterialCommunityIcons
                    name="calendar"
                    size={18}
                    color={colors.primary}
                />
                <Text style={styles.date}>{formatDate(record.date)}</Text>
            </View>

            <View style={styles.measurements}>
                <View style={styles.measurement}>
                    <View style={[styles.iconCircle, { backgroundColor: colors.accentLight }]}>
                        <MaterialCommunityIcons
                            name="scale-bathroom"
                            size={20}
                            color={colors.accent}
                        />
                    </View>
                    <View>
                        <Text style={styles.measureLabel}>Peso</Text>
                        <Text style={styles.measureValue}>{record.weight} kg</Text>
                    </View>
                </View>

                <View style={styles.divider} />

                <View style={styles.measurement}>
                    <View style={[styles.iconCircle, { backgroundColor: '#E0F2FE' }]}>
                        <MaterialCommunityIcons
                            name="human-male-height"
                            size={20}
                            color={colors.primary}
                        />
                    </View>
                    <View>
                        <Text style={styles.measureLabel}>Estatura</Text>
                        <Text style={styles.measureValue}>{record.height} cm</Text>
                    </View>
                </View>
            </View>

            <TouchableOpacity style={styles.deleteButton} onPress={onDelete}>
                <MaterialCommunityIcons
                    name="delete-outline"
                    size={20}
                    color={colors.danger}
                />
            </TouchableOpacity>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        backgroundColor: colors.white,
        borderRadius: 12,
        padding: 14,
        marginBottom: 10,
    },
    dateSection: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        marginBottom: 12,
        paddingBottom: 10,
        borderBottomWidth: 1,
        borderBottomColor: colors.greyLight,
    },
    date: {
        fontSize: 14,
        fontWeight: '600',
        color: colors.text,
        flex: 1,
    },
    measurements: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-around',
    },
    measurement: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
        flex: 1,
    },
    iconCircle: {
        width: 40,
        height: 40,
        borderRadius: 20,
        alignItems: 'center',
        justifyContent: 'center',
    },
    measureLabel: {
        fontSize: 12,
        color: colors.textLight,
    },
    measureValue: {
        fontSize: 16,
        fontWeight: '700',
        color: colors.text,
    },
    divider: {
        width: 1,
        height: 40,
        backgroundColor: colors.greyLight,
        marginHorizontal: 8,
    },
    deleteButton: {
        position: 'absolute',
        top: 12,
        right: 12,
        padding: 4,
    },
});

export default GrowthItem;
