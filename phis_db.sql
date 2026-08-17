-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Servidor: 127.0.0.1
-- Tiempo de generación: 16-08-2026 a las 18:08:32
-- Versión del servidor: 10.4.32-MariaDB
-- Versión de PHP: 8.2.12

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Base de datos: `phis_db`
--

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `actualizaciones`
--

CREATE TABLE `actualizaciones` (
  `id_actualizacion` int(11) NOT NULL,
  `version` varchar(20) NOT NULL,
  `fecha` date NOT NULL,
  `estado` enum('Estable','Beta','Archivado') DEFAULT 'Estable',
  `resumen` text NOT NULL,
  `url_descarga` varchar(255) DEFAULT NULL,
  `id_usuario_autor` int(11) DEFAULT NULL,
  `fecha_registro` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `configuraciones_usuario`
--

CREATE TABLE `configuraciones_usuario` (
  `id_configuracion` int(11) NOT NULL,
  `id_usuario` int(11) NOT NULL,
  `sensibilidad_ocular` int(11) DEFAULT 50,
  `idioma_voz` varchar(10) DEFAULT 'es-ES',
  `modo_oscuro` tinyint(1) DEFAULT 1,
  `gestos_activos` tinyint(1) DEFAULT 1,
  `control_voz_activo` tinyint(1) DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `configuraciones_usuario`
--

INSERT INTO `configuraciones_usuario` (`id_configuracion`, `id_usuario`, `sensibilidad_ocular`, `idioma_voz`, `modo_oscuro`, `gestos_activos`, `control_voz_activo`) VALUES
(1, 1, 75, 'es-ES', 1, 1, 1),
(2, 2, 50, 'es-ES', 1, 1, 1),
(3, 5, 50, 'es-ES', 1, 1, 1),
(11, 6, 50, 'es-ES', 1, 1, 1);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `descargas_demo`
--

CREATE TABLE `descargas_demo` (
  `id_descarga` int(11) NOT NULL,
  `sistema_operativo` enum('Windows','macOS','Linux') NOT NULL,
  `version` varchar(20) NOT NULL,
  `tamano_mb` decimal(6,1) NOT NULL,
  `url_archivo` varchar(255) NOT NULL,
  `nombre_archivo_visible` varchar(100) DEFAULT NULL COMMENT 'ej: Archivo .exe',
  `activo` tinyint(1) DEFAULT 1 COMMENT 'permite ocultar una versión vieja sin borrarla',
  `id_usuario_autor` int(11) DEFAULT NULL,
  `fecha_publicacion` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `estadisticas_uso`
--

CREATE TABLE `estadisticas_uso` (
  `id_estadistica` int(11) NOT NULL,
  `id_usuario` int(11) NOT NULL,
  `comandos_voz` int(11) DEFAULT 0,
  `horas_seguimiento_ocular` decimal(8,2) DEFAULT 0.00,
  `gestos_ejecutados` int(11) DEFAULT 0,
  `fecha_registro` date NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `estadisticas_uso`
--

INSERT INTO `estadisticas_uso` (`id_estadistica`, `id_usuario`, `comandos_voz`, `horas_seguimiento_ocular`, `gestos_ejecutados`, `fecha_registro`) VALUES
(1, 1, 1240, 18.50, 430, '2026-08-12'),
(2, 2, 310, 4.20, 95, '2026-08-12');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `noticias`
--

CREATE TABLE `noticias` (
  `id_noticia` int(11) NOT NULL,
  `titulo` varchar(255) NOT NULL,
  `categoria` varchar(50) NOT NULL DEFAULT 'General',
  `resumen` text NOT NULL,
  `contenido` longtext NOT NULL,
  `autor` varchar(100) DEFAULT 'Equipo PHIS',
  `id_usuario_autor` int(11) DEFAULT NULL,
  `fecha_publicacion` datetime DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `noticias`
--

INSERT INTO `noticias` (`id_noticia`, `titulo`, `categoria`, `resumen`, `contenido`, `autor`, `id_usuario_autor`, `fecha_publicacion`) VALUES
(1, 'PHIS implementa nueva IA para reconocimiento ocular', 'Tecnología', 'Mejoramos la precisión del seguimiento con cámaras convencionales.', 'En la última actualización integrada en el sistema PHIS...', 'Equipo PHIS', NULL, '2026-08-13 06:35:46'),
(2, 'Alianza estratégica con centros de rehabilitación', 'Comunidad', 'Llevamos la plataforma a más de 200 personas en situación de dependencia.', 'Esta semana formalizamos el acuerdo con distintas ONGs...', 'Equipo PHIS', NULL, '2026-08-13 06:35:46');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `novedades`
--

CREATE TABLE `novedades` (
  `id_novedad` int(11) NOT NULL,
  `categoria` enum('Lanzamiento','Mejora','Seguridad','Característica') NOT NULL,
  `titulo` varchar(255) NOT NULL,
  `fecha` varchar(50) NOT NULL,
  `descripcion` text NOT NULL,
  `destacado` tinyint(1) DEFAULT 0,
  `etiquetas` varchar(255) DEFAULT NULL,
  `id_usuario_autor` int(11) DEFAULT NULL,
  `fecha_creacion` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `novedades`
--

INSERT INTO `novedades` (`id_novedad`, `categoria`, `titulo`, `fecha`, `descripcion`, `destacado`, `etiquetas`, `id_usuario_autor`, `fecha_creacion`) VALUES
(1, 'Lanzamiento', '¡Llegó PHIS v2.5! Nuevo Motor de Análisis y Rendimiento', '12 de Agosto, 2026', 'Hemos optimizado el backend para procesar consultas hasta un 40% más rápido. Además, presentamos una interfaz renovada con panel de navegación ultra fluido.', 1, 'Performance,v2.5,Destacado', NULL, '2026-08-13 06:35:46'),
(5, 'Seguridad', 'Mejora de seguridad de phis', '14 de agosto de 2026', 'En esta actualizacion se modificaron errores de phis qwue existian en la seguridad', 1, '1,2b', 5, '2026-08-14 22:41:18');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `planes`
--

CREATE TABLE `planes` (
  `id_plan` int(11) NOT NULL,
  `nombre` varchar(50) NOT NULL,
  `precio` decimal(10,2) NOT NULL DEFAULT 0.00,
  `periodo` varchar(20) DEFAULT '/mes',
  `descripcion` text DEFAULT NULL,
  `es_popular` tinyint(1) DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `planes`
--

INSERT INTO `planes` (`id_plan`, `nombre`, `precio`, `periodo`, `descripcion`, `es_popular`) VALUES
(1, 'Esencial', 9.00, '/mes', 'Para empezar con la accesibilidad básica', 0),
(2, 'Profesional', 24.00, '/mes', 'La experiencia PHIS completa', 1),
(3, 'Institución', 0.00, 'Custom', 'Para hospitales, centros y ONGs', 0);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `usuarios`
--

CREATE TABLE `usuarios` (
  `id_usuario` int(11) NOT NULL,
  `id_plan` int(11) DEFAULT 2,
  `nombre_completo` varchar(100) NOT NULL,
  `correo` varchar(100) NOT NULL,
  `password_hash` varchar(255) NOT NULL,
  `rol` enum('usuario','programador','admin') NOT NULL DEFAULT 'usuario',
  `suscripcion_activa` tinyint(1) DEFAULT 1,
  `fecha_creacion` timestamp NOT NULL DEFAULT current_timestamp(),
  `ultimo_acceso` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `usuarios`
--

INSERT INTO `usuarios` (`id_usuario`, `id_plan`, `nombre_completo`, `correo`, `password_hash`, `rol`, `suscripcion_activa`, `fecha_creacion`, `ultimo_acceso`) VALUES
(1, 2, 'Moises Rene', 'Moi@gmail.com', '12345678', 'usuario', 1, '2026-08-12 22:38:26', '2026-08-13 00:30:00'),
(2, 1, 'Ana Rivas', 'rivas@gmail.com', '$2b$10$fKemOOUf7TKafbVuQkgLlOSYTkYP3DJ7BE/ONstrrMsvi6U65Kf6i', 'usuario', 1, '2026-08-13 02:45:16', '2026-08-12 20:45:58'),
(5, 1, 'Moi', 'Moidiaz@gmail.com', '$2b$10$RUJYXIYbShfBVOs0E3See.UiMH9TMp8Rw1bKYt01zkIQ20FhLk7La', 'admin', 1, '2026-08-13 18:24:07', '2026-08-14 16:40:24'),
(6, 2, 'Rosales', 'Rosales@gmail.com', '$2b$10$KI3NIj3smUM/yPo5SK0She.jtCoXL6ih8MNUN2FgRpYJXY0yeVlbS', 'usuario', 1, '2026-08-14 22:38:55', '2026-08-14 16:39:08');

--
-- Índices para tablas volcadas
--

--
-- Indices de la tabla `actualizaciones`
--
ALTER TABLE `actualizaciones`
  ADD PRIMARY KEY (`id_actualizacion`),
  ADD KEY `fk_actualizacion_usuario` (`id_usuario_autor`);

--
-- Indices de la tabla `configuraciones_usuario`
--
ALTER TABLE `configuraciones_usuario`
  ADD PRIMARY KEY (`id_configuracion`),
  ADD UNIQUE KEY `id_usuario` (`id_usuario`);

--
-- Indices de la tabla `descargas_demo`
--
ALTER TABLE `descargas_demo`
  ADD PRIMARY KEY (`id_descarga`),
  ADD UNIQUE KEY `un_so_activo` (`sistema_operativo`,`activo`),
  ADD KEY `fk_descarga_usuario` (`id_usuario_autor`);

--
-- Indices de la tabla `estadisticas_uso`
--
ALTER TABLE `estadisticas_uso`
  ADD PRIMARY KEY (`id_estadistica`),
  ADD KEY `fk_estadistica_usuario` (`id_usuario`);

--
-- Indices de la tabla `noticias`
--
ALTER TABLE `noticias`
  ADD PRIMARY KEY (`id_noticia`),
  ADD KEY `fk_noticia_usuario` (`id_usuario_autor`);

--
-- Indices de la tabla `novedades`
--
ALTER TABLE `novedades`
  ADD PRIMARY KEY (`id_novedad`),
  ADD KEY `fk_novedad_usuario` (`id_usuario_autor`);

--
-- Indices de la tabla `planes`
--
ALTER TABLE `planes`
  ADD PRIMARY KEY (`id_plan`);

--
-- Indices de la tabla `usuarios`
--
ALTER TABLE `usuarios`
  ADD PRIMARY KEY (`id_usuario`),
  ADD UNIQUE KEY `correo` (`correo`),
  ADD KEY `fk_usuario_plan` (`id_plan`);

--
-- AUTO_INCREMENT de las tablas volcadas
--

--
-- AUTO_INCREMENT de la tabla `actualizaciones`
--
ALTER TABLE `actualizaciones`
  MODIFY `id_actualizacion` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT de la tabla `configuraciones_usuario`
--
ALTER TABLE `configuraciones_usuario`
  MODIFY `id_configuracion` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=17;

--
-- AUTO_INCREMENT de la tabla `descargas_demo`
--
ALTER TABLE `descargas_demo`
  MODIFY `id_descarga` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT de la tabla `estadisticas_uso`
--
ALTER TABLE `estadisticas_uso`
  MODIFY `id_estadistica` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT de la tabla `noticias`
--
ALTER TABLE `noticias`
  MODIFY `id_noticia` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT de la tabla `novedades`
--
ALTER TABLE `novedades`
  MODIFY `id_novedad` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT de la tabla `planes`
--
ALTER TABLE `planes`
  MODIFY `id_plan` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT de la tabla `usuarios`
--
ALTER TABLE `usuarios`
  MODIFY `id_usuario` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=7;

--
-- Restricciones para tablas volcadas
--

--
-- Filtros para la tabla `actualizaciones`
--
ALTER TABLE `actualizaciones`
  ADD CONSTRAINT `fk_actualizacion_usuario` FOREIGN KEY (`id_usuario_autor`) REFERENCES `usuarios` (`id_usuario`) ON DELETE SET NULL;

--
-- Filtros para la tabla `configuraciones_usuario`
--
ALTER TABLE `configuraciones_usuario`
  ADD CONSTRAINT `fk_config_usuario` FOREIGN KEY (`id_usuario`) REFERENCES `usuarios` (`id_usuario`) ON DELETE CASCADE;

--
-- Filtros para la tabla `descargas_demo`
--
ALTER TABLE `descargas_demo`
  ADD CONSTRAINT `fk_descarga_usuario` FOREIGN KEY (`id_usuario_autor`) REFERENCES `usuarios` (`id_usuario`) ON DELETE SET NULL;

--
-- Filtros para la tabla `estadisticas_uso`
--
ALTER TABLE `estadisticas_uso`
  ADD CONSTRAINT `fk_estadistica_usuario` FOREIGN KEY (`id_usuario`) REFERENCES `usuarios` (`id_usuario`) ON DELETE CASCADE;

--
-- Filtros para la tabla `noticias`
--
ALTER TABLE `noticias`
  ADD CONSTRAINT `fk_noticia_usuario` FOREIGN KEY (`id_usuario_autor`) REFERENCES `usuarios` (`id_usuario`) ON DELETE SET NULL;

--
-- Filtros para la tabla `novedades`
--
ALTER TABLE `novedades`
  ADD CONSTRAINT `fk_novedad_usuario` FOREIGN KEY (`id_usuario_autor`) REFERENCES `usuarios` (`id_usuario`) ON DELETE SET NULL;

--
-- Filtros para la tabla `usuarios`
--
ALTER TABLE `usuarios`
  ADD CONSTRAINT `fk_usuario_plan` FOREIGN KEY (`id_plan`) REFERENCES `planes` (`id_plan`) ON DELETE SET NULL;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
