import React, { useState, useEffect, useRef } from 'react';
import { StatusBar } from 'expo-status-bar';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { AppProvider, useAppContext } from './src/context/AppContext';
import { colors } from './src/theme/colors';
import { getVaccinesByAge, getAgeInMonths } from './src/data/vaccines';
import AlertModal from './src/components/AlertModal';

// Import Screens
import SplashScreen from './src/screens/SplashScreen';
import HomeScreen from './src/screens/HomeScreen';
import ChildDataScreen from './src/screens/ChildDataScreen';
import VaccinationScreen from './src/screens/VaccinationScreen';
import MedicalVisitsScreen from './src/screens/MedicalVisitsScreen';
import DevelopmentScreen from './src/screens/DevelopmentScreen';
import TipsScreen from './src/screens/TipsScreen';
import EmergencyContactsScreen from './src/screens/EmergencyContactsScreen';

const Tab = createBottomTabNavigator();

const getTabBarIcon = (routeName, focused, color, size) => {
    let iconName;

    switch (routeName) {
        case 'Inicio':
            iconName = focused ? 'home' : 'home-outline';
            break;
        case 'Datos':
            iconName = focused ? 'account' : 'account-outline';
            break;
        case 'Vacunas':
            iconName = 'needle';
            break;
        case 'Controles':
            iconName = focused ? 'stethoscope' : 'clipboard-pulse-outline';
            break;
        case 'Desarrollo':
            iconName = focused ? 'chart-line' : 'chart-line-variant';
            break;
        case 'Consejos':
            iconName = focused ? 'lightbulb-on' : 'lightbulb-on-outline';
            break;
        default:
            iconName = 'circle';
    }

    return <MaterialCommunityIcons name={iconName} size={size} color={color} />;
};

const MainApp = () => {
    const navigationRef = useRef(null);
    const { childData, vaccinations, visits } = useAppContext();
    const [showAlertModal, setShowAlertModal] = useState(false);
    const [urgentAlerts, setUrgentAlerts] = useState([]);

    useEffect(() => {
        // Check for urgent alerts when app loads
        const timer = setTimeout(() => {
            checkUrgentAlerts();
        }, 500);
        return () => clearTimeout(timer);
    }, [childData, vaccinations, visits]);

    const checkUrgentAlerts = () => {
        const alerts = [];
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        // Check for overdue vaccines
        if (childData?.birthDate) {
            const ageBasedVaccines = getVaccinesByAge(childData.birthDate, vaccinations);

            if (ageBasedVaccines.overdue.length > 0) {
                alerts.push({
                    type: 'danger',
                    title: `${ageBasedVaccines.overdue.length} Vacuna${ageBasedVaccines.overdue.length > 1 ? 's' : ''} Atrasada${ageBasedVaccines.overdue.length > 1 ? 's' : ''}`,
                    description: `${ageBasedVaccines.overdue[0].name}${ageBasedVaccines.overdue.length > 1 ? ' y más...' : ''}`,
                    screen: 'Vacunas',
                });
            }

            if (ageBasedVaccines.dueNow.length > 0) {
                alerts.push({
                    type: 'warning',
                    title: 'Vacunas por aplicar',
                    description: `${ageBasedVaccines.dueNow.length} vacuna${ageBasedVaccines.dueNow.length > 1 ? 's' : ''} corresponde${ageBasedVaccines.dueNow.length > 1 ? 'n' : ''} a la edad actual`,
                    screen: 'Vacunas',
                });
            }
        }

        // Check for appointments today or soon
        visits.forEach(v => {
            if (v.nextAppointment) {
                const apptDate = new Date(v.nextAppointment);
                apptDate.setHours(0, 0, 0, 0);

                const diffDays = Math.ceil((apptDate - today) / (1000 * 60 * 60 * 24));

                if (diffDays === 0) {
                    alerts.unshift({
                        type: 'today',
                        title: '¡Cita médica HOY!',
                        description: `Tienes cita con ${v.doctor}`,
                        screen: 'Controles',
                    });
                } else if (diffDays === 1) {
                    alerts.push({
                        type: 'warning',
                        title: 'Cita médica MAÑANA',
                        description: `Recuerda la cita con ${v.doctor}`,
                        screen: 'Controles',
                    });
                }
            }
        });

        if (alerts.length > 0) {
            setUrgentAlerts(alerts);
            setShowAlertModal(true);
        }
    };

    const handleNavigate = (screenName) => {
        if (navigationRef.current) {
            navigationRef.current.navigate(screenName);
        }
    };

    return (
        <>
            <NavigationContainer ref={navigationRef}>
                <StatusBar style="dark" />
                <Tab.Navigator
                    screenOptions={({ route }) => ({
                        headerShown: false,
                        tabBarIcon: ({ focused, color, size }) =>
                            getTabBarIcon(route.name, focused, color, size),
                        tabBarActiveTintColor: colors.primary,
                        tabBarInactiveTintColor: colors.textMuted,
                        tabBarStyle: {
                            backgroundColor: colors.white,
                            borderTopWidth: 0,
                            elevation: 10,
                            shadowColor: '#000',
                            shadowOffset: { width: 0, height: -2 },
                            shadowOpacity: 0.1,
                            shadowRadius: 8,
                            height: 70,
                            paddingBottom: 12,
                            paddingTop: 8,
                        },
                        tabBarLabelStyle: {
                            fontSize: 9,
                            fontWeight: '600',
                        },
                    })}
                >
                    <Tab.Screen name="Inicio" component={HomeScreen} />
                    <Tab.Screen name="Datos" component={ChildDataScreen} />
                    <Tab.Screen name="Vacunas" component={VaccinationScreen} />
                    <Tab.Screen name="Controles" component={MedicalVisitsScreen} />
                    <Tab.Screen name="Desarrollo" component={DevelopmentScreen} />
                    <Tab.Screen name="Consejos" component={TipsScreen} />
                    <Tab.Screen
                        name="Emergencia"
                        component={EmergencyContactsScreen}
                        options={{ tabBarButton: () => null }}
                    />
                </Tab.Navigator>
            </NavigationContainer>

            <AlertModal
                visible={showAlertModal}
                alerts={urgentAlerts}
                onClose={() => setShowAlertModal(false)}
                onNavigate={handleNavigate}
            />
        </>
    );
};

export default function App() {
    const [isLoading, setIsLoading] = useState(true);

    if (isLoading) {
        return (
            <SafeAreaProvider>
                <SplashScreen onFinish={() => setIsLoading(false)} />
            </SafeAreaProvider>
        );
    }

    return (
        <SafeAreaProvider>
            <AppProvider>
                <MainApp />
            </AppProvider>
        </SafeAreaProvider>
    );
}
