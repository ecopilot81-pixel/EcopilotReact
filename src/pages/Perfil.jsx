import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getMyProfile } from "../api/auth";
import { apiAssetUrl } from "../api/api";
import Ranking from "./Ranking";
import Reciclaje from "./Reciclaje";

export default function Perfil() {
  const [perfil, setPerfil] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  // Carga solo la información de lectura; la edición vive en su propia página.
  useEffect(() => {
    let activa = true;
    getMyProfile()
      .then((datos) => {
        if (activa) setPerfil(datos);
      })
      .catch((requestError) => {
        if (activa) setError(requestError.message || "No fue posible cargar el perfil.");
      })
      .finally(() => {
        if (activa) setCargando(false);
      });

    return () => {
      activa = false;
    };
  }, []);

  // Usa los datos personales cuando existen y la cuenta como respaldo.
  const nombre = perfil?.profile
    ? `${perfil.profile.nombre} ${perfil.profile.apellido}`.trim()
    : perfil?.user.name || "";
  const iniciales = nombre
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((parte) => parte[0])
    .join("")
    .toUpperCase();

  return (
    <div className="visual-page visual-profile-page">
      <header className="visual-page__header profile-page-heading">
        <span className="visual-eyebrow">Mi espacio</span>
        <h1>Mi perfil</h1>
        <p>Tu actividad y tus datos personales, en un solo lugar.</p>
      </header>

      {cargando && <p role="status" className="visual-data-message">Cargando tu perfil...</p>}
      {error && (
        <p role="alert" className="visual-data-message visual-data-message--error">
          No se pudo cargar tu perfil: {error}
        </p>
      )}

      {!cargando && !error && perfil && (
        <>
          {/* Resume la identidad del usuario en una tarjeta visual centrada. */}
          <section className="visual-profile-card visual-profile-card--centered profile-hero">
            {/* La marca decorativa queda fuera del contenido accesible y no bloquea la tarjeta. */}
            <div className="profile-hero__decoration" aria-hidden="true">♻</div>
            {perfil.profile?.foto_perfil ? (
              <img
                className="visual-avatar visual-avatar--image profile-hero__avatar"
                src={apiAssetUrl(perfil.profile.foto_perfil)}
                alt={`Foto de ${nombre}`}
              />
            ) : (
              <div className="visual-avatar profile-hero__avatar" aria-hidden="true">
                {iniciales || "EP"}
              </div>
            )}
            <div className="visual-profile-info profile-hero__info">
              <span className="visual-tag">Tu perfil</span>
              <h2>{nombre}</h2>
              <p className="profile-hero__alias">
                {perfil.profile?.alias ? `@${perfil.profile.alias}` : "Personaliza tu perfil"}
              </p>
              <p>{perfil.user.email}</p>
              <p className="profile-hero__city">
                <span aria-hidden="true">📍</span>{" "}
                {perfil.profile?.ciudad || "Ciudad por agregar"}
              </p>
              <p className="profile-hero__bio">
                {perfil.profile?.biografia || "Agrega una breve descripción sobre ti."}
              </p>
              {/* Lleva al formulario independiente para mantener la vista principal despejada. */}
              <Link className="profile-edit-button" to="/perfil/editar">
                <span aria-hidden="true">✎</span>
                Editar información personal
              </Link>
            </div>
          </section>

          {/* Destaca las métricas principales con iconos y tarjetas independientes. */}
          <section className="visual-stat-grid profile-stat-grid" aria-label="Resumen del perfil">
            <article className="visual-stat-card profile-stat-card">
              <span aria-hidden="true">♻️</span>
              <strong>{perfil.user.puntos_totales ?? 0}</strong>
              <small>Puntos</small>
            </article>
            <article className="visual-stat-card profile-stat-card">
              <span aria-hidden="true">🌱</span>
              <strong>{perfil.stats.recyclingRecords ?? "—"}</strong>
              <small>Reciclajes</small>
            </article>
            <article className="visual-stat-card profile-stat-card">
              <span aria-hidden="true">🏆</span>
              <strong>{perfil.stats.claimedRewards ?? "—"}</strong>
              <small>Premios</small>
            </article>
          </section>
          {/* Explica por qué una métrica no está disponible en lugar de presentar ceros engañosos. */}
          {perfil.stats.error && (
            <p role="status" className="visual-data-message">
              {perfil.stats.error}
            </p>
          )}
        </>
      )}

      {/* Conserva el ranking y el catálogo de reciclaje como módulos del perfil. */}
      <section className="profile-module profile-module--card" aria-label="Ranking semanal">
        <Ranking embedded />
      </section>
      <section className="profile-module profile-module--card" aria-label="Mis actividades de reciclaje">
        <Reciclaje embedded />
      </section>
    </div>
  );
}
