// src/components/menu-de-usuario/paginas/Noticias.tsx
import { useEffect, useState } from 'react';
import { Plus, X } from 'lucide-react';
import './Noticias.css';

// --- Tipos ---

// Estructura de una noticia tal como la devuelve el backend (GET /api/noticias)
interface NoticiaRow {
  id_noticia: number;
  titulo: string;
  categoria: string;
  resumen: string;
  contenido: string;
  autor: string;
  fecha_publicacion: string;
}

// Estructura del usuario guardado en localStorage tras el login
interface UsuarioGuardado {
  id: number;
  nombre: string;
  correo: string;
  rol: 'usuario' | 'programador' | 'admin';
}

// Formatea "2026-08-13T06:35:46.000Z" a algo legible como "13 ago 2026"
function formatearFecha(fechaISO: string): string {
  const fecha = new Date(fechaISO);
  return fecha.toLocaleDateString('es-ES', { day: 'numeric', month: 'short', year: 'numeric' });
}

export default function Noticias() {
  const [noticias, setNoticias] = useState<NoticiaRow[]>([]);
  const [cargando, setCargando] = useState<boolean>(true);
  const [error, setError] = useState<string>('');
  const [mostrarFormulario, setMostrarFormulario] = useState<boolean>(false);

  // Leemos el usuario logueado para saber si mostramos el botón "Publicar"
  const usuarioGuardado = localStorage.getItem('usuario_phis');
  const usuario: UsuarioGuardado | null = usuarioGuardado ? JSON.parse(usuarioGuardado) : null;
  const puedePublicar = usuario?.rol === 'admin' || usuario?.rol === 'programador';

  const cargarNoticias = async () => {
    try {
      setCargando(true);
      const respuesta = await fetch('http://localhost:5000/api/noticias');
      if (!respuesta.ok) throw new Error('No se pudieron cargar las noticias.');
      const datos: NoticiaRow[] = await respuesta.json();
      setNoticias(datos);
      setError('');
    } catch (err: any) {
      setError(err.message || 'Ocurrió un error al cargar las noticias.');
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarNoticias();
  }, []);

  return (
    <div>
      <div className="pagina-header-flex">
        <div>
          <h1 className="pagina-titulo">Noticias PHIS</h1>
          <p className="pagina-subtitulo">Lo último del equipo y la comunidad</p>
        </div>

        {puedePublicar && (
          <button className="btn-publicar" onClick={() => setMostrarFormulario(true)}>
            <Plus size={16} />
            Publicar
          </button>
        )}
      </div>

      {cargando && <p className="pagina-estado">Cargando noticias...</p>}

      {!cargando && error && <p className="pagina-estado pagina-estado-error">{error}</p>}

      {!cargando && !error && noticias.length === 0 && (
        <p className="pagina-estado">Todavía no hay noticias publicadas.</p>
      )}

      {!cargando && !error && noticias.length > 0 && (
        <div className="noticias-lista">
          {noticias.map((item) => (
            <article key={item.id_noticia} className="noticia-card">
              <div className="noticia-meta">
                <span className="noticia-categoria">{item.categoria}</span>
                <span className="noticia-fecha">{formatearFecha(item.fecha_publicacion)} · {item.autor}</span>
              </div>
              <h3>{item.titulo}</h3>
              <p>{item.resumen}</p>
              <button className="noticia-leer-mas">Leer artículo completo →</button>
            </article>
          ))}
        </div>
      )}

      {mostrarFormulario && (
        <FormularioPublicarNoticia
          onCerrar={() => setMostrarFormulario(false)}
          onPublicado={() => {
            setMostrarFormulario(false);
            cargarNoticias();
          }}
        />
      )}
    </div>
  );
}

// ============================================================================
// Formulario para publicar una noticia nueva (modal simple)
// ============================================================================
function FormularioPublicarNoticia({
  onCerrar,
  onPublicado,
}: {
  onCerrar: () => void;
  onPublicado: () => void;
}) {
  const [titulo, setTitulo] = useState<string>('');
  const [categoria, setCategoria] = useState<string>('General');
  const [resumen, setResumen] = useState<string>('');
  const [contenido, setContenido] = useState<string>('');
  const [autor, setAutor] = useState<string>('Equipo PHIS');
  const [enviando, setEnviando] = useState<boolean>(false);
  const [error, setError] = useState<string>('');

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');

    if (!titulo.trim() || !resumen.trim() || !contenido.trim()) {
      setError('Título, resumen y contenido son obligatorios.');
      return;
    }

    setEnviando(true);

    try {
      const token = localStorage.getItem('token_phis');

      const respuesta = await fetch('http://localhost:5000/api/noticias', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ titulo, categoria, resumen, contenido, autor }),
      });

      const datos = await respuesta.json();

      if (!respuesta.ok) {
        throw new Error(datos.mensaje || 'No se pudo publicar la noticia.');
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
          <h2>Publicar Noticia</h2>
          <button className="modal-cerrar" onClick={onCerrar}>
            <X size={20} />
          </button>
        </div>

        {error && <div className="alert-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="titulo">Título</label>
            <input
              id="titulo"
              type="text"
              placeholder="Ej: PHIS recibe premio de innovación"
              value={titulo}
              onChange={(e) => setTitulo(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="categoria">Categoría</label>
            <select id="categoria" value={categoria} onChange={(e) => setCategoria(e.target.value)}>
              <option value="General">General</option>
              <option value="Empresa">Empresa</option>
              <option value="Comunidad">Comunidad</option>
              <option value="Tecnología">Tecnología</option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="resumen">Resumen (aparece en la lista)</label>
            <textarea
              id="resumen"
              rows={2}
              placeholder="Resumen breve de la noticia..."
              value={resumen}
              onChange={(e) => setResumen(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="contenido">Contenido completo</label>
            <textarea
              id="contenido"
              rows={6}
              placeholder="Texto completo del artículo..."
              value={contenido}
              onChange={(e) => setContenido(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="autor">Autor</label>
            <input
              id="autor"
              type="text"
              placeholder="Equipo PHIS"
              value={autor}
              onChange={(e) => setAutor(e.target.value)}
            />
          </div>

          <button type="submit" className="btn-submit" disabled={enviando}>
            {enviando ? 'Publicando...' : 'Publicar Noticia'}
          </button>
        </form>
      </div>
    </div>
  );
}