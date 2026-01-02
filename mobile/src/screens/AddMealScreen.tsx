import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, ScrollView, ActivityIndicator } from 'react-native';
import * as Haptics from 'expo-haptics';
import { createMeal, getFoodDetails } from '../services/api';
import { useAppTheme } from '../context/ThemeContext';
import { GlassCard } from '../components/GlassCard';
import { useAuth } from '../context/AuthContext';

export default function AddMealScreen({ route, navigation }: any) {
    const { theme, isDark } = useAppTheme();
    const { user }: any = useAuth();
    const { food: initialFood } = route.params;

    const [activeFood, setActiveFood] = useState(initialFood);
    const [quantity, setQuantity] = useState('100');
    const [type, setType] = useState('LUNCH');
    const [loadingDetails, setLoadingDetails] = useState(initialFood.isExternal);

    React.useEffect(() => {
        if (initialFood.isExternal) {
            const fetchDetails = async () => {
                try {
                    const fullDetails = await getFoodDetails(
                        initialFood.id || 'external',
                        initialFood.name,
                        true
                    );
                    setActiveFood(fullDetails);
                } catch (error) {
                    console.error('Error fetching food details:', error);
                    Alert.alert('Erreur', 'Impossible de récupérer les détails nutritionnels');
                } finally {
                    setLoadingDetails(false);
                }
            };
            fetchDetails();
        }
    }, [initialFood]);

    const s = React.useMemo(() => getStyles(theme, isDark), [theme, isDark]);

    const handleAdd = async () => {
        if (!quantity || isNaN(Number(quantity))) {
            Alert.alert('Error', 'Please enter a valid quantity');
            return;
        }

        try {
            await createMeal({
                userId: user.id,
                date: new Date().toISOString().split('T')[0],
                type,
                items: [
                    { foodId: activeFood.id, quantity: Number(quantity) }
                ]
            });

            // Haptic Success Feedback
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

            navigation.popToTop();
        } catch (error) {
            console.error(error);
            Alert.alert('Error', 'Failed to add meal');
        }
    };

    const calories = loadingDetails ? 0 : Math.round((activeFood.calories * Number(quantity || 0)) / 100);

    return (
        <ScrollView style={s.container} contentContainerStyle={s.content}>
            <GlassCard style={s.card}>
                <View style={s.typeHeader}>
                    <Text style={s.category}>{type}</Text>
                    {loadingDetails && <ActivityIndicator size="small" color={theme.colors.primary} />}
                </View>
                <Text style={s.foodName}>{activeFood.name}</Text>

                <View style={s.calorieRow}>
                    {loadingDetails ? (
                        <ActivityIndicator color={theme.colors.text} />
                    ) : (
                        <>
                            <Text style={s.calValue}>{calories}</Text>
                            <Text style={s.calLabel}>kcal total</Text>
                        </>
                    )}
                </View>

                <View style={s.divider} />

                <Text style={s.label}>How much did you eat?</Text>
                <View style={s.inputContainer}>
                    <TextInput
                        style={s.input}
                        value={quantity}
                        onChangeText={setQuantity}
                        keyboardType="numeric"
                        autoFocus
                    />
                    <Text style={s.unit}>grams</Text>
                </View>

                <View style={s.presets}>
                    {['50', '100', '200', '500'].map(p => (
                        <TouchableOpacity
                            key={p}
                            style={[s.presetBtn, quantity === p && s.activePreset]}
                            onPress={() => setQuantity(p)}
                        >
                            <Text style={[s.presetText, quantity === p && s.activePresetText]}>{p}g</Text>
                        </TouchableOpacity>
                    ))}
                </View>

                <View style={s.typeRow}>
                    {['BREAKFAST', 'LUNCH', 'DINNER', 'SNACK'].map(t => (
                        <TouchableOpacity
                            key={t}
                            style={[s.typeBtn, type === t && s.activeType]}
                            onPress={() => setType(t)}
                        >
                            <Text style={[s.typeText, type === t && s.activeTypeText]}>{t.charAt(0)}</Text>
                        </TouchableOpacity>
                    ))}
                </View>

                <TouchableOpacity style={s.btn} onPress={handleAdd}>
                    <Text style={s.btnText}>Add to Journal</Text>
                </TouchableOpacity>
            </GlassCard>
        </ScrollView>
    );
}

const getStyles = (theme: any, isDark: boolean) => StyleSheet.create({
    container: { flex: 1, backgroundColor: theme.colors.background },
    content: { padding: 20, paddingTop: 60 },
    card: { padding: 24, borderWidth: 0 },
    typeHeader: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 8, marginBottom: 8 },
    category: { color: theme.colors.primary, fontWeight: 'bold', fontSize: 12, letterSpacing: 1, textTransform: 'uppercase' },
    foodName: { fontSize: 24, fontWeight: 'bold', color: theme.colors.text, textAlign: 'center' },
    calorieRow: { alignItems: 'center', marginVertical: 20 },
    calValue: { fontSize: 48, fontWeight: 'bold', color: theme.colors.text },
    calLabel: { fontSize: 16, color: theme.colors.textLight },
    divider: { height: 1, backgroundColor: theme.colors.divider, marginVertical: 20 },
    label: { fontSize: 16, fontWeight: '600', color: theme.colors.text, marginBottom: 16, textAlign: 'center' },
    inputContainer: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginBottom: 20 },
    input: {
        fontSize: 32, fontWeight: 'bold', color: theme.colors.primary,
        borderBottomWidth: 2, borderBottomColor: theme.colors.primary,
        paddingHorizontal: 10, textAlign: 'center', minWidth: 80
    },
    unit: { fontSize: 18, color: theme.colors.textLight, marginLeft: 8, marginTop: 8 },
    presets: { flexDirection: 'row', justifyContent: 'center', gap: 10, marginBottom: 24 },
    presetBtn: { paddingVertical: 8, paddingHorizontal: 16, borderRadius: 20, backgroundColor: isDark ? '#334155' : '#F3F4F6' },
    activePreset: { backgroundColor: theme.colors.primary },
    presetText: { color: theme.colors.textLight, fontWeight: '600' },
    activePresetText: { color: 'white' },
    typeRow: { flexDirection: 'row', justifyContent: 'center', gap: 12, marginBottom: 32 },
    typeBtn: { width: 44, height: 44, borderRadius: 22, backgroundColor: isDark ? '#334155' : '#F3F4F6', justifyContent: 'center', alignItems: 'center' },
    activeType: { backgroundColor: theme.colors.accent },
    typeText: { fontWeight: 'bold', color: theme.colors.textLight },
    activeTypeText: { color: 'white' },
    btn: {
        backgroundColor: theme.colors.primary, padding: 16, borderRadius: theme.borderRadius.round,
        alignItems: 'center', ...theme.shadows.float
    },
    btnText: { color: 'white', fontWeight: 'bold', fontSize: 18 }
});
