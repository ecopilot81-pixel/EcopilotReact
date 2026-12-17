import Navbar from "./Navbar";

export default function Header({ auth }) {
  return (
    <header className="app-header">
      <Navbar auth={auth} />
    </header>
  );
}
