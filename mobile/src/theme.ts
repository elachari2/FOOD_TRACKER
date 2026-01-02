export const lightTheme = {
    colors: {
        primary: '#32B768',
        secondary: '#F2994A',
        accent: '#8B5CF6',
        background: '#FAFBFD',
        surface: '#FFFFFF',
        text: '#111827',
        textLight: '#6B7280',
        divider: '#F3F4F6',
        error: '#EF4444',
        water: '#2563EB',
        protein: '#3B82F6',
        carbs: '#F59E0B',
        fat: '#EF4444',
        fiber: '#10B981',
        glass: 'rgba(255, 255, 255, 0.7)',
        glassBorder: 'rgba(255, 255, 255, 0.3)',
    },
    spacing: {
        xs: 4,
        sm: 8,
        md: 16,
        lg: 24,
        xl: 32,
    },
    borderRadius: {
        xs: 4,
        sm: 8,
        md: 16,
        lg: 24,
        xl: 32,
        round: 9999,
    },
    shadows: {
        subtle: {
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.04,
            shadowRadius: 10,
            elevation: 2,
        },
        card: {
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.06,
            shadowRadius: 16,
            elevation: 4,
        },
        float: {
            shadowColor: '#32B768',
            shadowOffset: { width: 0, height: 8 },
            shadowOpacity: 0.15,
            shadowRadius: 24,
            elevation: 8,
        }
    }
};

export const darkTheme = {
    colors: {
        primary: '#32B768',
        secondary: '#F2994A',
        accent: '#A78BFA',
        background: '#0F172A',
        surface: '#1E293B',
        text: '#F8FAFC',
        textLight: '#94A3B8',
        divider: '#334155',
        error: '#F87171',
        water: '#3B82F6',
        protein: '#60A5FA',
        carbs: '#FBBF24',
        fat: '#F87171',
        fiber: '#34D399',
        glass: 'rgba(30, 41, 59, 0.7)',
        glassBorder: 'rgba(255, 255, 255, 0.1)',
    },
    spacing: lightTheme.spacing,
    borderRadius: lightTheme.borderRadius,
    shadows: {
        subtle: { shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.3, shadowRadius: 10, elevation: 2 },
        card: { shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.5, shadowRadius: 16, elevation: 4 },
        float: { shadowColor: '#000', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.6, shadowRadius: 24, elevation: 8 }
    }
};
