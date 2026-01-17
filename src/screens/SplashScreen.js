import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    Image,
    Dimensions,
    StatusBar,
} from 'react-native';
import { colors } from '../theme/colors';

const { width, height } = Dimensions.get('window');

const SplashScreen = ({ onFinish }) => {
    const [showPrivacy, setShowPrivacy] = useState(false);

    useEffect(() => {
        // Show logo for 1.5 seconds, then show privacy message
        const logoTimer = setTimeout(() => {
            setShowPrivacy(true);
        }, 1500);

        // After 4 seconds total, finish splash
        const finishTimer = setTimeout(() => {
            onFinish();
        }, 4000);

        return () => {
            clearTimeout(logoTimer);
            clearTimeout(finishTimer);
        };
    }, [onFinish]);

    return (
        <View style={styles.container}>
            <StatusBar barStyle="dark-content" backgroundColor={colors.background} />

            <View style={styles.content}>
                <Image
                    source={require('../../assets/logo.png')}
                    style={styles.logo}
                    resizeMode="contain"
                />
                <Text style={styles.appName}>SaludKid</Text>
                <Text style={styles.subtitle}>Libreta Digital de Salud Infantil</Text>

                {showPrivacy && (
                    <View style={styles.privacyContainer}>
                        <View style={styles.privacyBox}>
                            <Text style={styles.privacyIcon}>🔒</Text>
                            <Text style={styles.privacyTitle}>Tu privacidad es importante</Text>
                            <Text style={styles.privacyText}>
                                SALUDKID NO GUARDA SUS DATOS EN SERVIDORES EXTERNOS.{'\n'}
                                TODO REGISTRO QUEDA ÚNICAMENTE EN SU DISPOSITIVO.
                            </Text>
                        </View>
                    </View>
                )}
            </View>

            <View style={styles.footer}>
                <View style={styles.loadingDots}>
                    <View style={[styles.dot, styles.dot1]} />
                    <View style={[styles.dot, styles.dot2]} />
                    <View style={[styles.dot, styles.dot3]} />
                </View>
                <Text style={styles.loadingText}>Cargando...</Text>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.background,
        justifyContent: 'center',
        alignItems: 'center',
    },
    content: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 30,
    },
    logo: {
        width: width * 0.35,
        height: width * 0.35,
        marginBottom: 20,
    },
    appName: {
        fontSize: 42,
        fontWeight: '700',
        color: colors.primary,
        marginBottom: 8,
    },
    subtitle: {
        fontSize: 16,
        color: colors.textLight,
        textAlign: 'center',
        marginBottom: 40,
    },
    privacyContainer: {
        marginTop: 20,
        width: '100%',
    },
    privacyBox: {
        backgroundColor: colors.white,
        borderRadius: 16,
        padding: 24,
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 12,
        elevation: 5,
        borderWidth: 2,
        borderColor: colors.primary,
    },
    privacyIcon: {
        fontSize: 36,
        marginBottom: 12,
    },
    privacyTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: colors.text,
        marginBottom: 12,
        textAlign: 'center',
    },
    privacyText: {
        fontSize: 14,
        color: colors.text,
        textAlign: 'center',
        lineHeight: 22,
        fontWeight: '600',
    },
    footer: {
        paddingBottom: 50,
        alignItems: 'center',
    },
    loadingDots: {
        flexDirection: 'row',
        gap: 8,
        marginBottom: 12,
    },
    dot: {
        width: 10,
        height: 10,
        borderRadius: 5,
        backgroundColor: colors.primary,
        opacity: 0.3,
    },
    dot1: {
        opacity: 1,
    },
    dot2: {
        opacity: 0.6,
    },
    dot3: {
        opacity: 0.3,
    },
    loadingText: {
        fontSize: 14,
        color: colors.textLight,
    },
});

export default SplashScreen;
