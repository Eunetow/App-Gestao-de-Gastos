// Configuraçoes
import { useNavigation } from 'expo-router';
import React, { useLayoutEffect } from 'react';
import { StyleSheet, Switch, Text, View } from 'react-native';
import { useTheme } from './ThemeContext';


export default function SettingsScreen() {
    const { theme, modoEscuro, toggleTheme } = useTheme();
    const navigation = useNavigation();
    

    useLayoutEffect(() => {
        navigation.setOptions({
            title: 'Configurações',
            
            // Define as cores baseadas no tema
            headerTintColor: theme.text,
            headerStyle: {
                backgroundColor: theme.background,
            },
            
            headerLeft: undefined,
        });
    }, [navigation, theme]);

    return (
        <View style={[styles.container, { backgroundColor: theme.background }]}>
            <Text style={[styles.titulo, { color: theme.primary }]}>Configurações</Text>
            <View style={styles.item}>
                <Text style={[styles.label, { color: theme.text }]}>Tema Escuro</Text>
                <Switch 
                    value={modoEscuro} 
                    onValueChange={toggleTheme} 
                    trackColor={{ false: theme.border, true: theme.primary }}
                    thumbColor={theme.card}
                />
            </View>      
            <View style={styles.footerContainer}>
              <Text style={[styles.footerText, { color: theme.hint }]}>
                Primeira Versão 1.0.0.
              </Text>

              <Text style={[styles.footerText, { color: theme.hint }]}>
                Desenvolvido por Neto, app em Teste.
              </Text>
            </View>

        </View>
    );
}

const styles = StyleSheet.create({
    container: { 
      flex: 1, 
      padding: 20
     },
    titulo: { 
      fontSize: 24,
      fontWeight: 'bold',
      marginBottom: 20 
  },
    item: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginVertical: 15,
    },
    label: { 
      fontSize: 18
  },

    footerContainer: {
     position: 'absolute',
     bottom: 20,
     left: 20,
     right: 20,
     alignItems: 'center',
     paddingBottom: 10,
     paddingTop: 10,
  },

   footerText: {
    fontSize: 12,
    marginTop: 4,
    textAlign: 'center',
  },
});