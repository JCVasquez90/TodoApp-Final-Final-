import AsyncStorage from '@react-native-async-storage/async-storage';
import { Todo } from '../types';

const TODOS_KEY = '@todos';

export const storageUtils = {
  // Guardar todos
  saveTodos: async (todos: Todo[]): Promise<void> => {
    try {
      await AsyncStorage.setItem(TODOS_KEY, JSON.stringify(todos));
    } catch (error) {
      console.error('Error saving todos:', error);
    }
  },

  // Cargar todos
  loadTodos: async (): Promise<Todo[]> => {
    try {
      const todosJson = await AsyncStorage.getItem(TODOS_KEY);
      if (todosJson) {
        const todos = JSON.parse(todosJson);
        // Convertir string de fecha de vuelta a Date object
        return todos.map((todo: any) => ({
          ...todo,
          createdAt: new Date(todo.createdAt),
        }));
      }
      return [];
    } catch (error) {
      console.error('Error loading todos:', error);
      return [];
    }
  },

  // Cargar todos por usuario
  loadTodosByUser: async (userId: string): Promise<Todo[]> => {
    const todos = await storageUtils.loadTodos();
    return todos.filter(todo => todo.userId === userId);
  },
};