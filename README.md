# 📱 TodoApp - Gestor de Tareas Móvil

Una aplicación de gestión de tareas desarrollada con React Native, Expo y TypeScript, con autenticación y sincronización en tiempo real.

## 🚀 Características

- ✅ **Autenticación segura** con JWT
- 📝 **Crear, editar y eliminar** tareas
- 📍 **Agregar ubicación** a las tareas
- 🖼️ **Adjuntar imágenes** desde la cámara o galería
- 🔄 **Sincronización** con backend REST API
- 🎨 **Interfaz moderna** y responsive
- 📊 **Estadísticas** de tareas completadas/pendientes

## 🛠️ Tecnologías

- **React Native** + **Expo** - Framework móvil
- **TypeScript** - Tipado estático
- **React Navigation** - Navegación entre pantallas
- **AsyncStorage** - Almacenamiento local
- **Axios** - Cliente HTTP
- **Zod** - Validación de esquemas
- **Expo Camera/Location** - Acceso a hardware

## 📦 Instalación

1. **Clonar repositorio**

```bash
git clone https://github.com/tuusuario/todoapp.git
cd todoapp


Instalar dependencias
npm install
# o
yarn install

todoapp/
├── app/                 # Pantallas (Expo Router)
│   ├── (tabs)/         # Navegación por tabs
│   │   ├── todos.tsx   # Lista de tareas
│   │   └── profile.tsx # Perfil de usuario
│   ├── login.tsx       # Inicio de sesión
│   └── _layout.tsx     # Layout principal
├── components/         # Componentes reutilizables
├── contexts/          # Contextos de React
├── hooks/             # Custom hooks
├── services/          # Servicios API
├── types/             # Definiciones TypeScript
└── assets/            # Recursos estáticos
```
