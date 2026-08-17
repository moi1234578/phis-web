// src/components/menu-de-usuario/paginas/DemoGratis.tsx
import { useEffect, useState } from 'react';
import { Monitor, Apple, Terminal, Download, Plus, X, ShieldCheck, MicOff, Zap, RefreshCw, MessageCircle, BadgeCheck } from 'lucide-react';
import './DemoGratis.css';

// --- Tipos ---

// Estructura de una descarga tal como la devuelve el backend (GET /api/descargas-demo)
interface DescargaDemoRow {
  id_descarga: number;
  sistema_operativo: 'Windows' | 'macOS' | 'Linux';
  version: string;
  tamano_mb: string; // viene como string desde MySQL (decimal)
  url_archivo: string;
  nombre_archivo_visible: string | null;
}

// Estructura del usuario guardado en localStorage tras el login
interface UsuarioGuardado {
  id: number;
  nombre: string;
  correo: string;
  rol: 'usuario' | 'programador' | 'admin';
}

const ICONO_POR_SO: Record<string, any> = {
  Windows: Monitor,
  macOS: Apple,
  Linux: Terminal,
};

const INCLUYE_DEMO = [
  { icon: Zap, texto: 'Control por voz completo — 30 días' },
  { icon: BadgeCheck, texto: 'Seguimiento ocular — modo básico' },
  { icon: MicOff, texto: 'Gestos mínimos — 5 comandos' },
  { icon: MessageCircle, texto: 'Soporte por chat durante la prueba' },
  { icon: RefreshCw, texto: 'Actualizaciones automáticas' },
  { icon: ShieldCheck, texto: 'Sin publicidad ni telemetría' },
];

export default function DemoGratis() {
  const [descargas, setDescargas] = useState<DescargaDemoRow[]>([]);
  const [cargando, setCargando] = useState<boolean>(true);
  const [error, setError] = useState<string>('');
  const [mostrarFormulario, setMostrarFormulario] = useState<boolean>(false);

  const usuarioGuardado = localStorage.getItem('usuario_phis');
  const usuario: UsuarioGuardado | null = usuarioGuardado ? JSON.parse(usuarioGuardado) : null;
  const puedePublicar = usuario?.rol === 'admin' || usuario?.rol === 'programador';

  const cargarDescargas = async () => {
    try {
      setCargando(true);
      const respuesta = await fetch('http://localhost:5000/api/descargas-demo');
      if (!respuesta.ok) throw new Error('No se pudieron cargar los enlaces de descarga.');
      const datos: DescargaDemoRow[] = await respuesta.json();
      setDescargas(datos);
      setError('');
    } catch (err: any) {
      setError(err.message || 'Ocurrió un error al cargar la demo.');
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarDescargas();
  }, []);

  return (
    <div>
      <div className="pagina-header-flex">
        <div>
          <h1 className="pagina-titulo">Descarga la demo gratuita</h1>
          <p className="pagina-subtitulo">Sin registro. Sin tarjeta. Solo descarga y empieza en minutos.</p>
        </div>

        {puedePublicar && (
          <button className="btn-publicar" onClick={() => setMostrarFormulario(true)}>
            <Plus size={16} />
            Publicar / Actualizar
          </button>
        )}
      </div>

      {/* Caja fija con lo que incluye la demo (no depende de la base de datos) */}
      <div className="demo-incluye-box">
        <p className="demo-incluye-titulo">✅ La demo incluye — sin límite de tiempo en estas funciones:</p>
        <div className="demo-incluye-grid">
          {INCLUYE_DEMO.map((item, i) => {
            const Icon = item.icon;
            return (
              <div key={i} className="demo-incluye-item">
                <Icon size={16} />
                <span>{item.texto}</span>
              </div>
            );
          })}
        </div>
      </div>

      <h3 className="demo-seleccion-titulo">SELECCIONA TU SISTEMA OPERATIVO</h3>

      {cargando && <p className="pagina-estado">Cargando enlaces de descarga...</p>}

      {!cargando && error && <p className="pagina-estado pagina-estado-error">{error}</p>}

      {!cargando && !error && descargas.length === 0 && (
        <p className="pagina-estado">Todavía no hay ningún instalador publicado.</p>
      )}

      {!cargando && !error && descargas.length > 0 && (
        <div className="demo-lista-so">
          {descargas.map((item) => {
            const Icon = ICONO_POR_SO[item.sistema_operativo] || Monitor;
            return (
              <div key={item.id_descarga} className="demo-so-card">
                <div className="demo-so-info">
                  <div className="demo-so-icono">
                    <Icon size={22} />
                  </div>
                  <div>
                    <span className="demo-so-nombre">{item.sistema_operativo}</span>
                    <span className="demo-so-detalle">
                      {item.tamano_mb} MB · {item.nombre_archivo_visible || 'Archivo'} · {item.version}
                    </span>
                  </div>
                </div>
                <a href={item.url_archivo} className="demo-so-boton" target="_blank" rel="noreferrer">
                  <Download size={16} />
                  Descargar
                </a>
              </div>
            );
          })}
        </div>
      )}

      {mostrarFormulario && (
        <FormularioPublicarDemo
          onCerrar={() => setMostrarFormulario(false)}
          onPublicado={() => {
            setMostrarFormulario(false);
            cargarDescargas();
          }}
        />
      )}
    </div>
  );
}

// ============================================================================
// Formulario para publicar/actualizar el instalador de un sistema operativo
// ============================================================================
function FormularioPublicarDemo({
  onCerrar,
  onPublicado,
}: {
  onCerrar: () => void;
  onPublicado: () => void;
}) {
  const [sistemaOperativo, setSistemaOperativo] = useState<string>('Windows');
  const [version, setVersion] = useState<string>('');
  const [tamanoMb, setTamanoMb] = useState<string>('');
  const [urlArchivo, setUrlArchivo] = useState<string>('');
  const [nombreArchivoVisible, setNombreArchivoVisible] = useState<string>('');
  const [enviando, setEnviando] = useState<boolean>(false);
  const [error, setError] = useState<string>('');

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');

    if (!version.trim() || !tamanoMb.trim() || !urlArchivo.trim()) {
      setError('Versión, tamaño y URL del archivo son obligatorios.');
      return;
    }

    setEnviando(true);

    try {
      const token = localStorage.getItem('token_phis');

      const respuesta = await fetch('http://localhost:5000/api/descargas-demo', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          sistemaOperativo,
          version,
          tamanoMb: Number(tamanoMb),
          urlArchivo,
          nombreArchivoVisible: nombreArchivoVisible || null,
        }),
      });

      const datos = await respuesta.json();

      if (!respuesta.ok) {
        throw new Error(datos.mensaje || 'No se pudo publicar la demo.');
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
          <h2>Publicar / Actualizar Demo</h2>
          <button className="modal-cerrar" onClick={onCerrar}>
            <X size={20} />
          </button>
        </div>

        <p className="demo-form-nota">
          Sube el instalador a donde lo tengas hospedado (GitHub Releases, tu servidor, etc.)
          y pega aquí el link directo de descarga.
        </p>

        {error && <div className="alert-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="sistemaOperativo">Sistema operativo</label>
            <select
              id="sistemaOperativo"
              value={sistemaOperativo}
              onChange={(e) => setSistemaOperativo(e.target.value)}
            >
              <option value="Windows">Windows</option>
              <option value="macOS">macOS</option>
              <option value="Linux">Linux</option>
            </select>
          </div>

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
            <label htmlFor="tamanoMb">Tamaño del archivo (MB)</label>
            <input
              id="tamanoMb"
              type="number"
              step="0.1"
              placeholder="124.0"
              value={tamanoMb}
              onChange={(e) => setTamanoMb(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="urlArchivo">URL de descarga</label>
            <input
              id="urlArchivo"
              type="text"
              placeholder="https://.../phis-demo-windows.exe"
              value={urlArchivo}
              onChange={(e) => setUrlArchivo(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="nombreArchivoVisible">Tipo de archivo (texto visible)</label>
            <input
              id="nombreArchivoVisible"
              type="text"
              placeholder="Archivo .exe"
              value={nombreArchivoVisible}
              onChange={(e) => setNombreArchivoVisible(e.target.value)}
            />
          </div>

          <button type="submit" className="btn-submit" disabled={enviando}>
            {enviando ? 'Publicando...' : 'Publicar Demo'}
          </button>
        </form>
      </div>
    </div>
  );
}