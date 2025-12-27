// contexts/AuthContext.tsx
import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, ReactNode, useContext, useEffect, useState } from 'react';
import { User } from '../types';

interface AuthContextType {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  error: string | null;
  login: (email: string, password: string) => Promise<any>;
  logout: () => Promise<void>;
  register: (userData: { email: string; password: string; username?: string }) => Promise<any>;
  checkAuth: () => Promise<void>;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [authState, setAuthState] = useState({
    user: null as User | null,
    token: null as string | null,
    isLoading: true,
    error: null as string | null,
  });

  // Verificar autenticación al iniciar
  const checkAuth = async () => {
    try {
      console.log('🔍 [AuthContext] Verificando autenticación...');
      
      const [token, userData] = await Promise.all([
        AsyncStorage.getItem('@auth_token'),
        AsyncStorage.getItem('@user_data'),
      ]);

      if (token && userData) {
        const user = JSON.parse(userData);
        if (user && user.email) {
          console.log('✅ [AuthContext] Usuario recuperado:', user.email);
          setAuthState({
            user,
            token,
            isLoading: false,
            error: null,
          });
          return;
        }
      }
      
      console.log('⚠️ [AuthContext] No hay usuario autenticado');
      setAuthState(prev => ({
        ...prev,
        isLoading: false,
      }));
    } catch (error) {
      console.error('❌ [AuthContext] Error en checkAuth:', error);
      setAuthState({
        user: null,
        token: null,
        isLoading: false,
        error: 'Error al verificar autenticación',
      });
    }
  };

  // Login
  const login = async (email: string, password: string) => {
    try {
      setAuthState(prev => ({ ...prev, isLoading: true, error: null }));
      console.log('🔐 [AuthContext] Intentando login...');

      const API_URL = process.env.EXPO_PUBLIC_API_URL || 'https://todo-list.dobleb.cl';
      const response = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();
      console.log('📥 [AuthContext] Respuesta del login:', data);
      
      if (!response.ok) {
        throw new Error(data.message || 'Error en login');
      }

      if (data.success && data.data?.token) {
        const { token, user } = data.data;
        
        console.log('👤 [AuthContext] Usuario del backend:', user);
        
        // Guardar en AsyncStorage
        await AsyncStorage.setItem('@auth_token', token);
        await AsyncStorage.setItem('@user_data', JSON.stringify(user));
        
        // Actualizar estado
        setAuthState({
          user,
          token,
          isLoading: false,
          error: null,
        });
        
        console.log('✅ [AuthContext] Login exitoso');
        return { success: true, user, token };
      } else {
        throw new Error(data.message || 'Login falló');
      }
    } catch (error: any) {
      console.error('❌ [AuthContext] Error en login:', error);
      const errorMessage = error.message || 'Error de conexión';
      
      setAuthState(prev => ({
        ...prev,
        isLoading: false,
        error: errorMessage,
      }));
      
      return { success: false, error: errorMessage };
    }
  };

  // Logout
  const logout = async () => {
    try {
      console.log('👋 [AuthContext] Cerrando sesión...');
      
      await AsyncStorage.multiRemove(['@auth_token', '@user_data']);
      
      setAuthState({
        user: null,
        token: null,
        isLoading: false,
        error: null,
      });
      
      console.log('✅ [AuthContext] Logout exitoso');
    } catch (error) {
      console.error('❌ [AuthContext] Error en logout:', error);
      setAuthState(prev => ({
        ...prev,
        error: 'Error al cerrar sesión',
      }));
    }
  };

  // Register
  const register = async (userData: { email: string; password: string; username?: string }) => {
    try {
      setAuthState(prev => ({ ...prev, isLoading: true, error: null }));
      
      const API_URL = process.env.EXPO_PUBLIC_API_URL || 'https://todo-list.dobleb.cl';
      const response = await fetch(`${API_URL}/auth/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(userData),
      });

      const data = await response.json();
      console.log('📥 [AuthContext] Respuesta del registro:', data);
      
      if (!response.ok) {
        throw new Error(data.message || 'Error en registro');
      }

      if (data.success) {
        // Loguear automáticamente después de registrar
        return login(userData.email, userData.password);
      } else {
        throw new Error(data.message || 'Registro falló');
      }
    } catch (error: any) {
      const errorMessage = error.message || 'Error de conexión';
      
      setAuthState(prev => ({
        ...prev,
        isLoading: false,
        error: errorMessage,
      }));
      
      return { success: false, error: errorMessage };
    }
  };

  // Efecto inicial
  useEffect(() => {
    checkAuth();
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user: authState.user,
        token: authState.token,
        isLoading: authState.isLoading,
        error: authState.error,
        login,
        logout,
        register,
        checkAuth,
        isAuthenticated: !!authState.user && !!authState.token,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

// Hook personalizado para usar el contexto
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth debe ser usado dentro de un AuthProvider');
  }
  return context;
};