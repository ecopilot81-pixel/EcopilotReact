import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { deleteMyProfile, getMyProfile, saveMyProfile } from "../api/auth";
import { apiAssetUrl } from "../api/api";

// Define los campos personales disponibles al crear un perfil por primera vez.
const formInicial = {
  nombre: "",
  apellido: "",
  alias: "",
  telefono: "",
  ciudad: "",
  biografia: "",
  foto_perfil: null,
};

// Reutiliza el nombre de la cuenta como respaldo si aún no hay datos de perfil.
function crearFormulario(perfil) {
  const partesNombre = (perfil.profile?.nombre || perfil.user.name || "").split(/\s+/);
  return {
    nombre: perfil.profile?.nombre || partesNombre.shift() || "",
    apellido: perfil.profile?.apellido || partesNombre.join(" "),
    alias: perfil.profile?.alias || "",
    telefono: perfil.profile?.telefono || "",
    ciudad: perfil.profile?.ciudad || "",
    biografia: perfil.profile?.biografia || "",
    foto_perfil: null,
  };
}

export default function EditarPerfil({ auth }) {
  // Mantiene separados el perfil cargado, el formulario y cada estado de operación.
  const [perfil, setPerfil] = useState(null);
  const [form, setForm] = useState(formInicial);
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [eliminando, setEliminando] = useState(false);
  const [error, setError] = useState("");
  const [mensaje, setMensaje] = useState("");
  const [fileInputKey, setFileInputKey] = useState(0);
  const [fotoPrevisualizada, setFotoPrevisualizada] = useState("");
  const fotoInputRef = useRef(null);
  const fotoUrlRef = useRef("");

  // Carga los datos existentes y prepara el mismo formulario para crear o editar.
  useEffect(() => {
    let activa = true;
    getMyProfile()
      .then((datos) => {
        if (!activa) return;
        setPerfil(datos);
        setForm(crearFormulario(datos));
      })
      .catch((requestError) => {
        if (activa) setError(requestError.message || "No fue posible cargar el perfil.");
      })
      .finally(() => {
        if (activa) setCargando(false);
      });

    return () => {
      activa = false;
      if (fotoUrlRef.current) URL.revokeObjectURL(fotoUrlRef.current);
    };
  }, []);

  function actualizarCampo(event) {
    const { name, value } = event.target;
    setForm((actual) => ({ ...actual, [name]: value }));
  }

  // Abre el selector desde la cámara y muestra una previsualización antes de guardar.
  function seleccionarFoto(event) {
    const archivo = event.target.files?.[0];
    if (!archivo) return;
    if (fotoUrlRef.current) URL.revokeObjectURL(fotoUrlRef.current);
    const url = URL.createObjectURL(archivo);
    fotoUrlRef.current = url;
    setFotoPrevisualizada(url);
    setForm((actual) => ({ ...actual, foto_perfil: archivo }));
    setError("");
    setMensaje("");
  }

  async function guardarPerfil(event) {
    event.preventDefault();
    if (!perfil) return;
    setGuardando(true);
    setError("");
    setMensaje("");

    // Usa FormData para enviar campos de texto y una imagen opcional en la misma petición.
    const datos = new FormData();
    Object.entries(form).forEach(([campo, valor]) => {
      if (campo !== "foto_perfil") datos.append(campo, valor);
    });
    if (form.foto_perfil) datos.append("foto_perfil", form.foto_perfil);

    try {
      // Crea el perfil si no existe; en caso contrario actualiza el registro actual.
      const respuesta = await saveMyProfile(datos, {
        userId: perfil.user.id,
        profileId: perfil.profile?.id,
      });
      const perfilRespuesta =
        respuesta.profile || respuesta.perfil || (respuesta.id ? respuesta : {});
      const perfilActualizado = {
        ...(perfil.profile || {}),
        nombre: form.nombre.trim(),
        apellido: form.apellido.trim(),
        alias: form.alias.trim(),
        telefono: form.telefono.trim(),
        ciudad: form.ciudad.trim(),
        biografia: form.biografia.trim(),
        ...perfilRespuesta,
      };

      setPerfil((actual) => ({
        ...actual,
        user: {
          ...actual.user,
          name: `${perfilActualizado.nombre} ${perfilActualizado.apellido}`.trim(),
        },
        profile: perfilActualizado,
      }));
      auth.updateProfileName(perfilActualizado);
      setForm((actual) => ({ ...actual, foto_perfil: null }));
      setFileInputKey((key) => key + 1);
      if (perfilActualizado.foto_perfil && fotoUrlRef.current) {
        URL.revokeObjectURL(fotoUrlRef.current);
        fotoUrlRef.current = "";
        setFotoPrevisualizada("");
      }
      setMensaje(perfil.profile ? "Cambios guardados correctamente." : "Perfil creado correctamente.");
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

  async function eliminarPerfil() {
    if (!perfil?.profile?.id || !window.confirm("¿Deseas eliminar tus datos personales del perfil?")) {
      return;
    }
    setEliminando(true);
    setError("");
    setMensaje("");
    try {
      // Borra únicamente los datos personales y deja intacta la cuenta autenticada.
      await deleteMyProfile(perfil.profile.id);
      const perfilBase = { ...perfil, profile: null };
      setPerfil(perfilBase);
      setForm(crearFormulario(perfilBase));
      if (fotoUrlRef.current) URL.revokeObjectURL(fotoUrlRef.current);
      fotoUrlRef.current = "";
      setFotoPrevisualizada("");
      setFileInputKey((key) => key + 1);
      setMensaje("Se eliminaron los datos personales del perfil.");
    } catch (requestError) {
      setError(requestError.response?.data?.message || requestError.message);
    } finally {
      setEliminando(false);
    }
  }

  // Deriva un nombre y avatar de respaldo tanto para perfiles completos como nuevos.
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
    <div className="visual-page visual-profile-page edit-profile-page">
      <header className="visual-page__header">
        <span className="visual-eyebrow">Mi espacio</span>
        <h1>{perfil?.profile ? "Editar mi perfil" : "Completar mi perfil"}</h1>
        <p>Actualiza tus datos personales y tu foto de perfil.</p>
      </header>

      {cargando && <p role="status" className="visual-data-message">Cargando tus datos...</p>}
      {error && <p role="alert" className="visual-data-message visual-data-message--error">{error}</p>}

      {!cargando && perfil && !error && (
        <section className="visual-panel edit-profile-card" aria-labelledby="edit-profile-title">
          {/* Agrupa la foto, el selector y la identidad para orientar la edición personal. */}
          <div className="edit-profile-card__heading">
            <div className="profile-avatar-wrap">
              {fotoPrevisualizada ? (
                <img className="visual-avatar visual-avatar--image" src={fotoPrevisualizada} alt="Vista previa de la foto" />
              ) : perfil.profile?.foto_perfil ? (
                <img className="visual-avatar visual-avatar--image" src={apiAssetUrl(perfil.profile.foto_perfil)} alt={`Foto de ${nombre}`} />
              ) : (
                <div className="visual-avatar" aria-hidden="true">{iniciales || "EP"}</div>
              )}
              <input
                ref={fotoInputRef}
                key={fileInputKey}
                className="profile-photo-input"
                type="file"
                name="foto_perfil"
                accept="image/jpeg,image/png,image/webp"
                onChange={seleccionarFoto}
                aria-label="Seleccionar foto de perfil"
              />
              <button
                type="button"
                className="profile-photo-button"
                onClick={() => fotoInputRef.current?.click()}
                aria-label="Cambiar foto de perfil"
                title="Cambiar foto de perfil"
              >
                <span aria-hidden="true">📷</span>
              </button>
            </div>
            <div>
              <span className="visual-tag">Datos personales</span>
              <h2 id="edit-profile-title">{nombre}</h2>
              <p>{perfil.user.email}</p>
            </div>
          </div>

          {/* Mantiene los campos requeridos en una columna, con etiquetas claras. */}
          <form className="profile-form profile-form--compact edit-profile-form" onSubmit={guardarPerfil}>
            <label>
              Nombre
              <input name="nombre" value={form.nombre} onChange={actualizarCampo} maxLength="50" autoComplete="given-name" required />
            </label>
            <label>
              Apellido
              <input name="apellido" value={form.apellido} onChange={actualizarCampo} maxLength="50" autoComplete="family-name" required />
            </label>
            <label>
              Alias
              <input name="alias" value={form.alias} onChange={actualizarCampo} maxLength="50" required />
            </label>
            <label>
              Teléfono <span>(opcional)</span>
              <input name="telefono" type="tel" value={form.telefono} onChange={actualizarCampo} maxLength="20" autoComplete="tel" />
            </label>
            <label>
              Ciudad <span>(opcional)</span>
              <input name="ciudad" value={form.ciudad} onChange={actualizarCampo} maxLength="100" autoComplete="address-level2" />
            </label>
            <label>
              Biografía <span>(opcional)</span>
              <textarea name="biografia" value={form.biografia} onChange={actualizarCampo} maxLength="255" rows="3" />
            </label>

            {error && <p role="alert" className="visual-data-message--error">{error}</p>}
            {mensaje && <p role="status" className="visual-data-message">{mensaje}</p>}

            {/* Diferencia las acciones con botones visibles y colores propios. */}
            <div className="profile-form__actions edit-profile-actions">
              <button type="submit" className="edit-profile-save" disabled={guardando || eliminando}>
                {guardando ? "Guardando..." : perfil.profile ? "Guardar cambios" : "Crear perfil"}
              </button>
              {perfil.profile && (
                <button type="button" className="profile-form__delete" onClick={eliminarPerfil} disabled={guardando || eliminando}>
                  {eliminando ? "Eliminando..." : "Eliminar datos del perfil"}
                </button>
              )}
              <Link className="edit-profile-back" to="/perfil">Volver a mi perfil</Link>
            </div>
          </form>
        </section>
      )}
    </div>
  );
}
