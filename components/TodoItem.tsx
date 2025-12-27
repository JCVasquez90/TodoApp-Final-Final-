import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  Linking,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useTodos } from '../hooks/useTodos';
import { Todo } from '../types';

interface TodoItemProps {
  todo: Todo;
}

export default function TodoItem({ todo }: TodoItemProps) {
  const [isUpdating, setIsUpdating] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const { toggleTodo, deleteTodo } = useTodos();

  const formatDate = (dateString: string) => {
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('es-ES', {
        day: 'numeric',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch (error) {
      return dateString;
    }
  };

  const handleToggle = async () => {
    setIsUpdating(true);
    try {
      await toggleTodo(todo.id);
    } catch (error) {
      Alert.alert('Error', 'No se pudo actualizar la tarea');
    } finally {
      setIsUpdating(false);
    }
  };

  const handleDelete = () => {
    Alert.alert(
      'Eliminar Tarea',
      `¿Estás seguro de que quieres eliminar "${todo.title}"?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        { 
          text: 'Eliminar', 
          style: 'destructive', 
          onPress: async () => {
            setIsDeleting(true);
            try {
              await deleteTodo(todo.id);
            } catch (error) {
              Alert.alert('Error', 'No se pudo eliminar la tarea');
              setIsDeleting(false);
            }
          }
        },
      ]
    );
  };

  const handleOpenImage = () => {
    if (!todo.photoUri) return;
    
    // Opción para copiar al portapapeles (opcional)
    // const copyToClipboard = () => {
    //   Clipboard.setString(todo.photoUri);
    //   Alert.alert('Éxito', 'Enlace copiado al portapapeles');
    // };

    Alert.alert(
      'Ver imagen',
      '¿Qué deseas hacer con la imagen?',
      [
        { text: 'Cancelar', style: 'cancel' },
        { 
          text: 'Ver imagen', 
          onPress: () => {
            if (todo.photoUri?.startsWith('http')) {
              Linking.openURL(todo.photoUri).catch(() => {
                Alert.alert('Error', 'No se pudo abrir la imagen');
              });
            } else {
              // Para imágenes locales, podrías mostrar un modal
              Alert.alert('Información', 'Esta es una imagen local');
            }
          }
        },
        { 
          text: 'Copiar enlace', 
          onPress: () => {
            // En lugar de solo mostrar alerta, podríamos copiar al portapapeles
            Alert.alert('Enlace', `URL: ${todo.photoUri}`);
          }
        },
      ]
    );
  };

  const handleOpenLocation = () => {
    if (!todo.location) return;
    
    const { latitude, longitude } = todo.location;
    const url = `https://maps.google.com/?q=${latitude},${longitude}`;
    
    Linking.openURL(url).catch(() => {
      Alert.alert('Error', 'No se pudo abrir el mapa');
    });
  };

  return (
    <View style={[
      styles.container,
      todo.completed && styles.completedContainer
    ]}>
      {/* Checkbox y estado */}
      <View style={styles.statusSection}>
        <TouchableOpacity 
          onPress={handleToggle} 
          style={styles.checkbox}
          disabled={isUpdating}
          accessibilityLabel={todo.completed ? 'Marcar como pendiente' : 'Marcar como completada'}
          accessibilityHint="Cambia el estado de la tarea"
        >
          {isUpdating ? (
            <ActivityIndicator size={20} color="#007AFF" />
          ) : (
            <Ionicons
              name={todo.completed ? "checkmark-circle" : "ellipse-outline"}
              size={24}
              color={todo.completed ? "#34C759" : "#ccc"}
              accessibilityLabel={todo.completed ? 'Completada' : 'Pendiente'}
            />
          )}
        </TouchableOpacity>
        
        <View style={[
          styles.statusIndicator,
          todo.completed ? styles.statusCompletedBg : styles.statusPendingBg
        ]}>
          <Text style={[
            styles.statusText,
            todo.completed ? styles.statusCompleted : styles.statusPending
          ]}>
            {todo.completed ? 'Completada' : 'Pendiente'}
          </Text>
        </View>
      </View>

      {/* Contenido principal */}
      <View style={styles.contentSection}>
        <Text style={[
          styles.title,
          todo.completed && styles.completedTitle
        ]}>
          {todo.title}
        </Text>
        
        {/* Fecha */}
        <View style={styles.metaRow}>
          <Ionicons name="time-outline" size={12} color="#666" />
          <Text style={styles.metaText}>
            {formatDate(todo.createdAt)}
          </Text>
        </View>

        {/* Ubicación */}
        {todo.location && (
          <TouchableOpacity 
            style={styles.metaRow}
            onPress={handleOpenLocation}
            accessibilityLabel="Abrir ubicación en mapa"
            accessibilityHint="Abre Google Maps con la ubicación de esta tarea"
          >
            <Ionicons name="location-outline" size={12} color="#007AFF" />
            <Text style={[styles.metaText, styles.locationText]} numberOfLines={1}>
              {todo.location.address || 
                `📍 ${todo.location.latitude?.toFixed(4)}, ${todo.location.longitude?.toFixed(4)}`}
            </Text>
            <Ionicons name="open-outline" size={10} color="#007AFF" />
          </TouchableOpacity>
        )}

        {/* Imagen */}
        {todo.photoUri && (  
          <TouchableOpacity 
            style={styles.imageContainer}
            onPress={handleOpenImage}
            accessibilityLabel="Ver imagen de la tarea"
            accessibilityHint="Muestra opciones para ver o copiar la imagen"
          >
            <Image
              source={{ uri: todo.photoUri }}
              style={styles.image}
              resizeMode="cover"
              accessibilityIgnoresInvertColors={true}
            />
            <View style={styles.imageOverlay}>
              <Ionicons name="expand" size={16} color="#fff" />
              <Text style={styles.imageOverlayText}>Ver imagen</Text>
            </View>
          </TouchableOpacity>
        )}
      </View>

      {/* Acciones */}
      <View style={styles.actionsSection}>
        {/* Botón eliminar */}
        <TouchableOpacity 
          onPress={handleDelete} 
          style={styles.deleteButton}
          disabled={isDeleting}
          accessibilityLabel="Eliminar tarea"
          accessibilityHint="Elimina permanentemente esta tarea"
        >
          {isDeleting ? (
            <ActivityIndicator size={16} color="#FF3B30" />
          ) : (
            <Ionicons name="trash-outline" size={18} color="#FF3B30" />
          )}
        </TouchableOpacity>

        {/* ID de la tarea (útil para debug) */}
        <Text style={styles.todoId} numberOfLines={1}>
          ID: {todo.id.substring(0, 8)}...
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    marginHorizontal: 12,
    marginVertical: 6,
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
    borderWidth: 1,
    borderColor: '#f0f0f0',
  },
  completedContainer: {
    backgroundColor: '#f8f9fa',
    borderColor: '#e0e0e0',
    opacity: 0.9,
  },
  statusSection: {
    alignItems: 'center',
    marginRight: 12,
    minWidth: 60,
  },
  checkbox: {
    marginBottom: 8,
  },
  statusIndicator: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 12,
  },
  statusCompletedBg: {
    backgroundColor: 'rgba(52, 199, 89, 0.1)',
  },
  statusPendingBg: {
    backgroundColor: 'rgba(255, 149, 0, 0.1)',
  },
  statusText: {
    fontSize: 10,
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  statusCompleted: {
    color: '#34C759',
  },
  statusPending: {
    color: '#FF9500',
  },
  contentSection: {
    flex: 1,
  },
  title: {
    fontSize: 16,
    fontWeight: '500',
    color: '#333',
    marginBottom: 8,
    lineHeight: 22,
  },
  completedTitle: {
    textDecorationLine: 'line-through',
    color: '#666',
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
    gap: 6,
  },
  metaText: {
    fontSize: 12,
    color: '#666',
  },
  locationText: {
    color: '#007AFF',
    flex: 1,
  },
  imageContainer: {
    marginTop: 12,
    borderRadius: 8,
    overflow: 'hidden',
    position: 'relative',
  },
  image: {
    width: '100%',
    height: 120,
    backgroundColor: '#f0f0f0',
  },
  imageOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(0,0,0,0.6)',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 6,
    gap: 4,
  },
  imageOverlayText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: '500',
  },
  actionsSection: {
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    marginLeft: 8,
    minWidth: 40,
  },
  deleteButton: {
    padding: 6,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#FFEBEE',
  },
  todoId: {
    fontSize: 8,
    color: '#999',
    fontFamily: 'monospace',
    marginTop: 8,
  },
});