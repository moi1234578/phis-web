// src/App.tsx

// 1. IMPORTACIONES
import { useState } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Login from "./components/Login/Login";
import Register from "./components/Login/register/Register";
import Layout from "./components/Login/menu-de-usuario/Layout";
import Novedades from "./components/Login/menu-de-usuario/paginas/Novedades";
import Noticias from "./components/Login/menu-de-usuario/paginas/Noticias";
import Actualizaciones from "./components/Login/menu-de-usuario/paginas/Actualizaciones";
import DemoGratis from "./components/Login/menu-de-usuario/paginas/DemoGratis";
import MiCuenta from "./components/Login/menu-de-usuario/paginas/MiCuenta";
import Planes from "./components/Login/menu-de-usuario/paginas/Planes";
import Configuraciones from "./components/Login/menu-de-usuario/paginas/Configuraciones";
import Estadisticas from "./components/Login/menu-de-usuario/paginas/Estadisticas";
import QueEsPhis from "./components/Login/menu-de-usuario/paginas/QueEsPhis";
// ESTRUCTURAS DE DATOS ESTÁTICAS (MOCK DATA)
const FEATURES = [
  { icon: '🎙️', title: 'Control por Voz', description: 'Navega tu sistema operativo completo con comandos de voz naturales. Sin teclado, sin mouse.' },
  { icon: '👁️', title: 'Seguimiento Ocular', description: 'Usa tu mirada para mover el cursor y seleccionar elementos con precisión milimétrica.' },
  { icon: '🤌', title: 'Gestos Mínimos', description: 'Diseñado para captar movimientos sutiles — un parpadeo, un giro de cabeza, una respiración.' },
  { icon: '🧠', title: 'IA Adaptativa', description: 'Aprende tus hábitos y anticipa tus intenciones para reducir el esfuerzo cognitivo.' },
  { icon: '💻', title: 'Control Total del SO', description: 'Abre apps, navega por internet, escribe textos, gestiona archivos — todo desde PHIS.' },
  { icon: '🔒', title: 'Privacidad Primero', description: 'Procesamiento local. Tus datos, tu voz y tu imagen nunca salen de tu dispositivo.'}
];

const STEPS = [
  { number: '01', title: 'Instala PHIS', description: 'Compatible con Windows. Instalación en menos de 3 minutos.' },
  { number: '02', title: 'Configura tu perfil', description: 'El asistente de configuración adapta PHIS a tus capacidades y preferencias únicas.' },
  { number: '03', title: 'Toma el control', description: 'Tu sistema operativo completo, ahora completamente accesible para ti.' }
];

const PRICING = [
  {
    name: 'Esencial',
    price: '$9',
    period: '/mes',
    description: 'Para empezar con la accesibilidad básica',
    features: ['Control por voz', 'Gestos simples', 'Soporte por email', '1 dispositivo'],
    buttonText: 'Empezar gratis 30 días',
    popular: false
  },
  {
    name: 'Profesional',
    price: '$24',
    period: '/mes',
    description: 'La experiencia PHIS completa',
    features: ['Todo lo de Esencial', 'Seguimiento ocular', 'IA adaptativa', '3 dispositivos', 'Soporte prioritario'],
    buttonText: 'Empezar gratis 30 días',
    popular: true
  },
  {
    name: 'Institución',
    price: 'Custom',
    period: '',
    description: 'Para hospitales, centros y ONGs',
    features: ['Licencias ilimitadas', 'Integración con sistemas', 'Formación presencial', 'SLA garantizado'],
    buttonText: 'Contactar ventas',
    popular: false
  }
];

const TESTIMONIALS = [
  { quote: '"PHIS me devolvió la independencia digital. Puedo trabajar, escribir correos y hablar con mi familia — solo con mi voz."', avatar: 'CM', author: 'Carlos M.', role: 'Usuario con ELA, Madrid' },
  { quote: '"Recomiendo PHIS a todos mis pacientes con movilidad reducida. La curva de aprendizaje es mínima y el impacto es enorme."', avatar: 'AR', author: 'Dra. Ana Reyes', role: 'Neuróloga, Hospital La Fe' },
  { quote: '"Llevamos PHIS a 200 usuarios en situación de dependencia. Los resultados superaron todas nuestras expectativas."', avatar: 'FM', author: 'Fundación MovER', role: 'ONG de Accesibilidad' }
];

// Las 3 pantallas posibles del sitio público (landing/login/register)
type Vista = 'landing' | 'login' | 'register';
// ============================================================================
// SITIO PRINCIPAL: landing pública + login + registro
// (Antes esto era el componente App completo; ahora vive aparte para que
// el Router pueda decidir cuándo mostrarlo)
// ============================================================================
function SitioPrincipal() {

  // Reemplaza el booleano anterior por un string con las 3 vistas posibles
  const [vista, setVista] = useState<Vista>('landing');

  // Botón flotante reutilizable para volver a la landing page
  const BotonVolver = () => (
    <button
      onClick={() => setVista('landing')}
      style={{
        position: 'absolute',
        top: '20px',
        left: '20px',
        zIndex: 10,
        padding: '10px 18px',
        backgroundColor: '#1e293b',
        color: '#f8fafc',
        border: '1px solid #334155',
        borderRadius: '8px',
        cursor: 'pointer',
        fontWeight: '600'
      }}
    >
      ← Volver a la página principal
    </button>
  );

  // RENDERIZADO CONDICIONAL: PANTALLA DE LOGIN
  if (vista === 'login') {
    return (
      <div style={{ position: 'relative' }}>
        <BotonVolver />
        <Login onIrARegistro={() => setVista('register')} />
      </div>
    );
  }

  // RENDERIZADO CONDICIONAL: PANTALLA DE REGISTRO
  if (vista === 'register') {
    return (
      <div style={{ position: 'relative' }}>
        <BotonVolver />
        <Register
          onIrALogin={() => setVista('login')}
          onRegistroExitoso={() => setVista('login')}
        />
      </div>
    );
  }

  // RENDERIZADO PRINCIPAL: LANDING PAGE
  return (
    <div className="phis-loading">

      {/* NAVEGACIÓN SUPERIOR (Navbar) */}
      <header className="Navbar">
        <div className="logo">
          <div className="logo-badge">P</div>
          <span className="logo-name">PHIS</span>
        </div>

        <nav className="nav-links">
          <a href="#caracteristicas">Características</a>
          <a href="#como-funciona">Cómo Funciona</a>
          <a href="#precios">Precios</a>
          <a href="#Testimonios">Testimonios</a>
        </nav>

        <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
          <button
            className="btn-secundary"
            style={{ padding: '8px 16px', fontSize: '0.9rem' }}
            onClick={() => setVista('login')}
          >
            Iniciar Sesión
          </button>
          <button className="btn-buy" onClick={() => setVista('register')}>
            Comprar Ahora
          </button>
        </div>
      </header>

      {/* CONTENIDO PRINCIPAL DE LA PÁGINA */}
      <main>

        {/* SECCIÓN HERO */}
        <section className="hero">
          <div className="badge-pill">• Tecnología de accesibilidad de nueva generación</div>
          <h1 className="hero-titlle">
            Tu sistema operativo, <br />
            <span className="serif-italic">completamente</span> bajo tu control
          </h1>
          <p className="hero-description">
            PHIS es la primera plataforma que permite controlar Windows usando únicamente la voz, la mirada o gestos mínimos. Diseñada para personas con movilidad reducida, sin concesiones.
          </p>

          <div className="hero-cta">
            <button className="btn-primary" onClick={() => setVista('register')}>
              Prueba gratis
            </button>
            <button className="btn-secundary">Ver cómo funciona →</button>
          </div>

          <div className="hero-stats">
            <div className="stat"><h3>200+</h3><p>Usuarios activos</p></div>
            <div className="stat"><h3>4.9★</h3><p>Valoración media</p></div>
            <div className="stat"><h3>3 SO</h3><p>Compatibles</p></div>
            <div className="stat"><h3>30 días</h3><p>Prueba gratis</p></div>
          </div>
        </section>

        {/* SECCIÓN CARACTERÍSTICAS */}
        <section id="caracteristicas" className="section-container">
          <span className="section-tag">CARACTERÍSTICAS</span>
          <h2 className="sectrion-heading">Todo lo que necesitas, nada que no necesitas</h2>
          <p className="section-subheading">Construido desde cero para ser la herramienta de accesibilidad más completa que existe.</p>

          <div className="features-grid reveal-group">
            {FEATURES.map((feat, i) => (
              <div key={i} className="feature-card reveal">
                <div className="feature-icon">{feat.icon}</div>
                <h3>{feat.title}</h3>
                <p>{feat.description}</p>
              </div>
            ))}
          </div>
        </section>

        {/* SECCIÓN CÓMO FUNCIONA */}
        <section id="como-funciona" className="STEPS reveal-group">
          {STEPS.map((step, i) => (
            <div key={i} className="step-card reveal">
              <div className="step-number">{step.number}</div>
              <h3>{step.title}</h3>
              <p>{step.description}</p>
            </div>
          ))}
        </section>

        {/* SECCIÓN PRECIOS */}
        <section id="precios" className="section-container">
          <span className="section-tag">PRECIOS</span>
          <h2 className="section-heading">Elige tu plan</h2>
          <p className="section-subheading">30 días de prueba gratis en todos los planes. Sin tarjeta de crédito.</p>

          <div className="pricing-grid reveal-group">
            {PRICING.map((plan, i) => (
              <div key={i} className={`pricing-card reveal ${plan.popular ? 'popular' : ''}`}>

                {plan.popular && <span className="popular-badge">MÁS POPULAR</span>}

                <span className="plan-name">{plan.name}</span>
                <div className="plan-price">
                  <h2>{plan.price}</h2>
                  <span>{plan.period}</span>
                </div>
                <p className="plan-desc">{plan.description}</p>

                <ul className="plan-features">
                  {plan.features.map((item, j) => (
                    <li key={j}>✓ {item}</li>
                  ))}
                </ul>

                <button
                  className={plan.popular ? 'btn-primary' : 'btn-outline'}
                  onClick={() => setVista('register')}
                >
                  {plan.buttonText}
                </button>
              </div>
            ))}
          </div>
        </section>

        {/* SECCIÓN TESTIMONIOS */}
        <section id="Testimonios" className="section-container">
          <span className="section-tag">TESTIMONIOS</span>
          <h2 className="section-heading">Quienes ya viven con PHIS</h2>

          <div className="testimonials-grid reveal-group">
            {TESTIMONIALS.map((item, i) => (
              <div key={i} className="testimonial-card reveal">
                <p className="quote">{item.quote}</p>
                <div className="author-info">
                  <div className="avatar">{item.avatar}</div>
                  <div>
                    <h4>{item.author}</h4>
                    <span>{item.role}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* LLAMADO A LA ACCIÓN FINAL (CTA) */}
        <section className="final-cta reveal">
          <div className="logo-badge large">P</div>
          <h2 className="section-heading">La tecnología que no te pide permiso para vivir</h2>
          <p className="section-subheading">
            Únete a las personas que ya controlan su mundo digital con PHIS. 30 días gratis. Cancela cuando quieras.
          </p>
          <button className="btn-primary" onClick={() => setVista('register')}>
            Empezar ahora — gratis
          </button>
        </section>
      </main>

      {/* PIE DE PÁGINA (Footer) */}
      <footer className="footer">
        <div className="logo">
          <div className="logo-badge">P</div>
          <span className="logo-name">PHIS</span>
        </div>
        <p>© 2026 PHIS. Accesibilidad sin límites.</p>
        <div className="footer-links">
          <a href="#privacidad">Privacidad</a>
          <a href="#terminos">Términos</a>
          <a href="#contacto">Contacto</a>
        </div>
      </footer>

    </div>
  );
}

// ============================================================================
// COMPONENTE RAÍZ: define las rutas de toda la app
// ============================================================================
export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Sitio público: landing / login / register, todo en un solo componente */}
        <Route path="/" element={<SitioPrincipal />} />
    {/* Que es phis */}
<Route path="/que-es-phis" element={<QueEsPhis />} />
        {/* Portal de usuario: comparte el Layout (Sidebar + Topbar) en todas sus rutas */}
        <Route path="/portal" element={<Layout />}>
          {/* /portal solo → redirige automáticamente a /portal/novedades */}
          <Route index element={<Navigate to="novedades" replace />} />

          <Route path="novedades" element={<Novedades />} />
          <Route path="actualizaciones" element={<Actualizaciones />} />
          <Route path="noticias" element={<Noticias />} />
          <Route path="planes" element={<Planes />} />
          <Route path="demo" element={<DemoGratis />} />
          <Route path="estadisticas" element={<Estadisticas />} />
          <Route path="cuenta" element={<MiCuenta />} />
          <Route path="configuracion" element={<Configuraciones />} />
        </Route>

        {/* Cualquier otra URL desconocida → de vuelta al inicio */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}