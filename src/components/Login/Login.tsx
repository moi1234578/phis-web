// src/components/Login/Login.tsx
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './Login.css';

interface LoginResponse {
  mensaje: string;
  token: string;
  usuario: {
    id: number;
    nombre: string;
    correo: string;
  };
}

interface LoginProps {
  // Se llama cuando el usuario hace clic en "¿No tienes cuenta? Regístrate"
  onIrARegistro?: () => void;
}

export default function Login({ onIrARegistro }: LoginProps) {
  const navigate = useNavigate();
  const [correo, setCorreo] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [mensajeError, setMensajeError] = useState<string>('');
  const [mensajeExito, setMensajeExito] = useState<string>('');
  const [cargando, setCargando] = useState<boolean>(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setMensajeError('');
    setCargando(true);

    try {
      const respuesta = await fetch('http://localhost:5000/api/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ correo, password }),
      });

      const datos: LoginResponse & { mensaje?: string } = await respuesta.json();

      if (!respuesta.ok) {
        throw new Error(datos.mensaje || 'Ocurrió un error al intentar ingresar.');
      }

      localStorage.setItem('token_phis', datos.token);
      localStorage.setItem('usuario_phis', JSON.stringify(datos.usuario));

      setMensajeExito(`¡Bienvenido de nuevo, ${datos.usuario.nombre}!`);

      // Espera un momento para que se alcance a leer el mensaje, luego redirige al portal
      setTimeout(() => {
        navigate('/portal/novedades');
      }, 900);

    } catch (err: any) {
      setMensajeError(err.message);
      setCargando(false);
    }
    // Nota: si el login fue exitoso, NO reactivamos el botón aquí a propósito,
    // porque en un instante navegamos a /portal y este componente se desmonta.
  };

  return (
    <div className="login-page">
      <div className="login-card">

        <div className="login-header">
          <div className="logo-badge large">P</div>
          <h2>Iniciar Sesión</h2>
          <p>Ingresa tus credenciales para acceder a PHIS</p>
        </div>

        {mensajeError && (
          <div className="alert-error">
            {mensajeError}
          </div>
        )}

        {mensajeExito && (
          <div className="alert-success">
            {mensajeExito}
          </div>
        )}

        <form onSubmit={handleSubmit}>

          <div className="form-group">
            <label htmlFor="correo">Correo electrónico</label>
            <input
              id="correo"
              type="email"
              placeholder="tu@correo.com"
              value={correo}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setCorreo(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Contraseña</label>
            <input
              id="password"
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setPassword(e.target.value)}
              required
            />
          </div>

          <button type="submit" className="btn-submit" disabled={cargando}>
            {cargando ? 'Verificando...' : 'Iniciar Sesión'}
          </button>
        </form>

        {/* Enlace hacia la pantalla de Registro */}
        {onIrARegistro && (
          <p className="switch-link">
            ¿No tienes cuenta?{' '}
            <button type="button" className="link-button" onClick={onIrARegistro}>
              Regístrate
            </button>
          </p>
        )}

      </div>
    </div>
  );
}