import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/api";

const formularioInicial = {
  nombre_lugar: "",
  direccion: "",
  latitud: "",
  longitud: "",
  telefono: "",
  horario_atencion: "",
  zona_id: "",
};

export default function RegistrarPunto({ auth }) {
  const [form, setForm] = useState(formularioInicial);
  const [zonas, setZonas] = useState([]);
  const [cargandoZonas, setCargandoZonas] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [ubicando, setUbicando] = useState(false);
  const [error, setError] = useState("");
  const [mensaje, setMensaje] = useState("");

  // Carga las zonas para que el usuario solo seleccione una opcion comprensible.
  useEffect(() => {
    async function cargarZonas() {
      try {
        const { data } = await api.get("/zonas");
        if (!Array.isArray(data)) {
          throw new Error("No fue posible cargar las zonas.");
        }
        setZonas(data);
        setForm((actual) => ({ ...actual, zona_id: String(data[0]?.id || "") }));
      } catch (requestError) {
        setError(requestError.response?.data?.message || requestError.message);
      } finally {
        setCargandoZonas(false);
      }
    }
    cargarZonas();
  }, []);

  function actualizarCampo(event) {
    // Mantiene todos los campos sincronizados sin obligar al usuario a escribir formato tecnico.
    const { name, value } = event.target;
    setForm((actual) => ({ ...actual, [name]: value }));
  }

  function usarMiUbicacion() {
    // Usa el GPS del navegador para completar latitud y longitud automaticamente.
    if (!navigator.geolocation) {
      setError("Tu navegador no permite consultar la ubicación.");
      return;
    }

    setUbicando(true);
    setError("");
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setForm((actual) => ({
          ...actual,
          latitud: String(coords.latitude),
          longitud: String(coords.longitude),
        }));
        setUbicando(false);
      },
      () => {
        setError("No pudimos obtener tu ubicación. Permite el acceso o escribe las coordenadas.");
        setUbicando(false);
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 },
    );
  }

  async function enviarRegistro(event) {
    event.preventDefault();
    setGuardando(true);
    setError("");
    setMensaje("");

    const datos = {
      nombre_lugar: form.nombre_lugar.trim(),
      direccion: form.direccion.trim(),
      latitud: Number(form.latitud),
      longitud: Number(form.longitud),
      telefono: form.telefono.trim() || null,
      horario_atencion: form.horario_atencion.trim(),
      zona_id: Number(form.zona_id),
      // El estado inicia como activo para mantener compatible el registro actual.
      estado_punto: "activo",
      ...(auth?.user?.id ? { administrador_id: auth.user.id } : {}),
    };

    try {
      await api.post("/puntos", datos);
      setMensaje("El punto fue registrado correctamente.");
      setForm({ ...formularioInicial, zona_id: String(zonas[0]?.id || "") });
    } catch (requestError) {
      const errores = requestError.response?.data?.errors;
      setError(
        Object.values(errores || {}).flat()[0] ||
          requestError.response?.data?.message ||
          requestError.message,
      );
    } finally {
      setGuardando(false);
    }
  }

  return (
    <div className="puntos-container registro-punto-container">
      <header className="puntos-header">
        {/* El titulo identifica directamente la tabla de registro. */}
        <h1>Registrar punto de recolección</h1>
      </header>

      <section className="registro-punto-card" aria-labelledby="registro-punto-title">
        <h2 id="registro-punto-title">Datos del punto</h2>

        <form className="punto-form registro-punto-form" onSubmit={enviarRegistro}>
          {/* Organiza los datos principales verticalmente para que el formulario sea uniforme y facil de leer. */}
          <label>
            Nombre del lugar
            <input name="nombre_lugar" value={form.nombre_lugar} onChange={actualizarCampo} maxLength="255" required />
          </label>
          <label>
            Dirección
            <input name="direccion" value={form.direccion} onChange={actualizarCampo} maxLength="255" required />
          </label>
          <label>
            Latitud
            <input name="latitud" type="number" step="any" min="-90" max="90" value={form.latitud} onChange={actualizarCampo} required />
          </label>
          <label>
            Longitud
            <input name="longitud" type="number" step="any" min="-180" max="180" value={form.longitud} onChange={actualizarCampo} required />
          </label>
          <label>
            Horario de atención
            <input name="horario_atencion" value={form.horario_atencion} onChange={actualizarCampo} maxLength="255" placeholder="Ej: Lunes a sábado, 8:00 a. m. a 5:00 p. m." required />
          </label>
          <label>
            Teléfono <span>(opcional)</span>
            <input name="telefono" type="tel" value={form.telefono} onChange={actualizarCampo} maxLength="20" />
          </label>
          <label>
            Zona
            <select name="zona_id" value={form.zona_id} onChange={actualizarCampo} disabled={cargandoZonas} required>
              {zonas.map((zona) => (
                <option key={zona.id} value={zona.id}>{zona.nombre}</option>
              ))}
            </select>
          </label>

          <div className="registro-punto-location">
            {/* Boton visible que ayuda al usuario a evitar escribir coordenadas manualmente. */}
            <button type="button" className="puntos-nearest-button" onClick={usarMiUbicacion} disabled={ubicando}>
              {ubicando ? "Obteniendo ubicación..." : "Usar mi ubicación"}
            </button>
          </div>

          {error && <p role="alert" className="visual-data-message visual-data-message--error registro-punto-message">{error}</p>}
          {mensaje && <p role="status" className="visual-data-message registro-punto-message">{mensaje}</p>}

          <div className="punto-form__actions registro-punto-actions">
            {/* Resalta la accion principal de crear el punto. */}
            <button
              type="submit"
              className="registro-punto-submit"
              disabled={guardando || cargandoZonas || zonas.length === 0}
            >
              {guardando ? "Creando punto..." : "Crear punto"}
            </button>
            {/* Mantiene disponible la navegacion secundaria sin competir con el boton principal. */}
            <Link className="registro-punto-back" to="/puntos">Volver al mapa</Link>
          </div>
        </form>
      </section>
    </div>
  );
}
