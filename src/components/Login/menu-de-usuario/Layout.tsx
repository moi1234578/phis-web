// src/components/menu-de-usuario/Layout.tsx
import { Outlet, Link } from 'react-router-dom';
import Sidebar from './Sidebar';
import './Layout.css';

// Estructura de un usuario guardado en localStorage tras el login
interface UsuarioGuardado {
  id: number;
  nombre: string;
  correo: string;
}

export default function Layout() {
  // Revisamos si hay sesión activa para decidir qué mostrar arriba a la derecha
  const usuarioGuardado = localStorage.getItem('usuario_phis');
  const usuario: UsuarioGuardado | null = usuarioGuardado ? JSON.parse(usuarioGuardado) : null;

  const handleCerrarSesion = () => {
    localStorage.removeItem('token_phis');
    localStorage.removeItem('usuario_phis');
    // Recargamos para que toda la app (Sidebar incluido) refleje que ya no hay sesión
    window.location.href = '/';
  };

  return (
    <div className="portal-layout">
      <Sidebar />

      <div className="portal-content-wrapper">
        {/* Barra superior, presente en todas las páginas del portal */}
        <header className="portal-topbar">
          <Link to="/" className="portal-volver">
            ← Volver al inicio
          </Link>

          {usuario ? (
            <button className="portal-salir-btn" onClick={handleCerrarSesion}>
              Salir
            </button>
          ) : (
            <Link to="/" className="portal-login-btn">
              Iniciar sesión
            </Link>
          )}
        </header>

        {/* Aquí React Router inserta la página activa (Novedades, Planes, etc.) */}
        <main className="portal-main">
          <Outlet />
        </main>
      </div>
    </div>
  );
}