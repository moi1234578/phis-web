// src/components/Login/register/Register.tsx
import React, { useState } from 'react';
import './Register.css';

// Tipo de la respuesta esperada del backend al registrar un usuario
interface RegisterResponse {
  mensaje: string;
}

interface RegisterProps {
  // Se llama cuando el registro fue exitoso (útil para redirigir a Login)
  onRegistroExitoso?: () => void;
  // Se llama cuando el usuario hace clic en "Ya tengo cuenta / Inicia sesión"
  onIrALogin?: () => void;
}

export default function Register({ onRegistroExitoso, onIrALogin }: RegisterProps) {
  // 1. ESTADOS DEL FORMULARIO
  const [nombreCompleto, setNombreCompleto] = useState<string>('');
  const [correo, setCorreo] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [confirmarPassword, setConfirmarPassword] = useState<string>('');
  const [mensajeError, setMensajeError] = useState<string>('');
  const [mensajeExito, setMensajeExito] = useState<string>('');
  const [cargando, setCargando] = useState<boolean>(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setMensajeError('');
    setMensajeExito('');

    // Validaciones básicas del lado del cliente (el backend también valida)
    if (nombreCompleto.trim().length < 2) {
      setMensajeError('Ingresa tu nombre completo.');
      return;
    }

    if (password.length < 8) {
      setMensajeError('La contraseña debe tener al menos 8 caracteres.');
      return;
    }

    if (password !== confirmarPassword) {
      setMensajeError('Las contraseñas no coinciden.');
      return;
    }

    setCargando(true);

    try {
      const respuesta = await fetch('http://localhost:5000/api/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ nombreCompleto, correo, password }),
      });

      const datos: RegisterResponse & { mensaje?: string } = await respuesta.json();

      // Si el backend responde con error (400, 409, 500)
      if (!respuesta.ok) {
        throw new Error(datos.mensaje || 'Ocurrió un error al crear tu cuenta.');
      }

      // Registro exitoso
      setMensajeExito('¡Cuenta creada con éxito! Redirigiendo al inicio de sesión...');

      // Limpiamos el formulario
      setNombreCompleto('');
      setCorreo('');
      setPassword('');
      setConfirmarPassword('');

      // Redirigimos a la pantalla de Login después de un breve delay
      if (onRegistroExitoso) {
        setTimeout(() => {
          onRegistroExitoso();
        }, 1500);
      }

    } catch (err: any) {
      setMensajeError(err.message);
    } finally {
      setCargando(false);
    }
  };

  return (
    <div className="register-page">
      <div className="register-card">

        {/* Encabezado */}
        <div className="register-header">
          <div className="logo-badge large">P</div>
          <h2>Crear cuenta</h2>
          <p>Regístrate y empieza tu prueba gratis de 30 días</p>
        </div>

        {/* Alertas */}
        {mensajeError && <div className="alert-error">{mensajeError}</div>}
        {mensajeExito && <div className="alert-success">{mensajeExito}</div>}

        {/* Formulario */}
        <form onSubmit={handleSubmit}>

          <div className="form-group">
            <label htmlFor="nombreCompleto">Nombre completo</label>
            <input
              id="nombreCompleto"
              type="text"
              placeholder="Tu nombre"
              value={nombreCompleto}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setNombreCompleto(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="correoRegistro">Correo electrónico</label>
            <input
              id="correoRegistro"
              type="email"
              placeholder="tu@correo.com"
              value={correo}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setCorreo(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="passwordRegistro">Contraseña</label>
            <input
              id="passwordRegistro"
              type="password"
              placeholder="Mínimo 8 caracteres"
              value={password}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setPassword(e.target.value)}
              required
              minLength={8}
            />
          </div>

          <div className="form-group">
            <label htmlFor="confirmarPassword">Confirmar contraseña</label>
            <input
              id="confirmarPassword"
              type="password"
              placeholder="Repite tu contraseña"
              value={confirmarPassword}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setConfirmarPassword(e.target.value)}
              required
            />
          </div>

          <button type="submit" className="btn-submit" disabled={cargando}>
            {cargando ? 'Creando cuenta...' : 'Crear cuenta'}
          </button>
        </form>

        {/* Enlace para volver a Login */}
        {onIrALogin && (
          <p className="switch-link">
            ¿Ya tienes cuenta?{' '}
            <button type="button" className="link-button" onClick={onIrALogin}>
              Inicia sesión
            </button>
          </p>
        )}

      </div>
    </div>
  );
}