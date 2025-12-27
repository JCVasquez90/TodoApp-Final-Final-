const express = require('express');
const multer = require('multer');
const cors = require('cors');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static('uploads'));

// Crear carpeta uploads si no existe
if (!fs.existsSync('uploads')) {
  fs.mkdirSync('uploads');
}

// Configurar multer para imágenes
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    const uniqueName = Date.now() + '-' + Math.round(Math.random() * 1E9) + path.extname(file.originalname);
    cb(null, uniqueName);
  }
});

const upload = multer({
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    
    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Solo se permiten imágenes'));
    }
  }
});

let tareas = [];

app.post('/api/tareas', upload.single('imagen'), (req, res) => {
  try {
    console.log('📨 Recibiendo tarea...');
    console.log('Body:', req.body);
    console.log('File:', req.file);

    const { titulo, ubicacion } = req.body;
    
    if (!titulo) {
      return res.status(400).json({ error: 'El título es requerido' });
    }

    const nuevaTarea = {
      id: Date.now().toString(),
      titulo,
      ubicacion: ubicacion ? JSON.parse(ubicacion) : null,
      imagen: req.file ? {
        filename: req.file.filename,
        path: `/uploads/${req.file.filename}`,
        originalname: req.file.originalname
      } : null,
      fecha: new Date().toISOString()
    };

    tareas.push(nuevaTarea);
    
    console.log('✅ Tarea creada:', nuevaTarea);
    res.status(201).json({
      success: true,
      message: 'Tarea creada exitosamente',
      tarea: nuevaTarea
    });

  } catch (error) {
    console.error('❌ Error:', error);
    res.status(500).json({ error: 'Error al crear tarea', details: error.message });
  }
});


app.get('/api/tareas', (req, res) => {
  res.json({ success: true, tareas });
});


app.delete('/api/tareas/:id', (req, res) => {
  const { id } = req.params;
  tareas = tareas.filter(t => t.id !== id);
  res.json({ success: true, message: 'Tarea eliminada' });
});


app.get('/', (req, res) => {
  res.json({ 
    message: 'Backend funcionando', 
    endpoints: {
      crearTarea: 'POST /api/tareas',
      obtenerTareas: 'GET /api/tareas',
      eliminarTarea: 'DELETE /api/tareas/:id'
    }
  });
});


app.listen(PORT, () => {
  console.log(`🚀 Servidor corriendo en http://localhost:${PORT}`);
  console.log(`📁 Imágenes en: http://localhost:${PORT}/uploads/`);
});