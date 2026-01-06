import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, ScrollView, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAppTheme } from '../context/ThemeContext';
import { GlassCard } from '../components/GlassCard';
import { useAuth } from '../context/AuthContext';
import { updateUserProfile, getUserProfile } from '../services/api';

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
    const { token, user, updateUser }: any = useAuth();
    const [step, setStep] = useState(1);
    const [isEditing, setIsEditing] = useState(false);
    const [profileData, setProfileData] = useState<any>(null);

    const s = React.useMemo(() => getStyles(theme, isDark), [theme, isDark]);

    // Form State
    const [gender, setGender] = useState('MALE');
    const [age, setAge] = useState('');
    const [weight, setWeight] = useState('');
    const [height, setHeight] = useState('');
    const [activity, setActivity] = useState('SEDENTARY');
    const [goal, setGoal] = useState('MAINTAIN');

    // Check if profile is complete
    const hasCompletedProfile = profileData?.age && profileData?.weight && profileData?.height && profileData?.gender;

    // Load user profile data
    useEffect(() => {
        const loadProfile = async () => {
            if (user?.id) {
                try {
                    const data = await getUserProfile(user.id);
                    setProfileData(data);

                    // Pre-fill form if data exists
                    if (data.age) setAge(data.age.toString());
                    if (data.weight) setWeight(data.weight.toString());
                    if (data.height) setHeight(data.height.toString());
                    if (data.gender) setGender(data.gender);
                    if (data.activityLevel) setActivity(data.activityLevel);
                    if (data.goal) setGoal(data.goal);
                } catch (error) {
                    console.error('Error loading profile:', error);
                }
            }
        };
        loadProfile();
    }, [user]);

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

            const updatedUser = await updateUserProfile(user.id, {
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

            setProfileData(updatedUser);
            await updateUser(updatedUser);
            setIsEditing(false);
            setStep(1);

            Alert.alert(
                "Goal Calculated!",
                `Your daily target is ${calorieTarget} kcal.`,
                [{ text: "Great!", onPress: () => navigation.goBack() }]
            );
        } catch (error) {
            console.error(error);
            Alert.alert("Error", "Failed to save your profile.");
        }
    };

    const nextStep = () => setStep(step + 1);
    const prevStep = () => setStep(step - 1);

    // If profile not complete or editing, show form
    if (!hasCompletedProfile || isEditing) {
        return (
            <ScrollView style={s.container} contentContainerStyle={s.content}>
                <TouchableOpacity style={s.backButton} onPress={() => {
                    if (hasCompletedProfile) {
                        setIsEditing(false);
                        setStep(1);
                    } else {
                        navigation.goBack();
                    }
                }}>
                    <Ionicons name="arrow-back" size={24} color={theme.colors.text} />
                </TouchableOpacity>

                <Text style={s.title}>{hasCompletedProfile ? 'Edit Your Profile' : "Let's personalize your journey"}</Text>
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
                                <Text style={s.nextBtnText}>{hasCompletedProfile ? 'Save Changes' : 'Calculate & Finish'}</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                )}
            </ScrollView>
        );
    }

    // Show profile summary with edit button
    return (
        <ScrollView style={s.container} contentContainerStyle={s.content}>
            <TouchableOpacity style={s.backButton} onPress={() => navigation.goBack()}>
                <Ionicons name="arrow-back" size={24} color={theme.colors.text} />
            </TouchableOpacity>

            <Text style={s.title}>Your Profile</Text>
            <Text style={s.subtitle}>Your personalized nutrition plan</Text>

            <GlassCard style={s.summaryCard}>
                <View style={s.summaryRow}>
                    <Ionicons name="person" size={20} color={theme.colors.primary} />
                    <Text style={s.summaryLabel}>Gender:</Text>
                    <Text style={s.summaryValue}>{profileData.gender === 'MALE' ? 'Male' : 'Female'}</Text>
                </View>

                <View style={s.summaryRow}>
                    <Ionicons name="calendar" size={20} color={theme.colors.primary} />
                    <Text style={s.summaryLabel}>Age:</Text>
                    <Text style={s.summaryValue}>{profileData.age} years</Text>
                </View>

                <View style={s.summaryRow}>
                    <Ionicons name="resize" size={20} color={theme.colors.primary} />
                    <Text style={s.summaryLabel}>Height:</Text>
                    <Text style={s.summaryValue}>{profileData.height} cm</Text>
                </View>

                <View style={s.summaryRow}>
                    <Ionicons name="fitness" size={20} color={theme.colors.primary} />
                    <Text style={s.summaryLabel}>Weight:</Text>
                    <Text style={s.summaryValue}>{profileData.weight} kg</Text>
                </View>

                <View style={s.summaryRow}>
                    <Ionicons name="walk" size={20} color={theme.colors.primary} />
                    <Text style={s.summaryLabel}>Activity:</Text>
                    <Text style={s.summaryValue}>
                        {ACTIVITY_LEVELS.find(l => l.value === profileData.activityLevel)?.label || 'Moderate'}
                    </Text>
                </View>

                <View style={s.summaryRow}>
                    <Ionicons name="trophy" size={20} color={theme.colors.primary} />
                    <Text style={s.summaryLabel}>Goal:</Text>
                    <Text style={s.summaryValue}>
                        {GOALS.find(g => g.value === profileData.goal)?.label || 'Maintain'}
                    </Text>
                </View>

                <View style={s.divider} />

                <View style={s.targetSection}>
                    <Text style={s.targetTitle}>Daily Nutrition Target</Text>
                    <Text style={s.targetCalories}>{profileData.calorieTarget} kcal</Text>
                    <View style={s.macrosGrid}>
                        <View style={s.macroItem}>
                            <Text style={s.macroValue}>{profileData.proteinTarget}g</Text>
                            <Text style={s.macroLabel}>Protein</Text>
                        </View>
                        <View style={s.macroItem}>
                            <Text style={s.macroValue}>{profileData.carbsTarget}g</Text>
                            <Text style={s.macroLabel}>Carbs</Text>
                        </View>
                        <View style={s.macroItem}>
                            <Text style={s.macroValue}>{profileData.fatTarget}g</Text>
                            <Text style={s.macroLabel}>Fat</Text>
                        </View>
                    </View>
                </View>
            </GlassCard>

            <TouchableOpacity
                style={s.editBtn}
                onPress={() => {
                    setIsEditing(true);
                    setStep(1);
                }}
            >
                <Ionicons name="create-outline" size={20} color="white" style={{ marginRight: 8 }} />
                <Text style={s.editBtnText}>Edit Profile</Text>
            </TouchableOpacity>
        </ScrollView>
    );
}

const getStyles = (theme: any, isDark: boolean) => StyleSheet.create({
    container: { flex: 1, backgroundColor: theme.colors.background },
    content: { padding: theme.spacing.lg, paddingTop: 60 },
    backButton: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: theme.colors.surface,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 20,
        ...theme.shadows.subtle
    },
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
    backBtnText: { color: theme.colors.textLight, fontWeight: '600' },

    // Profile Summary Styles
    summaryCard: {
        padding: theme.spacing.xl,
        borderWidth: 0,
        marginBottom: 20
    },
    summaryRow: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 12,
        gap: 12
    },
    summaryLabel: {
        fontSize: 16,
        color: theme.colors.textLight,
        fontWeight: '500',
        flex: 1
    },
    summaryValue: {
        fontSize: 16,
        color: theme.colors.text,
        fontWeight: '600'
    },
    divider: {
        height: 1,
        backgroundColor: theme.colors.divider,
        marginVertical: 20
    },
    targetSection: {
        alignItems: 'center',
        paddingTop: 10
    },
    targetTitle: {
        fontSize: 14,
        color: theme.colors.textLight,
        fontWeight: '600',
        marginBottom: 8,
        textTransform: 'uppercase',
        letterSpacing: 1
    },
    targetCalories: {
        fontSize: 36,
        fontWeight: 'bold',
        color: theme.colors.primary,
        marginBottom: 20
    },
    macrosGrid: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        width: '100%',
        gap: 16
    },
    macroItem: {
        alignItems: 'center',
        flex: 1
    },
    macroValue: {
        fontSize: 20,
        fontWeight: 'bold',
        color: theme.colors.text,
        marginBottom: 4
    },
    macroLabel: {
        fontSize: 12,
        color: theme.colors.textLight,
        textTransform: 'uppercase',
        letterSpacing: 0.5
    },
    editBtn: {
        backgroundColor: theme.colors.primary,
        padding: 16,
        borderRadius: theme.borderRadius.round,
        alignItems: 'center',
        flexDirection: 'row',
        justifyContent: 'center',
        ...theme.shadows.float
    },
    editBtnText: {
        color: 'white',
        fontWeight: 'bold',
        fontSize: 16
    }
});
