// src/components/menu-de-usuario/paginas/Estadisticas.tsx
import { useEffect, useState } from 'react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
} from 'recharts';
import { Mic, Eye, Hand } from 'lucide-react';
import './Estadisticas.css';

// Estructura de una fila tal como la devuelve GET /api/estadisticas/me
interface EstadisticaRow {
  id_estadistica: number;
  comandos_voz: number;
  horas_seguimiento_ocular: string; // decimal, viene como string desde MySQL
  gestos_ejecutados: number;
  fecha_registro: string;
}

const COLORES_DONA = ['#2563eb', '#38bdf8'];

// Formatea "2026-08-12" a "12 ago" (corto, para el eje X de las gráficas)
function formatearFechaCorta(fechaISO: string): string {
  const fecha = new Date(fechaISO);
  return fecha.toLocaleDateString('es-ES', { day: 'numeric', month: 'short' });
}

export default function Estadisticas() {
  const [registros, setRegistros] = useState<EstadisticaRow[]>([]);
  const [cargando, setCargando] = useState<boolean>(true);
  const [error, setError] = useState<string>('');

  const cargarEstadisticas = async () => {
    try {
      setCargando(true);
      const token = localStorage.getItem('token_phis');

      if (!token) {
        setError('Inicia sesión para ver tus estadísticas.');
        setCargando(false);
        return;
      }

      const respuesta = await fetch('http://localhost:5000/api/estadisticas/me', {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!respuesta.ok) throw new Error('No se pudieron cargar tus estadísticas.');

      const datos: EstadisticaRow[] = await respuesta.json();
      // El backend las trae más recientes primero; para las gráficas las queremos en orden cronológico
      setRegistros([...datos].reverse());
      setError('');
    } catch (err: any) {
      setError(err.message || 'Ocurrió un error al cargar tus estadísticas.');
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarEstadisticas();
  }, []);

  if (cargando) return <p className="pagina-estado">Cargando estadísticas...</p>;

  if (error) return <p className="pagina-estado pagina-estado-error">{error}</p>;

  if (registros.length === 0) {
    return (
      <div>
        <h1 className="pagina-titulo">Estadísticas</h1>
        <p className="pagina-subtitulo">Actividad y rendimiento de tu cuenta</p>
        <p className="pagina-estado">Todavía no tienes actividad registrada.</p>
      </div>
    );
  }

  // El registro más reciente es el último del arreglo (ya lo invertimos arriba)
  const ultimo = registros[registros.length - 1];

  // Datos para el gráfico de línea: comandos de voz a lo largo del tiempo
  const datosLinea = registros.map((r) => ({
    fecha: formatearFechaCorta(r.fecha_registro),
    comandos: r.comandos_voz,
  }));

  // Datos para la dona: comandos de voz vs gestos ejecutados del registro más reciente
  const datosDona = [
    { name: 'Comandos de voz', value: ultimo.comandos_voz },
    { name: 'Gestos ejecutados', value: ultimo.gestos_ejecutados },
  ];

  return (
    <div>
      <h1 className="pagina-titulo">Estadísticas</h1>
      <p className="pagina-subtitulo">Actividad y rendimiento de tu cuenta</p>

      {/* Tarjetas de resumen con el registro más reciente */}
      <div className="stats-cards">
        <div className="stats-card">
          <div className="stats-card-icono">
            <Mic size={18} />
          </div>
          <div>
            <span className="stats-card-valor">{ultimo.comandos_voz.toLocaleString()}</span>
            <span className="stats-card-label">Comandos de voz</span>
          </div>
        </div>

        <div className="stats-card">
          <div className="stats-card-icono">
            <Eye size={18} />
          </div>
          <div>
            <span className="stats-card-valor">{Number(ultimo.horas_seguimiento_ocular).toFixed(1)}h</span>
            <span className="stats-card-label">Seguimiento ocular</span>
          </div>
        </div>

        <div className="stats-card">
          <div className="stats-card-icono">
            <Hand size={18} />
          </div>
          <div>
            <span className="stats-card-valor">{ultimo.gestos_ejecutados.toLocaleString()}</span>
            <span className="stats-card-label">Gestos ejecutados</span>
          </div>
        </div>
      </div>

      {/* Gráficas */}
      <div className="stats-graficas">
        <div className="stats-grafica-card">
          <h3>Comandos de voz por fecha</h3>
          <ResponsiveContainer width="100%" height={260}>
            <LineChart data={datosLinea}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis dataKey="fecha" stroke="#94a3b8" fontSize={12} />
              <YAxis stroke="#94a3b8" fontSize={12} />
              <Tooltip
                contentStyle={{ backgroundColor: '#081023', border: '1px solid #1e293b', borderRadius: 8 }}
                labelStyle={{ color: '#f8fafc' }}
              />
              <Line type="monotone" dataKey="comandos" stroke="#2563eb" strokeWidth={2} dot={{ r: 4 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="stats-grafica-card">
          <h3>Comandos vs. gestos (último registro)</h3>
          <ResponsiveContainer width="100%" height={260}>
            <PieChart>
              <Pie
                data={datosDona}
                dataKey="value"
                nameKey="name"
                innerRadius={60}
                outerRadius={90}
                paddingAngle={4}
              >
                {datosDona.map((_, i) => (
                  <Cell key={i} fill={COLORES_DONA[i % COLORES_DONA.length]} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{ backgroundColor: '#081023', border: '1px solid #1e293b', borderRadius: 8 }}
              />
              <Legend
                verticalAlign="bottom"
                formatter={(value) => <span style={{ color: '#94a3b8', fontSize: 12 }}>{value}</span>}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}