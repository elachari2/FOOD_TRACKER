import React, { useState, useEffect, useMemo } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator, Alert, RefreshControl } from 'react-native';
import { useAppTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { getDailyMeals, deleteMeal } from '../services/api';
import { GlassCard } from '../components/GlassCard';
import Skeleton from '../components/Skeleton';

const MEAL_TYPES = ['BREAKFAST', 'LUNCH', 'DINNER', 'SNACK'];

const formatMealType = (type: string) => {
    switch (type) {
        case 'BREAKFAST': return 'Petit-déjeuner';
        case 'LUNCH': return 'Déjeuner';
        case 'DINNER': return 'Dîner';
        case 'SNACK': return 'Snacks';
        case 'SNACKS': return 'Snacks';
        default: return type.charAt(0) + type.slice(1).toLowerCase();
    }
};

const HistoryScreen = () => {
    const { theme, isDark } = useAppTheme();
    const { user }: any = useAuth();
    const [selectedDate, setSelectedDate] = useState(new Date());
    const [meals, setMeals] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);
    const [refreshing, setRefreshing] = useState(false);

    const dateString = selectedDate.toISOString().split('T')[0];

    const fetchMeals = async () => {
        setLoading(true);
        try {
            const data = await getDailyMeals(dateString, user.id);
            setMeals(data);
        } catch (error) {
            console.error('Error fetching meals:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchMeals();
    }, [dateString]);

    const onRefresh = React.useCallback(async () => {
        setRefreshing(true);
        await fetchMeals();
        setRefreshing(false);
    }, [dateString]);

    const handleDelete = (mealId: number) => {
        Alert.alert(
            'Supprimer ce repas ?',
            'Cette action est irréversible.',
            [
                { text: 'Annuler', style: 'cancel' },
                {
                    text: 'Supprimer',
                    style: 'destructive',
                    onPress: async () => {
                        try {
                            await deleteMeal(mealId, user.id);
                            setMeals(prev => prev.filter(m => m.id !== mealId));
                        } catch (error) {
                            Alert.alert('Erreur', 'Impossible de supprimer le repas');
                        }
                    }
                }
            ]
        );
    };

    // Group meals by type
    const groupedMeals = useMemo(() => {
        return MEAL_TYPES.reduce((acc: any, type) => {
            acc[type] = meals.filter(m => m.type.toUpperCase() === type);
            return acc;
        }, {});
    }, [meals]);

    // Generate date strip (last 14 days)
    const dateStrip = useMemo(() => {
        const dates = [];
        for (let i = 0; i < 14; i++) {
            const d = new Date();
            d.setDate(d.getDate() - i);
            dates.push(d);
        }
        return dates;
    }, []);

    const s = React.useMemo(() => getStyles(theme, isDark), [theme, isDark]);

    return (
        <View style={s.container}>
            {/* Header */}
            <View style={s.header}>
                <Text style={s.title}>Journal de Bord</Text>
                <Text style={s.subtitle}>Révisez vos journées passées</Text>
            </View>

            {/* Date Picker Strip */}
            <View style={s.dateStripContainer}>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.dateStrip}>
                    {dateStrip.map((date, idx) => {
                        const isActive = date.toISOString().split('T')[0] === dateString;
                        return (
                            <TouchableOpacity
                                key={idx}
                                style={[s.dateItem, isActive && s.dateItemActive]}
                                onPress={() => setSelectedDate(date)}
                            >
                                <Text style={[s.dateDay, isActive && s.dateTextActive]}>
                                    {date.toLocaleDateString('fr-FR', { weekday: 'short' })}
                                </Text>
                                <Text style={[s.dateNum, isActive && s.dateTextActive]}>
                                    {date.getDate()}
                                </Text>
                            </TouchableOpacity>
                        );
                    })}
                </ScrollView>
            </View>

            <ScrollView
                contentContainerStyle={s.content}
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
            >
                {loading && !refreshing ? (
                    <View style={{ paddingHorizontal: 16 }}>
                        {[1, 2, 3].map(i => (
                            <View key={i} style={{ marginBottom: 20 }}>
                                <Skeleton width={120} height={20} style={{ marginBottom: 12 }} />
                                <View style={[s.mealCard, { borderWidth: 0, marginTop: 0 }]}>
                                    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                                        <Skeleton width={44} height={44} borderRadius={12} />
                                        <View style={{ marginLeft: 12, flex: 1, gap: 6 }}>
                                            <Skeleton width="60%" height={16} />
                                            <Skeleton width="30%" height={12} />
                                        </View>
                                    </View>
                                </View>
                            </View>
                        ))}
                    </View>
                ) : meals.length === 0 ? (
                    <View style={s.emptyState}>
                        <Text style={s.emptyEmoji}>🍽️</Text>
                        <Text style={s.emptyText}>Aucun repas enregistré pour ce jour.</Text>
                    </View>
                ) : (
                    MEAL_TYPES.map(type => {
                        const typeMeals = groupedMeals[type];
                        if (typeMeals.length === 0) return null;

                        return (
                            <View key={type} style={s.section}>
                                <Text style={s.sectionTitle}>{formatMealType(type)}</Text>
                                {typeMeals.map((meal: any) => (
                                    <GlassCard key={meal.id} style={s.mealCard}>
                                        <View style={s.mealHeader}>
                                            <View>
                                                <Text style={s.mealTime}>
                                                    {new Date(meal.date).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
                                                </Text>
                                                <View style={s.mealSummary}>
                                                    {meal.items.map((item: any, i: number) => (
                                                        <Text key={i} style={s.mealItem}>
                                                            {item.food.name} ({item.quantity}g)
                                                        </Text>
                                                    ))}
                                                </View>
                                            </View>
                                            <TouchableOpacity onPress={() => handleDelete(meal.id)} style={s.deleteBtn}>
                                                <Text style={{ fontSize: 16 }}>🗑️</Text>
                                            </TouchableOpacity>
                                        </View>
                                        <View style={s.totals}>
                                            <Text style={s.totalCals}>
                                                {meal.items.reduce((total: number, item: any) =>
                                                    total + (item.food.calories * item.quantity / 100), 0).toFixed(0)} kcal
                                            </Text>
                                        </View>
                                    </GlassCard>
                                ))}
                            </View>
                        );
                    })
                )}
            </ScrollView>
        </View>
    );
};

const getStyles = (theme: any, isDark: boolean) => StyleSheet.create({
    container: { flex: 1, backgroundColor: theme.colors.background },
    header: { padding: theme.spacing.lg, paddingTop: 60, backgroundColor: theme.colors.surface },
    title: { fontSize: 28, fontWeight: '900', color: theme.colors.text, letterSpacing: -0.5 },
    subtitle: { fontSize: 14, color: theme.colors.textLight, marginTop: 4 },

    dateStripContainer: { backgroundColor: theme.colors.surface, paddingBottom: 16 },
    dateStrip: { paddingHorizontal: theme.spacing.md, gap: 12 },
    dateItem: {
        width: 60, height: 75, borderRadius: 20,
        backgroundColor: isDark ? theme.colors.background : '#F3F4F6',
        justifyContent: 'center', alignItems: 'center', gap: 4,
        borderWidth: 1, borderColor: theme.colors.divider
    },
    dateItemActive: { backgroundColor: theme.colors.primary, borderColor: theme.colors.primary },
    dateDay: { fontSize: 12, fontWeight: '600', color: theme.colors.textLight, textTransform: 'uppercase' },
    dateNum: { fontSize: 18, fontWeight: 'bold', color: theme.colors.text },
    dateTextActive: { color: '#FFF' },

    content: { padding: theme.spacing.md, paddingBottom: 40 },
    emptyState: { alignItems: 'center', marginTop: 80, opacity: 0.6 },
    emptyEmoji: { fontSize: 50, marginBottom: 16 },
    emptyText: { fontSize: 16, color: theme.colors.textLight, textAlign: 'center' },

    section: { marginBottom: 24 },
    sectionTitle: { fontSize: 18, fontWeight: 'bold', color: theme.colors.text, marginBottom: 12, marginLeft: 4 },
    mealCard: { marginBottom: 12, padding: 16 },
    mealHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
    mealTime: { fontSize: 12, fontWeight: '600', color: theme.colors.primary, marginBottom: 6 },
    mealSummary: { gap: 4 },
    mealItem: { fontSize: 14, color: theme.colors.text, fontWeight: '500' },
    deleteBtn: { padding: 8, backgroundColor: isDark ? 'rgba(239, 68, 68, 0.1)' : '#FEF2F2', borderRadius: 12 },
    totals: { marginTop: 12, paddingTop: 12, borderTopWidth: 1, borderTopColor: theme.colors.divider, alignItems: 'flex-end' },
    totalCals: { fontSize: 16, fontWeight: 'bold', color: theme.colors.text }
});

export default HistoryScreen;
