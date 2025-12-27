import { create } from 'zustand';
import { todoService } from '../services/api';
import { Todo, TodoRequest } from '../types';
import { useAuthStore } from './authStore';

interface TodoState {
  todos: Todo[];
  isLoading: boolean;
  error: string | null;

  loadTodos: () => Promise<void>;

  addTodo: (todoData: TodoRequest) => Promise<Todo | null>;
  
  toggleTodo: (id: string) => Promise<void>;
  
  updateTodoTitle: (id: string, title: string) => Promise<void>;
  
  deleteTodo: (id: string) => Promise<void>;
  
  clearError: () => void;
  
  refreshTodos: () => Promise<void>;
  
  getTodoById: (id: string) => Todo | undefined;
}

export const useTodoStore = create<TodoState>((set, get) => ({
  todos: [],
  isLoading: false,
  error: null,

  loadTodos: async () => {
    const { user } = useAuthStore.getState();
    
    if (!user) {
      set({ error: 'No hay usuario autenticado', isLoading: false });
      return;
    }
    
    set({ isLoading: true, error: null });
    
    try {
      console.log('📥 Cargando tareas para usuario:', user.id);
      const response = await todoService.getTodos();
      
      if (!response.success) {
        throw new Error(response.message || 'Error al cargar tareas');
      }
      
      const todos = response.data || [];
      console.log(`✅ Tareas cargadas: ${todos.length}`);
      
      set({ todos, isLoading: false });
    } catch (error: any) {
      console.error('❌ Load todos error:', error);
      
      let errorMessage = 'Error al cargar tareas';
      if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      } else if (error.message) {
        errorMessage = error.message;
      }
      
      set({ 
        error: errorMessage, 
        isLoading: false,
        todos: []
      });
    }
  },

  addTodo: async (todoData: TodoRequest): Promise<Todo | null> => {
    const { user } = useAuthStore.getState();
    
    if (!user) {
      set({ error: 'No hay usuario autenticado' });
      return null;
    }
    
    set({ isLoading: true, error: null });
    
   try {
    console.log('➕ Llamando a todoService.createTodo con:', {
      title: todoData.title,
      hasImage: !!todoData.image,
      hasLocation: !!todoData.location,
      userId: user.id
    });
    
    const response = await todoService.createTodo(todoData);
    
    if (!response.success || !response.data) {
      console.error('❌ Respuesta del servidor:', response);
      throw new Error(response.message || 'Error al crear tarea');
    }
      
      const newTodo = response.data;
      const currentTodos = get().todos;
      
      console.log('✅ Tarea creada con ID:', newTodo.id);
      set({ 
        todos: [newTodo, ...currentTodos],
        isLoading: false 
      });
      
      return newTodo;

    }catch (error: any) {
    console.error('❌ Error en addTodo:', {
      message: error.message,
      response: error.response?.data,
      status: error.response?.status
    });
      
      let errorMessage = 'Error al crear tarea';
    if (error.response?.data?.message) {
      errorMessage = error.response.data.message;
    } else if (error.response?.data?.error) {
      errorMessage = error.response.data.error;
    } else if (error.message) {
      errorMessage = error.message;
    }
      
      set({ 
        error: errorMessage, 
        isLoading: false 
      });
      
      return null;
    }
  },

  toggleTodo: async (id: string) => {
    const todo = get().todos.find(t => t.id === id);
    if (!todo) {
      console.warn('⚠️ Tarea no encontrada para togglear:', id);
      return;
    }
    
    set({ isLoading: true, error: null });
    
    try {
      const newCompletedState = !todo.completed;
      console.log(`🔄 Cambiando estado de tarea ${id} a:`, newCompletedState);
      
      const response = await todoService.updateTodo(id, { 
        completed: newCompletedState 
      });
      
      if (!response.success) {
        throw new Error(response.message || 'Error al actualizar tarea');
      }
      

      const updatedTodos = get().todos.map(t =>
        t.id === id ? { ...t, completed: newCompletedState } : t
      );
      
      set({ 
        todos: updatedTodos,
        isLoading: false 
      });
      
      console.log('✅ Estado de tarea actualizado');
    } catch (error: any) {
      console.error('❌ Toggle todo error:', error);
      
      let errorMessage = 'Error al actualizar tarea';
      if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      } else if (error.message) {
        errorMessage = error.message;
      }
      
      set({ 
        error: errorMessage, 
        isLoading: false 
      });
    }
  },

  updateTodoTitle: async (id: string, title: string) => {
    set({ isLoading: true, error: null });
    
    try {
      console.log(`✏️ Actualizando título de tarea ${id}`);
      
      const response = await todoService.updateTodo(id, { title });
      
      if (!response.success) {
        throw new Error(response.message || 'Error al actualizar título');
      }
      

      const updatedTodos = get().todos.map(t =>
        t.id === id ? { ...t, title } : t
      );
      
      set({ 
        todos: updatedTodos,
        isLoading: false 
      });
    } catch (error: any) {
      console.error('❌ Update title error:', error);
      set({ isLoading: false });
    }
  },

  deleteTodo: async (id: string) => {
    set({ isLoading: true, error: null });
    
    try {
      console.log(`🗑️ Eliminando tarea ${id}`);
      
      const response = await todoService.deleteTodo(id);
      
      if (!response.success) {
        throw new Error(response.message || 'Error al eliminar tarea');
      }
      

      const updatedTodos = get().todos.filter(t => t.id !== id);
      
      set({ 
        todos: updatedTodos,
        isLoading: false 
      });
      
      console.log('✅ Tarea eliminada');
    } catch (error: any) {
      console.error('❌ Delete todo error:', error);
      
      let errorMessage = 'Error al eliminar tarea';
      if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      } else if (error.message) {
        errorMessage = error.message;
      }
      
      set({ 
        error: errorMessage, 
        isLoading: false 
      });
    }
  },

  clearError: () => {
    set({ error: null });
  },

  refreshTodos: async () => {
    await get().loadTodos();
  },

  getTodoById: (id: string) => {
    return get().todos.find(t => t.id === id);
  },
}));