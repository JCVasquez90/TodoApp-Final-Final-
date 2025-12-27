import { Ionicons } from '@expo/vector-icons';
import * as Location from 'expo-location';
import { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useAuth } from '../hooks/useAuth';
import { useImages } from '../hooks/useImages';
import { useTodos } from '../hooks/useTodos';

interface TodoFormProps {
  onClose: () => void;
  onSuccess?: () => void;
}

export default function TodoForm({ onClose, onSuccess }: TodoFormProps) {
  const [title, setTitle] = useState('');
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [location, setLocation] = useState<{
    latitude: number;
    longitude: number;
    address?: string;
  } | null>(null);
  
  // CAMBIAR: Usar hooks en lugar de stores
  const { createTodo, loading } = useTodos();
  const { user } = useAuth();
  const { pickImage, takePhoto, uploadImage, uploading: uploadingImage } = useImages(); // NUEVO
  
  const [isGettingLocation, setIsGettingLocation] = useState(false);

  // 1. TOMAR FOTO - Actualizado para usar el hook
  const handleTakePhoto = async () => {
    try {
      const uri = await takePhoto();
      if (uri) {
        setPhotoUri(uri);
        console.log('📸 Foto tomada:', uri);
      }
    } catch (error) {
      console.error('Error tomando foto:', error);
      Alert.alert('Error', 'No se pudo tomar la foto');
    }
  };

  // 2. SELECCIONAR DE GALERÍA - Nuevo método
  const handlePickImage = async () => {
    try {
      const uri = await pickImage();
      if (uri) {
        setPhotoUri(uri);
        console.log('🖼️ Imagen seleccionada:', uri);
      }
    } catch (error) {
      console.error('Error seleccionando imagen:', error);
      Alert.alert('Error', 'No se pudo seleccionar la imagen');
    }
  };

  // 3. OBTENER UBICACIÓN
  const handleGetLocation = async () => {
    try {
      setIsGettingLocation(true);
      
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permisos requeridos', 'Se necesita acceso a la ubicación');
        return;
      }

      const locationResult = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });

      let address = '';
      try {
        const [reverseGeocode] = await Location.reverseGeocodeAsync({
          latitude: locationResult.coords.latitude,
          longitude: locationResult.coords.longitude,
        });
        
        if (reverseGeocode) {
          const parts = [];
          if (reverseGeocode.street) parts.push(reverseGeocode.street);
          if (reverseGeocode.city) parts.push(reverseGeocode.city);
          if (reverseGeocode.region) parts.push(reverseGeocode.region);
          address = parts.join(', ');
        }
      } catch (geocodeError) {
        console.log('No se pudo obtener dirección:', geocodeError);
      }

      const newLocation = {
        latitude: locationResult.coords.latitude,
        longitude: locationResult.coords.longitude,
        address,
      };
      
      setLocation(newLocation);
      
      Alert.alert(
        'Ubicación obtenida',
        `📍 Lat: ${locationResult.coords.latitude.toFixed(4)}\n` +
        `Lon: ${locationResult.coords.longitude.toFixed(4)}\n` +
        (address ? `Dirección: ${address}` : ''),
        [{ text: 'OK' }]
      );

      console.log('📍 Ubicación guardada:', newLocation);
    } catch (error) {
      console.error('Error obteniendo ubicación:', error);
      Alert.alert('Error', 'No se pudo obtener la ubicación');
    } finally {
      setIsGettingLocation(false);
    }
  };

  // 4. ENVIAR FORMULARIO - COMPLETAMENTE REESCRITO
  const handleSubmit = async () => {
    if (!title.trim()) {
      Alert.alert('Campo requerido', 'Por favor ingresa un título para la tarea');
      return;
    }

    if (!user) {
      Alert.alert('Error', 'Usuario no autenticado');
      return;
    }

    try {
      let finalPhotoUri: string | undefined = undefined;
      
      // PASO 1: Subir imagen si existe
      if (photoUri) {
        console.log('🔄 Subiendo imagen al servidor...');
        const uploadedUrl = await uploadImage(photoUri);
        
        if (!uploadedUrl) {
          Alert.alert('Error', 'No se pudo subir la imagen. ¿Crear tarea sin imagen?', [
            { text: 'Cancelar', style: 'cancel' },
            { 
              text: 'Crear sin imagen', 
              onPress: () => handleCreateTodo(title, location, undefined)
            }
          ]);
          return;
        }
        
        finalPhotoUri = uploadedUrl;
        console.log('✅ Imagen subida, URL:', finalPhotoUri);
      }

      // PASO 2: Crear la tarea
      await handleCreateTodo(title, location, finalPhotoUri);
      
    } catch (error) {
      console.error('Error en handleSubmit:', error);
      Alert.alert('Error', 'No se pudo crear la tarea');
    }
  };

  // Función auxiliar para crear tarea
  const handleCreateTodo = async (
    title: string, 
    location: any, 
    photoUri?: string
  ) => {
    try {
      const todoData = {
        title: title.trim(),
        location: location ? {
          latitude: location.latitude,
          longitude: location.longitude,
        } : undefined,
        photoUri, // ← Esto es lo que espera el backend
      };

      console.log('🚀 Creando tarea con datos:', todoData);

      const newTodo = await createTodo(todoData);
      
      if (newTodo) {
        Alert.alert('Éxito', 'Tarea creada correctamente', [
          { 
            text: 'OK', 
            onPress: () => {
              // Resetear formulario
              setTitle('');
              setPhotoUri(null);
              setLocation(null);
              onClose();
              
              if (onSuccess) onSuccess();
            }
          }
        ]);
      }
    } catch (error: any) {
      console.error('Error creando tarea:', error);
      const errorMsg = error.response?.data?.message || error.message || 'Error desconocido';
      Alert.alert('Error', `No se pudo crear la tarea: ${errorMsg}`);
      throw error;
    }
  };

  // 5. ELIMINAR FOTO
  const handleRemovePhoto = () => {
    Alert.alert(
      'Eliminar foto',
      '¿Estás seguro de que quieres eliminar la foto?',
      [
        { text: 'Cancelar', style: 'cancel' },
        { 
          text: 'Eliminar', 
          onPress: () => {
            setPhotoUri(null);
            console.log('🗑️ Foto eliminada');
          }, 
          style: 'destructive' 
        },
      ]
    );
  };

  // 6. ELIMINAR UBICACIÓN
  const handleRemoveLocation = () => {
    Alert.alert(
      'Eliminar ubicación',
      '¿Estás seguro de que quieres eliminar la ubicación?',
      [
        { text: 'Cancelar', style: 'cancel' },
        { 
          text: 'Eliminar', 
          onPress: () => {
            setLocation(null);
            console.log('🗑️ Ubicación eliminada');
          }, 
          style: 'destructive' 
        },
      ]
    );
  };

  return (
    <ScrollView style={styles.container} keyboardShouldPersistTaps="handled">
      <View style={styles.header}>
        <Text style={styles.title}>Nueva Tarea</Text>
        <TouchableOpacity onPress={onClose} style={styles.closeButton}>
          <Ionicons name="close" size={24} color="#666" />
        </TouchableOpacity>
      </View>

      {/* Campo de título */}
      <View style={styles.section}>
        <Text style={styles.label}>Título *</Text>
        <TextInput
          style={styles.titleInput}
          placeholder="¿Qué necesitas hacer?"
          value={title}
          onChangeText={setTitle}
          maxLength={200}
          multiline
          numberOfLines={3}
        />
        <Text style={styles.charCount}>{title.length}/200</Text>
      </View>

      {/* Sección de foto - MEJORADA */}
      <View style={styles.section}>
        <Text style={styles.label}>Foto (opcional)</Text>
        
        {photoUri ? (
          <View style={styles.photoContainer}>
            <Image source={{ uri: photoUri }} style={styles.photoPreview} />
            <View style={styles.photoActions}>
              <TouchableOpacity 
                style={styles.photoActionButton}
                onPress={handleTakePhoto}
                disabled={uploadingImage}
              >
                <Ionicons name="camera" size={20} color="#007AFF" />
                <Text style={styles.photoActionText}>Tomar otra</Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={styles.photoActionButton}
                onPress={handlePickImage}
                disabled={uploadingImage}
              >
                <Ionicons name="images" size={20} color="#007AFF" />
                <Text style={styles.photoActionText}>Galería</Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={[styles.photoActionButton, { borderColor: '#FF3B30' }]}
                onPress={handleRemovePhoto}
              >
                <Ionicons name="trash-outline" size={20} color="#FF3B30" />
                <Text style={[styles.photoActionText, { color: '#FF3B30' }]}>Eliminar</Text>
              </TouchableOpacity>
            </View>
            
            {uploadingImage && (
              <View style={styles.uploadingOverlay}>
                <ActivityIndicator color="#fff" />
                <Text style={styles.uploadingText}>Subiendo imagen...</Text>
              </View>
            )}
          </View>
        ) : (
          <View style={styles.photoOptions}>
            <TouchableOpacity
              style={styles.photoOptionButton}
              onPress={handleTakePhoto}
            >
              <Ionicons name="camera" size={28} color="#007AFF" />
              <Text style={styles.photoOptionText}>Tomar foto</Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={styles.photoOptionButton}
              onPress={handlePickImage}
            >
              <Ionicons name="images" size={28} color="#007AFF" />
              <Text style={styles.photoOptionText}>Galería</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>

      {/* Sección de ubicación - MEJORADA */}
      <View style={styles.section}>
        <Text style={styles.label}>Ubicación (opcional)</Text>
        
        {location ? (
          <View style={styles.locationContainer}>
            <View style={styles.locationInfo}>
              <Ionicons name="location" size={20} color="#34C759" />
              <Text style={styles.locationText}>
                {location.address || 
                  `📍 ${location.latitude?.toFixed(6)}, ${location.longitude?.toFixed(6)}`}
              </Text>
            </View>
            <TouchableOpacity 
              onPress={handleRemoveLocation}
              style={styles.removeLocationButton}
            >
              <Ionicons name="close-circle" size={20} color="#FF3B30" />
            </TouchableOpacity>
          </View>
        ) : (
          <TouchableOpacity
            style={styles.locationButton}
            onPress={handleGetLocation}
            disabled={isGettingLocation}
          >
            {isGettingLocation ? (
              <ActivityIndicator color="#34C759" />
            ) : (
              <>
                <Ionicons name="location" size={24} color="#34C759" />
                <Text style={styles.locationButtonText}>Obtener ubicación actual</Text>
              </>
            )}
          </TouchableOpacity>
        )}
        
        <Text style={styles.locationHint}>
          La ubicación se guardará con la tarea
        </Text>
      </View>

      {/* Botones de acción */}
      <View style={styles.actionButtons}>
        <TouchableOpacity
          style={styles.cancelButton}
          onPress={onClose}
          disabled={loading || uploadingImage}
        >
          <Text style={styles.cancelButtonText}>Cancelar</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.submitButton, 
            (!title.trim() || loading || uploadingImage) && styles.submitButtonDisabled
          ]}
          onPress={handleSubmit}
          disabled={!title.trim() || loading || uploadingImage}
        >
          {(loading || uploadingImage) ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.submitButtonText}>Crear Tarea</Text>
          )}
        </TouchableOpacity>
      </View>

      {/* Estado de carga global */}
      {(loading || uploadingImage) && (
        <View style={styles.globalLoading}>
          <ActivityIndicator size="large" color="#007AFF" />
          <Text style={styles.globalLoadingText}>
            {uploadingImage ? 'Subiendo imagen...' : 'Creando tarea...'}
          </Text>
        </View>
      )}

      {/* Espacio al final para scroll */}
      <View style={styles.bottomSpacer} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 40,
    paddingBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  closeButton: {
    padding: 8,
  },
  section: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  titleInput: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    minHeight: 100,
    textAlignVertical: 'top',
  },
  charCount: {
    textAlign: 'right',
    fontSize: 12,
    color: '#999',
    marginTop: 4,
  },
  photoOptions: {
    flexDirection: 'row',
    gap: 12,
  },
  photoOptionButton: {
    flex: 1,
    borderWidth: 2,
    borderColor: '#007AFF',
    borderStyle: 'dashed',
    borderRadius: 12,
    padding: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  photoOptionText: {
    color: '#007AFF',
    fontSize: 14,
    fontWeight: '600',
    marginTop: 8,
  },
  photoContainer: {
    alignItems: 'center',
    position: 'relative',
  },
  photoPreview: {
    width: '100%',
    height: 200,
    borderRadius: 12,
    marginBottom: 16,
  },
  photoActions: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 12,
    flexWrap: 'wrap',
  },
  photoActionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: '#007AFF',
    borderRadius: 20,
    gap: 6,
    minWidth: 100,
    justifyContent: 'center',
  },
  photoActionText: {
    color: '#007AFF',
    fontSize: 12,
    fontWeight: '500',
  },
  uploadingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 12,
  },
  uploadingText: {
    color: '#fff',
    marginTop: 8,
    fontWeight: '500',
  },
  locationContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: '#34C759',
    borderRadius: 8,
    padding: 12,
  },
  locationInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
  },
  locationText: {
    color: '#34C759',
    fontSize: 14,
    flex: 1,
  },
  removeLocationButton: {
    padding: 4,
  },
  locationButton: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#34C759',
    borderRadius: 8,
    padding: 16,
    gap: 12,
  },
  locationButtonText: {
    color: '#34C759',
    fontSize: 16,
    fontWeight: '500',
    flex: 1,
  },
  locationHint: {
    fontSize: 12,
    color: '#999',
    marginTop: 8,
    fontStyle: 'italic',
  },
  actionButtons: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingVertical: 24,
    gap: 12,
  },
  cancelButton: {
    flex: 1,
    padding: 16,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    alignItems: 'center',
  },
  cancelButtonText: {
    color: '#666',
    fontSize: 16,
    fontWeight: '600',
  },
  submitButton: {
    flex: 1,
    padding: 16,
    backgroundColor: '#007AFF',
    borderRadius: 8,
    alignItems: 'center',
  },
  submitButtonDisabled: {
    backgroundColor: '#ccc',
  },
  submitButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  globalLoading: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(255,255,255,0.9)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
  },
  globalLoadingText: {
    marginTop: 12,
    fontSize: 16,
    color: '#007AFF',
    fontWeight: '500',
  },
  bottomSpacer: {
    height: 40,
  },
});