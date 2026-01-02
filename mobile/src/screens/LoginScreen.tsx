import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ActivityIndicator, Alert } from 'react-native';
import { useAuth } from '../context/AuthContext';
import { login as loginService } from '../services/auth';
import { useAppTheme } from '../context/ThemeContext';
import { GlassCard } from '../components/GlassCard';

const LoginScreen = ({ navigation }: any) => {
    const { theme, isDark } = useAppTheme();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const { signIn } = useAuth();

    const handleLogin = async () => {
        if (!email || !password) {
            Alert.alert('Erreur', 'Veuillez remplir tous les champs');
            return;
        }

        setLoading(true);
        try {
            const data = await loginService({ email, password });
            signIn(data.user, data.token, data.refreshToken);
        } catch (error: any) {
            Alert.alert('Erreur de connexion', error.response?.data?.error || 'Une erreur est survenue');
        } finally {
            setLoading(false);
        }
    };

    const s = React.useMemo(() => getStyles(theme, isDark), [theme, isDark]);

    return (
        <View style={s.container}>
            {/* Background Decorative Elements */}
            <View style={s.bgDecoration1} />
            <View style={s.bgDecoration2} />

            <View style={s.content}>
                <View style={s.brandSection}>
                    <View style={s.logoContainer}>
                        <Text style={s.logoEmoji}>🥑</Text>
                    </View>
                    <Text style={s.brandName}>FoodTracker</Text>
                    <Text style={s.brandTagline}>Votre coach nutritionnel intelligent</Text>
                </View>

                <GlassCard style={s.loginCard}>
                    <Text style={s.cardTitle}>Bon retour !</Text>
                    <Text style={s.cardSubtitle}>Ravie de vous revoir parmi nous</Text>

                    <View style={s.form}>
                        <View style={s.inputContainer}>
                            <Text style={s.inputLabel}>Email</Text>
                            <TextInput
                                style={s.input}
                                placeholder="votre@email.com"
                                placeholderTextColor={theme.colors.textLight}
                                value={email}
                                onChangeText={setEmail}
                                autoCapitalize="none"
                                keyboardType="email-address"
                            />
                        </View>

                        <View style={s.inputContainer}>
                            <Text style={s.inputLabel}>Mot de passe</Text>
                            <TextInput
                                style={s.input}
                                placeholder="••••••••"
                                placeholderTextColor={theme.colors.textLight}
                                value={password}
                                onChangeText={setPassword}
                                secureTextEntry
                            />
                        </View>

                        <TouchableOpacity
                            style={[s.button, loading && s.buttonDisabled]}
                            onPress={handleLogin}
                            disabled={loading}
                        >
                            {loading ? (
                                <ActivityIndicator color="#FFF" />
                            ) : (
                                <Text style={s.buttonText}>Se connecter</Text>
                            )}
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={s.link}
                            onPress={() => navigation.navigate('Register')}
                        >
                            <Text style={s.linkTextPrimary}>
                                Pas encore de compte ? <Text style={s.linkTextBold}>S'inscrire</Text>
                            </Text>
                        </TouchableOpacity>
                    </View>
                </GlassCard>
            </View>
        </View>
    );
};

const getStyles = (theme: any, isDark: boolean) => StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: theme.colors.background,
    },
    bgDecoration1: {
        position: 'absolute',
        top: -50,
        right: -50,
        width: 200,
        height: 200,
        borderRadius: 100,
        backgroundColor: theme.colors.primary + '15',
    },
    bgDecoration2: {
        position: 'absolute',
        bottom: -30,
        left: -30,
        width: 150,
        height: 150,
        borderRadius: 75,
        backgroundColor: theme.colors.accent + '10',
    },
    content: {
        flex: 1,
        padding: theme.spacing.lg,
        justifyContent: 'center',
    },
    brandSection: {
        alignItems: 'center',
        marginBottom: 40,
    },
    logoContainer: {
        width: 80,
        height: 80,
        borderRadius: 24,
        backgroundColor: isDark ? theme.colors.surface : '#FFF',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 16,
        ...theme.shadows.float,
    },
    logoEmoji: {
        fontSize: 40,
    },
    brandName: {
        fontSize: 32,
        fontWeight: '900',
        color: theme.colors.text,
        letterSpacing: -1,
    },
    brandTagline: {
        fontSize: 14,
        color: theme.colors.textLight,
        marginTop: 4,
    },
    loginCard: {
        padding: theme.spacing.xl,
        backgroundColor: isDark ? 'rgba(30, 41, 59, 0.8)' : 'rgba(255, 255, 255, 0.9)',
    },
    cardTitle: {
        fontSize: 24,
        fontWeight: 'bold',
        color: theme.colors.text,
        textAlign: 'center',
    },
    cardSubtitle: {
        fontSize: 14,
        color: theme.colors.textLight,
        textAlign: 'center',
        marginBottom: 24,
    },
    form: {
        gap: 20,
    },
    inputContainer: {
        gap: 8,
    },
    inputLabel: {
        fontSize: 14,
        fontWeight: '600',
        color: theme.colors.text,
        marginLeft: 4,
    },
    input: {
        backgroundColor: isDark ? '#1e293b' : '#F9FAFB',
        padding: 16,
        borderRadius: theme.borderRadius.md,
        fontSize: 16,
        borderWidth: 1,
        borderColor: theme.colors.divider,
        color: theme.colors.text,
    },
    button: {
        backgroundColor: theme.colors.primary,
        padding: 18,
        borderRadius: theme.borderRadius.md,
        alignItems: 'center',
        marginTop: 10,
        ...theme.shadows.float,
    },
    buttonDisabled: {
        opacity: 0.7,
    },
    buttonText: {
        color: '#FFF',
        fontSize: 18,
        fontWeight: 'bold',
    },
    link: {
        alignItems: 'center',
        marginTop: 10,
    },
    linkTextPrimary: {
        color: theme.colors.textLight,
        fontSize: 15,
    },
    linkTextBold: {
        color: theme.colors.primary,
        fontWeight: '700',
    },
});

export default LoginScreen;
