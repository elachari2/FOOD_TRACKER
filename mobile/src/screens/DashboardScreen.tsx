import React, { useCallback, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, RefreshControl, TouchableOpacity, Dimensions, Animated, Easing } from 'react-native';
import * as Haptics from 'expo-haptics';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { getDailyTracking, logWater } from '../services/api';
import { useAppTheme } from '../context/ThemeContext';
import { MacroRing } from '../components/MacroRing';
import { GlassCard } from '../components/GlassCard';
import { useAuth } from '../context/AuthContext';
import Skeleton from '../components/Skeleton';

const { width } = Dimensions.get('window');

export default function DashboardScreen({ navigation }: any) {
    const { theme, isDark, toggleTheme } = useAppTheme();
    const { user, signOut }: any = useAuth();
    const [loading, setLoading] = useState(true);
    const [data, setData] = useState<any>(null);
    const [refreshing, setRefreshing] = useState(false);

    // Animation state for Water
    const waterAnim = React.useRef(new Animated.Value(0)).current;

    const USER_ID = user?.id || 1;
    const TODAY = new Date().toISOString().split('T')[0];
    const CALORIE_TARGET = data?.user?.calorieTarget || 2200;
    const PROTEIN_TARGET = data?.user?.proteinTarget || 150;
    const CARBS_TARGET = data?.user?.carbsTarget || 250;
    const FAT_TARGET = data?.user?.fatTarget || 70;
    const WATER_GOAL = 2000;

    const animateWater = (level: number) => {
        const percentage = Math.min(level / WATER_GOAL, 1);
        Animated.timing(waterAnim, {
            toValue: percentage,
            duration: 800,
            easing: Easing.bezier(0.4, 0, 0.2, 1),
            useNativeDriver: false,
        }).start();
    };

    const loadData = async () => {
        try {
            setLoading(true);
            const result = await getDailyTracking(TODAY, USER_ID);
            setData(result);
            animateWater(result?.waterMl || 0);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    const handleAddWater = async () => {
        // Haptic feedback
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

        const currentWater = data?.waterMl || 0;
        const newWater = currentWater + 250;

        setData({ ...data, waterMl: newWater });
        animateWater(newWater);

        try {
            await logWater(TODAY, USER_ID, 250);
        } catch (error) {
            console.error(error);
            setData({ ...data, waterMl: currentWater });
            animateWater(currentWater);
        }
    };

    useFocusEffect(
        useCallback(() => {
            loadData();
        }, [])
    );

    const onRefresh = () => {
        setRefreshing(true);
        loadData();
    };

    const calories = data?.nutrition.calories || 0;
    const protein = data?.nutrition.protein || 0;
    const carbs = data?.nutrition.carbs || 0;
    const fat = data?.nutrition.fat || 0;

    const s = React.useMemo(() => getStyles(theme, isDark), [theme, isDark]);

    if (loading && !data) {
        return (
            <ScrollView style={s.container} contentContainerStyle={s.content}>
                <View style={s.header}>
                    <View>
                        <Skeleton width={150} height={28} style={{ marginBottom: 4 }} />
                        <Skeleton width={100} height={16} />
                    </View>
                </View>

                <GlassCard style={s.heroCard}>
                    <View style={s.mainProgress}>
                        <Skeleton width={160} height={160} borderRadius={80} />
                    </View>
                    <View style={s.macrosRow}>
                        <Skeleton width={80} height={80} borderRadius={40} />
                        <Skeleton width={80} height={80} borderRadius={40} />
                        <Skeleton width={80} height={80} borderRadius={40} />
                    </View>
                </GlassCard>

                <Skeleton width={120} height={20} style={{ marginBottom: 16 }} />
                <View style={s.actionRow}>
                    <Skeleton width={(width - 48) / 2} height={100} borderRadius={16} />
                    <Skeleton width={(width - 48) / 2} height={100} borderRadius={16} />
                </View>
            </ScrollView>
        );
    }

    return (
        <ScrollView
            style={s.container}
            contentContainerStyle={s.content}
            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        >
            <View style={s.header}>
                <View>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                        <Text style={s.greeting}>Bonjour {user?.name || 'User'}</Text>
                        <Ionicons name="hand-right" size={24} color={theme.colors.primary} />
                    </View>
                    <Text style={s.date}>
                        {new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric' })}
                    </Text>
                </View>
                <View style={s.headerActions}>
                    <TouchableOpacity style={s.themeBtn} onPress={toggleTheme}>
                        <Ionicons name={isDark ? 'sunny' : 'moon'} size={20} color={theme.colors.text} />
                    </TouchableOpacity>
                    <TouchableOpacity style={s.logoutBtn} onPress={signOut}>
                        <Ionicons name="log-out-outline" size={20} color={isDark ? '#fca5a5' : '#dc2626'} />
                    </TouchableOpacity>
                    <TouchableOpacity style={s.profileBtn} onPress={() => navigation.navigate('Onboarding')}>
                        <View style={s.profilePlaceholder} />
                    </TouchableOpacity>
                </View>
            </View>

            <GlassCard style={s.heroCard}>
                <View style={s.mainProgress}>
                    <MacroRing
                        progress={calories / CALORIE_TARGET}
                        size={160}
                        strokeWidth={12}
                        color={theme.colors.primary}
                        label="kcal left"
                        value={`${Math.max(CALORIE_TARGET - calories, 0)}`}
                    />
                </View>

                <View style={s.macrosRow}>
                    <MacroRing
                        progress={protein / PROTEIN_TARGET}
                        size={80}
                        strokeWidth={6}
                        color={theme.colors.protein}
                        label="Protein"
                        value={`${Math.round(protein)}g`}
                    />
                    <MacroRing
                        progress={carbs / CARBS_TARGET}
                        size={80}
                        strokeWidth={6}
                        color={theme.colors.carbs}
                        label="Carbs"
                        value={`${Math.round(carbs)}g`}
                    />
                    <MacroRing
                        progress={fat / FAT_TARGET}
                        size={80}
                        strokeWidth={6}
                        color={theme.colors.fat}
                        label="Fat"
                        value={`${Math.round(fat)}g`}
                    />
                </View>
            </GlassCard>

            <View style={s.sectionHeader}>
                <Text style={s.sectionTitle}>Quick Actions</Text>
            </View>

            <View style={s.actionRow}>
                <TouchableOpacity style={s.actionCard} onPress={() => navigation.navigate('Search')}>
                    <View style={[s.actionIcon, { backgroundColor: theme.colors.primary + '20' }]}>
                        <Ionicons name="restaurant" size={28} color={theme.colors.primary} />
                    </View>
                    <Text style={s.actionLabel}>Log Food</Text>
                </TouchableOpacity>

                <TouchableOpacity style={s.actionCard} onPress={handleAddWater}>
                    <View style={[s.actionIcon, { backgroundColor: theme.colors.water + '20' }]}>
                        <Ionicons name="water" size={28} color={theme.colors.water} />
                    </View>
                    <Text style={s.actionLabel}>Add Water</Text>
                </TouchableOpacity>
            </View>

            <View style={s.hydrationSection}>
                <GlassCard style={s.waterCard}>
                    <View>
                        <Text style={s.waterTitle}>Hydration</Text>
                        <Text style={s.waterValue}>
                            {data?.waterMl || 0} <Text style={{ fontSize: 16, fontWeight: 'normal' }}>ml</Text>
                        </Text>
                        <Text style={s.waterGoal}>Goal: {WATER_GOAL}ml</Text>
                    </View>
                    <View style={s.waterWaveContainer}>
                        <Animated.View
                            style={[
                                s.waterFill,
                                {
                                    height: waterAnim.interpolate({
                                        inputRange: [0, 1],
                                        outputRange: ['0%', '100%']
                                    })
                                }
                            ]}
                        />
                    </View>
                </GlassCard>
            </View>

            <View style={{ height: 40 }} />
        </ScrollView>
    );
}

const getStyles = (theme: any, isDark: boolean) => StyleSheet.create({
    container: { flex: 1, backgroundColor: theme.colors.background },
    content: { padding: theme.spacing.lg, paddingTop: 60 },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 24,
    },
    greeting: { fontSize: 24, fontWeight: '800', color: theme.colors.text, letterSpacing: -0.5 },
    date: { fontSize: 14, color: theme.colors.textLight, marginTop: 2, fontWeight: '500' },
    headerActions: { flexDirection: 'row', alignItems: 'center', gap: 12 },
    themeBtn: {
        width: 40, height: 40, borderRadius: 20,
        backgroundColor: theme.colors.divider, justifyContent: 'center', alignItems: 'center',
    },
    logoutBtn: {
        width: 40, height: 40, borderRadius: 20,
        backgroundColor: isDark ? '#450a0a' : '#FEE2E2', justifyContent: 'center', alignItems: 'center',
    },
    profileBtn: {
        width: 40, height: 40, borderRadius: 20,
        backgroundColor: theme.colors.divider, overflow: 'hidden',
        borderWidth: 2, borderColor: theme.colors.surface
    },
    profilePlaceholder: { flex: 1, backgroundColor: theme.colors.primary + '30' },

    heroCard: {
        padding: theme.spacing.lg,
        alignItems: 'center',
        marginBottom: 24,
        borderWidth: 0,
        ...theme.shadows.card
    },
    mainProgress: { marginBottom: 30 },
    macrosRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        width: '100%',
        paddingHorizontal: 10
    },

    sectionHeader: { marginBottom: 16 },
    sectionTitle: { fontSize: 18, fontWeight: 'bold', color: theme.colors.text },

    actionRow: { flexDirection: 'row', gap: 16, marginBottom: 24 },
    actionCard: {
        flex: 1,
        backgroundColor: theme.colors.surface,
        borderRadius: theme.borderRadius.lg,
        padding: 16,
        alignItems: 'center',
        ...theme.shadows.subtle
    },
    actionIcon: {
        width: 50, height: 50, borderRadius: 25,
        justifyContent: 'center', alignItems: 'center',
        marginBottom: 8
    },
    actionLabel: { fontSize: 14, fontWeight: '600', color: theme.colors.text },

    hydrationSection: { marginBottom: 20 },
    waterCard: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 20,
        backgroundColor: isDark ? '#1e3a8a' : '#EBF5FF',
        borderColor: isDark ? '#3b82f6' : '#BFDBFE',
    },
    waterTitle: { fontSize: 16, fontWeight: '600', color: isDark ? '#bfdbfe' : '#1E40AF' },
    waterValue: { fontSize: 24, fontWeight: 'bold', color: isDark ? '#fff' : '#1E40AF', marginVertical: 4 },
    waterGoal: { fontSize: 12, color: isDark ? '#93c5fd' : '#60A5FA' },
    waterWaveContainer: {
        width: 60, height: 60, borderRadius: 30,
        backgroundColor: isDark ? '#172554' : '#DBEAFE', overflow: 'hidden',
        justifyContent: 'flex-end', borderWidth: 2, borderColor: theme.colors.surface
    },
    waterFill: { backgroundColor: theme.colors.water, width: '100%' }
});
