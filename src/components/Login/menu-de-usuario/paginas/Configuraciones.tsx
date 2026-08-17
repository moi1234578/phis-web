// src/components/menu-de-usuario/paginas/Configuraciones.tsx
import { useEffect, useState } from 'react';
import './Configuraciones.css';

// Estructura tal como la devuelve GET /api/configuracion/me
interface ConfiguracionRow {
  sensibilidad_ocular: number;
  idioma_voz: string;
  modo_oscuro: number;
  gestos_activos: number;
  control_voz_activo: number;
}

// Interruptor on/off reutilizable
function Toggle({ activo, onChange }: { activo: boolean; onChange: (valor: boolean) => void }) {
  return (
    <button
      type="button"
      className={`toggle ${activo ? 'toggle-on' : ''}`}
      onClick={() => onChange(!activo)}
      role="switch"
      aria-checked={activo}
    >
      <span className="toggle-bola" />
    </button>
  );
}

export default function Configuraciones() {
  const [config, setConfig] = useState<ConfiguracionRow | null>(null);
  const [cargando, setCargando] = useState<boolean>(true);
  const [error, setError] = useState<string>('');
  const [guardando, setGuardando] = useState<boolean>(false);
  const [mensaje, setMensaje] = useState<string>('');

  const cargarConfiguracion = async () => {
    try {
      setCargando(true);
      const token = localStorage.getItem('token_phis');

      if (!token) {
        setError('Inicia sesión para ver tu configuración.');
        setCargando(false);
        return;
      }

      const respuesta = await fetch('http://localhost:5000/api/configuracion/me', {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!respuesta.ok) throw new Error('No se pudo cargar tu configuración.');

      const datos: ConfiguracionRow = await respuesta.json();
      setConfig(datos);
      setError('');
    } catch (err: any) {
      setError(err.message || 'Ocurrió un error al cargar tu configuración.');
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarConfiguracion();
  }, []);

  const guardar = async (configActualizada: ConfiguracionRow) => {
    setConfig(configActualizada); // actualizamos la UI al instante (optimista)
    setGuardando(true);
    setMensaje('');

    try {
      const token = localStorage.getItem('token_phis');

      const respuesta = await fetch('http://localhost:5000/api/configuracion/me', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          sensibilidadOcular: configActualizada.sensibilidad_ocular,
          idiomaVoz: configActualizada.idioma_voz,
          modoOscuro: configActualizada.modo_oscuro,
          gestosActivos: configActualizada.gestos_activos,
          controlVozActivo: configActualizada.control_voz_activo,
        }),
      });

      if (!respuesta.ok) throw new Error('No se pudo guardar el cambio.');

      setMensaje('Guardado');
      setTimeout(() => setMensaje(''), 1500);
    } catch (err: any) {
      setMensaje('Error al guardar');
    } finally {
      setGuardando(false);
    }
  };

  if (cargando) return <p className="pagina-estado">Cargando configuración...</p>;

  if (error || !config) {
    return <p className="pagina-estado pagina-estado-error">{error || 'No se encontró tu configuración.'}</p>;
  }

  return (
    <div>
      <div className="pagina-header-flex">
        <div>
          <h1 className="pagina-titulo">Configuraciones</h1>
          <p className="pagina-subtitulo">Personaliza tu experiencia en PHIS</p>
        </div>
        {mensaje && <span className="config-mensaje-guardado">{mensaje}</span>}
      </div>

      {/* --- Control por voz y gestos --- */}
      <div className="config-seccion">
        <span className="config-seccion-titulo">CONTROL Y APARIENCIA</span>

        <div className="config-item">
          <div>
            <p className="config-item-nombre">Control por voz</p>
            <p className="config-item-desc">Activa el reconocimiento de comandos de voz</p>
          </div>
          <Toggle
            activo={config.control_voz_activo === 1}
            onChange={(valor) => guardar({ ...config, control_voz_activo: valor ? 1 : 0 })}
          />
        </div>

        <div className="config-item">
          <div>
            <p className="config-item-nombre">Gestos</p>
            <p className="config-item-desc">Activa el reconocimiento de gestos mínimos</p>
          </div>
          <Toggle
            activo={config.gestos_activos === 1}
            onChange={(valor) => guardar({ ...config, gestos_activos: valor ? 1 : 0 })}
          />
        </div>

        <div className="config-item">
          <div>
            <p className="config-item-nombre">Modo oscuro</p>
            <p className="config-item-desc">Interfaz con colores oscuros para reducir fatiga visual</p>
          </div>
          <Toggle
            activo={config.modo_oscuro === 1}
            onChange={(valor) => guardar({ ...config, modo_oscuro: valor ? 1 : 0 })}
          />
        </div>
      </div>

      {guardando && <p className="config-guardando">Guardando...</p>}
    </div>
  );
}