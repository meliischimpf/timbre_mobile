import {io, type Socket} from 'socket.io-client';

// Configuración de la URL del servidor
// Para desarrollo local (Android Emulator): 'http://10.0.2.2:3000'
// Para dispositivo físico: Usa la IP de tu computadora en la red local, ej: 'http://192.168.x.x:3000'
// Para producción: 'https://tu-dominio.com'
const SOCKET_URL = 'http://10.0.2.2:3000';

// Variable para almacenar la instancia del socket
let socketInstance: Socket | null = null;

type ServerResponse = {
  success: boolean;
  message?: string;
  [key: string]: any;
};

export const initSocket = (salaId: string): Socket => {
  console.log('Inicializando socket con salaId:', salaId);

  // Si ya hay una instancia del socket y está conectada, la retornamos
  if (socketInstance?.connected) {
    console.log('Usando instancia existente del socket');
    return socketInstance;
  }

  // Si hay una instancia pero no está conectada, la desconectamos
  if (socketInstance) {
    console.log('Desconectando instancia anterior del socket');
    socketInstance.disconnect();
  }

  console.log('Creando nueva instancia del socket');

  // Creamos una nueva instancia del socket
  socketInstance = io(SOCKET_URL, {
    path: '/api/socket',
    transports: ['websocket'],
    autoConnect: true,
    reconnection: true,
    reconnectionAttempts: 5,
    reconnectionDelay: 1000,
    timeout: 20000,
  });

  // Manejador de conexión
  socketInstance.on('connect', () => {
    console.log('Conectado al servidor WebSocket');

    // Nos unimos a la sala especificada
    socketInstance?.emit('unirse-sala', salaId, (response: ServerResponse) => {
      console.log('Respuesta del servidor:', response);
    });
  });

  // Manejador de errores de conexión
  socketInstance.on('connect_error', (error: Error) => {
    console.error('Error de conexión:', error);
  });

  // Manejador de eventos de timbre
  socketInstance.on('timbre', (data: any) => {
    console.log('Timbre activado:', data);
  });

  return socketInstance;
};

export const activarTimbre = (salaId: string): void => {
  if (socketInstance?.connected) {
    socketInstance.emit('timbre', {
      destino: salaId,
    });
  } else {
    console.warn('No se pudo activar el timbre: el socket no está conectado');
  }
};

export const desconectarSocket = (): void => {
  if (socketInstance) {
    socketInstance.disconnect();
    socketInstance = null;
  }
};

// Función para obtener la instancia actual del socket (solo lectura)
export const getSocket = (): Socket | null => {
  return socketInstance;
};
