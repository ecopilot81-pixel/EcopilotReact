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
    const { data } = await api.get("/my-profile");
    return data;
  }

  export async function saveMyProfile(profileData) {
    profileData.append("_method", "PUT");
    const { data } = await api.post("/my-profile", profileData);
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