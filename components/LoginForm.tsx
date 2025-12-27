// components/LoginForm.tsx
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useAuth } from '../hooks/useAuth'; // CAMBIAR: usar hook en lugar de store

export default function LoginForm() {
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    confirmPassword: '',
  });
  
  // CAMBIAR: usar el hook useAuth
  const { login, register, isLoading, error } = useAuth();
  const router = useRouter();

  // Manejar errores del hook
  useEffect(() => {
    if (error) {
      Alert.alert('Error', error);
    }
  }, [error]);

  const handleSubmit = async () => {
    // Validaciones básicas
    if (!formData.email.trim() || !formData.password.trim()) {
      Alert.alert('Error', 'Por favor completa todos los campos');
      return;
    }

    if (!isLogin && formData.password !== formData.confirmPassword) {
      Alert.alert('Error', 'Las contraseñas no coinciden');
      return;
    }

    try {
      let result;
      
      if (isLogin) {
        // Login con el hook
        console.log('🔐 Intentando login...');
        result = await login(formData.email, formData.password);
        
        if (result.success) {
          console.log('✅ Login exitoso, navegando...');
          Alert.alert('Éxito', 'Inicio de sesión exitoso');
          router.replace('/(tabs)/todos');
        } else {
          Alert.alert('Error', result.error || 'Credenciales incorrectas');
        }
      } else {
        // Registro con el hook
        console.log('📝 Intentando registro...');
        result = await register({
          email: formData.email,
          password: formData.password,
          username: formData.email.split('@')[0], // Username por defecto
        });
        
        if (result.success) {
          console.log('✅ Registro exitoso, navegando...');
          Alert.alert('Éxito', 'Registro exitoso');
          router.replace('/(tabs)/todos');
        } else {
          Alert.alert('Error', result.error || 'Error en el registro');
        }
      }
    } catch (error: any) {
      console.error('Error en handleSubmit:', error);
      Alert.alert('Error', error.message || 'Error de conexión');
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>
        {isLogin ? 'Iniciar Sesión' : 'Registrarse'}
      </Text>

      <Text style={styles.subtitle}>
        Backend del examen: todo-list.dobleb.cl
      </Text>

      <TextInput
        style={styles.input}
        placeholder="Email"
        keyboardType="email-address"
        autoCapitalize="none"
        value={formData.email}
        onChangeText={(text) => setFormData({ ...formData, email: text })}
        editable={!isLoading}
      />

      <TextInput
        style={styles.input}
        placeholder="Contraseña"
        secureTextEntry
        value={formData.password}
        onChangeText={(text) => setFormData({ ...formData, password: text })}
        editable={!isLoading}
      />

      {!isLogin && (
        <TextInput
          style={styles.input}
          placeholder="Confirmar contraseña"
          secureTextEntry
          value={formData.confirmPassword}
          onChangeText={(text) => setFormData({ ...formData, confirmPassword: text })}
          editable={!isLoading}
        />
      )}

      <TouchableOpacity
        style={[
          styles.button, 
          isLoading && styles.buttonDisabled,
          (!formData.email.trim() || !formData.password.trim() || 
           (!isLogin && formData.password !== formData.confirmPassword)) && 
           styles.buttonDisabled
        ]}
        onPress={handleSubmit}
        disabled={
          isLoading || 
          !formData.email.trim() || 
          !formData.password.trim() ||
          (!isLogin && formData.password !== formData.confirmPassword)
        }
      >
        {isLoading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.buttonText}>
            {isLogin ? 'Iniciar Sesión' : 'Registrarse'}
          </Text>
        )}
      </TouchableOpacity>

      <TouchableOpacity 
        onPress={() => setIsLogin(!isLogin)}
        style={styles.switchButton}
        disabled={isLoading}
      >
        <Text style={styles.switchText}>
          {isLogin ? '¿No tienes cuenta? Regístrate' : '¿Ya tienes cuenta? Inicia sesión'}
        </Text>
      </TouchableOpacity>

      {/* Información de debug */}
      <View style={styles.debugInfo}>
        <Text style={styles.debugText}>
          Estado: {isLoading ? 'Cargando...' : 'Listo'}
        </Text>
        <Text style={styles.debugText}>
          Modo: {isLogin ? 'Login' : 'Registro'}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    justifyContent: 'center',
    backgroundColor: '#fff',
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 8,
    color: '#333',
  },
  subtitle: {
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 30,
    color: '#666',
    fontStyle: 'italic',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    padding: 16,
    marginBottom: 16,
    borderRadius: 8,
    backgroundColor: '#f9f9f9',
    fontSize: 16,
  },
  button: {
    backgroundColor: '#007AFF',
    padding: 18,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 16,
    marginTop: 8,
  },
  buttonDisabled: {
    backgroundColor: '#ccc',
  },
  buttonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  switchButton: {
    padding: 12,
    alignItems: 'center',
  },
  switchText: {
    color: '#007AFF',
    fontSize: 15,
    fontWeight: '500',
  },
  debugInfo: {
    marginTop: 30,
    padding: 12,
    backgroundColor: '#f5f5f5',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  debugText: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
    fontFamily: 'monospace',
  },
});