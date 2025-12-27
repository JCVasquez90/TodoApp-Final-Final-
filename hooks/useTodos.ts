import { useCallback, useState } from 'react';
import { todoService } from '../services/api';
import { Todo } from '../types';

// Tipo para la respuesta de la API
interface TodosResponse {
  count: number;
  data: Todo[];
  success: boolean;
}

export const useTodos = () => {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Cargar todas las tareas
  const loadTodos = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await todoService.getTodos();
      
      // La API devuelve {count, data, success}
      // Extraemos el array 'data' del response
      let todosArray: Todo[] = [];
      
      if (response && typeof response === 'object') {
        if (Array.isArray(response)) {
          // Si la respuesta es un array directamente
          todosArray = response;
        } else if (response.data && Array.isArray(response.data)) {
          // Si la respuesta tiene estructura {data: [], count: number, success: boolean}
          todosArray = response.data;
        } else if (response.success !== undefined && response.data) {
          // Otra posible estructura
          todosArray = response.data;
        }
      }
      
      setTodos(todosArray);
      return response; // Devolver la respuesta completa para debug
    } catch (err: any) {
      setError(err.message || 'Error al cargar las tareas');
      console.error('Error loading todos:', err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Crear nueva tarea
  const createTodo = useCallback(async (todoData: Omit<Todo, 'id' | 'createdAt'>) => {
    setLoading(true);
    setError(null);
    try {
      const response = await todoService.createTodo(todoData);
      
      // Extraer el todo de la respuesta
      let newTodo: Todo;
      if (response && typeof response === 'object') {
        if (response.data && response.data.id) {
          // Si viene en response.data
          newTodo = response.data;
        } else if (response.id) {
          // Si viene directamente
          newTodo = response as Todo;
        } else {
          throw new Error('Formato de respuesta inválido');
        }
      } else {
        throw new Error('Respuesta vacía del servidor');
      }
      
      setTodos(prev => [...prev, newTodo]);
      return newTodo;
    } catch (err: any) {
      setError(err.message || 'Error al crear la tarea');
      console.error('Error creating todo:', err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Alternar estado completado
  const toggleTodo = useCallback(async (id: string) => {
    setLoading(true);
    setError(null);
    try {
      // Encontrar la tarea actual
      const todoToUpdate = todos.find(todo => todo.id === id);
      if (!todoToUpdate) {
        throw new Error('Tarea no encontrada');
      }
      
      // Solo enviar el campo que estamos cambiando
      const response = await todoService.updateTodo(id, {
        completed: !todoToUpdate.completed
      });
      
      // Extraer el todo actualizado de la respuesta
      let updatedTodo: Todo;
      if (response && typeof response === 'object') {
        if (response.data && response.data.id) {
          updatedTodo = response.data;
        } else if (response.id) {
          updatedTodo = response as Todo;
        } else {
          throw new Error('Formato de respuesta inválido');
        }
      } else {
        throw new Error('Respuesta vacía del servidor');
      }
      
      // Actualizar estado local
      setTodos(prev => prev.map(todo => 
        todo.id === id ? updatedTodo : todo
      ));
      
      return updatedTodo;
    } catch (err: any) {
      const errorMessage = err.message || 'Error al actualizar la tarea';
      setError(errorMessage);
      console.error('Error toggling todo:', err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [todos]);

  // Actualizar tarea (para otros campos)
  const updateTodo = useCallback(async (id: string, updates: Partial<Todo>) => {
    setLoading(true);
    setError(null);
    try {
      const response = await todoService.updateTodo(id, updates);
      
      // Extraer el todo actualizado
      let updatedTodo: Todo;
      if (response && typeof response === 'object') {
        if (response.data && response.data.id) {
          updatedTodo = response.data;
        } else if (response.id) {
          updatedTodo = response as Todo;
        } else {
          throw new Error('Formato de respuesta inválido');
        }
      } else {
        throw new Error('Respuesta vacía del servidor');
      }
      
      setTodos(prev => prev.map(todo => 
        todo.id === id ? updatedTodo : todo
      ));
      return updatedTodo;
    } catch (err: any) {
      setError(err.message || 'Error al actualizar la tarea');
      console.error('Error updating todo:', err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Eliminar tarea
  const deleteTodo = useCallback(async (id: string) => {
    setLoading(true);
    setError(null);
    try {
      await todoService.deleteTodo(id);
      setTodos(prev => prev.filter(todo => todo.id !== id));
    } catch (err: any) {
      setError(err.message || 'Error al eliminar la tarea');
      console.error('Error deleting todo:', err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    todos, // Esto es un array de Todo[]
    loading,
    error,
    loadTodos,
    createTodo,
    toggleTodo,
    updateTodo,
    deleteTodo,
    setTodos,
  };
};