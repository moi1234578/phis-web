// src/components/menu-de-usuario/paginas/MiCuenta.tsx
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './MiCuenta.css';

// Estructura del perfil tal como lo devuelve GET /api/usuarios/me
interface PerfilUsuario {
  id_usuario: number;
  nombre_completo: string;
  correo: string;
  rol: 'usuario' | 'programador' | 'admin';
  suscripcion_activa: number;
  fecha_creacion: string;
  ultimo_acceso: string | null;
  plan_nombre: string | null;
  plan_precio: string | null;
  plan_periodo: string | null;
}

// Genera las iniciales a partir de un nombre completo (ej: "Ana Vargas" -> "AV")
function obtenerIniciales(nombre: string): string {
  const partes = nombre.trim().split(' ').filter(Boolean);
  if (partes.length === 0) return '?';
  if (partes.length === 1) return partes[0].charAt(0).toUpperCase();
  return (partes[0].charAt(0) + partes[partes.length - 1].charAt(0)).toUpperCase();
}

// Formatea una fecha ISO a "12 ene 2026"
function formatearFecha(fechaISO: string | null): string {
  if (!fechaISO) return '—';
  const fecha = new Date(fechaISO);
  return fecha.toLocaleDateString('es-ES', { day: 'numeric', month: 'short', year: 'numeric' });
}

const ETIQUETA_ROL: Record<string, string> = {
  usuario: 'Usuario',
  programador: 'Programador',
  admin: 'Administrador',
};

export default function MiCuenta() {
  const navigate = useNavigate();
  const [perfil, setPerfil] = useState<PerfilUsuario | null>(null);
  const [cargando, setCargando] = useState<boolean>(true);
  const [error, setError] = useState<string>('');
  const [editando, setEditando] = useState<boolean>(false);
  const [mostrarCambiarPassword, setMostrarCambiarPassword] = useState<boolean>(false);

  const cargarPerfil = async () => {
    try {
      setCargando(true);
      setError('');

      const token = localStorage.getItem('token_phis');

      // Verificar si existe el token
      if (!token) {
        setError('No has iniciado sesión. Por favor, inicia sesión nuevamente.');
        setCargando(false);
        return;
      }

      const respuesta = await fetch('http://localhost:5000/api/usuarios/me', {
        headers: { Authorization: `Bearer ${token}` },
      });

      // Manejar token expirado o inválido
      if (respuesta.status === 401) {
        localStorage.removeItem('token_phis');
        localStorage.removeItem('usuario_phis');
        setError('Tu sesión ha expirado. Por favor, inicia sesión de nuevo.');
        setCargando(false);
        return;
      }

      if (!respuesta.ok) {
        const datos = await respuesta.json();
        throw new Error(datos.mensaje || 'No se pudo cargar tu perfil. Intenta iniciar sesión de nuevo.');
      }

      const datos: PerfilUsuario = await respuesta.json();
      setPerfil(datos);
      setError('');
    } catch (err: any) {
      setError(err.message || 'Ocurrió un error al cargar tu cuenta.');
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarPerfil();
  }, []);

  // Redirige a la landing pública. Nota: tu app no tiene una ruta '/login' propia
  // (el formulario de login vive dentro de SitioPrincipal, activado por estado,
  // no por URL), así que lo más correcto es volver al inicio.
  const irAlLogin = () => {
    navigate('/');
  };

  if (cargando) {
    return (
      <div className="pagina-estado-loading">
        <div className="spinner" />
        <p>Cargando tu cuenta...</p>
      </div>
    );
  }

  if (error || !perfil) {
    return (
      <div className="pagina-estado pagina-estado-error">
        <p>{error || 'No se encontró tu perfil.'}</p>
        <div className="cuenta-error-botones">
          <button className="btn-reintentar" onClick={cargarPerfil}>
            Reintentar
          </button>
          <button className="btn-login" onClick={irAlLogin}>
            Ir al inicio de sesión
          </button>
        </div>
      </div>
    );
  }

  return (
    <div>
      <h1 className="pagina-titulo">Mi Cuenta</h1>
      <p className="pagina-subtitulo">Gestiona tu información personal y preferencias</p>

      <div className="cuenta-layout">
        {/* Columna izquierda: datos del perfil */}
        <div className="cuenta-card">
          <div className="cuenta-header">
            <div className="cuenta-avatar">{obtenerIniciales(perfil.nombre_completo)}</div>
            <div>
              <h2>{perfil.nombre_completo}</h2>
              <span className="cuenta-badge-rol">{ETIQUETA_ROL[perfil.rol]}</span>
            </div>
          </div>

          <div className="cuenta-datos-grid">
            <div>
              <label>Nombre completo</label>
              <p>{perfil.nombre_completo}</p>
            </div>
            <div>
              <label>Correo electrónico</label>
              <p>{perfil.correo}</p>
            </div>
            <div>
              <label>Plan actual</label>
              <p>{perfil.plan_nombre || 'Sin plan asignado'}</p>
            </div>
            <div>
              <label>Estado de suscripción</label>
              <p className={perfil.suscripcion_activa ? 'estado-activo' : 'estado-inactivo'}>
                {perfil.suscripcion_activa ? '✅ Activa' : '❌ Inactiva'}
              </p>
            </div>
          </div>

          <div className="cuenta-botones">
            <button className="btn-outline" onClick={() => setEditando(true)}>
              ✏️ Editar perfil
            </button>
            <button className="btn-outline" onClick={() => setMostrarCambiarPassword(true)}>
              🔑 Cambiar contraseña
            </button>
          </div>
        </div>

        {/* Columna derecha: estado del plan + actividad */}
        <div className="cuenta-lateral">
          <div className="cuenta-card">
            <h3 className="cuenta-lateral-titulo">📊 Estado del plan</h3>
            <div className="cuenta-plan-info">
              <span className="cuenta-plan-nombre">{perfil.plan_nombre || 'Sin plan'}</span>
              {perfil.plan_precio && (
                <span className="cuenta-plan-precio">
                  ${Number(perfil.plan_precio).toFixed(0)}{perfil.plan_periodo}
                </span>
              )}
            </div>
          </div>

          <div className="cuenta-card">
            <h3 className="cuenta-lateral-titulo">📅 Actividad</h3>
            <ul className="cuenta-actividad-lista">
              <li>
                <span>Cuenta creada</span>
                <span>{formatearFecha(perfil.fecha_creacion)}</span>
              </li>
              <li>
                <span>Último acceso</span>
                <span>{formatearFecha(perfil.ultimo_acceso)}</span>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {editando && (
        <ModalEditarPerfil
          nombreActual={perfil.nombre_completo}
          onCerrar={() => setEditando(false)}
          onGuardado={(nuevoNombre) => {
            setPerfil({ ...perfil, nombre_completo: nuevoNombre });
            setEditando(false);
            // También actualizamos el localStorage para que el Sidebar refleje el nuevo nombre
            const usuarioGuardado = localStorage.getItem('usuario_phis');
            if (usuarioGuardado) {
              const usuario = JSON.parse(usuarioGuardado);
              usuario.nombre = nuevoNombre;
              localStorage.setItem('usuario_phis', JSON.stringify(usuario));
            }
          }}
        />
      )}

      {mostrarCambiarPassword && (
        <ModalCambiarPassword onCerrar={() => setMostrarCambiarPassword(false)} />
      )}
    </div>
  );
}

// ============================================================================
// Modal: editar nombre completo
// ============================================================================
function ModalEditarPerfil({
  nombreActual,
  onCerrar,
  onGuardado,
}: {
  nombreActual: string;
  onCerrar: () => void;
  onGuardado: (nuevoNombre: string) => void;
}) {
  const [nombreCompleto, setNombreCompleto] = useState<string>(nombreActual);
  const [enviando, setEnviando] = useState<boolean>(false);
  const [error, setError] = useState<string>('');

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');

    if (nombreCompleto.trim().length < 2) {
      setError('El nombre debe tener al menos 2 caracteres.');
      return;
    }

    setEnviando(true);

    try {
      const token = localStorage.getItem('token_phis');

      if (!token) {
        setError('No has iniciado sesión.');
        setEnviando(false);
        return;
      }

      const respuesta = await fetch('http://localhost:5000/api/usuarios/me', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ nombreCompleto }),
      });

      const datos = await respuesta.json();

      if (respuesta.status === 401) {
        localStorage.removeItem('token_phis');
        localStorage.removeItem('usuario_phis');
        setError('Tu sesión ha expirado. Por favor, inicia sesión de nuevo.');
        setEnviando(false);
        return;
      }

      if (!respuesta.ok) {
        throw new Error(datos.mensaje || 'No se pudo actualizar el perfil.');
      }

      onGuardado(datos.nombre);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setEnviando(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onCerrar}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>✏️ Editar perfil</h2>
          <button className="modal-close" onClick={onCerrar}>×</button>
        </div>

        {error && <div className="alert-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="nombreCompleto">Nombre completo</label>
            <input
              id="nombreCompleto"
              type="text"
              value={nombreCompleto}
              onChange={(e) => setNombreCompleto(e.target.value)}
              placeholder="Ingresa tu nombre completo"
              required
            />
          </div>

          <div className="cuenta-modal-botones">
            <button type="button" className="btn-outline" onClick={onCerrar}>
              Cancelar
            </button>
            <button type="submit" className="btn-submit" disabled={enviando}>
              {enviando ? 'Guardando...' : '💾 Guardar cambios'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ============================================================================
// Modal: cambiar contraseña
// ============================================================================
function ModalCambiarPassword({ onCerrar }: { onCerrar: () => void }) {
  const [passwordActual, setPasswordActual] = useState<string>('');
  const [passwordNuevo, setPasswordNuevo] = useState<string>('');
  const [confirmarPassword, setConfirmarPassword] = useState<string>('');
  const [enviando, setEnviando] = useState<boolean>(false);
  const [error, setError] = useState<string>('');
  const [exito, setExito] = useState<string>('');

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');
    setExito('');

    if (passwordNuevo.length < 8) {
      setError('La nueva contraseña debe tener al menos 8 caracteres.');
      return;
    }

    if (passwordNuevo !== confirmarPassword) {
      setError('Las contraseñas nuevas no coinciden.');
      return;
    }

    if (passwordNuevo === passwordActual) {
      setError('La nueva contraseña debe ser diferente a la actual.');
      return;
    }

    setEnviando(true);

    try {
      const token = localStorage.getItem('token_phis');

      if (!token) {
        setError('No has iniciado sesión.');
        setEnviando(false);
        return;
      }

      const respuesta = await fetch('http://localhost:5000/api/usuarios/me/password', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ passwordActual, passwordNuevo }),
      });

      const datos = await respuesta.json();

      if (respuesta.status === 401) {
        localStorage.removeItem('token_phis');
        localStorage.removeItem('usuario_phis');
        setError('Tu sesión ha expirado. Por favor, inicia sesión de nuevo.');
        setEnviando(false);
        return;
      }

      if (!respuesta.ok) {
        throw new Error(datos.mensaje || 'No se pudo cambiar la contraseña.');
      }

      setExito('✅ Contraseña actualizada con éxito.');
      setPasswordActual('');
      setPasswordNuevo('');
      setConfirmarPassword('');

      setTimeout(() => {
        onCerrar();
      }, 1200);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setEnviando(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onCerrar}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>🔑 Cambiar contraseña</h2>
          <button className="modal-close" onClick={onCerrar}>×</button>
        </div>

        {error && <div className="alert-error">{error}</div>}
        {exito && <div className="alert-success">{exito}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="passwordActual">Contraseña actual</label>
            <input
              id="passwordActual"
              type="password"
              value={passwordActual}
              onChange={(e) => setPasswordActual(e.target.value)}
              placeholder="Ingresa tu contraseña actual"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="passwordNuevo">Nueva contraseña</label>
            <input
              id="passwordNuevo"
              type="password"
              placeholder="Mínimo 8 caracteres"
              value={passwordNuevo}
              onChange={(e) => setPasswordNuevo(e.target.value)}
              required
              minLength={8}
            />
          </div>

          <div className="form-group">
            <label htmlFor="confirmarPassword">Confirmar nueva contraseña</label>
            <input
              id="confirmarPassword"
              type="password"
              placeholder="Confirma tu nueva contraseña"
              value={confirmarPassword}
              onChange={(e) => setConfirmarPassword(e.target.value)}
              required
            />
          </div>

          <div className="cuenta-modal-botones">
            <button type="button" className="btn-outline" onClick={onCerrar}>
              Cancelar
            </button>
            <button type="submit" className="btn-submit" disabled={enviando}>
              {enviando ? 'Guardando...' : '🔒 Cambiar contraseña'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}