  import api, { clearApiToken, getApiToken, setApiToken } from "./api";

  // Sesión y autenticación
  export async function signIn(credentials) {
    const { data } = await api.post("/login", credentials);
    if (!data?.token || !data?.user) {
      throw new Error("El servidor no devolvió un token de acceso válido.");
    }
    setApiToken(data.token);
    return data.user;
  }
  
  export async function signOut() {
    if (!getApiToken()) return;
    try {
      await api.post("/logout");
    } finally {
      clearApiToken();
    }
  }

  export async function getCurrentUser() {
    try {
      const { data } = await api.get("/me");
      return data;
    } catch (error) {
      if (error.response?.status === 401) {
        clearApiToken();
        return null;
      }
      throw error;
    }
  }

  // Perfil del usuario
  export async function getMyProfile() {
    // Obtiene el usuario autenticado antes de consultar su perfil asociado.
    const { data: user } = await api.get("/me");
    // Carga las estadísticas por separado para que un fallo de colección no bloquee el perfil.
    let coleccion = null;
    let statsError = "";
    try {
      coleccion = await getMyCollection();
    } catch (error) {
      statsError =
        error.response?.data?.message ||
        "No fue posible cargar las estadísticas de reciclajes y premios.";
    }
    let profile = null;

    try {
      // El API relaciona el perfil personal con el identificador de usuario.
      const { data } = await api.get(`/perfiles/${user.id}`);
      profile = data;
    } catch (error) {
      // 404 significa que todavía no existe un perfil personal para crear.
      if (error.response?.status !== 404) {
        throw error;
      }
    }

    return {
      user: {
        ...user,
        puntos_totales: user.puntos_totales || 0,
      },
      profile,
      stats: {
        // Muestra los conteos de colección solo cuando el endpoint los entrega.
        recyclingRecords: coleccion ? coleccion.inventory.length : null,
        claimedRewards: coleccion ? coleccion.rewards.length : null,
        error: statsError,
      },
    };
  }

  export async function saveMyProfile(profileData, { userId, profileId }) {
    // El API exige asociar el perfil al usuario tanto al crear como al actualizar.
    profileData.append("user_id", String(userId));

    if (profileId) {
      // Actualiza el perfil existente usando el recurso de perfiles del API.
      profileData.append("_method", "PUT");
      const { data } = await api.post(`/perfiles/${profileId}`, profileData);
      return data;
    }

    // Crea el perfil personal la primera vez que se guardan sus datos.
    const { data } = await api.post("/perfiles", profileData);
    return data;
  }

  export async function deleteMyProfile(profileId) {
    // Elimina solo el registro de perfil personal, sin borrar la cuenta del usuario.
    const { data } = await api.delete(`/perfiles/${profileId}`);
    return data;
  }

  // Noticias
  export async function getNewsCategories() {
    const { data } = await api.get("/categorias-globales");
    return data;
  }

  export async function getNews() {
    const { data } = await api.get("/consultas/noticias");
    return data;
  }

  export async function saveNews(newsData, id) {
    if (id) {
      newsData.append("_method", "PUT");
      const { data } = await api.post(`/noticias/${id}`, newsData);
      return data;
    }

    const { data } = await api.post("/noticias", newsData);
    return data;
  }

  export async function deleteNews(id) {
    const { data } = await api.delete(`/noticias/${id}`);
    return data;
  }

  // Colección e historial de chat
  export async function getMyCollection() {
    const { data } = await api.get("/my-collection");
    if (!Array.isArray(data?.inventory) || !Array.isArray(data?.rewards)) {
      throw new Error("La respuesta del servidor no tiene el formato esperado para tu colección.");
    }
    return data;
  }

  export async function getMyChatHistory() {
    const { data } = await api.get("/my-chat-history");
    if (!Array.isArray(data)) {
      throw new Error("La respuesta del servidor no tiene el formato esperado para el historial.");
    }
    return data;
  }

  export async function sendChatMessage(question) {
    const { data } = await api.post("/my-chat-history", { pregunta_usuario: question });
    return data;
}