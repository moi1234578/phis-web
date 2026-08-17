// src/components/menu-de-usuario/paginas/Planes.tsx
import { useEffect, useState } from 'react';
import { Check } from 'lucide-react';
import './Planes.css';

// Estructura de un plan tal como lo devuelve GET /api/planes
interface PlanRow {
  id_plan: number;
  nombre: string;
  precio: string; // viene como string desde MySQL (decimal)
  periodo: string;
  descripcion: string | null;
  es_popular: number;
}

// Estructura del perfil (solo necesitamos el plan actual y el rol)
interface PerfilUsuario {
  plan_nombre: string | null;
}

// Características fijas por plan (no vienen de la base; podrías moverlas
// a una columna JSON en 'planes' más adelante si quieres editarlas también)
const CARACTERISTICAS_POR_PLAN: Record<string, string[]> = {
  Esencial: ['Control por voz', 'Gestos simples', 'Soporte por email', '1 dispositivo'],
  Profesional: [
    'Todo lo de Esencial',
    'Seguimiento ocular',
    'IA adaptativa',
    '3 dispositivos',
    'Soporte prioritario',
  ],
  Institución: ['Licencias ilimitadas', 'Integración con sistemas', 'Formación presencial', 'SLA garantizado'],
};

export default function Planes() {
  const [planes, setPlanes] = useState<PlanRow[]>([]);
  const [planActual, setPlanActual] = useState<string | null>(null);
  const [cargando, setCargando] = useState<boolean>(true);
  const [error, setError] = useState<string>('');
  const [cambiandoId, setCambiandoId] = useState<number | null>(null);
  const [mensaje, setMensaje] = useState<string>('');

  const cargarTodo = async () => {
    try {
      setCargando(true);
      const token = localStorage.getItem('token_phis');

      // Los planes son públicos; el perfil solo si hay sesión
      const promesas: Promise<Response>[] = [fetch('http://localhost:5000/api/planes')];
      if (token) {
        promesas.push(
          fetch('http://localhost:5000/api/usuarios/me', {
            headers: { Authorization: `Bearer ${token}` },
          })
        );
      }

      const respuestas = await Promise.all(promesas);

      if (!respuestas[0].ok) throw new Error('No se pudieron cargar los planes.');
      const datosPlanes: PlanRow[] = await respuestas[0].json();
      setPlanes(datosPlanes);

      if (token && respuestas[1]?.ok) {
        const perfil: PerfilUsuario = await respuestas[1].json();
        setPlanActual(perfil.plan_nombre);
      }

      setError('');
    } catch (err: any) {
      setError(err.message || 'Ocurrió un error al cargar los planes.');
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarTodo();
  }, []);

  const handleCambiarPlan = async (idPlan: number, nombrePlan: string) => {
    const token = localStorage.getItem('token_phis');

    if (!token) {
      setMensaje('Inicia sesión para cambiar de plan.');
      return;
    }

    setCambiandoId(idPlan);
    setMensaje('');

    try {
      const respuesta = await fetch('http://localhost:5000/api/usuarios/me/plan', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ idPlan }),
      });

      const datos = await respuesta.json();

      if (!respuesta.ok) {
        throw new Error(datos.mensaje || 'No se pudo cambiar de plan.');
      }

      setPlanActual(nombrePlan);
      setMensaje(`Tu plan ahora es ${nombrePlan}.`);
    } catch (err: any) {
      setMensaje(err.message);
    } finally {
      setCambiandoId(null);
    }
  };

  return (
    <div>
      <h1 className="pagina-titulo">Planes de suscripción</h1>
      <p className="pagina-subtitulo">30 días gratis en todos los planes. Sin tarjeta de crédito.</p>

      {cargando && <p className="pagina-estado">Cargando planes...</p>}

      {!cargando && error && <p className="pagina-estado pagina-estado-error">{error}</p>}

      {mensaje && <div className="planes-mensaje">{mensaje}</div>}

      {!cargando && !error && planes.length > 0 && (
        <div className="planes-grid">
          {planes.map((plan) => {
            const esActual = planActual === plan.nombre;
            const caracteristicas = CARACTERISTICAS_POR_PLAN[plan.nombre] || [];
            const esCustom = Number(plan.precio) === 0 && plan.periodo === 'Custom';

            return (
              <div key={plan.id_plan} className={`plan-card ${plan.es_popular ? 'popular' : ''}`}>
                {plan.es_popular === 1 && <span className="plan-popular-badge">MÁS POPULAR</span>}
                {esActual && <span className="plan-actual-badge">TU PLAN ACTUAL</span>}

                <span className="plan-nombre">{plan.nombre}</span>
                <div className="plan-precio">
                  <h2>{esCustom ? 'Custom' : `$${Number(plan.precio).toFixed(0)}`}</h2>
                  {!esCustom && <span>{plan.periodo}</span>}
                </div>
                <p className="plan-descripcion">{plan.descripcion}</p>

                <ul className="plan-caracteristicas">
                  {caracteristicas.map((item, i) => (
                    <li key={i}>
                      <Check size={14} />
                      {item}
                    </li>
                  ))}
                </ul>

                {esCustom ? (
                  <button className="btn-outline">Contactar ventas</button>
                ) : esActual ? (
                  <button className="btn-outline" disabled>
                    Plan actual
                  </button>
                ) : (
                  <button
                    className={plan.es_popular ? 'btn-primary' : 'btn-outline'}
                    onClick={() => handleCambiarPlan(plan.id_plan, plan.nombre)}
                    disabled={cambiandoId === plan.id_plan}
                  >
                    {cambiandoId === plan.id_plan ? 'Cambiando...' : 'Cambiar a este plan'}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}