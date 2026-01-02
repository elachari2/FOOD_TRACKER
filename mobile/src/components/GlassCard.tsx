import React from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import { useAppTheme } from '../context/ThemeContext';

interface GlassCardProps {
    children: React.ReactNode;
    style?: ViewStyle;
}

export const GlassCard: React.FC<GlassCardProps> = ({ children, style }) => {
    const { theme } = useAppTheme();

    return (
        <View style={[
            styles.card,
            {
                backgroundColor: theme.colors.surface,
                borderColor: theme.colors.glassBorder,
                borderRadius: theme.borderRadius.lg,
                padding: theme.spacing.md,
                ...theme.shadows.card,
            },
            style
        ]}>
            {children}
        </View>
    );
};

const styles = StyleSheet.create({
    card: {
        borderWidth: 1,
    },
});
