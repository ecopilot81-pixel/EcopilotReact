import { Outlet } from "react-router-dom";
import Footer from "../components/Footer";
import FloatingChatbot from "../components/FloatingChatbot";
import Header from "../components/Header";

export default function Layout({ auth }) {
  return (
    <div className="app">
      <Header auth={auth} />

      <main className="contenido">
        <Outlet />
      </main>

      <Footer />
      <FloatingChatbot />
    </div>
  );
}
