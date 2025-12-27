import * as Location from 'expo-location';

export const locationUtils = {
  // Solicitar permisos de ubicación
  requestPermissions: async (): Promise<boolean> => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      return status === 'granted';
    } catch (error) {
      console.error('Error requesting location permissions:', error);
      return false;
    }
  },

  // Obtener ubicación actual
  getCurrentLocation: async (): Promise<{
    latitude: number;
    longitude: number;
    address?: string;
  } | null> => {
    try {
      const hasPermission = await locationUtils.requestPermissions();
      if (!hasPermission) {
        alert('Permiso de ubicación denegado');
        return null;
      }

      const location = await Location.getCurrentPositionAsync({});
      
      // Opcional: Obtener dirección inversa
      let address = '';
      try {
        const [reverseGeocode] = await Location.reverseGeocodeAsync({
          latitude: location.coords.latitude,
          longitude: location.coords.longitude,
        });
        
        if (reverseGeocode) {
          address = `${reverseGeocode.street}, ${reverseGeocode.city}`;
        }
      } catch (error) {
        console.error('Error getting address:', error);
      }

      return {
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
        address: address || undefined,
      };
    } catch (error) {
      console.error('Error getting location:', error);
      return null;
    }
  },
};