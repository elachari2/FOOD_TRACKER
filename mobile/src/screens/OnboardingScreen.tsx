import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, ScrollView, Alert } from 'react-native';
import { useAppTheme } from '../context/ThemeContext';
import { GlassCard } from '../components/GlassCard';
import { useAuth } from '../context/AuthContext';
import { updateUserProfile } from '../services/api';

const ACTIVITY_LEVELS = [
    { label: 'Sedentary', value: 'SEDENTARY', factor: 1.2, desc: 'Little or no exercise' },
    { label: 'Light', value: 'LIGHT', factor: 1.375, desc: '1-3 days/week' },
    { label: 'Moderate', value: 'MODERATE', factor: 1.55, desc: '3-5 days/week' },
    { label: 'Active', value: 'ACTIVE', factor: 1.725, desc: '6-7 days/week' },
];

const GOALS = [
    { label: 'Lose Weight', value: 'LOSE_WEIGHT', adjustment: -500 },
    { label: 'Maintain', value: 'MAINTAIN', adjustment: 0 },
    { label: 'Gain Muscle', value: 'GAIN_WEIGHT', adjustment: 500 },
];

export default function OnboardingScreen({ navigation }: any) {
    const { theme, isDark } = useAppTheme();
    const { token, user }: any = useAuth();
    const [step, setStep] = useState(1);

    const s = React.useMemo(() => getStyles(theme, isDark), [theme, isDark]);

    // Form State
    const [gender, setGender] = useState('MALE');
    const [age, setAge] = useState('');
    const [weight, setWeight] = useState('');
    const [height, setHeight] = useState('');
    const [activity, setActivity] = useState('SEDENTARY');
    const [goal, setGoal] = useState('MAINTAIN');

    const calculateCalories = () => {
        const w = parseFloat(weight);
        const h = parseFloat(height);
        const a = parseInt(age);

        if (isNaN(w) || isNaN(h) || isNaN(a)) return 2000;

        // Mifflin-St Jeor Equation
        let bmr = (10 * w) + (6.25 * h) - (5 * a);
        bmr = gender === 'MALE' ? bmr + 5 : bmr - 161;

        const activityFactor = ACTIVITY_LEVELS.find(l => l.value === activity)?.factor || 1.2;
        const tdee = bmr * activityFactor;
        const goalAdjustment = GOALS.find(g => g.value === goal)?.adjustment || 0;

        return Math.round(tdee + goalAdjustment);
    };

    const handleFinish = async () => {
        const calorieTarget = calculateCalories();

        try {
            // Calculate macro targets (Basic split: 30% Protein, 40% Carbs, 30% Fat)
            const proteinTarget = Math.round((calorieTarget * 0.3) / 4);
            const carbsTarget = Math.round((calorieTarget * 0.4) / 4);
            const fatTarget = Math.round((calorieTarget * 0.3) / 9);

            await updateUserProfile(user.id, {
                age: parseInt(age),
                weight: parseFloat(weight),
                height: parseFloat(height),
                gender,
                activityLevel: activity,
                goal,
                calorieTarget,
                proteinTarget,
                carbsTarget,
                fatTarget
            });

            Alert.alert(
                "Goal Calculated!",
                `Your daily target is ${calorieTarget} kcal.`,
                [{ text: "Let's Go!", onPress: () => navigation.replace('Main') }]
            );
        } catch (error) {
            console.error(error);
            Alert.alert("Error", "Failed to save your profile.");
        }
    };

    const nextStep = () => setStep(step + 1);
    const prevStep = () => setStep(step - 1);

    return (
        <ScrollView style={s.container} contentContainerStyle={s.content}>
            <Text style={s.title}>Let's personalize your journey</Text>
            <Text style={s.subtitle}>Step {step} of 3</Text>

            {step === 1 && (
                <GlassCard style={s.card}>
                    <Text style={s.label}>I am</Text>
                    <View style={s.row}>
                        <TouchableOpacity
                            style={[s.choiceBtn, gender === 'MALE' && s.activeChoice]}
                            onPress={() => setGender('MALE')}
                        >
                            <Text style={[s.choiceText, gender === 'MALE' && s.activeChoiceText]}>Male</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={[s.choiceBtn, gender === 'FEMALE' && s.activeChoice]}
                            onPress={() => setGender('FEMALE')}
                        >
                            <Text style={[s.choiceText, gender === 'FEMALE' && s.activeChoiceText]}>Female</Text>
                        </TouchableOpacity>
                    </View>

                    <Text style={s.label}>Age</Text>
                    <TextInput
                        style={s.input}
                        value={age}
                        onChangeText={setAge}
                        keyboardType="numeric"
                        placeholder="e.g. 25"
                        placeholderTextColor={theme.colors.textLight}
                    />

                    <Text style={s.label}>Height (cm)</Text>
                    <TextInput
                        style={s.input}
                        value={height}
                        onChangeText={setHeight}
                        keyboardType="numeric"
                        placeholder="e.g. 175"
                        placeholderTextColor={theme.colors.textLight}
                    />

                    <Text style={s.label}>Weight (kg)</Text>
                    <TextInput
                        style={s.input}
                        value={weight}
                        onChangeText={setWeight}
                        keyboardType="numeric"
                        placeholder="e.g. 70"
                        placeholderTextColor={theme.colors.textLight}
                    />

                    <TouchableOpacity style={s.nextBtn} onPress={nextStep}>
                        <Text style={s.nextBtnText}>Next</Text>
                    </TouchableOpacity>
                </GlassCard>
            )}

            {step === 2 && (
                <View>
                    <Text style={s.label}>How active are you?</Text>
                    {ACTIVITY_LEVELS.map((level) => (
                        <TouchableOpacity
                            key={level.value}
                            style={[s.levelCard, activity === level.value && s.activeLevel]}
                            onPress={() => setActivity(level.value)}
                        >
                            <Text style={[s.levelTitle, activity === level.value && s.activeLevelText]}>{level.label}</Text>
                            <Text style={[s.levelDesc, activity === level.value && s.activeLevelText]}>{level.desc}</Text>
                        </TouchableOpacity>
                    ))}
                    <View style={s.footerRow}>
                        <TouchableOpacity style={s.backBtn} onPress={prevStep}>
                            <Text style={s.backBtnText}>Back</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={[s.nextBtn, { flex: 1, marginTop: 0 }]} onPress={nextStep}>
                            <Text style={s.nextBtnText}>Next</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            )}

            {step === 3 && (
                <View>
                    <Text style={s.label}>What is your goal?</Text>
                    {GOALS.map((g) => (
                        <TouchableOpacity
                            key={g.value}
                            style={[s.levelCard, goal === g.value && s.activeLevel]}
                            onPress={() => setGoal(g.value)}
                        >
                            <Text style={[s.levelTitle, goal === g.value && s.activeLevelText]}>{g.label}</Text>
                        </TouchableOpacity>
                    ))}
                    <View style={s.footerRow}>
                        <TouchableOpacity style={s.backBtn} onPress={prevStep}>
                            <Text style={s.backBtnText}>Back</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={[s.nextBtn, { flex: 1, marginTop: 0, backgroundColor: theme.colors.accent }]}
                            onPress={handleFinish}
                        >
                            <Text style={s.nextBtnText}>Calculate & Finish</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            )}
        </ScrollView>
    );
}

const getStyles = (theme: any, isDark: boolean) => StyleSheet.create({
    container: { flex: 1, backgroundColor: theme.colors.background },
    content: { padding: theme.spacing.lg, paddingTop: 60 },
    title: { fontSize: 28, fontWeight: 'bold', color: theme.colors.text, marginBottom: 8 },
    subtitle: { fontSize: 16, color: theme.colors.textLight, marginBottom: 30 },
    card: { padding: theme.spacing.lg, borderWidth: 0 },
    label: { fontSize: 16, fontWeight: '600', color: theme.colors.text, marginBottom: 12, marginTop: 8 },
    row: { flexDirection: 'row', gap: 12, marginBottom: 16 },
    choiceBtn: {
        flex: 1, padding: 12, borderRadius: theme.borderRadius.md,
        borderWidth: 1, borderColor: theme.colors.divider, alignItems: 'center'
    },
    activeChoice: { backgroundColor: theme.colors.primary, borderColor: theme.colors.primary },
    choiceText: { color: theme.colors.textLight, fontWeight: '600' },
    activeChoiceText: { color: 'white' },
    input: {
        backgroundColor: isDark ? '#1e293b' : '#F9FAFB', borderWidth: 1, borderColor: theme.colors.divider,
        padding: 12, borderRadius: theme.borderRadius.md, fontSize: 16, marginBottom: 16,
        color: theme.colors.text
    },
    nextBtn: {
        backgroundColor: theme.colors.primary, padding: 16, borderRadius: theme.borderRadius.round,
        alignItems: 'center', marginTop: 20, ...theme.shadows.float
    },
    nextBtnText: { color: 'white', fontWeight: 'bold', fontSize: 18 },
    levelCard: {
        backgroundColor: theme.colors.surface, padding: 20, borderRadius: theme.borderRadius.lg,
        marginBottom: 12, borderWidth: 1, borderColor: theme.colors.divider, ...theme.shadows.subtle
    },
    activeLevel: { backgroundColor: theme.colors.primary, borderColor: theme.colors.primary },
    levelTitle: { fontSize: 18, fontWeight: 'bold', color: theme.colors.text },
    levelDesc: { fontSize: 14, color: theme.colors.textLight, marginTop: 4 },
    activeLevelText: { color: 'white' },
    footerRow: { flexDirection: 'row', gap: 12, marginTop: 20, alignItems: 'center' },
    backBtn: { padding: 16 },
    backBtnText: { color: theme.colors.textLight, fontWeight: '600' }
});
