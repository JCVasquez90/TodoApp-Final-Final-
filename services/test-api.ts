import axios from 'axios';

const API_URL = 'https://todo-list.dobleb.cl';

console.log('🔗 Probando conexión con:', API_URL);

export const testConnection = async () => {
  try {

    console.log('🔄 Probando conexión básica...');
    const response = await axios.get(`${API_URL}/`, {
      timeout: 5000,
    });
    console.log('✅ API responde:', response.status);
    return true;
  } catch (error: any) {
    console.error('❌ Error de conexión:', error.message);
    if (error.code === 'ECONNREFUSED') {
      console.error('⚠️  Servidor no accesible. Verifica la URL.');
    }
    return false;
  }
};

export const testEndpoints = async () => {
  console.log('\n📋 Probando endpoints específicos...');
  
  const endpoints = [
    { path: '/docs', method: 'GET', description: 'Documentación' },
    { path: '/auth/login', method: 'POST', description: 'Login' },
    { path: '/auth/register', method: 'POST', description: 'Registro' },
    { path: '/todos', method: 'GET', description: 'Listar tareas' },
  ];

  for (const endpoint of endpoints) {
    try {
      console.log(`\n🔍 Probando ${endpoint.description} (${endpoint.method} ${endpoint.path})...`);
      
      if (endpoint.method === 'GET') {
        const response = await axios.get(`${API_URL}${endpoint.path}`, {
          timeout: 3000,
        });
        console.log(`✅ ${endpoint.description}: ${response.status}`);
      } else {

        const response = await axios.head(`${API_URL}${endpoint.path}`, {
          timeout: 3000,
        });
        console.log(`✅ ${endpoint.description} existe: ${response.status}`);
      }
    } catch (error: any) {
      if (error.response) {

        console.log(`ℹ️  ${endpoint.description}: ${error.response.status} - ${error.response.statusText}`);
      } else {
        console.log(`⚠️  ${endpoint.description}: ${error.message}`);
      }
    }
  }
};

export const testAuthFlow = async () => {
  console.log('\n🔐 Probando flujo de autenticación...');
  

  const testUser = {
    username: `testuser_${Date.now()}`,
    email: `test_${Date.now()}@test.com`,
    password: 'Test123!',
  };
  
  try {

    console.log('📝 Probando registro...');
    const registerResponse = await axios.post(
      `${API_URL}/auth/register`,
      testUser,
      { timeout: 5000 }
    );
    
    console.log('✅ Registro exitoso:', registerResponse.status);
    console.log('📋 Datos recibidos:', JSON.stringify(registerResponse.data, null, 2));
    
    if (registerResponse.data.token) {
      console.log('🎉 Token recibido correctamente');
  
      console.log('\n🔑 Probando login...');
      const loginResponse = await axios.post(
        `${API_URL}/auth/login`,
        {
          email: testUser.email,
          password: testUser.password,
        },
        { timeout: 5000 }
      );
      
      console.log('✅ Login exitoso:', loginResponse.status);
      
      const token = loginResponse.data.token;
      

      console.log('\n🛡️  Probando endpoint protegido...');
      const protectedResponse = await axios.get(`${API_URL}/todos`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        timeout: 5000,
      });
      
      console.log('✅ Endpoint protegido accesible:', protectedResponse.status);
      console.log('📊 Datos de tareas:', protectedResponse.data.length || 0, 'tareas');
      
      return {
        success: true,
        token,
        user: loginResponse.data.user,
      };
    }
  } catch (error: any) {
    console.error('❌ Error en flujo de autenticación:');
    
    if (error.response) {
      console.error('📊 Status:', error.response.status);
      console.error('📝 Mensaje:', error.response.data?.message || error.response.statusText);
      console.error('📋 Datos:', JSON.stringify(error.response.data, null, 2));
    } else {
      console.error('💥 Error:', error.message);
    }
    

    if (error.response?.status === 400 || error.response?.status === 409) {
      console.log('\n🔄 Probando solo login...');
      return testLoginOnly();
    }
  }
  
  return { success: false };
};

const testLoginOnly = async () => {

  const testCredentials = {
    email: 'test@test.com',
    password: 'password123',
  };
  
  try {
    console.log('🔑 Probando login con credenciales de prueba...');
    const response = await axios.post(
      `${API_URL}/auth/login`,
      testCredentials,
      { timeout: 5000 }
    );
    
    console.log('✅ Login exitoso:', response.status);
    return {
      success: true,
      token: response.data.token,
      user: response.data.user,
    };
  } catch (error: any) {
    console.error('❌ Login fallido:', error.response?.data?.message || error.message);
    return { success: false };
  }
};


export const runAllTests = async () => {
  console.log('🧪 INICIANDO PRUEBAS DE CONEXIÓN 🧪\n');
  

  const connectionOk = await testConnection();
  if (!connectionOk) {
    console.error('\n❌❌❌ CONEXIÓN FALLIDA. Verifica:');
    console.error('1. Tu conexión a internet');
    console.error('2. La URL de la API: https://todo-list.dobleb.cl');
    console.error('3. Si el servidor está activo');
    return;
  }
  

  await testEndpoints();
  

  const authResult = await testAuthFlow();
  
  console.log('\n' + '='.repeat(50));
  if (authResult.success) {
    console.log('🎉🎉🎉 TODAS LAS PRUEBAS PASARON 🎉🎉🎉');
    console.log('\n✅ Puedes continuar con el desarrollo completo');
    console.log('📋 Token de ejemplo:', authResult.token?.substring(0, 20) + '...');
  } else {
    console.log('⚠️⚠️⚠️ ALGUNAS PRUEBAS FALLARON ⚠️⚠️⚠️');
    console.log('\n📋 Revisa:');
    console.log('1. Los endpoints de la documentación');
    console.log('2. Los datos de prueba');
    console.log('3. Los permisos del servidor');
  }
  console.log('='.repeat(50));
};