import { useState } from 'react';
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { runAllTests } from '../services/test-api';

export default function TestScreen() {
  const [isTesting, setIsTesting] = useState(false);
  const [results, setResults] = useState<string[]>([]);
  const [testCompleted, setTestCompleted] = useState(false);

  const addResult = (message: string) => {
    setResults(prev => [...prev, `• ${message}`]);
  };

  const runTests = async () => {
    setIsTesting(true);
    setResults([]);
    setTestCompleted(false);

    const originalLog = console.log;
    console.log = (...args) => {
      originalLog(...args);
      addResult(args.join(' '));
    };
    
    const originalError = console.error;
    console.error = (...args) => {
      originalError(...args);
      addResult(`❌ ${args.join(' ')}`);
    };
    
    try {
      addResult('🧪 Iniciando pruebas de conexión...');
      await runAllTests();
    } catch (error: any) {
      addResult(`💥 Error inesperado: ${error.message}`);
    } finally {
      console.log = originalLog;
      console.error = originalError;
      setIsTesting(false);
      setTestCompleted(true);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>🧪 Pruebas de Conexión API</Text>
      <Text style={styles.subtitle}>URL: https://todo-list.dobleb.cl</Text>

      <TouchableOpacity
        style={[styles.button, isTesting && styles.buttonDisabled]}
        onPress={runTests}
        disabled={isTesting}
      >
        {isTesting ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.buttonText}>Ejecutar Pruebas</Text>
        )}
      </TouchableOpacity>
      
      <ScrollView style={styles.resultsContainer}>
        <Text style={styles.resultsTitle}>Resultados:</Text>
        {results.map((result, index) => (
          <Text key={index} style={styles.resultItem}>
            {result}
          </Text>
        ))}
        
        {testCompleted && results.length === 0 && (
          <Text style={styles.noResults}>
            Las pruebas no generaron output. Revisa la consola.
          </Text>
        )}
      </ScrollView>
      
      <View style={styles.infoBox}>
        <Text style={styles.infoTitle}>¿Qué estamos probando?</Text>
        <Text style={styles.infoText}>1. Conexión básica al servidor</Text>
        <Text style={styles.infoText}>2. Endpoints disponibles</Text>
        <Text style={styles.infoText}>3. Flujo de autenticación</Text>
        <Text style={styles.infoText}>4. Token JWT válido</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#f5f5f5',
    paddingTop: 60,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    marginBottom: 30,
    textAlign: 'center',
  },
  button: {
    backgroundColor: '#007AFF',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 20,
  },
  buttonDisabled: {
    backgroundColor: '#ccc',
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  resultsContainer: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
    maxHeight: 300,
  },
  resultsTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
  },
  resultItem: {
    fontSize: 12,
    color: '#333',
    marginBottom: 4,
    fontFamily: 'monospace',
  },
  noResults: {
    fontSize: 14,
    color: '#999',
    fontStyle: 'italic',
    textAlign: 'center',
    marginTop: 20,
  },
  infoBox: {
    backgroundColor: '#e3f2fd',
    padding: 16,
    borderRadius: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#2196F3',
  },
  infoTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1976D2',
    marginBottom: 8,
  },
  infoText: {
    fontSize: 14,
    color: '#333',
    marginBottom: 4,
  },
});