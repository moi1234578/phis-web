// src/components/menu-de-usuario/paginas/Novedades.tsx
import { useEffect, useState } from 'react';
import { Sparkles, Wrench, Shield, Globe, Plus, X } from 'lucide-react';
import './Novedades.css';

// --- Tipos ---

// Estructura de una novedad tal como la devuelve el backend (GET /api/novedades)
interface NovedadRow {
  id_novedad: number;
  categoria: 'Lanzamiento' | 'Mejora' | 'Seguridad' | 'Característica';
  titulo: string;
  fecha: string;
  descripcion: string;
  destacado: number; // 0 o 1, así viene de MySQL
  etiquetas: string | null;
}

// Estructura del usuario guardado en localStorage tras el login
interface UsuarioGuardado {
  id: number;
  nombre: string;
  correo: string;
  rol: 'usuario' | 'programador' | 'admin';
}

// Ícono y color según la categoría que venga de la base de datos
const ESTILO_POR_CATEGORIA: Record<string, { icon: any; color: string }> = {
  Lanzamiento: { icon: Sparkles, color: 'icon-naranja' },
  Mejora: { icon: Wrench, color: 'icon-rosa' },
  Seguridad: { icon: Shield, color: 'icon-indigo' },
  Característica: { icon: Globe, color: 'icon-azul' },
};

export default function Novedades() {
  const [novedades, setNovedades] = useState<NovedadRow[]>([]);
  const [cargando, setCargando] = useState<boolean>(true);
  const [error, setError] = useState<string>('');
  const [mostrarFormulario, setMostrarFormulario] = useState<boolean>(false);

  // Leemos el usuario logueado para saber si mostramos el botón "Publicar"
  const usuarioGuardado = localStorage.getItem('usuario_phis');
  const usuario: UsuarioGuardado | null = usuarioGuardado ? JSON.parse(usuarioGuardado) : null;
  const esAdmin = usuario?.rol === 'admin';

  // Función reutilizable para traer las novedades (la usamos al cargar y tras publicar una nueva)
  const cargarNovedades = async () => {
    try {
      setCargando(true);
      const respuesta = await fetch('http://localhost:5000/api/novedades');
      if (!respuesta.ok) throw new Error('No se pudieron cargar las novedades.');
      const datos: NovedadRow[] = await respuesta.json();
      setNovedades(datos);
      setError('');
    } catch (err: any) {
      setError(err.message || 'Ocurrió un error al cargar las novedades.');
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarNovedades();
  }, []);

  return (
    <div>
      <div className="pagina-header-flex">
        <div>
          <h1 className="pagina-titulo">Novedades PHIS</h1>
          <p className="pagina-subtitulo">Las últimas funciones añadidas a la plataforma</p>
        </div>

        {/* Solo el admin puede publicar novedades */}
        {esAdmin && (
          <button className="btn-publicar" onClick={() => setMostrarFormulario(true)}>
            <Plus size={16} />
            Publicar
          </button>
        )}
      </div>

      {cargando && <p className="pagina-estado">Cargando novedades...</p>}

      {!cargando && error && <p className="pagina-estado pagina-estado-error">{error}</p>}

      {!cargando && !error && novedades.length === 0 && (
        <p className="pagina-estado">Todavía no hay novedades publicadas.</p>
      )}

      {!cargando && !error && novedades.length > 0 && (
        <div className="novedades-grid">
          {novedades.map((item) => {
            const estilo = ESTILO_POR_CATEGORIA[item.categoria] || ESTILO_POR_CATEGORIA.Característica;
            const Icon = estilo.icon;
            return (
              <div key={item.id_novedad} className="novedad-card">
                <div className={`novedad-icono ${estilo.color}`}>
                  <Icon size={20} />
                </div>
                {item.destacado === 1 && <span className="novedad-destacado">Destacado</span>}
                <h3>{item.titulo}</h3>
                <p>{item.descripcion}</p>
                <span className="novedad-fecha">{item.fecha}</span>
              </div>
            );
          })}
        </div>
      )}

      {mostrarFormulario && (
        <FormularioPublicarNovedad
          onCerrar={() => setMostrarFormulario(false)}
          onPublicado={() => {
            setMostrarFormulario(false);
            cargarNovedades();
          }}
        />
      )}
    </div>
  );
}

// ============================================================================
// Formulario para publicar una novedad nueva (modal simple)
// ============================================================================
function FormularioPublicarNovedad({
  onCerrar,
  onPublicado,
}: {
  onCerrar: () => void;
  onPublicado: () => void;
}) {
  const [categoria, setCategoria] = useState<string>('Lanzamiento');
  const [titulo, setTitulo] = useState<string>('');
  const [fecha, setFecha] = useState<string>('');
  const [descripcion, setDescripcion] = useState<string>('');
  const [destacado, setDestacado] = useState<boolean>(false);
  const [etiquetas, setEtiquetas] = useState<string>('');
  const [enviando, setEnviando] = useState<boolean>(false);
  const [error, setError] = useState<string>('');

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');

    if (!titulo.trim() || !fecha.trim() || !descripcion.trim()) {
      setError('Título, fecha y descripción son obligatorios.');
      return;
    }

    setEnviando(true);

    try {
      const token = localStorage.getItem('token_phis');

      const respuesta = await fetch('http://localhost:5000/api/novedades', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ categoria, titulo, fecha, descripcion, destacado, etiquetas }),
      });

      const datos = await respuesta.json();

      if (!respuesta.ok) {
        throw new Error(datos.mensaje || 'No se pudo publicar la novedad.');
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
          <h2>Publicar Novedad</h2>
          <button className="modal-cerrar" onClick={onCerrar}>
            <X size={20} />
          </button>
        </div>

        {error && <div className="alert-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="categoria">Categoría</label>
            <select id="categoria" value={categoria} onChange={(e) => setCategoria(e.target.value)}>
              <option value="Lanzamiento">Lanzamiento</option>
              <option value="Mejora">Mejora</option>
              <option value="Seguridad">Seguridad</option>
              <option value="Característica">Característica</option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="titulo">Título</label>
            <input
              id="titulo"
              type="text"
              placeholder="Ej: ¡Llegó PHIS v3.0!"
              value={titulo}
              onChange={(e) => setTitulo(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="fecha">Fecha (texto libre, ej: 13 de Agosto, 2026)</label>
            <input
              id="fecha"
              type="text"
              placeholder="13 de Agosto, 2026"
              value={fecha}
              onChange={(e) => setFecha(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="descripcion">Descripción</label>
            <textarea
              id="descripcion"
              rows={4}
              placeholder="Describe la novedad..."
              value={descripcion}
              onChange={(e) => setDescripcion(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="etiquetas">Etiquetas (separadas por coma, opcional)</label>
            <input
              id="etiquetas"
              type="text"
              placeholder="Performance,v3.0,Destacado"
              value={etiquetas}
              onChange={(e) => setEtiquetas(e.target.value)}
            />
          </div>

          <label className="form-checkbox">
            <input type="checkbox" checked={destacado} onChange={(e) => setDestacado(e.target.checked)} />
            Marcar como destacado
          </label>

          <button type="submit" className="btn-submit" disabled={enviando}>
            {enviando ? 'Publicando...' : 'Publicar Novedad'}
          </button>
        </form>
      </div>
    </div>
  );
}