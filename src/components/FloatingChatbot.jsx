import { useCallback, useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import titiAvatar from "../assets/titi-cabeciblanco.png";

const DRAG_THRESHOLD = 5;

function rectanglesOverlap(first, second) {
  return (
    first.left <= second.right &&
    first.right >= second.left &&
    first.top <= second.bottom &&
    first.bottom >= second.top
  );
}

export default function FloatingChatbot() {
  const location = useLocation();
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);
  const [position, setPosition] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [overlapsMenu, setOverlapsMenu] = useState(false);
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([
    {
      sender: "titi",
      text: "Hola, ¿en qué puedo ayudarte?",
    },
  ]);
  const chatbotRef = useRef(null);
  const dragStart = useRef(null);
  const didDrag = useRef(false);

  function normalizeQuestion(question) {
    return question
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[¿?¡!,.;:]/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  function getAssistantResponse(question) {
    const normalizedQuestion = normalizeQuestion(question);
    const response = (text, destination, actionLabel) => ({
      text,
      destination,
      actionLabel,
    });

    if (/^(hola|buenas|buenos dias|buenas tardes|buenas noches|ayuda)$/.test(normalizedQuestion)) {
      return response("¡Hola! ¿En qué puedo ayudarte? Puedo orientarte sobre reciclaje, puntos de recolección, manualidades y las funciones de Eco-Pilot.");
    }

    if (/(^|\s)(juega|juego|juegos|jugar|jugando)(?=\s|$)/.test(normalizedQuestion)) {
      return response(
        "En Eco-Pilot web todavía no tenemos juegos disponibles, pero sí tenemos un gran juego en nuestra versión móvil para iPhone y Android. El enlace de descarga aún no está disponible; cuando lo tengamos, lo agregaremos aquí.",
      );
    }

    if (
      normalizedQuestion.includes("punto cercano") ||
      normalizedQuestion.includes("punto de recoleccion") ||
      normalizedQuestion.includes("puntos de recoleccion") ||
      normalizedQuestion.includes("centro de acopio") ||
      normalizedQuestion.includes("dejar mi reciclaje") ||
      normalizedQuestion.includes("dejo mi reciclaje") ||
      normalizedQuestion.includes("llevar mi reciclaje") ||
      normalizedQuestion.includes("entregar mi reciclaje") ||
      normalizedQuestion.includes("donde dejo") ||
      normalizedQuestion.includes("donde llevo") ||
      (normalizedQuestion.includes("donde") &&
        ["llevar", "dejar", "dejo", "llevo", "entregar", "depositar", "reciclar", "residuo", "material"]
          .some((keyword) => normalizedQuestion.includes(keyword)))
    ) {
      return response(
        "En Puntos de recolección puedes consultar centros de acopio, direcciones, horarios y rutas para llevar tus materiales.",
        "/puntos",
        "Ver puntos de recolección",
      );
    }

    if (
      normalizedQuestion.includes("manualidad") ||
      normalizedQuestion.includes("que puedo hacer con mi reciclaje") ||
      normalizedQuestion.includes("que hacer con mi reciclaje") ||
      ((normalizedQuestion.includes("que puedo hacer") ||
        normalizedQuestion.includes("que cosas puedo hacer")) &&
        (normalizedQuestion.includes("material") || normalizedQuestion.includes("recicl"))) ||
      normalizedQuestion.includes("que puedo crear") ||
      normalizedQuestion.includes("reutilizar") ||
      normalizedQuestion.includes("ideas para reciclar")
    ) {
      return response(
        "Puedes reutilizar botellas PET como macetas o portalápices y cajas de cartón como organizadores. En Manualidades encontrarás ideas y los tutoriales disponibles. Usa materiales limpios y secos.",
        "/manualidades",
        "Ir a Manualidades",
      );
    }

    if (
      normalizedQuestion.includes("investigacion") ||
      normalizedQuestion.includes("investigar") ||
      normalizedQuestion.includes("estudio") ||
      normalizedQuestion.includes("cientifico") ||
      normalizedQuestion.includes("ciencia")
    ) {
      return response(
        "La sección Investigación reúne recursos e iniciativas sobre sostenibilidad y cuidado del medio ambiente. Allí podrás consultar el contenido disponible.",
        "/investigacion",
        "Ver investigaciones",
      );
    }

    if (
      normalizedQuestion.includes("noticia") ||
      normalizedQuestion.includes("actualidad") ||
      normalizedQuestion.includes("publicacion")
    ) {
      return response(
        "En Noticias puedes consultar publicaciones ambientales y filtrar el contenido disponible por categoría.",
        "/noticias",
        "Ir a Noticias",
      );
    }

    if (
      normalizedQuestion.includes("informacion") &&
      (normalizedQuestion.includes("medio ambiente") ||
        normalizedQuestion.includes("ambiental") ||
        normalizedQuestion.includes("sostenibilidad"))
    ) {
      return response(
        "En Conocimiento encontrarás accesos a noticias e investigaciones sobre sostenibilidad y medio ambiente.",
        "/conocimiento",
        "Explorar Conocimiento",
      );
    }

    if (normalizedQuestion.includes("eco pilot") || normalizedQuestion.includes("ecopilot")) {
      return response(
        "Eco-Pilot es una app que facilita el reciclaje: reúne información sobre materiales, puntos de recolección, manualidades, noticias e iniciativas ambientales.",
        "/nosotros",
        "Conocer Eco-Pilot",
      );
    }

    if (
      normalizedQuestion.includes("clasificar") ||
      normalizedQuestion.includes("separar") ||
      normalizedQuestion.includes("clasificacion")
    ) {
      return response(
        "Separa los materiales por tipo: PET, cartón, latas de aluminio y papel de oficina. Mantenlos limpios y secos; quita la cinta del cartón y los clips del papel. En Reciclaje puedes ver las indicaciones de cada material.",
        "/reciclaje",
        "Ver materiales e indicaciones",
      );
    }

    if (
      (normalizedQuestion.includes("que no") &&
        (normalizedQuestion.includes("recicl") ||
          normalizedQuestion.includes("reciclar") ||
          normalizedQuestion.includes("reclicar") ||
          normalizedQuestion.includes("llevar"))) ||
      normalizedQuestion.includes("que no reciben") ||
      normalizedQuestion.includes("que no aceptan") ||
      normalizedQuestion.includes("que no se puede reciclar") ||
      normalizedQuestion.includes("no es reciclable") ||
      normalizedQuestion.includes("no son reciclables")
    ) {
      return response(
        "El catálogo actual de Eco-Pilot acepta botellas PET, cartón corrugado, latas de aluminio y papel de oficina. No puedo confirmar que otros residuos sean recibidos: consulta primero al punto de recolección y no entregues los materiales aceptados sucios o mojados.",
        "/reciclaje",
        "Ver catálogo de reciclaje",
      );
    }

    if (
      ((normalizedQuestion.includes("que puedo") ||
        normalizedQuestion.includes("que se puede") ||
        normalizedQuestion.includes("cuales")) &&
        (normalizedQuestion.includes("recicl") ||
          normalizedQuestion.includes("reciclar") ||
          normalizedQuestion.includes("reclicar"))) ||
      normalizedQuestion.includes("que puedo llevar") ||
      normalizedQuestion.includes("que materiales") ||
      normalizedQuestion.includes("materiales reciclables") ||
      normalizedQuestion.includes("materiales aceptados")
    ) {
      return response(
        "Según el catálogo actual de Eco-Pilot, puedes reciclar botellas PET, cartón corrugado, latas de aluminio y papel de oficina. Prepara el PET limpio, seco y aplastado; el cartón seco y sin cinta; las latas enjuagadas; y el papel sin clips ni ganchos. La aceptación de otros residuos depende del punto de recolección.",
        "/reciclaje",
        "Ver catálogo e indicaciones",
      );
    }

    if (
      normalizedQuestion.includes("como reciclar") ||
      normalizedQuestion.includes("como se recicla") ||
      normalizedQuestion.includes("como reciclo") ||
      normalizedQuestion.includes("como reciclarse")
    ) {
      return response(
        "Empieza separando los materiales por tipo y entregándolos limpios y secos. En Eco-Pilot, prepara las botellas PET lavándolas, secándolas y aplastándolas; entrega el cartón seco y sin cinta; enjuaga las latas; y quita clips o ganchos del papel de oficina. Confirma con el punto si recibe materiales que no aparecen en el catálogo.",
        "/reciclaje",
        "Ver catálogo e indicaciones",
      );
    }

    if (
      normalizedQuestion.includes("que es reciclar") ||
      normalizedQuestion.includes("que es el reciclaje") ||
      normalizedQuestion.includes("que significa reciclar") ||
      normalizedQuestion.includes("que significa el reciclaje")
    ) {
      return response(
        "Reciclar es recuperar materiales de residuos y procesarlos para que puedan usarse como materia prima o en nuevos productos. Para que puedan aprovecharse, hay que separarlos y prepararlos según las indicaciones del sistema de recolección local.",
        "/reciclaje",
        "Ver materiales e indicaciones",
      );
    }

    if (normalizedQuestion.includes("tienda") || normalizedQuestion.includes("recompensa")) {
      return response(
        "En Tienda puedes ver las recompensas disponibles. Tu perfil muestra tus puntos.",
        "/tienda",
        "Ir a Tienda",
      );
    }

    if (normalizedQuestion.includes("perfil") || normalizedQuestion.includes("mis puntos")) {
      return response("En tu perfil puedes consultar tus datos y actividades.", "/perfil", "Ir a mi perfil");
    }

    if (normalizedQuestion.includes("coleccion") || normalizedQuestion.includes("inventario")) {
      return response("En Mi colección puedes consultar los elementos de tu colección.", "/coleccion", "Ir a Mi colección");
    }

    if (normalizedQuestion.includes("conocimiento") || normalizedQuestion.includes("contenido educativo")) {
      return response(
        "En Conocimiento encontrarás accesos a publicaciones y recursos sobre sostenibilidad y medio ambiente.",
        "/conocimiento",
        "Ir a Conocimiento",
      );
    }

    if (normalizedQuestion.includes("ranking") || normalizedQuestion.includes("clasificacion de usuarios")) {
      return response("Consulta el ranking para ver la clasificación de la comunidad.", "/ranking", "Ver ranking");
    }

    if (normalizedQuestion.includes("recicl")) {
      return response(
        "En Reciclaje puedes consultar materiales aceptados e indicaciones. Si buscas dónde entregarlos, abre Puntos de recolección.",
        "/reciclaje",
        "Ir a Reciclaje",
      );
    }

    return response("Puedo orientarte y llevarte a la sección de Eco-Pilot relacionada con tu pregunta. Prueba con reciclaje, puntos, manualidades, noticias o investigaciones.");
  }

  function sendMessage(text) {
    const cleanText = text.trim();
    if (!cleanText) return;

    const assistantResponse = getAssistantResponse(cleanText);
    setMessages((current) => [
      ...current,
      { sender: "user", text: cleanText },
      { sender: "titi", ...assistantResponse },
    ]);
    setMessage("");
  }

  function openSection(path) {
    navigate(path);
    setIsOpen(false);
  }

  function handleSubmit(event) {
    event.preventDefault();
    sendMessage(message);
  }

  const updateMenuOverlap = useCallback(() => {
    const menu = document.querySelector(".navigation-menu__dropdown");
    const chatbot = chatbotRef.current;
    const overlap = Boolean(
      menu &&
      chatbot &&
      !menu.hidden &&
      rectanglesOverlap(menu.getBoundingClientRect(), chatbot.getBoundingClientRect())
    );

    setOverlapsMenu((current) => (current === overlap ? current : overlap));
  }, []);

  useEffect(() => {
    const menu = document.querySelector(".navigation-menu__dropdown");
    const chatbot = chatbotRef.current;
    if (!menu || !chatbot) return undefined;

    const menuObserver = new MutationObserver(updateMenuOverlap);
    const resizeObserver = new ResizeObserver(updateMenuOverlap);
    menuObserver.observe(menu, { attributes: true, attributeFilter: ["hidden"] });
    resizeObserver.observe(menu);
    resizeObserver.observe(chatbot);
    window.addEventListener("resize", updateMenuOverlap);
    window.addEventListener("scroll", updateMenuOverlap, true);
    menu.addEventListener("animationend", updateMenuOverlap);
    updateMenuOverlap();

    return () => {
      menuObserver.disconnect();
      resizeObserver.disconnect();
      window.removeEventListener("resize", updateMenuOverlap);
      window.removeEventListener("scroll", updateMenuOverlap, true);
      menu.removeEventListener("animationend", updateMenuOverlap);
    };
  }, [updateMenuOverlap]);

  useEffect(() => {
    updateMenuOverlap();
  }, [position, isOpen, updateMenuOverlap]);

  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  function handlePointerDown(event) {
    if (event.button !== 0) return;

    const bounds = event.currentTarget.getBoundingClientRect();
    dragStart.current = {
      pointerX: event.clientX,
      pointerY: event.clientY,
      left: bounds.left,
      top: bounds.top,
      width: bounds.width,
      height: bounds.height,
    };
    didDrag.current = false;
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function handlePointerMove(event) {
    if (!dragStart.current) return;

    const deltaX = event.clientX - dragStart.current.pointerX;
    const deltaY = event.clientY - dragStart.current.pointerY;

    if (
      !didDrag.current &&
      Math.hypot(deltaX, deltaY) < DRAG_THRESHOLD
    ) {
      return;
    }

    didDrag.current = true;
    setIsDragging(true);
    setPosition({
      x: Math.max(
        8,
        Math.min(
          window.innerWidth - dragStart.current.width - 8,
          dragStart.current.left + deltaX
        )
      ),
      y: Math.max(
        8,
        Math.min(
          window.innerHeight - dragStart.current.height - 8,
          dragStart.current.top + deltaY
        )
      ),
    });
  }

  function handlePointerUp() {
    dragStart.current = null;
    setIsDragging(false);
  }

  function handlePointerCancel() {
    dragStart.current = null;
    didDrag.current = false;
    setIsDragging(false);
  }

  function handleWidgetClick() {
    if (didDrag.current) {
      didDrag.current = false;
      return;
    }
    setIsOpen(true);
  }

  const widgetPosition = position
    ? { left: `${position.x}px`, top: `${position.y}px`, right: "auto", bottom: "auto" }
    : undefined;
  const isProfilePage = location.pathname === "/perfil";

  return (
    <aside
      ref={chatbotRef}
      className={`floating-chatbot${overlapsMenu ? " floating-chatbot--menu-overlap" : ""}${isProfilePage ? " floating-chatbot--profile" : ""}`}
      style={widgetPosition}
      aria-label="Chat con Tití"
    >
      {isOpen && (
        <section className="floating-chatbot__panel" aria-labelledby="floating-chatbot-title">
          <header className="floating-chatbot__header">
            <div>
              <h2 id="floating-chatbot-title">Chat con Tití</h2>
              <p>Asistente de Eco-Pilot</p>
            </div>
            <button
              className="floating-chatbot__close"
              type="button"
              aria-label="Cerrar chat"
              onClick={() => setIsOpen(false)}
            >
              ×
            </button>
          </header>
          <div className="floating-chatbot__messages" aria-live="polite" aria-label="Conversación con Tití">
            {messages.map((chatMessage, index) => (
              <div
                className={`floating-chatbot__message floating-chatbot__message--${chatMessage.sender}`}
                key={`${chatMessage.sender}-${index}`}
              >
                <p>{chatMessage.text}</p>
                {chatMessage.destination && (
                  <button
                    className="floating-chatbot__action"
                    type="button"
                    onClick={() => openSection(chatMessage.destination)}
                  >
                    {chatMessage.actionLabel}
                    <span aria-hidden="true"> →</span>
                  </button>
                )}
              </div>
            ))}
          </div>
          <div className="floating-chatbot__suggestions" aria-label="Preguntas sugeridas">
            {["¿Cómo reciclar?", "Puntos cercanos", "Ver recompensas"].map((suggestion) => (
              <button
                type="button"
                key={suggestion}
                onClick={() => sendMessage(suggestion)}
              >
                {suggestion}
              </button>
            ))}
          </div>
          <form className="floating-chatbot__composer" onSubmit={handleSubmit}>
            <input
              type="text"
              aria-label="Mensaje"
              placeholder="Escribe tu pregunta..."
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              maxLength={500}
            />
            <button type="submit" aria-label="Enviar mensaje" disabled={!message.trim()}>
              ↑
            </button>
          </form>
        </section>
      )}

      <button
        className={`floating-chatbot__welcome${isDragging ? " is-dragging" : ""}`}
        type="button"
        aria-label="Hola, soy Tití. ¿En qué puedo ayudarte?"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerCancel}
        onClick={handleWidgetClick}
      >
        <span>Hola, soy Tití. ¿En qué puedo ayudarte?</span>
        <img src={titiAvatar} alt="" draggable="false" />
      </button>
    </aside>
  );
}
