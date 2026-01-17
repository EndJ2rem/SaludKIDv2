import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    Alert,
    Linking,
    Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import CustomInput from '../components/CustomInput';
import CustomButton from '../components/CustomButton';
import { colors, shadows } from '../theme/colors';

const { width } = Dimensions.get('window');
const isSmallScreen = width < 375;

const STORAGE_KEY = '@saludkid_emergency_contacts';

const DEFAULT_CONTACTS = [
    { id: '1', name: '', phone: '', type: 'pediatra', icon: 'doctor', label: 'Pediatra' },
    { id: '2', name: '', phone: '', type: 'hospital', icon: 'hospital-building', label: 'Hospital' },
    { id: '3', name: '', phone: '', type: 'emergency', icon: 'ambulance', label: 'Emergencias' },
    { id: '4', name: '', phone: '', type: 'family', icon: 'account-heart', label: 'Familiar' },
];

const EmergencyContactsScreen = () => {
    const [contacts, setContacts] = useState(DEFAULT_CONTACTS);
    const [editingId, setEditingId] = useState(null);
    const [tempName, setTempName] = useState('');
    const [tempPhone, setTempPhone] = useState('');
    const [isSaving, setIsSaving] = useState(false);

    useEffect(() => {
        loadContacts();
    }, []);

    const loadContacts = async () => {
        try {
            const stored = await AsyncStorage.getItem(STORAGE_KEY);
            if (stored) {
                setContacts(JSON.parse(stored));
            }
        } catch (error) {
            console.error('Error loading contacts:', error);
        }
    };

    const saveContacts = async (newContacts) => {
        try {
            await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(newContacts));
            setContacts(newContacts);
        } catch (error) {
            console.error('Error saving contacts:', error);
        }
    };

    const handleEdit = (contact) => {
        setEditingId(contact.id);
        setTempName(contact.name);
        setTempPhone(contact.phone);
    };

    const handleSave = async () => {
        if (!tempPhone.trim()) {
            Alert.alert('Error', 'Ingresa un número de teléfono');
            return;
        }

        setIsSaving(true);
        const newContacts = contacts.map(c =>
            c.id === editingId
                ? { ...c, name: tempName.trim(), phone: tempPhone.trim() }
                : c
        );

        await saveContacts(newContacts);
        setEditingId(null);
        setTempName('');
        setTempPhone('');
        setIsSaving(false);
    };

    const handleCancel = () => {
        setEditingId(null);
        setTempName('');
        setTempPhone('');
    };

    const handleCall = (contact) => {
        if (!contact.phone) {
            Alert.alert('Sin número', `Agrega el número de ${contact.label} primero`);
            return;
        }

        const phoneUrl = `tel:${contact.phone}`;
        Linking.canOpenURL(phoneUrl)
            .then(supported => {
                if (supported) {
                    Linking.openURL(phoneUrl);
                } else {
                    Alert.alert('Error', 'No se puede realizar la llamada');
                }
            });
    };

    const handleDelete = (contact) => {
        if (!contact.phone) return;

        Alert.alert(
            'Eliminar contacto',
            `¿Deseas eliminar ${contact.name || contact.label}?`,
            [
                { text: 'Cancelar', style: 'cancel' },
                {
                    text: 'Eliminar',
                    style: 'destructive',
                    onPress: async () => {
                        const newContacts = contacts.map(c =>
                            c.id === contact.id ? { ...c, name: '', phone: '' } : c
                        );
                        await saveContacts(newContacts);
                    },
                },
            ]
        );
    };

    const getIconColor = (type) => {
        switch (type) {
            case 'pediatra': return colors.primary;
            case 'hospital': return colors.danger;
            case 'emergency': return '#FF5722';
            case 'family': return colors.success;
            default: return colors.textLight;
        }
    };

    return (
        <SafeAreaView style={styles.safeArea} edges={['top']}>
            <ScrollView
                style={styles.container}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.scrollContent}
            >
                <View style={styles.header}>
                    <Text style={styles.title}>Contactos de Emergencia</Text>
                    <Text style={styles.subtitle}>Números importantes para el cuidado del niño</Text>
                </View>

                {/* Emergency Banner */}
                <View style={[styles.emergencyBanner, shadows.small]}>
                    <MaterialCommunityIcons name="phone-alert" size={28} color={colors.danger} />
                    <View style={styles.emergencyContent}>
                        <Text style={styles.emergencyTitle}>En caso de emergencia</Text>
                        <Text style={styles.emergencyText}>
                            Toca cualquier contacto para llamar directamente
                        </Text>
                    </View>
                </View>

                {/* Contacts List */}
                <View style={styles.contactsList}>
                    {contacts.map((contact) => (
                        <View key={contact.id} style={[styles.contactCard, shadows.small]}>
                            {editingId === contact.id ? (
                                // Edit Mode
                                <View style={styles.editMode}>
                                    <View style={styles.editHeader}>
                                        <MaterialCommunityIcons
                                            name={contact.icon}
                                            size={28}
                                            color={getIconColor(contact.type)}
                                        />
                                        <Text style={styles.editLabel}>{contact.label}</Text>
                                    </View>

                                    <CustomInput
                                        label="Nombre (opcional)"
                                        value={tempName}
                                        onChangeText={setTempName}
                                        placeholder={`Nombre del ${contact.label.toLowerCase()}`}
                                        icon={<MaterialCommunityIcons name="account" size={18} color={colors.textLight} />}
                                    />

                                    <CustomInput
                                        label="Teléfono *"
                                        value={tempPhone}
                                        onChangeText={setTempPhone}
                                        placeholder="Ej: 0991234567"
                                        keyboardType="phone-pad"
                                        icon={<MaterialCommunityIcons name="phone" size={18} color={colors.textLight} />}
                                    />

                                    <View style={styles.editButtons}>
                                        <CustomButton
                                            title="Cancelar"
                                            onPress={handleCancel}
                                            variant="outline"
                                            size="small"
                                            style={styles.editButton}
                                        />
                                        <CustomButton
                                            title="Guardar"
                                            onPress={handleSave}
                                            loading={isSaving}
                                            size="small"
                                            style={styles.editButton}
                                        />
                                    </View>
                                </View>
                            ) : (
                                // View Mode
                                <TouchableOpacity
                                    style={styles.contactContent}
                                    onPress={() => handleCall(contact)}
                                    onLongPress={() => handleDelete(contact)}
                                >
                                    <View style={[styles.contactIcon, { backgroundColor: `${getIconColor(contact.type)}20` }]}>
                                        <MaterialCommunityIcons
                                            name={contact.icon}
                                            size={28}
                                            color={getIconColor(contact.type)}
                                        />
                                    </View>

                                    <View style={styles.contactInfo}>
                                        <Text style={styles.contactLabel}>{contact.label}</Text>
                                        {contact.phone ? (
                                            <>
                                                <Text style={styles.contactName}>{contact.name || contact.label}</Text>
                                                <Text style={styles.contactPhone}>{contact.phone}</Text>
                                            </>
                                        ) : (
                                            <Text style={styles.noContact}>Sin configurar</Text>
                                        )}
                                    </View>

                                    <View style={styles.contactActions}>
                                        {contact.phone ? (
                                            <View style={[styles.callButton, { backgroundColor: getIconColor(contact.type) }]}>
                                                <MaterialCommunityIcons name="phone" size={20} color={colors.white} />
                                            </View>
                                        ) : (
                                            <TouchableOpacity
                                                style={styles.addButton}
                                                onPress={() => handleEdit(contact)}
                                            >
                                                <MaterialCommunityIcons name="plus" size={20} color={colors.primary} />
                                            </TouchableOpacity>
                                        )}

                                        {contact.phone && (
                                            <TouchableOpacity
                                                style={styles.editIcon}
                                                onPress={() => handleEdit(contact)}
                                            >
                                                <MaterialCommunityIcons name="pencil" size={18} color={colors.textLight} />
                                            </TouchableOpacity>
                                        )}
                                    </View>
                                </TouchableOpacity>
                            )}
                        </View>
                    ))}
                </View>

                {/* Tips */}
                <View style={[styles.tipsCard, shadows.small]}>
                    <Text style={styles.tipsTitle}>💡 Consejos</Text>
                    <Text style={styles.tipText}>• Mantén los números actualizados</Text>
                    <Text style={styles.tipText}>• Presiona largo para eliminar un contacto</Text>
                    <Text style={styles.tipText}>• El pediatra debe conocer el historial del niño</Text>
                </View>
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
        paddingBottom: 20,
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
    emergencyBanner: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#FFEBEE',
        borderRadius: 14,
        padding: 16,
        gap: 14,
        marginBottom: 20,
        borderWidth: 1,
        borderColor: colors.danger,
    },
    emergencyContent: {
        flex: 1,
    },
    emergencyTitle: {
        fontSize: 15,
        fontWeight: '700',
        color: colors.danger,
        marginBottom: 2,
    },
    emergencyText: {
        fontSize: 13,
        color: colors.text,
    },
    contactsList: {
        gap: 12,
        marginBottom: 20,
    },
    contactCard: {
        backgroundColor: colors.white,
        borderRadius: 16,
        overflow: 'hidden',
    },
    contactContent: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 16,
        gap: 14,
    },
    contactIcon: {
        width: 56,
        height: 56,
        borderRadius: 28,
        alignItems: 'center',
        justifyContent: 'center',
    },
    contactInfo: {
        flex: 1,
    },
    contactLabel: {
        fontSize: 12,
        color: colors.textLight,
        marginBottom: 2,
    },
    contactName: {
        fontSize: 16,
        fontWeight: '600',
        color: colors.text,
    },
    contactPhone: {
        fontSize: 14,
        color: colors.primary,
        marginTop: 2,
    },
    noContact: {
        fontSize: 14,
        color: colors.grey,
        fontStyle: 'italic',
    },
    contactActions: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    callButton: {
        width: 44,
        height: 44,
        borderRadius: 22,
        alignItems: 'center',
        justifyContent: 'center',
    },
    addButton: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: colors.background,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 2,
        borderColor: colors.primary,
        borderStyle: 'dashed',
    },
    editIcon: {
        padding: 8,
    },
    editMode: {
        padding: 16,
    },
    editHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        marginBottom: 16,
    },
    editLabel: {
        fontSize: 18,
        fontWeight: '600',
        color: colors.text,
    },
    editButtons: {
        flexDirection: 'row',
        gap: 12,
        marginTop: 8,
    },
    editButton: {
        flex: 1,
    },
    tipsCard: {
        backgroundColor: '#FFF9E6',
        borderRadius: 14,
        padding: 16,
        marginBottom: 20,
    },
    tipsTitle: {
        fontSize: 15,
        fontWeight: '700',
        color: colors.text,
        marginBottom: 10,
    },
    tipText: {
        fontSize: 13,
        color: colors.textLight,
        marginBottom: 4,
        lineHeight: 18,
    },
});

export default EmergencyContactsScreen;
