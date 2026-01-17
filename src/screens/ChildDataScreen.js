import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    Alert,
    Platform,
    Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useAppContext } from '../context/AppContext';
import CustomInput from '../components/CustomInput';
import CustomButton from '../components/CustomButton';
import { colors, shadows } from '../theme/colors';

const { width } = Dimensions.get('window');
const isSmallScreen = width < 375;

const BLOOD_TYPES = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
const GENDERS = ['Masculino', 'Femenino'];
const MAX_AGE_YEARS = 5;

const ChildDataScreen = () => {
    const { childData, saveChildData } = useAppContext();

    const [name, setName] = useState('');
    const [birthDate, setBirthDate] = useState(new Date());
    const [bloodType, setBloodType] = useState('');
    const [gender, setGender] = useState('');
    const [allergies, setAllergies] = useState('');
    const [showDatePicker, setShowDatePicker] = useState(false);
    const [showBloodPicker, setShowBloodPicker] = useState(false);
    const [showGenderPicker, setShowGenderPicker] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [errors, setErrors] = useState({});

    useEffect(() => {
        if (childData) {
            setName(childData.name || '');
            setBirthDate(childData.birthDate ? new Date(childData.birthDate) : new Date());
            setBloodType(childData.bloodType || '');
            setGender(childData.gender || '');
            setAllergies(childData.allergies || '');
        }
    }, [childData]);

    const formatDate = (date) => {
        return date.toLocaleDateString('es-ES', {
            day: '2-digit',
            month: 'long',
            year: 'numeric',
        });
    };

    const calculateAge = (birthDate) => {
        const today = new Date();
        const birth = new Date(birthDate);
        let years = today.getFullYear() - birth.getFullYear();
        let months = today.getMonth() - birth.getMonth();

        if (months < 0 || (months === 0 && today.getDate() < birth.getDate())) {
            years--;
            months += 12;
        }

        if (years > 0) {
            return `${years} año${years > 1 ? 's' : ''} y ${months} mes${months !== 1 ? 'es' : ''}`;
        }
        return `${months} mes${months !== 1 ? 'es' : ''}`;
    };

    const getAgeInYears = (date) => {
        const today = new Date();
        const birth = new Date(date);
        let years = today.getFullYear() - birth.getFullYear();
        const monthDiff = today.getMonth() - birth.getMonth();

        if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
            years--;
        }

        return years;
    };

    const validateForm = () => {
        const newErrors = {};

        // Validate name
        if (!name.trim()) {
            newErrors.name = 'El nombre es requerido';
        } else if (name.trim().length < 2) {
            newErrors.name = 'El nombre debe tener al menos 2 caracteres';
        } else if (!/^[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ\s]+$/.test(name.trim())) {
            newErrors.name = 'El nombre solo debe contener letras';
        }

        // Validate birth date - must be between 0 and 5 years
        const ageInYears = getAgeInYears(birthDate);
        if (birthDate > new Date()) {
            newErrors.birthDate = 'La fecha no puede ser futura';
        } else if (ageInYears > MAX_AGE_YEARS) {
            newErrors.birthDate = `La libreta de salud es para niños de 0 a ${MAX_AGE_YEARS} años`;
        } else if (ageInYears < 0) {
            newErrors.birthDate = 'Fecha de nacimiento inválida';
        }

        // Validate blood type
        if (!bloodType) {
            newErrors.bloodType = 'Selecciona el tipo de sangre';
        }

        // Validate gender
        if (!gender) {
            newErrors.gender = 'Selecciona el género';
        }

        // Validate allergies (optional but if provided, must be descriptive)
        if (allergies.trim() && allergies.trim().length < 3) {
            newErrors.allergies = 'Describe la alergia correctamente';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSave = async () => {
        if (!validateForm()) {
            // Show specific error for age
            if (errors.birthDate && getAgeInYears(birthDate) > MAX_AGE_YEARS) {
                Alert.alert(
                    '⚠️ Edad no válida',
                    `La Libreta de Salud Infantil está diseñada para niños de 0 a ${MAX_AGE_YEARS} años de edad.\n\nEl niño que intentas registrar tiene más de ${MAX_AGE_YEARS} años.`,
                    [{ text: 'Entendido', style: 'default' }]
                );
            } else {
                Alert.alert('Error', 'Por favor corrige los errores en el formulario');
            }
            return;
        }

        setIsSaving(true);
        const data = {
            name: name.trim(),
            birthDate: birthDate.toISOString(),
            bloodType,
            gender,
            allergies: allergies.trim(),
        };

        const success = await saveChildData(data);
        setIsSaving(false);

        if (success) {
            setIsEditing(false);
            setErrors({});
            Alert.alert('¡Guardado!', 'Los datos se han guardado correctamente');
        } else {
            Alert.alert('Error', 'No se pudieron guardar los datos');
        }
    };

    const onDateChange = (event, selectedDate) => {
        setShowDatePicker(Platform.OS === 'ios');
        if (selectedDate) {
            setBirthDate(selectedDate);
            // Clear birth date error when changed
            if (errors.birthDate) {
                setErrors({ ...errors, birthDate: null });
            }
        }
    };

    // Calculate minimum date (5 years ago)
    const getMinDate = () => {
        const minDate = new Date();
        minDate.setFullYear(minDate.getFullYear() - MAX_AGE_YEARS);
        return minDate;
    };

    const renderViewMode = () => (
        <View style={styles.viewContainer}>
            <View style={[styles.profileCard, shadows.medium]}>
                <View style={styles.avatarContainer}>
                    <MaterialCommunityIcons
                        name={gender === 'Femenino' ? 'face-woman' : 'face-man'}
                        size={isSmallScreen ? 50 : 60}
                        color={colors.primary}
                    />
                </View>
                <Text style={styles.profileName} numberOfLines={1}>{childData?.name || 'Sin nombre'}</Text>
                <Text style={styles.profileAge}>{calculateAge(birthDate)}</Text>
            </View>

            <View style={[styles.infoCard, shadows.small]}>
                <View style={styles.infoRow}>
                    <MaterialCommunityIcons name="cake-variant" size={22} color={colors.textLight} />
                    <View style={styles.infoContent}>
                        <Text style={styles.infoLabel}>Fecha de Nacimiento</Text>
                        <Text style={styles.infoValue} numberOfLines={1}>{formatDate(birthDate)}</Text>
                    </View>
                </View>

                <View style={styles.divider} />

                <View style={styles.infoRow}>
                    <MaterialCommunityIcons name="water" size={22} color={colors.danger} />
                    <View style={styles.infoContent}>
                        <Text style={styles.infoLabel}>Tipo de Sangre</Text>
                        <Text style={styles.infoValue}>{bloodType || 'No especificado'}</Text>
                    </View>
                </View>

                <View style={styles.divider} />

                <View style={styles.infoRow}>
                    <MaterialCommunityIcons
                        name={gender === 'Femenino' ? 'gender-female' : 'gender-male'}
                        size={22}
                        color={colors.accent}
                    />
                    <View style={styles.infoContent}>
                        <Text style={styles.infoLabel}>Género</Text>
                        <Text style={styles.infoValue}>{gender || 'No especificado'}</Text>
                    </View>
                </View>

                <View style={styles.divider} />

                <View style={styles.infoRow}>
                    <MaterialCommunityIcons name="alert-circle-outline" size={22} color={colors.warning} />
                    <View style={styles.infoContent}>
                        <Text style={styles.infoLabel}>Alergias</Text>
                        <Text style={styles.infoValue} numberOfLines={2}>{allergies || 'Ninguna registrada'}</Text>
                    </View>
                </View>
            </View>

            <CustomButton
                title="Editar Datos"
                onPress={() => setIsEditing(true)}
                icon={<MaterialCommunityIcons name="pencil" size={20} color={colors.white} />}
                style={styles.editButton}
            />
        </View>
    );

    const renderEditMode = () => (
        <View style={styles.formContainer}>
            {/* Age info banner */}
            <View style={styles.infoBanner}>
                <MaterialCommunityIcons name="information" size={20} color={colors.primary} />
                <Text style={styles.infoBannerText}>
                    La libreta de salud es para niños de 0 a {MAX_AGE_YEARS} años
                </Text>
            </View>

            <CustomInput
                label="Nombre del Niño *"
                value={name}
                onChangeText={(text) => {
                    setName(text);
                    if (errors.name) setErrors({ ...errors, name: null });
                }}
                placeholder="Ej: Juan Carlos"
                icon={<MaterialCommunityIcons name="account" size={20} color={colors.textLight} />}
                error={errors.name}
            />

            <View style={styles.inputContainer}>
                <Text style={styles.label}>Fecha de Nacimiento *</Text>
                <TouchableOpacity
                    style={[styles.pickerButton, errors.birthDate && styles.pickerButtonError]}
                    onPress={() => setShowDatePicker(true)}
                >
                    <MaterialCommunityIcons name="calendar" size={20} color={colors.textLight} />
                    <Text style={styles.pickerText} numberOfLines={1}>{formatDate(birthDate)}</Text>
                    <MaterialCommunityIcons name="chevron-down" size={20} color={colors.textLight} />
                </TouchableOpacity>
                {errors.birthDate && (
                    <Text style={styles.errorText}>{errors.birthDate}</Text>
                )}
            </View>

            {showDatePicker && (
                <DateTimePicker
                    value={birthDate}
                    mode="date"
                    display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                    onChange={onDateChange}
                    maximumDate={new Date()}
                    minimumDate={getMinDate()}
                />
            )}

            <View style={styles.inputContainer}>
                <Text style={styles.label}>Tipo de Sangre *</Text>
                <TouchableOpacity
                    style={[styles.pickerButton, errors.bloodType && styles.pickerButtonError]}
                    onPress={() => setShowBloodPicker(!showBloodPicker)}
                >
                    <MaterialCommunityIcons name="water" size={20} color={colors.danger} />
                    <Text style={styles.pickerText}>{bloodType || 'Seleccionar'}</Text>
                    <MaterialCommunityIcons name="chevron-down" size={20} color={colors.textLight} />
                </TouchableOpacity>
                {errors.bloodType && (
                    <Text style={styles.errorText}>{errors.bloodType}</Text>
                )}
                {showBloodPicker && (
                    <View style={[styles.optionsContainer, shadows.small]}>
                        {BLOOD_TYPES.map((type) => (
                            <TouchableOpacity
                                key={type}
                                style={[styles.option, bloodType === type && styles.optionSelected]}
                                onPress={() => {
                                    setBloodType(type);
                                    setShowBloodPicker(false);
                                    if (errors.bloodType) setErrors({ ...errors, bloodType: null });
                                }}
                            >
                                <Text style={[styles.optionText, bloodType === type && styles.optionTextSelected]}>
                                    {type}
                                </Text>
                            </TouchableOpacity>
                        ))}
                    </View>
                )}
            </View>

            <View style={styles.inputContainer}>
                <Text style={styles.label}>Género *</Text>
                <TouchableOpacity
                    style={[styles.pickerButton, errors.gender && styles.pickerButtonError]}
                    onPress={() => setShowGenderPicker(!showGenderPicker)}
                >
                    <MaterialCommunityIcons name="account-question" size={20} color={colors.accent} />
                    <Text style={styles.pickerText}>{gender || 'Seleccionar'}</Text>
                    <MaterialCommunityIcons name="chevron-down" size={20} color={colors.textLight} />
                </TouchableOpacity>
                {errors.gender && (
                    <Text style={styles.errorText}>{errors.gender}</Text>
                )}
                {showGenderPicker && (
                    <View style={[styles.optionsContainer, shadows.small]}>
                        {GENDERS.map((g) => (
                            <TouchableOpacity
                                key={g}
                                style={[styles.option, gender === g && styles.optionSelected]}
                                onPress={() => {
                                    setGender(g);
                                    setShowGenderPicker(false);
                                    if (errors.gender) setErrors({ ...errors, gender: null });
                                }}
                            >
                                <Text style={[styles.optionText, gender === g && styles.optionTextSelected]}>
                                    {g}
                                </Text>
                            </TouchableOpacity>
                        ))}
                    </View>
                )}
            </View>

            <CustomInput
                label="Alergias (Opcional)"
                value={allergies}
                onChangeText={(text) => {
                    setAllergies(text);
                    if (errors.allergies) setErrors({ ...errors, allergies: null });
                }}
                placeholder="Ej: Penicilina, Maní, Polen..."
                multiline
                numberOfLines={3}
                icon={<MaterialCommunityIcons name="alert-circle" size={20} color={colors.warning} />}
                error={errors.allergies}
            />

            <View style={styles.buttonRow}>
                <CustomButton
                    title="Cancelar"
                    onPress={() => {
                        if (childData) {
                            setName(childData.name || '');
                            setBirthDate(childData.birthDate ? new Date(childData.birthDate) : new Date());
                            setBloodType(childData.bloodType || '');
                            setGender(childData.gender || '');
                            setAllergies(childData.allergies || '');
                        }
                        setErrors({});
                        setIsEditing(false);
                    }}
                    variant="outline"
                    style={styles.cancelButton}
                />
                <CustomButton
                    title="Guardar"
                    onPress={handleSave}
                    loading={isSaving}
                    icon={<MaterialCommunityIcons name="content-save" size={20} color={colors.white} />}
                    style={styles.saveButton}
                />
            </View>
        </View>
    );

    return (
        <SafeAreaView style={styles.safeArea} edges={['top']}>
            <ScrollView
                style={styles.container}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.scrollContent}
            >
                <View style={styles.header}>
                    <Text style={styles.title}>Datos del Niño</Text>
                    <Text style={styles.subtitle}>Información personal y médica</Text>
                </View>

                {!childData || isEditing ? renderEditMode() : renderViewMode()}
            </ScrollView>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: colors.background,
    },
    container: {
        flex: 1,
        paddingHorizontal: isSmallScreen ? 16 : 20,
    },
    scrollContent: {
        paddingBottom: 20,
    },
    header: {
        paddingTop: 20,
        paddingBottom: 24,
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
    viewContainer: {
        gap: 20,
        paddingBottom: 40,
    },
    profileCard: {
        backgroundColor: colors.white,
        borderRadius: 20,
        padding: isSmallScreen ? 24 : 28,
        alignItems: 'center',
    },
    avatarContainer: {
        width: isSmallScreen ? 80 : 100,
        height: isSmallScreen ? 80 : 100,
        borderRadius: 50,
        backgroundColor: colors.background,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 16,
    },
    profileName: {
        fontSize: isSmallScreen ? 20 : 24,
        fontWeight: '700',
        color: colors.text,
        marginBottom: 4,
    },
    profileAge: {
        fontSize: isSmallScreen ? 14 : 16,
        color: colors.primary,
        fontWeight: '500',
    },
    infoCard: {
        backgroundColor: colors.white,
        borderRadius: 16,
        padding: isSmallScreen ? 16 : 20,
    },
    infoRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 14,
        paddingVertical: 12,
    },
    infoContent: {
        flex: 1,
    },
    infoLabel: {
        fontSize: isSmallScreen ? 12 : 13,
        color: colors.textLight,
        marginBottom: 2,
    },
    infoValue: {
        fontSize: isSmallScreen ? 14 : 16,
        fontWeight: '600',
        color: colors.text,
    },
    divider: {
        height: 1,
        backgroundColor: colors.greyLight,
    },
    editButton: {
        marginTop: 10,
    },
    formContainer: {
        paddingBottom: 40,
    },
    infoBanner: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#E3F2FD',
        borderRadius: 12,
        padding: 14,
        gap: 10,
        marginBottom: 20,
    },
    infoBannerText: {
        flex: 1,
        fontSize: 13,
        color: colors.primary,
        fontWeight: '500',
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
    pickerButtonError: {
        borderColor: colors.danger,
    },
    pickerText: {
        flex: 1,
        fontSize: 16,
        color: colors.text,
    },
    errorText: {
        fontSize: 12,
        color: colors.danger,
        marginTop: 4,
    },
    optionsContainer: {
        backgroundColor: colors.white,
        borderRadius: 12,
        marginTop: 8,
        padding: 8,
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
    },
    option: {
        paddingVertical: 10,
        paddingHorizontal: 16,
        borderRadius: 8,
        backgroundColor: colors.background,
    },
    optionSelected: {
        backgroundColor: colors.primary,
    },
    optionText: {
        fontSize: 14,
        color: colors.text,
        fontWeight: '500',
    },
    optionTextSelected: {
        color: colors.white,
    },
    buttonRow: {
        flexDirection: 'row',
        gap: 12,
        marginTop: 24,
    },
    cancelButton: {
        flex: 1,
    },
    saveButton: {
        flex: 1,
    },
});

export default ChildDataScreen;
