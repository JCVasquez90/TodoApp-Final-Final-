// services/api.ts
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';

// 1. CONFIGURACIÓN BÁSICA
const API_URL = process.env.EXPO_PUBLIC_API_URL || 'https://todo-list.dobleb.cl';
console.log('🔗 Conectando a API del examen:', API_URL);

const api = axios.create({
  baseURL: API_URL,
  timeout: 30000, // 30 segundos para imágenes
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
});

// 2. INTERCEPTOR DE REQUEST - PARA AGREGAR TOKEN
api.interceptors.request.use(
  async (config) => {
    try {
      const token = await AsyncStorage.getItem('@auth_token');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch (error) {
      console.error('Error getting token:', error);
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// 3. INTERCEPTOR DE RESPONSE - PARA MANEJAR ERRORES
api.interceptors.response.use(
  (response) => {
    return response;
  },
  async (error) => {
    if (error.response?.status === 401) {
      // Token expirado
      await AsyncStorage.removeItem('@auth_token');
      console.log('🔐 Sesión expirada, token eliminado');
    }
    
    return Promise.reject(error);
  }
);

// 4. AUTH SERVICE
export const authService = {
  login: async (email: string, password: string) => {
    try {
      const response = await api.post('/auth/login', { email, password });
      return response.data;
    } catch (error: any) {
      console.error('Login error:', error.response?.data || error.message);
      throw error;
    }
  },

  register: async (userData: { email: string; password: string; username?: string }) => {
    try {
      const response = await api.post('/auth/register', userData);
      return response.data;
    } catch (error: any) {
      console.error('Register error:', error.response?.data || error.message);
      throw error;
    }
  },
};

// 5. TODO SERVICE - ADAPTADO AL BACKEND DEL EXAMEN
export const todoService = {
  getTodos: async () => {
    try {
      const response = await api.get('/todos');
      return response.data; // { success: true, data: [...], count: X }
    } catch (error: any) {
      console.error('Get todos error:', error.response?.data || error.message);
      throw error;
    }
  },

  createTodo: async (todoData: {
    title: string;
    location?: {
      latitude: number;
      longitude: number;
    };
    photoUri?: string;
  }) => {
    try {
      // El backend espera EXACTAMENTE esta estructura
      const requestData: any = {
        title: todoData.title,
      };
      
      if (todoData.location) {
        requestData.location = todoData.location;
      }
      
      if (todoData.photoUri) {
        requestData.photoUri = todoData.photoUri;
      }
      
      const response = await api.post('/todos', requestData);
      return response.data;
    } catch (error: any) {
      console.error('Create todo error:', error.response?.data || error.message);
      throw error;
    }
  },

  updateTodo: async (id: string, updates: any) => {
    try {
      const response = await api.put(`/todos/${id}`, updates);
      return response.data;
    } catch (error: any) {
      console.error('Update todo error:', error.response?.data || error.message);
      throw error;
    }
  },

  deleteTodo: async (id: string) => {
    try {
      const response = await api.delete(`/todos/${id}`);
      return response.data;
    } catch (error: any) {
      console.error('Delete todo error:', error.response?.data || error.message);
      throw error;
    }
  },
};

// 6. IMAGE SERVICE - CRÍTICO PARA EL EXAMEN
export const imageService = {
  uploadImage: async (imageUri: string) => {
    console.log('🖼️ Subiendo imagen a /images...');
    
    const formData = new FormData();
    const filename = imageUri.split('/').pop() || 'foto.jpg';
    const match = /\.(\w+)$/.exec(filename);
    const type = match ? `image/${match[1]}` : 'image/jpeg';
    
    // IMPORTANTE: Campo "image" como pide la documentación
    formData.append('image', {
      uri: imageUri,
      type,
      name: filename,
    } as any);
    
    try {
      // Obtener token para esta petición específica
      const token = await AsyncStorage.getItem('@auth_token');
      
      const response = await fetch(`${API_URL}/images`, {
        method: 'POST',
        headers: {
          'Authorization': token ? `Bearer ${token}` : '',
          // NO incluir 'Content-Type': fetch lo hará automáticamente con boundary
        },
        body: formData,
      });
      
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.message || 'Error subiendo imagen');
      }
      
      console.log('✅ Imagen subida:', data);
      return data; // { success: true, data: { url: '...' } }
    } catch (error: any) {
      console.error('❌ Error subiendo imagen:', error);
      throw error;
    }
  },
};

export default api;