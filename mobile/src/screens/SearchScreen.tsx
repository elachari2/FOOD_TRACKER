import React, { useState } from 'react';
import { View, Text, TextInput, FlatList, TouchableOpacity, StyleSheet, ActivityIndicator } from 'react-native';
import { searchFoods } from '../services/api';
import { useAppTheme } from '../context/ThemeContext';
import { GlassCard } from '../components/GlassCard';
import Skeleton from '../components/Skeleton';

export default function SearchScreen({ navigation }: any) {
    const { theme, isDark } = useAppTheme();
    const [query, setQuery] = useState('');
    const [foods, setFoods] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);

    const handleSearch = async () => {
        if (!query) return;
        setLoading(true);
        try {
            const results = await searchFoods(query);
            setFoods(results);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const s = React.useMemo(() => getStyles(theme, isDark), [theme, isDark]);

    const renderItem = ({ item }: any) => (
        <TouchableOpacity
            onPress={() => navigation.navigate('AddMeal', {
                food: { ...item, id: item.id || item.externalId }
            })}
        >
            <GlassCard style={s.item}>
                <View style={s.itemMain}>
                    {item.imageUrl && (
                        <View style={s.foodImageContainer}>
                            <Text style={{ fontSize: 24 }}>{item.isLocal ? '🥗' : '📦'}</Text>
                        </View>
                    )}
                    <View style={s.itemInfo}>
                        <View style={s.itemTitleRow}>
                            <Text style={s.itemName} numberOfLines={1}>{item.name}</Text>
                            {item.isLocal ? (
                                <View style={s.badgeLocal}><Text style={s.badgeText}>Local</Text></View>
                            ) : (
                                <View style={s.badgeExternal}><Text style={s.badgeText}>Real Food</Text></View>
                            )}
                        </View>
                        {item.brandName && <Text style={s.brandName}>{item.brandName}</Text>}
                        {item.calories ? (
                            <Text style={s.itemSub}>{Math.round(item.calories)} kcal / 100g</Text>
                        ) : (
                            <Text style={s.itemSub}>Click to fetch calories</Text>
                        )}
                    </View>
                </View>
                {item.isLocal && item.protein !== undefined && (
                    <View style={s.macroRow}>
                        <View style={[s.macroDot, { backgroundColor: theme.colors.protein }]} />
                        <Text style={s.macroText}>{Math.round(item.protein)}g</Text>
                        <View style={[s.macroDot, { backgroundColor: theme.colors.carbs }]} />
                        <Text style={s.macroText}>{Math.round(item.carbs)}g</Text>
                        <View style={[s.macroDot, { backgroundColor: theme.colors.fat }]} />
                        <Text style={s.macroText}>{Math.round(item.fat)}g</Text>
                    </View>
                )}
            </GlassCard>
        </TouchableOpacity>
    );

    const renderLoadingSkeletons = () => (
        <View style={{ paddingHorizontal: theme.spacing.lg }}>
            {[1, 2, 3, 4, 5].map(i => (
                <View key={i} style={[s.item, { borderWidth: 0, padding: 16 }]}>
                    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                        <Skeleton width={50} height={50} borderRadius={15} />
                        <View style={{ marginLeft: 12, flex: 1, gap: 8 }}>
                            <Skeleton width="70%" height={16} />
                            <Skeleton width="40%" height={12} />
                        </View>
                    </View>
                </View>
            ))}
        </View>
    );

    return (
        <View style={s.container}>
            <View style={s.header}>
                <Text style={s.title}>Rechercher un aliment</Text>
                <View style={s.searchBar}>
                    <Text style={s.searchIcon}>🔍</Text>
                    <TextInput
                        style={s.input}
                        placeholder="Cherchez des produits, marques..."
                        placeholderTextColor={theme.colors.textLight}
                        value={query}
                        onChangeText={setQuery}
                        onSubmitEditing={handleSearch}
                        autoFocus
                    />
                </View>
            </View>

            {loading ? (
                renderLoadingSkeletons()
            ) : (
                <FlatList
                    data={foods}
                    keyExtractor={(item, index) => item.id?.toString() || item.externalId || `${item.name}-${index}`}
                    renderItem={renderItem}
                    contentContainerStyle={s.listContent}
                    ListEmptyComponent={
                        query && !loading ? (
                            <Text style={s.emptyText}>Aucun résultat pour "{query}"</Text>
                        ) : (
                            <View style={s.emptyState}>
                                <Text style={s.emptyIcon}>🍏</Text>
                                <Text style={s.emptyText}>Entrez un produit pour voir ses calories réelles</Text>
                            </View>
                        )
                    }
                />
            )}
        </View>
    );
}

const getStyles = (theme: any, isDark: boolean) => StyleSheet.create({
    container: { flex: 1, backgroundColor: theme.colors.background },
    header: {
        padding: theme.spacing.lg,
        paddingTop: 60,
        backgroundColor: theme.colors.surface,
        borderBottomLeftRadius: 30,
        borderBottomRightRadius: 30,
        ...theme.shadows.card
    },
    title: { fontSize: 26, fontWeight: '900', color: theme.colors.text, marginBottom: 16, letterSpacing: -1 },
    searchBar: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: isDark ? '#334155' : '#F3F4F6',
        borderRadius: 20,
        paddingHorizontal: 16,
    },
    searchIcon: { fontSize: 18, marginRight: 8 },
    input: {
        flex: 1,
        paddingVertical: 14,
        fontSize: 16,
        color: theme.colors.text,
        fontWeight: '500'
    },
    listContent: { padding: theme.spacing.lg, paddingTop: 20, paddingBottom: 40 },
    item: {
        marginBottom: 16,
        padding: 16,
        ...theme.shadows.subtle
    },
    itemMain: { flexDirection: 'row', alignItems: 'center', flex: 1 },
    foodImageContainer: {
        width: 50, height: 50, borderRadius: 15,
        backgroundColor: isDark ? '#334155' : '#F3F4F6',
        justifyContent: 'center', alignItems: 'center',
        marginRight: 12
    },
    itemInfo: { flex: 1 },
    itemTitleRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 2 },
    itemName: { fontSize: 16, fontWeight: '700', color: theme.colors.text, flex: 1, marginRight: 8 },
    brandName: { fontSize: 13, color: theme.colors.primary, fontWeight: '600', marginBottom: 2 },
    itemSub: { fontSize: 12, color: theme.colors.textLight, fontWeight: '500' },

    badgeLocal: { paddingHorizontal: 6, paddingVertical: 2, borderRadius: 6, backgroundColor: theme.colors.primary + '20' },
    badgeExternal: { paddingHorizontal: 6, paddingVertical: 2, borderRadius: 6, backgroundColor: theme.colors.accent + '20' },
    badgeText: { fontSize: 10, fontWeight: 'bold', color: theme.colors.text, textTransform: 'uppercase' },

    macroRow: { flexDirection: 'row', alignItems: 'center', marginTop: 12, paddingTop: 12, borderTopWidth: 1, borderTopColor: theme.colors.divider },
    macroDot: { width: 8, height: 8, borderRadius: 4, marginRight: 6 },
    macroText: { fontSize: 12, fontWeight: '700', color: theme.colors.text, marginRight: 12 },

    emptyState: { alignItems: 'center', marginTop: 60, opacity: 0.5 },
    emptyIcon: { fontSize: 60, marginBottom: 16 },
    emptyText: { textAlign: 'center', color: theme.colors.textLight, fontSize: 16, fontWeight: '500', paddingHorizontal: 40 }
});
