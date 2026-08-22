import {
  Brain,
  Eye,
  Mic,
  MousePointer2,
  ShieldCheck,
  Accessibility,
  Sparkles,
} from 'lucide-react';
import './QueEsPhis.css';

export default function QueEsPhis() {
  return (
    <div className="que-es-phis">
      {/* Encabezado */}
      <div className="que-es-phis-header">
        <span className="que-es-phis-tag">
          <Sparkles size={15} />
          TECNOLOGÍA DE ACCESIBILIDAD
        </span>

        <h1>¿Qué es PHIS?</h1>

        <p>
          PHIS es una plataforma de accesibilidad diseñada para permitir
          el control de Windows mediante voz, mirada y gestos mínimos.
        </p>
      </div>

      {/* Introducción */}
      <section className="que-es-phis-intro">
        <div className="que-es-phis-intro-text">
          <span className="que-es-phis-section-tag">CONOCE PHIS</span>

          <h2>
            Tecnología creada para
            <span> devolver el control.</span>
          </h2>

          <p>
            PHIS busca facilitar la interacción con el sistema operativo
            reduciendo la dependencia de métodos tradicionales como el
            teclado y el mouse.
          </p>

          <p>
            Mediante diferentes formas de interacción, PHIS permite que
            el usuario pueda realizar acciones en su computadora de una
            manera más accesible y natural.
          </p>
        </div>

        <div className="que-es-phis-visual">
          <div className="phis-visual-card">
            <div className="phis-visual-icon">
              <Brain size={42} />
            </div>

            <h3>PHIS</h3>

            <p>
              Tu sistema operativo,
              completamente bajo tu control.
            </p>
          </div>
        </div>
      </section>

      {/* Formas de interacción */}
      <section className="que-es-phis-section">
        <div className="que-es-phis-section-heading">
          <span className="que-es-phis-section-tag">
            INTERACCIÓN
          </span>

          <h2>Controla tu computadora de diferentes formas</h2>

          <p>
            PHIS incorpora diferentes mecanismos de interacción orientados
            a mejorar la accesibilidad.
          </p>
        </div>

        <div className="que-es-phis-grid">
          <div className="que-es-phis-card">
            <div className="que-es-phis-card-icon icon-blue">
              <Mic size={24} />
            </div>

            <h3>Control por voz</h3>

            <p>
              Utiliza comandos de voz para interactuar con el sistema
              operativo sin depender del teclado.
            </p>
          </div>

          <div className="que-es-phis-card">
            <div className="que-es-phis-card-icon icon-purple">
              <Eye size={24} />
            </div>

            <h3>Seguimiento ocular</h3>

            <p>
              Utiliza la mirada para mover el cursor y seleccionar
              elementos de la interfaz.
            </p>
          </div>

          <div className="que-es-phis-card">
            <div className="que-es-phis-card-icon icon-cyan">
              <MousePointer2 size={24} />
            </div>

            <h3>Gestos mínimos</h3>

            <p>
              Reconoce determinados movimientos para ejecutar acciones
              dentro del sistema.
            </p>
          </div>
        </div>
      </section>

      {/* Beneficios */}
      <section className="que-es-phis-beneficios">
        <div className="que-es-phis-section-heading">
          <span className="que-es-phis-section-tag">
            ACCESIBILIDAD
          </span>

          <h2>Diseñado para reducir barreras</h2>

          <p>
            PHIS busca proporcionar una experiencia más accesible,
            flexible y centrada en las necesidades del usuario.
          </p>
        </div>

        <div className="que-es-phis-beneficios-grid">
          <div className="que-es-phis-beneficio">
            <Accessibility size={24} />
            <div>
              <h3>Accesibilidad</h3>
              <p>
                Una forma alternativa de interactuar con el sistema.
              </p>
            </div>
          </div>

          <div className="que-es-phis-beneficio">
            <ShieldCheck size={24} />
            <div>
              <h3>Privacidad</h3>
              <p>
                Diseñado teniendo en cuenta la protección de la información
                del usuario.
              </p>
            </div>
          </div>

          <div className="que-es-phis-beneficio">
            <Sparkles size={24} />
            <div>
              <h3>Experiencia adaptable</h3>
              <p>
                Una plataforma pensada para diferentes formas de interacción.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="que-es-phis-cta">
        <Sparkles size={22} />

        <h2>Conoce todo lo que PHIS puede hacer</h2>

        <p>
          Descubre cómo funciona la plataforma y las posibilidades
          de interacción que ofrece.
        </p>

        <a href="/como-funciona" className="que-es-phis-cta-button">
          Cómo funciona →
        </a>
      </section>
    </div>
  );
}