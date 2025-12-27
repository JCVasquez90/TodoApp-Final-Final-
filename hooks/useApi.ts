// hooks/useApi.ts
import { useCallback } from 'react';
import api from '../services/api';

// Hook genérico para llamadas API
export const useApi = <T>() => {
  const callApi = useCallback(async <D>(
    method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE',
    endpoint: string,
    data?: D,
    config?: any
  ): Promise<T> => {
    try {
      console.log(`🌐 ${method} ${endpoint}`, data || '');
      
      let response;
      switch (method) {
        case 'GET':
          response = await api.get(endpoint, config);
          break;
        case 'POST':
          response = await api.post(endpoint, data, config);
          break;
        case 'PUT':
          response = await api.put(endpoint, data, config);
          break;
        case 'PATCH':
          response = await api.patch(endpoint, data, config);
          break;
        case 'DELETE':
          response = await api.delete(endpoint, config);
          break;
        default:
          throw new Error(`Método HTTP no soportado: ${method}`);
      }
      
      console.log(`✅ ${method} ${endpoint}: Éxito`);
      return response.data;
    } catch (error: any) {
      console.error(`❌ ${method} ${endpoint}:`, error.response?.data || error.message);
      throw error;
    }
  }, []);

  return { callApi };
};