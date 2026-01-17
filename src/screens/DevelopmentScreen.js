import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    FlatList,
    TouchableOpacity,
    Modal,
    Alert,
    Platform,
    Dimensions,
    KeyboardAvoidingView,
    Share,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useAppContext } from '../context/AppContext';
import GrowthItem from '../components/GrowthItem';
import CustomInput from '../components/CustomInput';
import CustomButton from '../components/CustomButton';
import { colors, shadows } from '../theme/colors';
import GrowthChartModal from '../components/GrowthChartModal';

const { width, height } = Dimensions.get('window');
const isSmallScreen = width < 375;


const GROWTH_RANGES = {
    weight: {
        min: { 0: 2.5, 3: 5, 6: 6, 12: 8, 24: 10, 36: 12, 48: 14, 60: 16 },
        max: { 0: 4.5, 3: 7, 6: 9, 12: 12, 24: 15, 36: 18, 48: 22, 60: 25 },
    },
    height: {
        min: { 0: 45, 3: 57, 6: 63, 12: 70, 24: 80, 36: 88, 48: 95, 60: 102 },
        max: { 0: 55, 3: 65, 6: 72, 12: 80, 24: 92, 36: 102, 48: 110, 60: 118 },
    },
};

const DevelopmentScreen = () => {
    const { growthRecords, addGrowthRecord, deleteGrowthRecord, getGrowthInsight, childData } = useAppContext();

    const [modalVisible, setModalVisible] = useState(false);
    const [showChartModal, setShowChartModal] = useState(false);
    const [date, setDate] = useState(new Date());
    const [weight, setWeight] = useState('');
    const [heightValue, setHeightValue] = useState('');
    const [showDatePicker, setShowDatePicker] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [errors, setErrors] = useState({});

    const insight = getGrowthInsight();

    // Get child's age in months
    const getAgeInMonths = () => {
        if (!childData?.birthDate) return 0;
        const birth = new Date(childData.birthDate);
        const today = new Date();
        return Math.max(0, (today.getFullYear() - birth.getFullYear()) * 12 + (today.getMonth() - birth.getMonth()));
    };

    // Get expected range for age
    const getExpectedRange = () => {
        const ageMonths = getAgeInMonths();
        const ageKeys = [0, 3, 6, 12, 24, 36, 48, 60];
        const closestAge = ageKeys.reduce((prev, curr) =>
            Math.abs(curr - ageMonths) < Math.abs(prev - ageMonths) ? curr : prev
        );

        return {
            weight: { min: GROWTH_RANGES.weight.min[closestAge], max: GROWTH_RANGES.weight.max[closestAge] },
            height: { min: GROWTH_RANGES.height.min[closestAge], max: GROWTH_RANGES.height.max[closestAge] },
        };
    };

    // Calculate BMI
    const calculateBMI = (weight, height) => {
        if (!weight || !height) return null;
        const heightM = parseFloat(height) / 100;
        const bmi = parseFloat(weight) / (heightM * heightM);
        return bmi.toFixed(1);
    };

    // Get BMI category for children (simplified)
    const getBMICategory = (bmi) => {
        const numBmi = parseFloat(bmi);
        if (numBmi < 14) return { text: 'Bajo peso', color: colors.warning };
        if (numBmi <= 18) return { text: 'Normal', color: colors.success };
        if (numBmi <= 20) return { text: 'Sobrepeso', color: colors.warning };
        return { text: 'Obesidad', color: colors.danger };
    };

    const resetForm = () => {
        setDate(new Date());
        setWeight('');
        setHeightValue('');
        setErrors({});
    };

    const openModal = () => {
        resetForm();
        setModalVisible(true);
    };

    const closeModal = () => {
        setModalVisible(false);
        resetForm();
    };

    const validateForm = () => {
        const newErrors = {};
        const range = getExpectedRange();

        if (!weight.trim()) {
            newErrors.weight = 'Ingresa el peso';
        } else {
            const weightNum = parseFloat(weight.replace(',', '.'));
            if (isNaN(weightNum) || weightNum <= 0) {
                newErrors.weight = 'Ingresa un peso válido';
            } else if (weightNum < range.weight.min * 0.7 || weightNum > range.weight.max * 1.3) {
                newErrors.weight = `Valor inusual. Rango esperado: ${range.weight.min}-${range.weight.max} kg`;
            }
        }

        if (!heightValue.trim()) {
            newErrors.height = 'Ingresa la estatura';
        } else {
            const heightNum = parseFloat(heightValue.replace(',', '.'));
            if (isNaN(heightNum) || heightNum <= 0) {
                newErrors.height = 'Ingresa una estatura válida';
            } else if (heightNum < range.height.min * 0.8 || heightNum > range.height.max * 1.2) {
                newErrors.height = `Valor inusual. Rango esperado: ${range.height.min}-${range.height.max} cm`;
            }
        }

        // Check for decreasing height
        if (growthRecords.length > 0 && heightValue) {
            const lastHeight = parseFloat(growthRecords[0].height);
            const newHeight = parseFloat(heightValue.replace(',', '.'));
            if (newHeight < lastHeight) {
                newErrors.height = 'La estatura no debería disminuir. Verifica la medición.';
            }
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSave = async () => {
        if (!validateForm()) {
            return;
        }

        const weightNum = parseFloat(weight.replace(',', '.'));
        const heightNum = parseFloat(heightValue.replace(',', '.'));

        setIsSaving(true);
        const recordData = {
            date: date.toISOString(),
            weight: weightNum.toFixed(2),
            height: heightNum.toFixed(1),
        };

        const success = await addGrowthRecord(recordData);
        setIsSaving(false);

        if (success) {
            closeModal();
            Alert.alert('¡Guardado!', 'Registro de crecimiento agregado');
        } else {
            Alert.alert('Error', 'No se pudo guardar el registro');
        }
    };

    const handleDelete = (record) => {
        Alert.alert(
            'Eliminar Registro',
            '¿Estás seguro de que deseas eliminar este registro?',
            [
                { text: 'Cancelar', style: 'cancel' },
                {
                    text: 'Eliminar',
                    style: 'destructive',
                    onPress: async () => {
                        const success = await deleteGrowthRecord(record.id);
                        if (success) {
                            Alert.alert('Eliminado', 'El registro ha sido eliminado');
                        }
                    },
                },
            ]
        );
    };

    const handleShare = async () => {
        if (growthRecords.length === 0) {
            Alert.alert('Sin datos', 'No hay registros para compartir');
            return;
        }

        let message = `📊 Historial de Crecimiento - ${childData?.name || 'Mi hijo'}\n\n`;

        growthRecords.slice(0, 10).forEach((record, index) => {
            const date = new Date(record.date).toLocaleDateString('es-ES');
            message += `${date}: ${record.weight} kg, ${record.height} cm\n`;
        });

        if (growthRecords.length > 0) {
            const bmi = calculateBMI(growthRecords[0].weight, growthRecords[0].height);
            if (bmi) {
                message += `\nIMC actual: ${bmi}`;
            }
        }

        message += '\n\n📱 Generado por SaludKid';

        try {
            await Share.share({ message });
        } catch (error) {
            console.error('Error sharing:', error);
        }
    };

    const formatDate = (dateObj) => {
        return dateObj.toLocaleDateString('es-ES', {
            day: '2-digit',
            month: 'long',
            year: 'numeric',
        });
    };

    const onDateChange = (event, selectedDate) => {
        if (Platform.OS === 'android') {
            setShowDatePicker(false);
        }
        if (selectedDate) {
            setDate(selectedDate);
        }
    };

    const currentBMI = growthRecords.length > 0
        ? calculateBMI(growthRecords[0].weight, growthRecords[0].height)
        : null;
    const bmiCategory = currentBMI ? getBMICategory(currentBMI) : null;
    const range = getExpectedRange();

    const renderHeader = () => (
        <View style={styles.header}>
            <View style={styles.headerRow}>
                <View style={styles.headerText}>
                    <Text style={styles.title}>Desarrollo</Text>
                    <Text style={styles.subtitle}>Peso y estatura del niño</Text>
                </View>
                <View style={styles.headerButtons}>
                    <TouchableOpacity
                        style={[styles.shareButton, shadows.small]}
                        onPress={() => setShowChartModal(true)}
                    >
                        <MaterialCommunityIcons name="chart-bell-curve" size={24} color={colors.accent} />
                    </TouchableOpacity>
                    <TouchableOpacity
                        style={[styles.shareButton, shadows.small]}
                        onPress={handleShare}
                    >
                        <MaterialCommunityIcons name="share-variant" size={24} color={colors.primary} />
                    </TouchableOpacity>
                    <TouchableOpacity
                        style={[styles.addButton, shadows.small]}
                        onPress={openModal}
                    >
                        <MaterialCommunityIcons name="plus" size={isSmallScreen ? 24 : 28} color={colors.white} />
                    </TouchableOpacity>
                </View>
            </View>

            {/* Stats Cards */}
            {growthRecords.length > 0 && (
                <>
                    <View style={styles.statsContainer}>
                        <View style={[styles.statCard, shadows.small, { backgroundColor: colors.accentLight }]}>
                            <MaterialCommunityIcons name="scale-bathroom" size={isSmallScreen ? 24 : 28} color={colors.accent} />
                            <Text style={styles.statValue}>{growthRecords[0].weight} kg</Text>
                            <Text style={styles.statLabel}>Peso Actual</Text>
                        </View>
                        <View style={[styles.statCard, shadows.small, { backgroundColor: '#E0F2FE' }]}>
                            <MaterialCommunityIcons name="human-male-height" size={isSmallScreen ? 24 : 28} color={colors.primary} />
                            <Text style={styles.statValue}>{growthRecords[0].height} cm</Text>
                            <Text style={styles.statLabel}>Estatura Actual</Text>
                        </View>
                    </View>

                    {/* BMI Card */}
                    {currentBMI && (
                        <View style={[styles.bmiCard, shadows.small, { borderLeftColor: bmiCategory.color }]}>
                            <View style={styles.bmiContent}>
                                <Text style={styles.bmiLabel}>Índice de Masa Corporal (IMC)</Text>
                                <View style={styles.bmiRow}>
                                    <Text style={styles.bmiValue}>{currentBMI}</Text>
                                    <View style={[styles.bmiTag, { backgroundColor: `${bmiCategory.color}20` }]}>
                                        <Text style={[styles.bmiTagText, { color: bmiCategory.color }]}>
                                            {bmiCategory.text}
                                        </Text>
                                    </View>
                                </View>
                            </View>
                            <MaterialCommunityIcons name="chart-donut" size={32} color={bmiCategory.color} />
                        </View>
                    )}
                </>
            )}

            {/* Expected Range Info */}
            {childData?.birthDate && (
                <View style={[styles.rangeCard, shadows.small]}>
                    <MaterialCommunityIcons name="information" size={20} color={colors.primary} />
                    <View style={styles.rangeContent}>
                        <Text style={styles.rangeTitle}>Rangos esperados para la edad</Text>
                        <Text style={styles.rangeText}>
                            Peso: {range.weight.min}-{range.weight.max} kg | Estatura: {range.height.min}-{range.height.max} cm
                        </Text>
                    </View>
                </View>
            )}

            {/* Insight Card */}
            {insight && (
                <View style={[styles.insightCard, shadows.small]}>
                    <MaterialCommunityIcons
                        name="trending-up"
                        size={24}
                        color={colors.success}
                    />
                    <View style={styles.insightContent}>
                        <Text style={styles.insightTitle}>Desde la última medición</Text>
                        <View style={styles.insightRow}>
                            <View style={styles.insightItem}>
                                <MaterialCommunityIcons
                                    name={insight.isWeightGain ? 'arrow-up' : 'arrow-down'}
                                    size={16}
                                    color={insight.isWeightGain ? colors.success : colors.danger}
                                />
                                <Text style={[
                                    styles.insightValue,
                                    { color: insight.isWeightGain ? colors.success : colors.danger }
                                ]}>
                                    {insight.isWeightGain ? '+' : ''}{insight.weightChange} kg
                                </Text>
                            </View>
                            <View style={styles.insightDivider} />
                            <View style={styles.insightItem}>
                                <MaterialCommunityIcons
                                    name={insight.isHeightGain ? 'arrow-up' : 'arrow-down'}
                                    size={16}
                                    color={insight.isHeightGain ? colors.success : colors.danger}
                                />
                                <Text style={[
                                    styles.insightValue,
                                    { color: insight.isHeightGain ? colors.success : colors.danger }
                                ]}>
                                    {insight.isHeightGain ? '+' : ''}{insight.heightChange} cm
                                </Text>
                            </View>
                        </View>
                    </View>
                </View>
            )}

            <Text style={styles.sectionTitle}>Historial de Crecimiento</Text>
        </View>
    );

    return (
        <SafeAreaView style={styles.safeArea} edges={['top']}>
            <FlatList
                data={growthRecords}
                keyExtractor={(item) => item.id}
                ListHeaderComponent={renderHeader}
                renderItem={({ item }) => (
                    <View style={styles.itemContainer}>
                        <GrowthItem
                            record={item}
                            onDelete={() => handleDelete(item)}
                        />
                    </View>
                )}
                ListEmptyComponent={
                    <View style={styles.emptyContainer}>
                        <MaterialCommunityIcons
                            name="chart-line"
                            size={60}
                            color={colors.grey}
                        />
                        <Text style={styles.emptyTitle}>Sin registros de crecimiento</Text>
                        <Text style={styles.emptyText}>
                            Toca el botón + para agregar una nueva medición
                        </Text>
                    </View>
                }
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.listContent}
            />

            {/* Add Modal */}
            <Modal
                visible={modalVisible}
                animationType="slide"
                transparent={true}
                onRequestClose={closeModal}
            >
                <KeyboardAvoidingView
                    style={styles.modalOverlay}
                    behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                >
                    <View style={[styles.modalContent, shadows.large]}>
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>Nueva Medición</Text>
                            <TouchableOpacity onPress={closeModal}>
                                <MaterialCommunityIcons name="close" size={24} color={colors.textLight} />
                            </TouchableOpacity>
                        </View>

                        {/* Expected ranges reminder */}
                        {childData?.birthDate && (
                            <View style={styles.modalRange}>
                                <Text style={styles.modalRangeText}>
                                    📏 Rangos: {range.weight.min}-{range.weight.max} kg | {range.height.min}-{range.height.max} cm
                                </Text>
                            </View>
                        )}

                        <View style={styles.modalForm}>
                            <View style={styles.inputContainer}>
                                <Text style={styles.label}>Fecha de la Medición</Text>
                                <TouchableOpacity
                                    style={styles.pickerButton}
                                    onPress={() => setShowDatePicker(true)}
                                >
                                    <MaterialCommunityIcons name="calendar" size={20} color={colors.primary} />
                                    <Text style={styles.pickerText} numberOfLines={1}>{formatDate(date)}</Text>
                                </TouchableOpacity>
                            </View>

                            <CustomInput
                                label="Peso (kg) *"
                                value={weight}
                                onChangeText={(text) => {
                                    setWeight(text);
                                    if (errors.weight) setErrors({ ...errors, weight: null });
                                }}
                                placeholder="Ej: 12.5"
                                keyboardType="decimal-pad"
                                icon={<MaterialCommunityIcons name="scale-bathroom" size={20} color={colors.accent} />}
                                error={errors.weight}
                            />

                            <CustomInput
                                label="Estatura (cm) *"
                                value={heightValue}
                                onChangeText={(text) => {
                                    setHeightValue(text);
                                    if (errors.height) setErrors({ ...errors, height: null });
                                }}
                                placeholder="Ej: 85"
                                keyboardType="decimal-pad"
                                icon={<MaterialCommunityIcons name="human-male-height" size={20} color={colors.primary} />}
                                error={errors.height}
                            />

                            <View style={styles.modalButtons}>
                                <CustomButton
                                    title="Cancelar"
                                    onPress={closeModal}
                                    variant="outline"
                                    style={styles.modalButton}
                                />
                                <CustomButton
                                    title="Guardar"
                                    onPress={handleSave}
                                    loading={isSaving}
                                    style={styles.modalButton}
                                />
                            </View>
                        </View>
                    </View>
                </KeyboardAvoidingView>

                {showDatePicker && (
                    <DateTimePicker
                        value={date}
                        mode="date"
                        display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                        onChange={onDateChange}
                        maximumDate={new Date()}
                        minimumDate={childData?.birthDate ? new Date(childData.birthDate) : undefined}
                    />
                )}
            </Modal>

            {/* Charts Modal */}
            <GrowthChartModal
                visible={showChartModal}
                onClose={() => setShowChartModal(false)}
                childData={childData}
                records={growthRecords}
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
        paddingBottom: 20,
    },
    header: {
        paddingHorizontal: isSmallScreen ? 16 : 20,
        paddingTop: 20,
    },
    headerRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: 20,
    },
    headerText: {
        flex: 1,
        marginRight: 16,
    },
    headerButtons: {
        flexDirection: 'row',
        gap: 8,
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
    },
    shareButton: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: colors.white,
        alignItems: 'center',
        justifyContent: 'center',
    },
    addButton: {
        width: isSmallScreen ? 44 : 50,
        height: isSmallScreen ? 44 : 50,
        borderRadius: 25,
        backgroundColor: colors.primary,
        alignItems: 'center',
        justifyContent: 'center',
    },
    statsContainer: {
        flexDirection: 'row',
        gap: 12,
        marginBottom: 16,
    },
    statCard: {
        flex: 1,
        borderRadius: 14,
        padding: isSmallScreen ? 14 : 16,
        alignItems: 'center',
    },
    statValue: {
        fontSize: isSmallScreen ? 18 : 22,
        fontWeight: '700',
        color: colors.text,
        marginTop: 8,
    },
    statLabel: {
        fontSize: isSmallScreen ? 11 : 12,
        color: colors.textLight,
        marginTop: 2,
    },
    bmiCard: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: colors.white,
        borderRadius: 14,
        padding: 16,
        marginBottom: 16,
        borderLeftWidth: 4,
    },
    bmiContent: {
        flex: 1,
    },
    bmiLabel: {
        fontSize: 12,
        color: colors.textLight,
        marginBottom: 4,
    },
    bmiRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
    },
    bmiValue: {
        fontSize: 24,
        fontWeight: '700',
        color: colors.text,
    },
    bmiTag: {
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 8,
    },
    bmiTagText: {
        fontSize: 12,
        fontWeight: '600',
    },
    rangeCard: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#E3F2FD',
        borderRadius: 12,
        padding: 12,
        gap: 10,
        marginBottom: 16,
    },
    rangeContent: {
        flex: 1,
    },
    rangeTitle: {
        fontSize: 12,
        fontWeight: '600',
        color: colors.primary,
    },
    rangeText: {
        fontSize: 11,
        color: colors.textLight,
    },
    insightCard: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: colors.white,
        borderRadius: 14,
        padding: isSmallScreen ? 14 : 16,
        gap: 14,
        marginBottom: 20,
    },
    insightContent: {
        flex: 1,
    },
    insightTitle: {
        fontSize: isSmallScreen ? 13 : 14,
        color: colors.textLight,
        marginBottom: 6,
    },
    insightRow: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    insightItem: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    insightValue: {
        fontSize: isSmallScreen ? 14 : 16,
        fontWeight: '700',
    },
    insightDivider: {
        width: 1,
        height: 16,
        backgroundColor: colors.greyLight,
        marginHorizontal: isSmallScreen ? 12 : 16,
    },
    sectionTitle: {
        fontSize: isSmallScreen ? 16 : 18,
        fontWeight: '600',
        color: colors.text,
        marginBottom: 16,
    },
    itemContainer: {
        paddingHorizontal: isSmallScreen ? 16 : 20,
    },
    emptyContainer: {
        alignItems: 'center',
        paddingVertical: 60,
        paddingHorizontal: 40,
    },
    emptyTitle: {
        fontSize: 18,
        fontWeight: '600',
        color: colors.text,
        marginTop: 16,
        marginBottom: 8,
    },
    emptyText: {
        fontSize: 14,
        color: colors.textLight,
        textAlign: 'center',
        lineHeight: 20,
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'flex-end',
    },
    modalContent: {
        backgroundColor: colors.white,
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
        padding: isSmallScreen ? 20 : 24,
    },
    modalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 16,
    },
    modalTitle: {
        fontSize: isSmallScreen ? 20 : 22,
        fontWeight: '700',
        color: colors.text,
    },
    modalRange: {
        backgroundColor: '#E3F2FD',
        borderRadius: 10,
        padding: 10,
        marginBottom: 16,
    },
    modalRangeText: {
        fontSize: 12,
        color: colors.primary,
        textAlign: 'center',
    },
    modalForm: {
        gap: 4,
    },
    inputContainer: {
        marginBottom: 16,
    },
    label: {
        fontSize: 14,
        fontWeight: '600',
        color: colors.text,
        marginBottom: 8,
    },
    pickerButton: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: colors.white,
        borderWidth: 1.5,
        borderColor: colors.cardBorder,
        borderRadius: 12,
        paddingVertical: 14,
        paddingHorizontal: 16,
        gap: 10,
    },
    pickerText: {
        flex: 1,
        fontSize: 16,
        color: colors.text,
    },
    modalButtons: {
        flexDirection: 'row',
        gap: 12,
        marginTop: 20,
    },
    modalButton: {
        flex: 1,
    },
});

export default DevelopmentScreen;
