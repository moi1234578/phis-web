// server/server.ts
import express, { Request, Response } from 'express';
import cors from 'cors';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import db from './db';
import { verificarToken, requiereRol } from './middleware/auth';

const app = express();

app.use(cors());
app.use(express.json());

const JWT_SECRET = 'clave_secreta_super_segura_phis_2026';
const SALT_ROUNDS = 10;

// Regex simple para validar formato de correo
const REGEX_CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// 1. DEFINICIÓN DE TIPO (Interface)
interface UsuarioRow {
  id_usuario: number;
  nombre_completo: string;
  correo: string;
  password_hash: string;
  rol: 'usuario' | 'programador' | 'admin';
  suscripcion_activa: boolean;
}

// ============================================================================
// RUTA DE REGISTRO
// ============================================================================
app.post('/api/register', async (req: Request, res: Response): Promise<any> => {
  try {
    const { nombreCompleto, correo, password } = req.body;

    if (!nombreCompleto || !correo || !password) {
      return res.status(400).json({ mensaje: 'Todos los campos son obligatorios.' });
    }

    if (typeof nombreCompleto !== 'string' || nombreCompleto.trim().length < 2) {
      return res.status(400).json({ mensaje: 'El nombre completo no es válido.' });
    }

    if (!REGEX_CORREO.test(correo)) {
      return res.status(400).json({ mensaje: 'El correo electrónico no es válido.' });
    }

    if (typeof password !== 'string' || password.length < 8) {
      return res.status(400).json({ mensaje: 'La contraseña debe tener al menos 8 caracteres.' });
    }

    const [existentes] = await db.query<any[]>(
      'SELECT id_usuario FROM usuarios WHERE correo = ?',
      [correo]
    );

    if (existentes.length > 0) {
      return res.status(409).json({ mensaje: 'Ya existe una cuenta registrada con ese correo.' });
    }

    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

    const [resultado]: any = await db.query(
      `INSERT INTO usuarios (nombre_completo, correo, password_hash, suscripcion_activa, ultimo_acceso)
       VALUES (?, ?, ?, ?, NOW())`,
      [nombreCompleto.trim(), correo, passwordHash, true]
    );

    const nuevoId = resultado.insertId;

    const token = jwt.sign(
      { id: nuevoId, correo, rol: 'usuario' },
      JWT_SECRET,
      { expiresIn: '8h' }
    );

    return res.status(201).json({
      mensaje: 'Cuenta creada con éxito',
      token,
      usuario: {
        id: nuevoId,
        nombre: nombreCompleto.trim(),
        correo,
        rol: 'usuario',
      },
    });

  } catch (error: any) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ mensaje: 'Ya existe una cuenta registrada con ese correo.' });
    }

    console.error('Error en el registro:', error);
    return res.status(500).json({ mensaje: 'Error interno del servidor' });
  }
});

// ============================================================================
// RUTA DE INICIO DE SESIÓN
// ============================================================================
app.post('/api/login', async (req: Request, res: Response): Promise<any> => {
  try {
    const { correo, password } = req.body;

    if (!correo || !password) {
      return res.status(400).json({ mensaje: 'Por favor, ingresa correo y contraseña' });
    }

    const [filas] = await db.query<any[]>('SELECT * FROM usuarios WHERE correo = ?', [correo]);

    if (filas.length === 0) {
      return res.status(401).json({ mensaje: 'Credenciales incorrectas' });
    }

    const usuario = filas[0] as UsuarioRow;

    if (!usuario.suscripcion_activa) {
      return res.status(403).json({ mensaje: 'Tu suscripción no está activa.' });
    }

    const passwordEsCorrecta = await bcrypt.compare(password, usuario.password_hash);

    if (!passwordEsCorrecta) {
      return res.status(401).json({ mensaje: 'Credenciales incorrectas' });
    }

    const token = jwt.sign(
      { id: usuario.id_usuario, correo: usuario.correo, rol: usuario.rol },
      JWT_SECRET,
      { expiresIn: '8h' }
    );

    await db.query('UPDATE usuarios SET ultimo_acceso = NOW() WHERE id_usuario = ?', [usuario.id_usuario]);

    return res.json({
      mensaje: 'Inicio de sesión exitoso',
      token: token,
      usuario: {
        id: usuario.id_usuario,
        nombre: usuario.nombre_completo,
        correo: usuario.correo,
        rol: usuario.rol
      }
    });

  } catch (error) {
    console.error('Error en el servidor:', error);
    return res.status(500).json({ mensaje: 'Error interno del servidor' });
  }
});

// ============================================================================
// RUTAS PROTEGIDAS (usando el middleware importado)
// ============================================================================

// MI CUENTA - Ver perfil
app.get('/api/usuarios/me', verificarToken, async (req: Request, res: Response): Promise<any> => {
  try {
    const [filas] = await db.query<any[]>(
      `SELECT
         u.id_usuario, u.nombre_completo, u.correo, u.rol,
         u.suscripcion_activa, u.fecha_creacion, u.ultimo_acceso,
         p.nombre AS plan_nombre, p.precio AS plan_precio, p.periodo AS plan_periodo
       FROM usuarios u
       LEFT JOIN planes p ON u.id_plan = p.id_plan
       WHERE u.id_usuario = ?`,
      [req.usuario!.id]
    );

    if (filas.length === 0) {
      return res.status(404).json({ mensaje: 'Usuario no encontrado.' });
    }

    return res.json(filas[0]);
  } catch (error) {
    console.error('Error al obtener el perfil:', error);
    return res.status(500).json({ mensaje: 'Error interno del servidor' });
  }
});

// MI CUENTA - Editar nombre
app.put('/api/usuarios/me', verificarToken, async (req: Request, res: Response): Promise<any> => {
  try {
    const { nombreCompleto } = req.body;

    if (!nombreCompleto || typeof nombreCompleto !== 'string' || nombreCompleto.trim().length < 2) {
      return res.status(400).json({ mensaje: 'El nombre completo no es válido.' });
    }

    await db.query('UPDATE usuarios SET nombre_completo = ? WHERE id_usuario = ?', [
      nombreCompleto.trim(),
      req.usuario!.id,
    ]);

    return res.json({ mensaje: 'Perfil actualizado con éxito', nombre: nombreCompleto.trim() });
  } catch (error) {
    console.error('Error al actualizar el perfil:', error);
    return res.status(500).json({ mensaje: 'Error interno del servidor' });
  }
});

// MI CUENTA - Cambiar contraseña
app.put('/api/usuarios/me/password', verificarToken, async (req: Request, res: Response): Promise<any> => {
  try {
    const { passwordActual, passwordNuevo } = req.body;

    if (!passwordActual || !passwordNuevo) {
      return res.status(400).json({ mensaje: 'Debes ingresar tu contraseña actual y la nueva.' });
    }

    if (typeof passwordNuevo !== 'string' || passwordNuevo.length < 8) {
      return res.status(400).json({ mensaje: 'La nueva contraseña debe tener al menos 8 caracteres.' });
    }

    const [filas] = await db.query<any[]>(
      'SELECT password_hash FROM usuarios WHERE id_usuario = ?',
      [req.usuario!.id]
    );

    if (filas.length === 0) {
      return res.status(404).json({ mensaje: 'Usuario no encontrado.' });
    }

    const passwordCorrecta = await bcrypt.compare(passwordActual, filas[0].password_hash);

    if (!passwordCorrecta) {
      return res.status(401).json({ mensaje: 'Tu contraseña actual no es correcta.' });
    }

    const nuevoHash = await bcrypt.hash(passwordNuevo, SALT_ROUNDS);

    await db.query('UPDATE usuarios SET password_hash = ? WHERE id_usuario = ?', [
      nuevoHash,
      req.usuario!.id,
    ]);

    return res.json({ mensaje: 'Contraseña actualizada con éxito' });
  } catch (error) {
    console.error('Error al cambiar la contraseña:', error);
    return res.status(500).json({ mensaje: 'Error interno del servidor' });
  }
});

// ============================================================================
// PLANES — la lista es pública; cambiar el plan requiere estar logueado
// (le faltaba a tu reorganización, la vuelvo a agregar aquí)
// ============================================================================
app.get('/api/planes', async (_req: Request, res: Response): Promise<any> => {
  try {
    const [filas] = await db.query<any[]>('SELECT * FROM planes ORDER BY id_plan');
    return res.json(filas);
  } catch (error) {
    console.error('Error al obtener planes:', error);
    return res.status(500).json({ mensaje: 'Error interno del servidor' });
  }
});

app.put('/api/usuarios/me/plan', verificarToken, async (req: Request, res: Response): Promise<any> => {
  try {
    const { idPlan } = req.body;

    if (!idPlan || typeof idPlan !== 'number') {
      return res.status(400).json({ mensaje: 'Debes indicar un plan válido.' });
    }

    const [planes] = await db.query<any[]>('SELECT id_plan FROM planes WHERE id_plan = ?', [idPlan]);

    if (planes.length === 0) {
      return res.status(404).json({ mensaje: 'El plan seleccionado no existe.' });
    }

    await db.query('UPDATE usuarios SET id_plan = ? WHERE id_usuario = ?', [idPlan, req.usuario!.id]);

    return res.json({ mensaje: 'Plan actualizado con éxito' });
  } catch (error) {
    console.error('Error al cambiar de plan:', error);
    return res.status(500).json({ mensaje: 'Error interno del servidor' });
  }
});

// ============================================================================
// LAS DEMÁS RUTAS (Novedades, Noticias, Actualizaciones, Descargas, Estadísticas)
// ============================================================================

app.get('/api/novedades', async (_req: Request, res: Response): Promise<any> => {
  try {
    const [filas] = await db.query<any[]>(
      'SELECT * FROM novedades ORDER BY fecha_creacion DESC'
    );
    return res.json(filas);
  } catch (error) {
    console.error('Error al obtener novedades:', error);
    return res.status(500).json({ mensaje: 'Error interno del servidor' });
  }
});

app.post(
  '/api/novedades',
  verificarToken,
  requiereRol(['admin']),
  async (req: Request, res: Response): Promise<any> => {
    try {
      const { categoria, titulo, fecha, descripcion, destacado, etiquetas } = req.body;

      if (!categoria || !titulo || !fecha || !descripcion) {
        return res.status(400).json({ mensaje: 'Categoría, título, fecha y descripción son obligatorios.' });
      }

      const [resultado]: any = await db.query(
        `INSERT INTO novedades (categoria, titulo, fecha, descripcion, destacado, etiquetas, id_usuario_autor)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [categoria, titulo, fecha, descripcion, destacado ? 1 : 0, etiquetas || null, req.usuario!.id]
      );

      return res.status(201).json({ mensaje: 'Novedad publicada con éxito', id: resultado.insertId });
    } catch (error) {
      console.error('Error al publicar novedad:', error);
      return res.status(500).json({ mensaje: 'Error interno del servidor' });
    }
  }
);

app.get('/api/noticias', async (_req: Request, res: Response): Promise<any> => {
  try {
    const [filas] = await db.query<any[]>(
      'SELECT * FROM noticias ORDER BY fecha_publicacion DESC'
    );
    return res.json(filas);
  } catch (error) {
    console.error('Error al obtener noticias:', error);
    return res.status(500).json({ mensaje: 'Error interno del servidor' });
  }
});

app.post(
  '/api/noticias',
  verificarToken,
  requiereRol(['admin', 'programador']),
  async (req: Request, res: Response): Promise<any> => {
    try {
      const { titulo, categoria, resumen, contenido, autor } = req.body;

      if (!titulo || !resumen || !contenido) {
        return res.status(400).json({ mensaje: 'Título, resumen y contenido son obligatorios.' });
      }

      const [resultado]: any = await db.query(
        `INSERT INTO noticias (titulo, categoria, resumen, contenido, autor, id_usuario_autor)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [titulo, categoria || 'General', resumen, contenido, autor || 'Equipo PHIS', req.usuario!.id]
      );

      return res.status(201).json({ mensaje: 'Noticia publicada con éxito', id: resultado.insertId });
    } catch (error) {
      console.error('Error al publicar noticia:', error);
      return res.status(500).json({ mensaje: 'Error interno del servidor' });
    }
  }
);

app.get('/api/actualizaciones', async (_req: Request, res: Response): Promise<any> => {
  try {
    const [filas] = await db.query<any[]>(
      'SELECT * FROM actualizaciones ORDER BY fecha DESC'
    );
    return res.json(filas);
  } catch (error) {
    console.error('Error al obtener actualizaciones:', error);
    return res.status(500).json({ mensaje: 'Error interno del servidor' });
  }
});

app.post(
  '/api/actualizaciones',
  verificarToken,
  requiereRol(['admin', 'programador']),
  async (req: Request, res: Response): Promise<any> => {
    try {
      const { version, fecha, estado, resumen, urlDescarga } = req.body;

      if (!version || !fecha || !resumen) {
        return res.status(400).json({ mensaje: 'Versión, fecha y resumen son obligatorios.' });
      }

      const [resultado]: any = await db.query(
        `INSERT INTO actualizaciones (version, fecha, estado, resumen, url_descarga, id_usuario_autor)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [version, fecha, estado || 'Estable', resumen, urlDescarga || null, req.usuario!.id]
      );

      return res.status(201).json({ mensaje: 'Actualización publicada con éxito', id: resultado.insertId });
    } catch (error) {
      console.error('Error al publicar actualización:', error);
      return res.status(500).json({ mensaje: 'Error interno del servidor' });
    }
  }
);

app.get('/api/descargas-demo', async (_req: Request, res: Response): Promise<any> => {
  try {
    const [filas] = await db.query<any[]>(
      'SELECT * FROM descargas_demo WHERE activo = 1 ORDER BY sistema_operativo'
    );
    return res.json(filas);
  } catch (error) {
    console.error('Error al obtener descargas demo:', error);
    return res.status(500).json({ mensaje: 'Error interno del servidor' });
  }
});

app.post(
  '/api/descargas-demo',
  verificarToken,
  requiereRol(['admin', 'programador']),
  async (req: Request, res: Response): Promise<any> => {
    try {
      const { sistemaOperativo, version, tamanoMb, urlArchivo, nombreArchivoVisible } = req.body;

      if (!sistemaOperativo || !version || !tamanoMb || !urlArchivo) {
        return res.status(400).json({
          mensaje: 'Sistema operativo, versión, tamaño y URL del archivo son obligatorios.',
        });
      }

      if (!['Windows', 'macOS', 'Linux'].includes(sistemaOperativo)) {
        return res.status(400).json({ mensaje: 'Sistema operativo no válido.' });
      }

      await db.query(
        'UPDATE descargas_demo SET activo = 0 WHERE sistema_operativo = ? AND activo = 1',
        [sistemaOperativo]
      );

      const [resultado]: any = await db.query(
        `INSERT INTO descargas_demo
           (sistema_operativo, version, tamano_mb, url_archivo, nombre_archivo_visible, activo, id_usuario_autor)
         VALUES (?, ?, ?, ?, ?, 1, ?)`,
        [sistemaOperativo, version, tamanoMb, urlArchivo, nombreArchivoVisible || null, req.usuario!.id]
      );

      return res.status(201).json({ mensaje: 'Demo actualizada con éxito', id: resultado.insertId });
    } catch (error) {
      console.error('Error al publicar demo:', error);
      return res.status(500).json({ mensaje: 'Error interno del servidor' });
    }
  }
);

app.get('/api/estadisticas/me', verificarToken, async (req: Request, res: Response): Promise<any> => {
  try {
    const [filas] = await db.query<any[]>(
      'SELECT * FROM estadisticas_uso WHERE id_usuario = ? ORDER BY fecha_registro DESC',
      [req.usuario!.id]
    );
    return res.json(filas);
  } catch (error) {
    console.error('Error al obtener estadísticas:', error);
    return res.status(500).json({ mensaje: 'Error interno del servidor' });
  }
});

// ============================================================================
// INICIAR SERVIDOR
// ============================================================================
// ============================================================================
// CONFIGURACIÓN — Cualquier usuario ve y edita SOLO sus propias preferencias
// (tabla configuraciones_usuario: sensibilidad ocular, idioma de voz, etc.)
// ============================================================================
app.get('/api/configuracion/me', verificarToken, async (req: Request, res: Response): Promise<any> => {
  try {
    const [filas] = await db.query<any[]>(
      'SELECT * FROM configuraciones_usuario WHERE id_usuario = ?',
      [req.usuario!.id]
    );

    if (filas.length === 0) {
      // El usuario todavía no tiene fila de configuración (ej: se registró
      // después de esta migración) -> devolvemos los valores por defecto
      // de la tabla para que el frontend arranque con algo sensato.
      return res.json({
        id_usuario: req.usuario!.id,
        sensibilidad_ocular: 50,
        idioma_voz: 'es-ES',
        modo_oscuro: 1,
        gestos_activos: 1,
        control_voz_activo: 1,
      });
    }

    return res.json(filas[0]);
  } catch (error) {
    console.error('Error al obtener la configuración:', error);
    return res.status(500).json({ mensaje: 'Error interno del servidor' });
  }
});

app.put('/api/configuracion/me', verificarToken, async (req: Request, res: Response): Promise<any> => {
  try {
    const { sensibilidadOcular, idiomaVoz, modoOscuro, gestosActivos, controlVozActivo } = req.body;

    // INSERT ... ON DUPLICATE KEY UPDATE: crea la fila si no existe todavía
    // (recuerda que id_usuario tiene UNIQUE KEY en esta tabla), o la actualiza si ya existe.
    await db.query(
      `INSERT INTO configuraciones_usuario
         (id_usuario, sensibilidad_ocular, idioma_voz, modo_oscuro, gestos_activos, control_voz_activo)
       VALUES (?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
         sensibilidad_ocular = VALUES(sensibilidad_ocular),
         idioma_voz = VALUES(idioma_voz),
         modo_oscuro = VALUES(modo_oscuro),
         gestos_activos = VALUES(gestos_activos),
         control_voz_activo = VALUES(control_voz_activo)`,
      [
        req.usuario!.id,
        sensibilidadOcular ?? 50,
        idiomaVoz ?? 'es-ES',
        modoOscuro ? 1 : 0,
        gestosActivos ? 1 : 0,
        controlVozActivo ? 1 : 0,
      ]
    );

    return res.json({ mensaje: 'Configuración guardada con éxito' });
  } catch (error) {
    console.error('Error al guardar la configuración:', error);
    return res.status(500).json({ mensaje: 'Error interno del servidor' });
  }
});

const PORT = Number(process.env.PORT) || 5000;

app.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 Servidor Backend TypeScript corriendo en http://localhost:${PORT}`);
});