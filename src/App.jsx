import { useEffect, useState } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { getCurrentUser, signIn, signOut } from "./api/auth";
import Layout from "./layouts/Layout";
import Home from "./pages/Home";
import PuntosRecoleccion from "./pages/Puntosrecoleccion";
// Vista publica independiente para que cualquier usuario pueda sugerir un punto.
import RegistrarPunto from "./pages/RegistrarPunto";
// Página independiente que lista y filtra los puntos registrados por la comunidad.
import PuntosRegistrados from "./pages/PuntosRegistrados";
import Emprendimientos from "./pages/Emprendimientos";
import Manualidades from "./pages/Manualidades";
import Noticias from "./pages/Noticias";
import Reciclaje from "./pages/Reciclaje";
import Ranking from "./pages/Ranking";
import Perfil from "./pages/Perfil";
// Formulario independiente para crear, actualizar o borrar los datos del perfil.
import EditarPerfil from "./pages/EditarPerfil";
import Tienda from "./pages/Tienda";
import MiColeccion from "./pages/MiColeccion";
import Chatbot from "./pages/Chatbot";
import Conocimiento from "./pages/Conocimiento";
import Investigacion from "./pages/Investigacion";
import Login from "./pages/Login";
import Registro from "./pages/Registro";
import CompletarRegistro from "./pages/CompletarRegistro";
import Nosotros from "./pages/Nosotros";
import RequireAuth from "./components/RequireAuth";

// Usa el nombre persistido en el perfil y conserva el de la cuenta como respaldo.
function withProfileName(user, profile) {
  const profileName = [profile?.nombre, profile?.apellido].filter(Boolean).join(" ");
  return profileName ? { ...user, name: profileName } : user;
}

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Restaura la sesión existente sin depender de que el endpoint de perfil esté disponible.
  useEffect(() => {
    getCurrentUser()
      .then(setUser)
      .catch((requestError) => {
        setError(requestError.message);
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  // Actualiza el usuario local después de autenticarlo con Laravel.
  async function login(credentials) {
    const authenticatedUser = await signIn(credentials);
    setUser(authenticatedUser);
    setError("");
    return authenticatedUser;
  }

  // Limpia la sesión local después de cerrarla en Laravel.
  async function logout() {
    await signOut();
    setUser(null);
    setError("");
  }

  // Actualiza el saludo después de que la vista guarde el perfil en la API.
  function updateProfileName(profile) {
    setUser((currentUser) => (
      currentUser ? withProfileName(currentUser, profile) : currentUser
    ));
  }

  // Comparte los datos de sesión con los componentes que los necesitan.
  const auth = { user, loading, error, login, logout, updateProfileName };

  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout auth={auth} />}>
          <Route path="/" element={<Home />} />
          <Route path="/puntos" element={<PuntosRecoleccion auth={auth} />} />
          <Route path="/puntos/registrar" element={<RegistrarPunto auth={auth} />} />
          <Route path="/puntos/registrados" element={<PuntosRegistrados />} />
          <Route path="/emprendimientos" element={<Emprendimientos />} />
          <Route path="/manualidades" element={<Manualidades />} />
          <Route path="/tienda" element={<Tienda />} />
          <Route path="/nosotros" element={<Nosotros />} />
          <Route path="/recompensas" element={<Navigate to="/tienda" replace />} />
          <Route path="/conocimiento" element={<Conocimiento />} />
          <Route path="/investigacion" element={<Investigacion />} />
          <Route path="/noticias" element={<Noticias auth={auth} />} />
          <Route path="/reciclaje" element={<Reciclaje />} />
          <Route path="/ranking" element={<Ranking />} />
          <Route path="/comunidad" element={<Navigate to="/chatbot" replace />} />
          <Route element={<RequireAuth auth={auth} />}>
            <Route path="/perfil" element={<Perfil />} />
            {/* Restringe el formulario personal a una ruta separada y autenticada. */}
            <Route path="/perfil/editar" element={<EditarPerfil auth={auth} />} />
            <Route path="/coleccion" element={<MiColeccion />} />
            <Route path="/chatbot" element={<Chatbot />} />
          </Route>
        </Route>

        <Route path="/Login" element={<Login auth={auth} />} />
        <Route path="/Registro" element={<Registro />} />
        <Route path="/CompletarRegistro" element={<CompletarRegistro />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;