import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/api";

export default function PuntosRegistrados() {
  const [puntos, setPuntos] = useState([]);
  const [filtro, setFiltro] = useState("");
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  // Consulta una sola vez los puntos que otros usuarios han registrado.
  useEffect(() => {
    async function cargarPuntos() {
      try {
        const { data } = await api.get("/consultas/puntos-zona");
        if (!Array.isArray(data)) {
          throw new Error("No fue posible cargar los puntos registrados.");
        }
        setPuntos(data.filter((punto) => punto.estado_punto !== "inactivo"));
      } catch (requestError) {
        setError(requestError.response?.data?.message || requestError.message);
      } finally {
        setCargando(false);
      }
    }

    cargarPuntos();
  }, []);

  // Filtra por nombre, direccion, horario y zona sin distinguir mayusculas.
  const termino = filtro.trim().toLowerCase();
  const puntosFiltrados = puntos.filter((punto) =>
    [
      punto.nombre_lugar,
      punto.direccion,
      punto.horario_atencion,
      punto.zona?.nombre,
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase()
      .includes(termino),
  );

  return (
    <div className="puntos-container puntos-registrados-page">
      {/* Encabezado propio para diferenciar estos puntos de los oficiales. */}
      <header className="puntos-header">
        <h1>Puntos registrados</h1>
        <p>Explora los lugares registrados por la comunidad.</p>
      </header>

      <section className="puntos-registrados" aria-labelledby="filtro-puntos-title">
        <h2 id="filtro-puntos-title">Buscar punto registrado</h2>
        <form
          className="puntos-search"
          onSubmit={(event) => event.preventDefault()}
        >
          {/* El campo permite buscar por nombre, direccion o zona. */}
          <label className="puntos-search__label" htmlFor="buscar-punto-registrado">
            Nombre, dirección o zona
          </label>
          <div className="puntos-search__controls">
            <input
              id="buscar-punto-registrado"
              type="search"
              value={filtro}
              onChange={(event) => setFiltro(event.target.value)}
              placeholder="Ej: Sector Norte"
            />
            <button type="button" className="puntos-nearest-button" onClick={() => setFiltro("")}>
              Limpiar
            </button>
          </div>
        </form>

        {termino && (
          <p className="puntos-filter-result" role="status">
            Resultados para <strong>{filtro.trim()}</strong>
          </p>
        )}
        {cargando && (
          <p role="status" className="puntos-filter-result">Cargando puntos registrados...</p>
        )}
        {error && (
          <p role="alert" className="visual-data-message visual-data-message--error">{error}</p>
        )}
        {!cargando && !error && puntosFiltrados.length === 0 && (
          <p role="status" className="puntos-filter-result">
            No hay puntos registrados que coincidan con la búsqueda.
          </p>
        )}

        <div className="puntos-list">
          {puntosFiltrados.map((punto) => (
            <article className="punto-card" key={punto.id}>
              <div className="punto-card__heading">
                <h3>{punto.nombre_lugar}</h3>
                <span className="punto-card__status is-active">Registrado</span>
              </div>
              {punto.zona?.nombre && <p><strong>Zona:</strong> {punto.zona.nombre}</p>}
              <p><strong>Dirección:</strong> {punto.direccion}</p>
              {punto.horario_atencion && (
                <p><strong>Horario:</strong> {punto.horario_atencion}</p>
              )}
              {punto.telefono && (
                <p>
                  <strong>Teléfono:</strong>{" "}
                  <a href={`tel:${punto.telefono}`}>{punto.telefono}</a>
                </p>
              )}
              {Number.isFinite(Number(punto.latitud)) && Number.isFinite(Number(punto.longitud)) && (
                <div className="punto-card__actions">
                  <a
                    className="punto-card__link punto-card__link--secondary"
                    href={`https://www.google.com/maps/search/?api=1&query=${punto.latitud},${punto.longitud}`}
                    target="_blank"
                    rel="noreferrer"
                  >
                    Ver en Maps
                  </a>
                </div>
              )}
            </article>
          ))}
        </div>

        <div className="punto-form__actions">
          {/* Estos enlaces se presentan como botones para mantener visibles sus funciones principales. */}
          <Link className="puntos-nearest-button puntos-action-button" to="/puntos/registrar">
            Crear punto
          </Link>
          <Link className="puntos-nearest-button puntos-action-button" to="/puntos">
            Volver al mapa
          </Link>
        </div>
      </section>
    </div>
  );
}
