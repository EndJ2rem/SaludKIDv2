import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { vaccinesData } from '../data/vaccines';

const AppContext = createContext();

const STORAGE_KEYS = {
    CHILD_DATA: '@saludkid_child',
    VACCINATIONS: '@saludkid_vaccinations',
    VISITS: '@saludkid_visits',
    GROWTH: '@saludkid_growth',
};

export const AppProvider = ({ children }) => {
    const [childData, setChildData] = useState(null);
    const [vaccinations, setVaccinations] = useState({});
    const [visits, setVisits] = useState([]);
    const [growthRecords, setGrowthRecords] = useState([]);
    const [isLoading, setIsLoading] = useState(true);

    // Load all data from AsyncStorage on mount
    useEffect(() => {
        loadAllData();
    }, []);

    const loadAllData = async () => {
        try {
            const [childStr, vaccStr, visitsStr, growthStr] = await Promise.all([
                AsyncStorage.getItem(STORAGE_KEYS.CHILD_DATA),
                AsyncStorage.getItem(STORAGE_KEYS.VACCINATIONS),
                AsyncStorage.getItem(STORAGE_KEYS.VISITS),
                AsyncStorage.getItem(STORAGE_KEYS.GROWTH),
            ]);

            if (childStr) setChildData(JSON.parse(childStr));
            if (vaccStr) setVaccinations(JSON.parse(vaccStr));
            if (visitsStr) setVisits(JSON.parse(visitsStr));
            if (growthStr) setGrowthRecords(JSON.parse(growthStr));
        } catch (error) {
            console.error('Error loading data:', error);
        } finally {
            setIsLoading(false);
        }
    };

    // Save child data
    const saveChildData = async (data) => {
        try {
            await AsyncStorage.setItem(STORAGE_KEYS.CHILD_DATA, JSON.stringify(data));
            setChildData(data);
            return true;
        } catch (error) {
            console.error('Error saving child data:', error);
            return false;
        }
    };

    // Update vaccination status
    const updateVaccination = async (vaccineId, applied, date = null) => {
        try {
            const newVaccinations = {
                ...vaccinations,
                [vaccineId]: { applied, date: date ? date.toISOString() : null },
            };
            await AsyncStorage.setItem(STORAGE_KEYS.VACCINATIONS, JSON.stringify(newVaccinations));
            setVaccinations(newVaccinations);
            return true;
        } catch (error) {
            console.error('Error updating vaccination:', error);
            return false;
        }
    };

    // Add medical visit
    const addVisit = async (visit) => {
        try {
            const newVisit = { ...visit, id: Date.now().toString() };
            const newVisits = [...visits, newVisit];
            await AsyncStorage.setItem(STORAGE_KEYS.VISITS, JSON.stringify(newVisits));
            setVisits(newVisits);
            return true;
        } catch (error) {
            console.error('Error adding visit:', error);
            return false;
        }
    };

    // Update medical visit
    const updateVisit = async (visitId, updatedData) => {
        try {
            const newVisits = visits.map((v) =>
                v.id === visitId ? { ...v, ...updatedData } : v
            );
            await AsyncStorage.setItem(STORAGE_KEYS.VISITS, JSON.stringify(newVisits));
            setVisits(newVisits);
            return true;
        } catch (error) {
            console.error('Error updating visit:', error);
            return false;
        }
    };

    // Delete medical visit
    const deleteVisit = async (visitId) => {
        try {
            const newVisits = visits.filter((v) => v.id !== visitId);
            await AsyncStorage.setItem(STORAGE_KEYS.VISITS, JSON.stringify(newVisits));
            setVisits(newVisits);
            return true;
        } catch (error) {
            console.error('Error deleting visit:', error);
            return false;
        }
    };

    // Add growth record
    const addGrowthRecord = async (record) => {
        try {
            const newRecord = { ...record, id: Date.now().toString() };
            const newRecords = [...growthRecords, newRecord].sort(
                (a, b) => new Date(b.date) - new Date(a.date)
            );
            await AsyncStorage.setItem(STORAGE_KEYS.GROWTH, JSON.stringify(newRecords));
            setGrowthRecords(newRecords);
            return true;
        } catch (error) {
            console.error('Error adding growth record:', error);
            return false;
        }
    };

    // Delete growth record
    const deleteGrowthRecord = async (recordId) => {
        try {
            const newRecords = growthRecords.filter((r) => r.id !== recordId);
            await AsyncStorage.setItem(STORAGE_KEYS.GROWTH, JSON.stringify(newRecords));
            setGrowthRecords(newRecords);
            return true;
        } catch (error) {
            console.error('Error deleting growth record:', error);
            return false;
        }
    };

    // Clear all app data (New function for reset functionality)
    const clearAllData = async () => {
        try {
            await AsyncStorage.multiRemove([
                STORAGE_KEYS.CHILD_DATA,
                STORAGE_KEYS.VACCINATIONS,
                STORAGE_KEYS.VISITS,
                STORAGE_KEYS.GROWTH,
            ]);
            setChildData(null);
            setVaccinations({});
            setVisits([]);
            setGrowthRecords([]);
            return true;
        } catch (error) {
            console.error('Error clearing data:', error);
            return false;
        }
    };

    // Auto-mark vaccines as completed based on age
    const autoMarkVaccinesByAge = async (birthDate) => {
        try {
            const ageInMonths = getAgeInMonths(birthDate);
            const newVaccinations = { ...vaccinations };

            vaccinesData.forEach(vaccine => {
                // If vaccine should be completed by this age and isn't already marked
                if (vaccine.ageMonthsMax < ageInMonths && !newVaccinations[vaccine.id]?.applied) {
                    // Auto-mark as completed with estimated date
                    const estimatedDate = new Date(birthDate);
                    estimatedDate.setMonth(estimatedDate.getMonth() + vaccine.ageMonthsMax);
                    newVaccinations[vaccine.id] = {
                        applied: true,
                        date: estimatedDate.toISOString(),
                        autoMarked: true
                    };
                }
            });

            await AsyncStorage.setItem(STORAGE_KEYS.VACCINATIONS, JSON.stringify(newVaccinations));
            setVaccinations(newVaccinations);
            return true;
        } catch (error) {
            console.error('Error auto-marking vaccines:', error);
            return false;
        }
    };

    // Get pending vaccines
    const getPendingVaccines = () => {
        return vaccinesData.filter((v) => !vaccinations[v.id]?.applied);
    };

    // Get applied vaccines
    const getAppliedVaccines = () => {
        return vaccinesData.filter((v) => vaccinations[v.id]?.applied);
    };

    // Get next appointment from visits
    const getNextAppointment = () => {
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const futureVisits = visits
            .filter((v) => v.nextAppointment && new Date(v.nextAppointment) >= today)
            .sort((a, b) => new Date(a.nextAppointment) - new Date(b.nextAppointment));

        return futureVisits[0] || null;
    };

    // Get upcoming events (vaccinations + appointments)
    const getUpcomingEvents = () => {
        const events = [];
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        // Add pending vaccine reminders
        const pendingVaccines = getPendingVaccines().slice(0, 3);
        pendingVaccines.forEach((v) => {
            events.push({
                id: `vac_${v.id}`,
                type: 'vaccine',
                title: v.name,
                description: `Edad recomendada: ${v.ageRecommended}`,
                icon: 'needle',
            });
        });

        // Add upcoming appointments
        visits.forEach((v) => {
            if (v.nextAppointment && new Date(v.nextAppointment) >= today) {
                events.push({
                    id: `apt_${v.id}`,
                    type: 'appointment',
                    title: 'Control Médico',
                    description: `${formatDate(v.nextAppointment)} - ${v.doctor}`,
                    date: new Date(v.nextAppointment),
                    icon: 'calendar-check',
                    visitId: v.id,
                });
            }
        });

        // Sort by date (appointments with dates first)
        events.sort((a, b) => {
            if (a.date && b.date) return a.date - b.date;
            if (a.date) return -1;
            if (b.date) return 1;
            return 0;
        });

        return events;
    };

    // Get growth insight
    const getGrowthInsight = () => {
        if (growthRecords.length < 2) return null;

        const [latest, previous] = growthRecords.slice(0, 2);
        const weightDiff = (parseFloat(latest.weight) - parseFloat(previous.weight)).toFixed(2);
        const heightDiff = (parseFloat(latest.height) - parseFloat(previous.height)).toFixed(1);

        return {
            weightChange: weightDiff,
            heightChange: heightDiff,
            isWeightGain: parseFloat(weightDiff) >= 0,
            isHeightGain: parseFloat(heightDiff) >= 0,
        };
    };

    const value = {
        childData,
        vaccinations,
        visits,
        growthRecords,
        isLoading,
        saveChildData,
        updateVaccination,
        addVisit,
        updateVisit,
        deleteVisit,
        addGrowthRecord,
        deleteGrowthRecord,
        clearAllData,
        autoMarkVaccinesByAge,
        getPendingVaccines,
        getAppliedVaccines,
        getNextAppointment,
        getUpcomingEvents,
        getGrowthInsight,
        vaccinesData,
    };

    return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export const useAppContext = () => {
    const context = useContext(AppContext);
    if (!context) {
        throw new Error('useAppContext must be used within an AppProvider');
    }
    return context;
};

// Helper function to get child's age in months
export const getAgeInMonths = (birthDate) => {
    if (!birthDate) return 0;
    const birth = new Date(birthDate);
    const today = new Date();
    const months = (today.getFullYear() - birth.getFullYear()) * 12 + (today.getMonth() - birth.getMonth());
    return Math.max(0, months);
};

// Helper function
const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('es-ES', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
    });
};

export default AppContext;