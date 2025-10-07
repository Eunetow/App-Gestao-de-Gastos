import { Stack } from 'expo-router';
import React from 'react';
import { ThemeProvider } from './ThemeContext';

export default function RootLayout() {
  return (
    <ThemeProvider>
     
      <Stack>
        {/* Você pode definir as configurações de cabeçalho padrão aqui, se necessário */}
        <Stack.Screen name="index" options={{ title: 'Home' }} />
        <Stack.Screen name="settings" options={{ title: 'Configurações' }} />
        
        {/* Adicione outras telas principais aqui, se houver */}
      </Stack>
    </ThemeProvider>
  );
}