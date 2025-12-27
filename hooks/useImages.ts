// hooks/useImages.ts
import * as ImagePicker from 'expo-image-picker';
import { useCallback, useState } from 'react';
import { imageService } from '../services/api';

export const useImages = () => {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const pickImage = useCallback(async (): Promise<string | null> => {
    try {
      const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
      
      if (!permissionResult.granted) {
        setError('Se necesitan permisos para acceder a la galería');
        return null;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        return result.assets[0].uri;
      }
      
      return null;
    } catch (err: any) {
      console.error('Error en pickImage:', err);
      setError('Error al seleccionar imagen');
      return null;
    }
  }, []);

  const takePhoto = useCallback(async (): Promise<string | null> => {
    try {
      const permissionResult = await ImagePicker.requestCameraPermissionsAsync();
      
      if (!permissionResult.granted) {
        setError('Se necesitan permisos para usar la cámara');
        return null;
      }

      const result = await ImagePicker.launchCameraAsync({
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        return result.assets[0].uri;
      }
      
      return null;
    } catch (err: any) {
      console.error('Error en takePhoto:', err);
      setError('Error al tomar foto');
      return null;
    }
  }, []);

  const uploadImage = useCallback(async (imageUri: string): Promise<string | null> => {
    try {
      setUploading(true);
      setError(null);
      
      const response = await imageService.uploadImage(imageUri);
      
      // El backend devuelve: { success: true, data: { url: '...' } }
      if (response.success && response.data?.url) {
        return response.data.url; // Esta es la photoUri para la tarea
      } else {
        throw new Error(response.message || 'Error al subir imagen');
      }
    } catch (err: any) {
      console.error('Error en uploadImage:', err);
      const errorMsg = err.message || 'Error de conexión';
      setError(errorMsg);
      return null;
    } finally {
      setUploading(false);
    }
  }, []);

  return {
    uploading,
    error,
    pickImage,
    takePhoto,
    uploadImage,
  };
};