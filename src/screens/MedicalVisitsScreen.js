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
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';
import * as Calendar from 'expo-calendar';
import { useAppContext } from '../context/AppContext';
import VisitItem from '../components/VisitItem';
import CustomInput from '../components/CustomInput';
import CustomButton from '../components/CustomButton';
import { colors, shadows } from '../theme/colors';

const { width, height } = Dimensions.get('window');
const isSmallScreen = width < 375;

const MedicalVisitsScreen = () => {
    const { visits, addVisit, updateVisit, deleteVisit, childData } = useAppContext();

    const [modalVisible, setModalVisible] = useState(false);
    const [editingVisit, setEditingVisit] = useState(null);
    const [date, setDate] = useState(new Date());
    const [doctor, setDoctor] = useState('');
    const [diagnosis, setDiagnosis] = useState('');
    const [nextAppointment, setNextAppointment] = useState(null);
    const [showDatePicker, setShowDatePicker] = useState(false);
    const [showNextDatePicker, setShowNextDatePicker] = useState(false);
    const [datePickerField, setDatePickerField] = useState('date'); // 'date' or 'next'
    const [isSaving, setIsSaving] = useState(false);

    const resetForm = () => {
        setDate(new Date());
        setDoctor('');
        setDiagnosis('');
        setNextAppointment(null);
        setEditingVisit(null);
    };

    const openModal = (visit = null) => {
        if (visit) {
            setEditingVisit(visit);
            setDate(new Date(visit.date));
            setDoctor(visit.doctor || '');
            setDiagnosis(visit.diagnosis || '');
            setNextAppointment(visit.nextAppointment ? new Date(visit.nextAppointment) : null);
        } else {
            resetForm();
        }
        setModalVisible(true);
    };

    const closeModal = () => {
        setModalVisible(false);
        resetForm();
    };

    const handleSave = async () => {
        if (!doctor.trim()) {
            Alert.alert('Error', 'Por favor ingresa el nombre del doctor');
            return;
        }

        setIsSaving(true);
        const visitData = {
            date: date.toISOString(),
            doctor: doctor.trim(),
            diagnosis: diagnosis.trim(),
            nextAppointment: nextAppointment ? nextAppointment.toISOString() : null,
        };

        let success;
        if (editingVisit) {
            success = await updateVisit(editingVisit.id, visitData);
        } else {
            success = await addVisit(visitData);
        }

        setIsSaving(false);

        if (success) {
            closeModal();
            Alert.alert('¡Guardado!', editingVisit ? 'Visita actualizada' : 'Visita registrada');
        } else {
            Alert.alert('Error', 'No se pudo guardar la visita');
        }
    };

    const handleDelete = (visit) => {
        Alert.alert(
            'Eliminar Visita',
            '¿Estás seguro de que deseas eliminar esta visita médica?',
            [
                { text: 'Cancelar', style: 'cancel' },
                {
                    text: 'Eliminar',
                    style: 'destructive',
                    onPress: async () => {
                        const success = await deleteVisit(visit.id);
                        if (success) {
                            Alert.alert('Eliminado', 'La visita ha sido eliminada');
                        }
                    },
                },
            ]
        );
    };

    const handleAddToCalendar = async (visit) => {
        if (!visit.nextAppointment) return;

        try {
            const { status } = await Calendar.requestCalendarPermissionsAsync();

            if (status === 'granted') {
                const calendars = await Calendar.getCalendarsAsync(Calendar.EntityTypes.EVENT);

                // Find primary calendar or first available
                const defaultCalendar = Platform.OS === 'ios'
                    ? calendars.find(c => c.source.name === 'Default') || calendars[0]
                    : calendars.find(c => c.accessLevel === Calendar.CalendarAccessLevel.OWNER) || calendars[0];

                if (defaultCalendar) {
                    const startDate = new Date(visit.nextAppointment);
                    const endDate = new Date(startDate.getTime() + 60 * 60 * 1000); // 1 hour duration

                    await Calendar.createEventAsync(defaultCalendar.id, {
                        title: `Cita Médica con ${visit.doctor} - SaludKid`,
                        startDate,
                        endDate,
                        notes: `Paciente: ${childData?.name || 'Niño'}. Diagnóstico previo: ${visit.diagnosis || 'Ninguno'}`,
                        location: 'Consultorio Médico',
                        timeZone: 'GMT-5' // Adjust if needed
                    });

                    Alert.alert('¡Éxito!', 'La cita se agregó correctamente a tu calendario.');
                } else {
                    Alert.alert('Error', 'No se encontró un calendario predeterminado.');
                }
            } else {
                Alert.alert(
                    'Permiso denegado',
                    'Necesitamos permiso para acceder a tu calendario.'
                );
            }
        } catch (error) {
            console.error(error);
            Alert.alert('Error', 'Ocurrió un error al guardar en el calendario.');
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
            setShowNextDatePicker(false);
        }

        if (selectedDate) {
            if (datePickerField === 'date') {
                setDate(selectedDate);
            } else {
                setNextAppointment(selectedDate);
            }
        }
    };

    const sortedVisits = [...visits].sort(
        (a, b) => new Date(b.date) - new Date(a.date)
    );

    const renderHeader = () => (
        <View style={styles.header}>
            <View style={styles.headerRow}>
                <View style={styles.headerText}>
                    <Text style={styles.title}>Controles Médicos</Text>
                    <Text style={styles.subtitle}>Historial de visitas al doctor</Text>
                </View>
                <TouchableOpacity
                    style={[styles.addButton, shadows.small]}
                    onPress={() => openModal()}
                >
                    <MaterialCommunityIcons name="plus" size={isSmallScreen ? 24 : 28} color={colors.white} />
                </TouchableOpacity>
            </View>

            <View style={[styles.summaryCard, shadows.small]}>
                <MaterialCommunityIcons name="stethoscope" size={isSmallScreen ? 32 : 40} color={colors.primary} />
                <View style={styles.summaryContent}>
                    <Text style={styles.summaryNumber}>{visits.length}</Text>
                    <Text style={styles.summaryLabel}>
                        {visits.length === 1 ? 'Visita registrada' : 'Visitas registradas'}
                    </Text>
                </View>
            </View>
        </View>
    );

    return (
        <SafeAreaView style={styles.safeArea} edges={['top']}>
            <FlatList
                data={sortedVisits}
                keyExtractor={(item) => item.id}
                ListHeaderComponent={renderHeader}
                renderItem={({ item }) => (
                    <View style={styles.itemContainer}>
                        <VisitItem
                            visit={item}
                            onEdit={() => openModal(item)}
                            onDelete={() => handleDelete(item)}
                            onAddToCalendar={() => handleAddToCalendar(item)}
                        />
                    </View>
                )}
                ListEmptyComponent={
                    <View style={styles.emptyContainer}>
                        <MaterialCommunityIcons
                            name="clipboard-text-outline"
                            size={60}
                            color={colors.grey}
                        />
                        <Text style={styles.emptyTitle}>Sin visitas registradas</Text>
                        <Text style={styles.emptyText}>
                            Toca el botón + para agregar una nueva visita médica
                        </Text>
                    </View>
                }
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.listContent}
            />

            {/* Add/Edit Modal */}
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
                            <Text style={styles.modalTitle}>
                                {editingVisit ? 'Editar Visita' : 'Nueva Visita'}
                            </Text>
                            <TouchableOpacity onPress={closeModal}>
                                <MaterialCommunityIcons name="close" size={24} color={colors.textLight} />
                            </TouchableOpacity>
                        </View>

                        <View style={styles.modalForm}>
                            <View style={styles.inputContainer}>
                                <Text style={styles.label}>Fecha de la Visita</Text>
                                <TouchableOpacity
                                    style={styles.pickerButton}
                                    onPress={() => {
                                        setDatePickerField('date');
                                        setShowDatePicker(true);
                                    }}
                                >
                                    <MaterialCommunityIcons name="calendar" size={20} color={colors.primary} />
                                    <Text style={styles.pickerText} numberOfLines={1}>{formatDate(date)}</Text>
                                </TouchableOpacity>
                            </View>

                            <CustomInput
                                label="Nombre del Doctor"
                                value={doctor}
                                onChangeText={setDoctor}
                                placeholder="Ej: Dr. Juan Pérez"
                                icon={<MaterialCommunityIcons name="doctor" size={20} color={colors.textLight} />}
                            />

                            <CustomInput
                                label="Diagnóstico / Notas"
                                value={diagnosis}
                                onChangeText={setDiagnosis}
                                placeholder="Notas de la consulta..."
                                multiline
                                numberOfLines={3}
                                icon={<MaterialCommunityIcons name="clipboard-text" size={20} color={colors.textLight} />}
                            />

                            <View style={styles.inputContainer}>
                                <Text style={styles.label}>Próxima Cita (Opcional)</Text>
                                <TouchableOpacity
                                    style={styles.pickerButton}
                                    onPress={() => {
                                        setDatePickerField('next');
                                        setNextAppointment(nextAppointment || new Date());
                                        setShowNextDatePicker(true);
                                    }}
                                >
                                    <MaterialCommunityIcons
                                        name="calendar-arrow-right"
                                        size={20}
                                        color={colors.secondary}
                                    />
                                    <Text style={styles.pickerText} numberOfLines={1}>
                                        {nextAppointment ? formatDate(nextAppointment) : 'Seleccionar fecha'}
                                    </Text>
                                    {nextAppointment && (
                                        <TouchableOpacity
                                            onPress={() => setNextAppointment(null)}
                                            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                                        >
                                            <MaterialCommunityIcons name="close-circle" size={18} color={colors.grey} />
                                        </TouchableOpacity>
                                    )}
                                </TouchableOpacity>
                            </View>

                            <View style={styles.modalButtons}>
                                <CustomButton
                                    title="Cancelar"
                                    onPress={closeModal}
                                    variant="outline"
                                    style={styles.modalButton}
                                />
                                <CustomButton
                                    title={editingVisit ? 'Actualizar' : 'Guardar'}
                                    onPress={handleSave}
                                    loading={isSaving}
                                    style={styles.modalButton}
                                />
                            </View>
                        </View>
                    </View>
                </KeyboardAvoidingView>

                {/* Date Pickers */}
                {(showDatePicker || showNextDatePicker) && (
                    <DateTimePicker
                        value={datePickerField === 'date' ? date : (nextAppointment || new Date())}
                        mode="date"
                        display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                        onChange={onDateChange}
                        minimumDate={datePickerField === 'next' ? new Date() : undefined}
                        maximumDate={datePickerField === 'date' ? new Date() : undefined}
                    />
                )}
            </Modal>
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
        paddingBottom: 16,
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
    addButton: {
        width: isSmallScreen ? 44 : 50,
        height: isSmallScreen ? 44 : 50,
        borderRadius: 25,
        backgroundColor: colors.primary,
        alignItems: 'center',
        justifyContent: 'center',
    },
    summaryCard: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: colors.white,
        borderRadius: 14,
        padding: isSmallScreen ? 14 : 18,
        gap: 16,
    },
    summaryContent: {
        flex: 1,
    },
    summaryNumber: {
        fontSize: isSmallScreen ? 24 : 28,
        fontWeight: '700',
        color: colors.text,
    },
    summaryLabel: {
        fontSize: isSmallScreen ? 13 : 14,
        color: colors.textLight,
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
        maxHeight: height * 0.85,
    },
    modalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 24,
    },
    modalTitle: {
        fontSize: isSmallScreen ? 20 : 22,
        fontWeight: '700',
        color: colors.text,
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

export default MedicalVisitsScreen;
