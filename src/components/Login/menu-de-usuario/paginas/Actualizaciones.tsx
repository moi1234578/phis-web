// src/components/menu-de-usuario/paginas/Actualizaciones.tsx
import { useEffect, useState } from 'react';
import { Plus, X } from 'lucide-react';
import './Actualizaciones.css';

// --- Tipos ---

// Estructura de una actualización tal como la devuelve el backend
interface ActualizacionRow {
  id_actualizacion: number;
  version: string;
  fecha: string;
  estado: 'Estable' | 'Beta' | 'Archivado';
  resumen: string;
  url_descarga: string | null;
}

// Estructura del usuario guardado en localStorage tras el login
interface UsuarioGuardado {
  id: number;
  nombre: string;
  correo: string;
  rol: 'usuario' | 'programador' | 'admin';
}

// Colores del badge según el estado de la versión
const COLOR_POR_ESTADO: Record<string, string> = {
  Estable: 'estado-estable',
  Beta: 'estado-beta',
  Archivado: 'estado-archivado',
};

// Formatea "2026-08-12" a "12 ago 2026"
function formatearFecha(fechaISO: string): string {
  const fecha = new Date(fechaISO);
  return fecha.toLocaleDateString('es-ES', { day: 'numeric', month: 'short', year: 'numeric' });
}

export default function Actualizaciones() {
  const [actualizaciones, setActualizaciones] = useState<ActualizacionRow[]>([]);
  const [cargando, setCargando] = useState<boolean>(true);
  const [error, setError] = useState<string>('');
  const [mostrarFormulario, setMostrarFormulario] = useState<boolean>(false);

  const usuarioGuardado = localStorage.getItem('usuario_phis');
  const usuario: UsuarioGuardado | null = usuarioGuardado ? JSON.parse(usuarioGuardado) : null;
  const puedePublicar = usuario?.rol === 'admin' || usuario?.rol === 'programador';

  const cargarActualizaciones = async () => {
    try {
      setCargando(true);
      const respuesta = await fetch('http://localhost:5000/api/actualizaciones');
      if (!respuesta.ok) throw new Error('No se pudieron cargar las actualizaciones.');
      const datos: ActualizacionRow[] = await respuesta.json();
      setActualizaciones(datos);
      setError('');
    } catch (err: any) {
      setError(err.message || 'Ocurrió un error al cargar las actualizaciones.');
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarActualizaciones();
  }, []);

  return (
    <div>
      <div className="pagina-header-flex">
        <div>
          <h1 className="pagina-titulo">Historial de actualizaciones</h1>
          <p className="pagina-subtitulo">Changelog completo de versiones de PHIS</p>
        </div>

        {puedePublicar && (
          <button className="btn-publicar" onClick={() => setMostrarFormulario(true)}>
            <Plus size={16} />
            Publicar
          </button>
        )}
      </div>

      {cargando && <p className="pagina-estado">Cargando actualizaciones...</p>}

      {!cargando && error && <p className="pagina-estado pagina-estado-error">{error}</p>}

      {!cargando && !error && actualizaciones.length === 0 && (
        <p className="pagina-estado">Todavía no hay actualizaciones publicadas.</p>
      )}

      {!cargando && !error && actualizaciones.length > 0 && (
        <div className="timeline-actualizaciones">
          {actualizaciones.map((item) => (
            <div key={item.id_actualizacion} className="actualizacion-item">
              <span className={`actualizacion-punto ${COLOR_POR_ESTADO[item.estado]}`} />
              <div className="actualizacion-card">
                <div className="actualizacion-header">
                  <span className="actualizacion-version">{item.version}</span>
                  <span className={`actualizacion-badge ${COLOR_POR_ESTADO[item.estado]}`}>
                    {item.estado}
                  </span>
                  <span className="actualizacion-fecha">{formatearFecha(item.fecha)}</span>
                </div>
                <p>{item.resumen}</p>
                {item.url_descarga && (
                  <a href={item.url_descarga} className="actualizacion-link" target="_blank" rel="noreferrer">
                    Descargar esta versión →
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {mostrarFormulario && (
        <FormularioPublicarActualizacion
          onCerrar={() => setMostrarFormulario(false)}
          onPublicado={() => {
            setMostrarFormulario(false);
            cargarActualizaciones();
          }}
        />
      )}
    </div>
  );
}

// ============================================================================
// Formulario para publicar una actualización nueva (modal simple)
// ============================================================================
function FormularioPublicarActualizacion({
  onCerrar,
  onPublicado,
}: {
  onCerrar: () => void;
  onPublicado: () => void;
}) {
  const [version, setVersion] = useState<string>('');
  const [fecha, setFecha] = useState<string>(() => new Date().toISOString().slice(0, 10)); // yyyy-mm-dd
  const [estado, setEstado] = useState<string>('Estable');
  const [resumen, setResumen] = useState<string>('');
  const [urlDescarga, setUrlDescarga] = useState<string>('');
  const [enviando, setEnviando] = useState<boolean>(false);
  const [error, setError] = useState<string>('');

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');

    if (!version.trim() || !fecha.trim() || !resumen.trim()) {
      setError('Versión, fecha y resumen son obligatorios.');
      return;
    }

    setEnviando(true);

    try {
      const token = localStorage.getItem('token_phis');

      const respuesta = await fetch('http://localhost:5000/api/actualizaciones', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ version, fecha, estado, resumen, urlDescarga: urlDescarga || null }),
      });

      const datos = await respuesta.json();

      if (!respuesta.ok) {
        throw new Error(datos.mensaje || 'No se pudo publicar la actualización.');
      }

      onPublicado();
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
          <h2>Publicar Actualización</h2>
          <button className="modal-cerrar" onClick={onCerrar}>
            <X size={20} />
          </button>
        </div>

        {error && <div className="alert-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="version">Versión</label>
            <input
              id="version"
              type="text"
              placeholder="Ej: v2.6.0"
              value={version}
              onChange={(e) => setVersion(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="fecha">Fecha</label>
            <input
              id="fecha"
              type="date"
              value={fecha}
              onChange={(e) => setFecha(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="estado">Estado</label>
            <select id="estado" value={estado} onChange={(e) => setEstado(e.target.value)}>
              <option value="Estable">Estable</option>
              <option value="Beta">Beta</option>
              <option value="Archivado">Archivado</option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="resumen">Resumen de cambios</label>
            <textarea
              id="resumen"
              rows={4}
              placeholder="Describe qué cambió en esta versión..."
              value={resumen}
              onChange={(e) => setResumen(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="urlDescarga">Link de descarga (opcional)</label>
            <input
              id="urlDescarga"
              type="text"
              placeholder="/downloads/phis-v2.6.0.exe"
              value={urlDescarga}
              onChange={(e) => setUrlDescarga(e.target.value)}
            />
          </div>

          <button type="submit" className="btn-submit" disabled={enviando}>
            {enviando ? 'Publicando...' : 'Publicar Actualización'}
          </button>
        </form>
      </div>
    </div>
  );
}