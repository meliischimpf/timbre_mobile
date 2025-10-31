// src/screens/HomeScreen.tsx
import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import { initSocket, activarTimbre } from '../services/socketService';

const HomeScreen = () => {
  const [salaId, setSalaId] = useState('mi-casa'); // Cambia esto por el ID de tu sala
  const [isConnected, setIsConnected] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Inicializar la conexión al cargar la pantalla
    const socket = initSocket(salaId);

    const onConnect = () => {
      console.log('Conectado al servidor');
      setIsConnected(true);
      setIsLoading(false);
    };

    const onError = (error: any) => {
      console.error('Error de conexión:', error);
      setIsConnected(false);
      setIsLoading(false);
      Alert.alert('Error', 'No se pudo conectar al servidor');
    };

    socket?.on('connect', onConnect);
    socket?.on('connect_error', onError);

    // Limpiar la conexión al desmontar
    return () => {
      socket?.off('connect', onConnect);
      socket?.off('connect_error', onError);
    };
  }, [salaId]);

  const handleTimbrePress = () => {
    if (!isConnected) {
      Alert.alert('Error', 'No estás conectado al servidor');
      return;
    }
    
    try {
      activarTimbre(salaId);
      Alert.alert('Éxito', '¡Timbre activado!');
    } catch (error) {
      console.error('Error al activar el timbre:', error);
      Alert.alert('Error', 'No se pudo activar el timbre');
    }
  };

  if (isLoading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={styles.statusText}>Conectando al servidor...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Timbre Inteligente</Text>
      <Text style={styles.statusText}>
        Estado: {isConnected ? 'Conectado' : 'Desconectado'}
      </Text>
      <Text style={styles.roomText}>Sala: {salaId}</Text>
      
      <TouchableOpacity 
        style={[styles.button, !isConnected && styles.buttonDisabled]} 
        onPress={handleTimbrePress}
        disabled={!isConnected}
      >
        <Text style={styles.buttonText}>
          {isConnected ? 'Tocar Timbre' : 'Desconectado'}
        </Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
    padding: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
    color: '#333',
  },
  statusText: {
    fontSize: 16,
    marginBottom: 10,
    color: '#666',
  },
  roomText: {
    fontSize: 16,
    marginBottom: 30,
    color: '#444',
  },
  button: {
    backgroundColor: '#007AFF',
    paddingVertical: 15,
    paddingHorizontal: 30,
    borderRadius: 25,
    elevation: 3,
    minWidth: 200,
    alignItems: 'center',
  },
  buttonDisabled: {
    backgroundColor: '#ccc',
  },
  buttonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
  },
});

export default HomeScreen;