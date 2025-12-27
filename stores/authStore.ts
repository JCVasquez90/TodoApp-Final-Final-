import AsyncStorage from '@react-native-async-storage/async-storage';
import { router } from 'expo-router';
import { create } from 'zustand';
import { authService } from '../services/api';
import { LoginRequest, RegisterRequest, User } from '../types';

interface AuthState {
  user: User | null;
  isLoading: boolean;
  error: string | null;
  token: string | null;
  
  // Acciones
  login: (data: LoginRequest) => Promise<boolean>;
  register: (data: RegisterRequest) => Promise<boolean>;
  logout: () => Promise<void>;
  checkAuth: () => Promise<void>;
  clearError: () => void;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  isLoading: false,
  error: null,
  token: null,

  login: async (data: LoginRequest): Promise<boolean> => {
    set({ isLoading: true, error: null });
    
    try {
      console.log('🔐 Intentando login con:', { email: data.email });
      const response = await authService.login(data.email, data.password);
      
      // Validar respuesta del servidor
      if (!response.success || !response.data?.token) {
        throw new Error(response.message || 'Credenciales incorrectas');
      }
      
      const { token, user } = response.data;
      
      // Guardar en AsyncStorage
      await AsyncStorage.setItem('@auth_token', token);
      await AsyncStorage.setItem('@user_data', JSON.stringify(user));
      
      // Actualizar estado
      set({ 
        user, 
        token,
        isLoading: false,
        error: null
      });
      
      console.log('✅ Login exitoso, usuario:', user.email);
      return true;
    } catch (error: any) {
      console.error('❌ Login error:', error);
      
      let errorMessage = 'Error al iniciar sesión';
      if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      } else if (error.message) {
        errorMessage = error.message;
      }
      
      set({ 
        error: errorMessage, 
        isLoading: false 
      });
      
      return false;
    }
  },

  register: async (data: RegisterRequest): Promise<boolean> => {
    set({ isLoading: true, error: null });
    
    try {
      console.log('📝 Intentando registro con:', { email: data.email });
      
      // IMPORTANTE: Según la documentación, el registro solo necesita email y password
      const response = await authService.register({
        email: data.email,
        password: data.password
      });
      
      if (!response.success || !response.data?.token) {
        throw new Error(response.message || 'Error en el registro');
      }
      
      const { token, user } = response.data;
      
      // Guardar en AsyncStorage
      await AsyncStorage.setItem('@auth_token', token);
      await AsyncStorage.setItem('@user_data', JSON.stringify(user));
      
      // Actualizar estado
      set({ 
        user, 
        token,
        isLoading: false,
        error: null
      });
      
      console.log('✅ Registro exitoso, usuario:', user.email);
      return true;
    } catch (error: any) {
      console.error('❌ Register error:', error);
      
      let errorMessage = 'Error al registrar usuario';
      if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      } else if (error.message) {
        errorMessage = error.message;
      }
      
      set({ 
        error: errorMessage, 
        isLoading: false 
      });
      
      return false;
    }
  },

  logout: async () => {
    try {
      await authService.logout();
      set({ user: null, token: null, error: null });
      
      // Redirigir al login
      router.replace('/login');
    } catch (error) {
      console.error('❌ Logout error:', error);
    }
  },

  checkAuth: async () => {
    set({ isLoading: true });
    
    try {
      // Verificar si hay token guardado
      const token = await AsyncStorage.getItem('@auth_token');
      const userData = await AsyncStorage.getItem('@user_data');
      
      if (token && userData) {
        const user = JSON.parse(userData);
        
        // OPCIONAL: Verificar token con el backend
        // const currentUser = await authService.getCurrentUser();
        
        set({ 
          user, 
          token,
          isLoading: false 
        });
        return;
      }
      
      // Si no hay token válido, limpiar
      await authService.logout();
      set({ 
        user: null, 
        token: null, 
        isLoading: false 
      });
    } catch (error) {
      console.error('❌ Check auth error:', error);
      await authService.logout();
      set({ 
        user: null, 
        token: null, 
        isLoading: false 
      });
    }
  },

  clearError: () => {
    set({ error: null });
  },
}));