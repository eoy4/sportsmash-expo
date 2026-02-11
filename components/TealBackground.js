import { View, Text } from 'react-native'
import React from 'react'
import { LinearGradient } from 'expo-linear-gradient';

export default function TealBackground({ children }) {
    return (
        <LinearGradient useAngle
            colors={['#3F777D', '#6EAEAB']}
            start={[0.1, 0.1]}
            end={[0.9, 0.9]}
            style={{ width: '100%', height: '100%' }}>
            {children}
        </LinearGradient>
    );
}