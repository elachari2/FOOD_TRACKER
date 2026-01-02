import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { useAppTheme } from '../context/ThemeContext';

interface MacroRingProps {
    progress: number; // 0 to 1
    size?: number;
    strokeWidth?: number;
    color: string;
    label: string;
    value: string;
}

export const MacroRing: React.FC<MacroRingProps> = ({
    progress,
    size = 100,
    strokeWidth = 8,
    color,
    label,
    value
}) => {
    const { theme, isDark } = useAppTheme();
    const radius = (size - strokeWidth) / 2;
    const circumference = radius * 2 * Math.PI;
    const strokeDashoffset = circumference - (Math.min(progress, 1) * circumference);

    const s = React.useMemo(() => getStyles(theme, isDark), [theme, isDark]);

    return (
        <View style={[s.container, { width: size }]}>
            <View style={{ justifyContent: 'center', alignItems: 'center' }}>
                <Svg width={size} height={size}>
                    <Circle
                        cx={size / 2}
                        cy={size / 2}
                        r={radius}
                        stroke={theme.colors.divider}
                        strokeWidth={strokeWidth}
                        fill="transparent"
                    />
                    <Circle
                        cx={size / 2}
                        cy={size / 2}
                        r={radius}
                        stroke={color}
                        strokeWidth={strokeWidth}
                        strokeDasharray={circumference}
                        strokeDashoffset={strokeDashoffset}
                        strokeLinecap="round"
                        fill="transparent"
                        transform={`rotate(-90 ${size / 2} ${size / 2})`}
                    />
                </Svg>
                <View style={[s.innerContent, { width: size, height: size }]}>
                    <Text style={s.valueText}>{value}</Text>
                    <Text style={s.labelText}>{label}</Text>
                </View>
            </View>
        </View>
    );
};

const getStyles = (theme: any, isDark: boolean) => StyleSheet.create({
    container: {
        alignItems: 'center',
    },
    innerContent: {
        position: 'absolute',
        justifyContent: 'center',
        alignItems: 'center',
    },
    valueText: {
        fontSize: 16,
        fontWeight: 'bold',
        color: theme.colors.text,
    },
    labelText: {
        fontSize: 10,
        color: theme.colors.textLight,
        textTransform: 'uppercase',
    },
});
