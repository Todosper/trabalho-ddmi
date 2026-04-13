import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { theme } from '../theme';

const Logo: React.FC = () => {
  return (
    <View style={styles.container}>
      <MaterialIcons name="restaurant-menu" size={48} color={theme.colors.primary} />
      <Text style={styles.text}>Receitas</Text>
      <Text style={styles.subtext}>App</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    fontSize: 28,
    fontWeight: 'bold',
    color: theme.colors.primary,
    marginTop: 8,
  },
  subtext: {
    fontSize: 18,
    color: theme.colors.secondary,
    fontWeight: '600',
  },
});

export default Logo;