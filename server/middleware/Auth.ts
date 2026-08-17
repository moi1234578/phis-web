// server/middleware/auth.ts
import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

const JWT_SECRET = 'clave_secreta_super_segura_phis_2026';

// Roles válidos en el sistema, en el mismo orden que el ENUM de la base de datos
export type Rol = 'usuario' | 'programador' | 'admin';

// Lo que guardamos dentro del JWT al hacer login (ver server.ts)
interface PayloadToken {
  id: number;
  correo: string;
  rol: Rol;
}

// Extendemos el tipo Request de Express para poder guardar el usuario
// decodificado del token y usarlo en las rutas (ej: req.usuario.rol)
declare global {
  namespace Express {
    interface Request {
      usuario?: PayloadToken;
    }
  }
}

// ============================================================================
// MIDDLEWARE 1: verificarToken
// Revisa que venga un JWT válido en el header 'Authorization: Bearer <token>'.
// Si es válido, guarda los datos del usuario en req.usuario y deja pasar.
// Si no, corta la petición con 401.
// ============================================================================
export function verificarToken(req: Request, res: Response, next: NextFunction): any {
  const authHeader = req.headers.authorization; // formato esperado: "Bearer eyJhbGci..."

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ mensaje: 'No se envió un token de autenticación.' });
  }

  const token = authHeader.split(' ')[1];

  try {
    const payload = jwt.verify(token, JWT_SECRET) as PayloadToken;
    req.usuario = payload;
    next(); // token válido, continúa hacia la ruta real
  } catch (error) {
    return res.status(401).json({ mensaje: 'Token inválido o expirado. Inicia sesión de nuevo.' });
  }
}

// ============================================================================
// MIDDLEWARE 2: requiereRol
// Se usa DESPUÉS de verificarToken. Recibe la lista de roles permitidos
// para esa ruta y corta con 403 si el usuario no tiene ninguno de ellos.
//
// Ejemplo de uso en server.ts:
//   app.post('/api/novedades', verificarToken, requiereRol(['admin']), ...)
//   app.post('/api/noticias', verificarToken, requiereRol(['admin', 'programador']), ...)
// ============================================================================
export function requiereRol(rolesPermitidos: Rol[]) {
  return (req: Request, res: Response, next: NextFunction): any => {
    if (!req.usuario) {
      // Esto no debería pasar si siempre se usa después de verificarToken,
      // pero lo cubrimos por seguridad.
      return res.status(401).json({ mensaje: 'No autenticado.' });
    }

    if (!rolesPermitidos.includes(req.usuario.rol)) {
      return res.status(403).json({
        mensaje: 'No tienes permiso para realizar esta acción.',
      });
    }

    next(); // el rol tiene permiso, continúa
  };
}