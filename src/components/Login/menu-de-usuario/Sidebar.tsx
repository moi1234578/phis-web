// src/components/menu-de-usuario/Sidebar.tsx
import { NavLink, useNavigate } from 'react-router-dom';
import {
  Sparkles,
  RefreshCw,
  Newspaper,
  Gem,
  Download,
  BarChart3,
  User,
  Settings,
} from 'lucide-react';
import './Sidebar.css';

// Estructura de un usuario guardado en localStorage tras el login
interface UsuarioGuardado {
  id: number;
  nombre: string;
  correo: string;
}

// Links del menú principal (arriba)
const MENU_PRINCIPAL = [
  { to: '/portal/novedades', label: 'Novedades', icon: Sparkles },
  { to: '/portal/actualizaciones', label: 'Actualizaciones', icon: RefreshCw },
  { to: '/portal/noticias', label: 'Noticias', icon: Newspaper },
  { to: '/portal/planes', label: 'Planes', icon: Gem, badge: 'FREE' },
  { to: '/portal/demo', label: 'Demo Gratis', icon: Download, badge: 'FREE' },
  { to: '/portal/estadisticas', label: 'Estadísticas', icon: BarChart3 },
];

// Links de la sección "Cuenta" (separados abajo)
const MENU_CUENTA = [
  { to: '/portal/cuenta', label: 'Mi Cuenta', icon: User },
  { to: '/portal/configuracion', label: 'Configuración', icon: Settings },
];

// Genera las iniciales a partir de un nombre completo (ej: "Ana Vargas" -> "AV")
function obtenerIniciales(nombre: string): string {
  const partes = nombre.trim().split(' ').filter(Boolean);
  if (partes.length === 0) return '?';
  if (partes.length === 1) return partes[0].charAt(0).toUpperCase();
  return (partes[0].charAt(0) + partes[partes.length - 1].charAt(0)).toUpperCase();
}

export default function Sidebar() {
  const navigate = useNavigate();

  // Leemos el usuario guardado por Login.tsx (localStorage.setItem('usuario_phis', ...))
  const usuarioGuardado = localStorage.getItem('usuario_phis');
  const usuario: UsuarioGuardado | null = usuarioGuardado ? JSON.parse(usuarioGuardado) : null;

  const nombreMostrado = usuario?.nombre || 'Invitado';
  const iniciales = usuario ? obtenerIniciales(usuario.nombre) : '?';

  const handleClickUsuario = () => {
    navigate('/portal/cuenta');
  };

  return (
    <aside className="sidebar">
      {/* Logo */}
      <div className="sidebar-logo">
        <div className="logo-badge">P</div>
        <span className="logo-name">PHIS</span>
      </div>

      {/* Menú principal */}
      <nav className="sidebar-nav">
        <span className="sidebar-section-label">MENÚ</span>
        <ul>
          {MENU_PRINCIPAL.map(({ to, label, icon: Icon, badge }) => (
            <li key={to}>
              <NavLink
                to={to}
                className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
              >
                <Icon size={18} />
                <span>{label}</span>
                {badge && <span className="sidebar-badge">{badge}</span>}
              </NavLink>
            </li>
          ))}
        </ul>

        {/* Sección de Cuenta, separada visualmente */}
        <span className="sidebar-section-label sidebar-section-label--cuenta">CUENTA</span>
        <ul>
          {MENU_CUENTA.map(({ to, label, icon: Icon }) => (
            <li key={to}>
              <NavLink
                to={to}
                className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
              >
                <Icon size={18} />
                <span>{label}</span>
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      {/* Tarjeta de usuario, siempre abajo del todo */}
      <button className="sidebar-usuario" onClick={handleClickUsuario}>
        <div className="sidebar-avatar">{iniciales}</div>
        <div className="sidebar-usuario-info">
          <span className="sidebar-usuario-nombre">{nombreMostrado}</span>
          <span className="sidebar-usuario-plan">{usuario ? 'Plan Pro' : 'Sin sesión'}</span>
        </div>
      </button>
    </aside>
  );
}