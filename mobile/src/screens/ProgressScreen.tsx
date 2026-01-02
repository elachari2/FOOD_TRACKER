import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, Dimensions, ActivityIndicator, RefreshControl } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { LineChart, BarChart } from 'react-native-chart-kit';
import { getWeeklyTrends } from '../services/api';
import { useAppTheme } from '../context/ThemeContext';
import { GlassCard } from '../components/GlassCard';
import { useAuth } from '../context/AuthContext';

const { width } = Dimensions.get('window');

export default function ProgressScreen() {
    const { theme, isDark } = useAppTheme();
    const { user }: any = useAuth();
    const [loading, setLoading] = useState(true);
    const [trends, setTrends] = useState<any[]>([]);
    const [refreshing, setRefreshing] = useState(false);

    const s = React.useMemo(() => getStyles(theme, isDark), [theme, isDark]);

    const loadTrends = async () => {
        try {
            setLoading(true);
            const data = await getWeeklyTrends(user?.id || 1);
            setTrends(data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    useFocusEffect(
        useCallback(() => {
            loadTrends();
        }, [])
    );

    const onRefresh = () => {
        setRefreshing(true);
        loadTrends();
    };

    if (loading && !refreshing) {
        return (
            <View style={s.center}>
                <ActivityIndicator size="large" color={theme.colors.primary} />
            </View>
        );
    }

    const chartConfig = {
        backgroundGradientFrom: theme.colors.surface,
        backgroundGradientTo: theme.colors.surface,
        backgroundGradientFromOpacity: 0,
        backgroundGradientToOpacity: 0,
        color: (opacity = 1) => `rgba(16, 185, 129, ${opacity})`,
        strokeWidth: 2,
        barPercentage: 0.6,
        useShadowColorFromDataset: false,
        decimalPlaces: 0,
        labelColor: (opacity = 1) => isDark ? `rgba(248, 250, 252, ${opacity})` : `rgba(107, 114, 128, ${opacity})`,
        propsForDots: {
            r: "6",
            strokeWidth: "2",
            stroke: theme.colors.primary
        }
    };

    const caloriesData = {
        labels: trends.map(d => d.label),
        datasets: [{
            data: trends.map(d => d.calories),
            color: (opacity = 1) => `rgba(16, 185, 129, ${opacity})`,
            strokeWidth: 4
        }]
    };

    const macrosData = {
        labels: trends.map(d => d.label),
        datasets: [
            {
                data: trends.map(d => d.protein),
                color: (opacity = 1) => `rgba(59, 130, 246, ${opacity})`,
            },
            {
                data: trends.map(d => d.carbs),
                color: (opacity = 1) => `rgba(245, 158, 11, ${opacity})`,
            },
            {
                data: trends.map(d => d.fat),
                color: (opacity = 1) => `rgba(239, 68, 68, ${opacity})`,
            }
        ]
    };

    return (
        <ScrollView
            style={s.container}
            contentContainerStyle={s.content}
            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        >
            <Text style={s.title}>Weekly Progress</Text>

            <GlassCard style={s.chartCard}>
                <Text style={s.chartTitle}>Calories Consumed</Text>
                <LineChart
                    data={caloriesData}
                    width={width - 40}
                    height={220}
                    chartConfig={chartConfig}
                    bezier
                    style={s.chart}
                />
            </GlassCard>

            <GlassCard style={s.chartCard}>
                <Text style={s.chartTitle}>Macronutrients (g)</Text>
                <BarChart
                    data={macrosData}
                    width={width - 40}
                    height={220}
                    chartConfig={{
                        ...chartConfig,
                        color: (opacity = 1) => `rgba(59, 130, 246, ${opacity})`,
                    }}
                    style={s.chart}
                    yAxisLabel=""
                    yAxisSuffix="g"
                    fromZero
                />
                <View style={s.legend}>
                    <View style={s.legendItem}>
                        <View style={[s.dot, { backgroundColor: theme.colors.protein }]} />
                        <Text style={s.legendText}>Prot</Text>
                    </View>
                    <View style={s.legendItem}>
                        <View style={[s.dot, { backgroundColor: theme.colors.carbs }]} />
                        <Text style={s.legendText}>Carbs</Text>
                    </View>
                    <View style={s.legendItem}>
                        <View style={[s.dot, { backgroundColor: theme.colors.fat }]} />
                        <Text style={s.legendText}>Fat</Text>
                    </View>
                </View>
            </GlassCard>

            <GlassCard style={s.statsCard}>
                <Text style={s.statsTitle}>Averages (Last 7 Days)</Text>
                <View style={s.statsRow}>
                    <View style={s.stat}>
                        <Text style={s.statVal}>{Math.round(trends.reduce((acc, d) => acc + d.calories, 0) / 7)}</Text>
                        <Text style={s.statLabel}>Avg kcal</Text>
                    </View>
                    <View style={s.stat}>
                        <Text style={s.statVal}>{Math.round(trends.reduce((acc, d) => acc + d.waterMl, 0) / 7)}</Text>
                        <Text style={s.statLabel}>Avg ml Water</Text>
                    </View>
                </View>
            </GlassCard>

            <View style={{ height: 40 }} />
        </ScrollView>
    );
}

const getStyles = (theme: any, isDark: boolean) => StyleSheet.create({
    container: { flex: 1, backgroundColor: theme.colors.background },
    content: { padding: 20, paddingTop: 60 },
    center: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: theme.colors.background },
    title: { fontSize: 28, fontWeight: '800', color: theme.colors.text, marginBottom: 24, letterSpacing: -1 },
    chartCard: { padding: 16, marginBottom: 20, borderWidth: 0 },
    chartTitle: { fontSize: 16, fontWeight: '700', color: theme.colors.text, marginBottom: 16 },
    chart: { marginVertical: 8, borderRadius: 16 },
    legend: { flexDirection: 'row', justifyContent: 'center', gap: 20, marginTop: 10 },
    legendItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
    dot: { width: 10, height: 10, borderRadius: 5 },
    legendText: { fontSize: 12, color: theme.colors.textLight, fontWeight: '600' },
    statsCard: { padding: 20, marginBottom: 20, borderWidth: 0 },
    statsTitle: { fontSize: 16, fontWeight: '700', color: theme.colors.text, marginBottom: 16 },
    statsRow: { flexDirection: 'row', justifyContent: 'space-around' },
    stat: { alignItems: 'center' },
    statVal: { fontSize: 24, fontWeight: '800', color: theme.colors.primary },
    statLabel: { fontSize: 12, color: theme.colors.textLight, fontWeight: '600', marginTop: 4 }
});
