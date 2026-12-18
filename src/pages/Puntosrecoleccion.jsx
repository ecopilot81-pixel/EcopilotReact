import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

const puntosOficiales = [
  {
    id: "aremarpo",
    nombre: "AREMARPO",
    descripcion: "Asociación de Recolectores de Materiales Reciclables de Popayán.",
    direccion: "Carrera 4B Este # 11B-16, Popayán, Cauca",
    horario: "Lunes a viernes: 8:00 a. m. a 12:00 p. m. y 2:00 p. m. a 5:30 p. m.",
    sitio: "https://www.aremarpo.co/",
    imagen: "https://files.cdn-files-a.com/uploads/9475892/2000_67aa75e68617a-thumbnail.jpg",
    imagenAlt: "Publicidad oficial de AREMARPO",
    coordenadas: { lat: 2.4325386, lng: -76.6002859 },
  },
  {
    id: "asocampo",
    nombre: "ASOCAMPO",
    descripcion: "Asociación Ambientalista de Popayán · Centro de Acopio.",
    direccion: "Kilómetro 3, Bodega B1, Lote E Especial B, Río Blanco, Popayán, Cauca",
    horario: "Lunes a sábado: 8:00 a. m. a 5:00 p. m.",
    sitio: "https://asocampoa.wixsite.com/asocampo",
    imagen: "https://static.wixstatic.com/media/6ef5d9_a347951f32bc4ab8a2958929ac035503~mv2.jpeg/v1/crop/x_92,y_0,w_1060,h_864/fill/w_600,h_489,al_c,q_80,usm_0.66_1.00_0.01,enc_avif,quality_auto/WhatsApp%20Image%202018-10-08%20at%2009.28.48.jp.jpeg",
    imagenAlt: "Actividad real de ASOCAMPO relacionada con el reciclaje",
    paginaSocial: {
      etiqueta: "Facebook",
      url: "https://www.facebook.com/asocampo.ambiental/",
    },
    telefonos: [
      { etiqueta: "WhatsApp", numero: "+57 320 613 2786", enlace: "573206132786" },
      { etiqueta: "Celular alternativo", numero: "314 649 7297", enlace: "573146497297" },
      { etiqueta: "Línea fija", numero: "(602) 837 6287", enlace: "6028376287" },
    ],
    correo: "asocampo@hotmail.es",
    coordenadas: { lat: 2.506173, lng: -76.5497833 },
  },
  {
    id: "eco-campanario",
    nombre: "ECO Campanario",
    descripcion: "Punto de recepción ubicado en el Centro Comercial Campanario.",
    direccion: "Carrera 9 # 24AN-21, Comuna 1, Popayán, Cauca",
    sitio: "https://campanariopopayan.com/",
    coordenadas: { lat: 2.4592813, lng: -76.5950452 },
  },
];

function calcularDistancia(origen, destino) {
  const gradosARadianes = (grados) => (grados * Math.PI) / 180;
  const radioTierraKm = 6371;
  const diferenciaLatitud = gradosARadianes(destino.lat - origen.lat);
  const diferenciaLongitud = gradosARadianes(destino.lng - origen.lng);
  const latitudOrigen = gradosARadianes(origen.lat);
  const latitudDestino = gradosARadianes(destino.lat);
  const a =
    Math.sin(diferenciaLatitud / 2) ** 2 +
    Math.cos(latitudOrigen) *
      Math.cos(latitudDestino) *
      Math.sin(diferenciaLongitud / 2) ** 2;
  const fraccionDistancia = Math.min(1, Math.max(0, a));

  return (
    2 *
    radioTierraKm *
    Math.atan2(Math.sqrt(fraccionDistancia), Math.sqrt(1 - fraccionDistancia))
  );
}

function crearEnlaceRuta(punto, origen) {
  const parametros = new URLSearchParams({
    api: "1",
    destination: `${punto.nombre}, ${punto.direccion}`,
    travelmode: "driving",
  });

  if (origen) {
    parametros.set("origin", `${origen.lat},${origen.lng}`);
  }

  return `https://www.google.com/maps/dir/?${parametros.toString()}`;
}

// Crea y actualiza el mapa cuando cambia la ubicacion o el punto cercano.
function MapaPuntos({ puntoMasCercano, ubicacionUsuario }) {
  const mapaRef = useRef(null);

  useEffect(() => {
    const mapa = L.map(mapaRef.current);
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    }).addTo(mapa);

    const marcadores = puntosOficiales.map((punto, index) => {
      const esMasCercano = punto.id === puntoMasCercano?.id;
      const icono = L.divIcon({
        className: `punto-map-marker${esMasCercano ? " punto-map-marker--nearest" : ""}`,
        html: `<span>${index + 1}</span>`,
        iconSize: [36, 44],
        iconAnchor: [18, 42],
        popupAnchor: [0, -38],
      });
      const contenido = document.createElement("div");
      const nombre = document.createElement("strong");
      const direccion = document.createElement("p");
      const ruta = document.createElement("a");

      nombre.textContent = punto.nombre;
      direccion.textContent = punto.direccion;
      ruta.href = crearEnlaceRuta(punto, ubicacionUsuario);
      ruta.target = "_blank";
      ruta.rel = "noreferrer";
      ruta.textContent = "Ver ruta en Google Maps";
      contenido.append(nombre, direccion, ruta);

      return L.marker([punto.coordenadas.lat, punto.coordenadas.lng], { icon: icono })
        .addTo(mapa)
        .bindPopup(contenido);
    });

    if (ubicacionUsuario) {
      L.circleMarker([ubicacionUsuario.lat, ubicacionUsuario.lng], {
        radius: 8,
        color: "#fff",
        weight: 3,
        fillColor: "#2675e8",
        fillOpacity: 1,
      })
        .addTo(mapa)
        .bindPopup("Tu ubicación actual");
    }

    if (puntoMasCercano) {
      mapa.setView(
        [puntoMasCercano.coordenadas.lat, puntoMasCercano.coordenadas.lng],
        15,
      );
      marcadores[puntosOficiales.findIndex((punto) => punto.id === puntoMasCercano.id)].openPopup();
    } else {
      mapa.fitBounds(L.featureGroup(marcadores).getBounds().pad(0.15));
    }

    return () => mapa.remove();
  }, [puntoMasCercano, ubicacionUsuario]);

  return (
    <div
      ref={mapaRef}
      className="google-map"
      role="region"
      aria-label="Mapa interactivo de puntos de recolección"
    />
  );
}

export default function PuntosRecoleccion() {
  const routeLocation = useLocation();
  const navigate = useNavigate();
  const [buscandoCercano, setBuscandoCercano] = useState(false);

  const ubicacionUsuario = routeLocation.state?.ubicacionUsuario ?? null;
  const errorUbicacion = routeLocation.state?.errorUbicacion ?? "";

  function buscarPuntoMasCercano() {
    if (!navigator.geolocation) {
      navigate(routeLocation.pathname, {
        replace: true,
        state: {
          ...routeLocation.state,
          errorUbicacion: "Tu navegador no permite consultar la ubicación actual.",
        },
      });
      return;
    }

    setBuscandoCercano(true);
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        navigate(routeLocation.pathname, {
          replace: true,
          state: {
            ...routeLocation.state,
            ubicacionUsuario: { lat: coords.latitude, lng: coords.longitude },
            errorUbicacion: "",
          },
        });
        setBuscandoCercano(false);
      },
      (errorGeolocalizacion) => {
        const mensajes = {
          1: "Permite el acceso a tu ubicación para encontrar el punto más cercano.",
          2: "No fue posible determinar tu ubicación. Inténtalo de nuevo.",
          3: "La consulta de ubicación tardó demasiado. Inténtalo de nuevo.",
        };
        navigate(routeLocation.pathname, {
          replace: true,
          state: {
            ...routeLocation.state,
            errorUbicacion:
              mensajes[errorGeolocalizacion.code] || "No fue posible consultar tu ubicación.",
          },
        });
        setBuscandoCercano(false);
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 },
    );
  }

  const puntoMasCercano =
    ubicacionUsuario && puntosOficiales.length > 0
      ? puntosOficiales.reduce((masCercano, punto) =>
          calcularDistancia(ubicacionUsuario, punto.coordenadas) <
          calcularDistancia(ubicacionUsuario, masCercano.coordenadas)
            ? punto
            : masCercano,
        )
      : null;

  return (
    <div className="puntos-container">
      <header className="puntos-header">
        <h1>Puntos de Recolección en Popayán</h1>
        <p>Encuentra puntos oficiales para llevar materiales reciclables.</p>
      </header>

      <div className="puntos-content-layout">
        <section className="mapa-section">
          <div className="mapa-section__heading">
            {/* Se elimina el titulo para dejar el mapa como unico contenido principal. */}
            <button
              type="button"
              className="puntos-nearest-button"
              onClick={buscarPuntoMasCercano}
              disabled={buscandoCercano}
            >
              {buscandoCercano ? "Buscando ubicación..." : "Usar mi ubicación"}
            </button>
          </div>
          {/* Se elimina el texto explicativo; los controles permanecen visibles e intuitivos. */}
          {errorUbicacion && (
            <p role="alert" className="visual-data-message visual-data-message--error">
              {errorUbicacion}
            </p>
          )}
          <div className="mapa-box">
            <MapaPuntos
              puntoMasCercano={puntoMasCercano}
              ubicacionUsuario={ubicacionUsuario}
            />
          </div>
          <div className="mapa-section__actions">
            {/* Crear punto abre una vista independiente para usuarios autenticados o invitados. */}
            <button
              type="button"
              className="puntos-nearest-button"
              onClick={() => navigate("/puntos/registrar")}
            >
              Crear punto
            </button>
          </div>
          {puntoMasCercano && (
            <div className="punto-nearest-result" role="status">
              <p>
                El punto más cercano es <strong>{puntoMasCercano.nombre}</strong>:{" "}
                {puntoMasCercano.direccion}
              </p>
              <a
                className="punto-card__link"
                href={crearEnlaceRuta(puntoMasCercano, ubicacionUsuario)}
                target="_blank"
                rel="noreferrer"
              >
                Iniciar ruta
              </a>
            </div>
          )}
        </section>

        <section className="ubicaciones-section">
          {/* Mantiene visibles los puntos oficiales sin mezclar el listado adicional. */}
          <div className="puntos-list-heading">
            <h2>Puntos oficiales</h2>
            <span className="visual-tag">{puntosOficiales.length} puntos</span>
          </div>
          <div className="puntos-list">
            {puntosOficiales.map((punto) => (
              <article className="punto-card" key={punto.id}>
                {/* Solo muestra imágenes reales obtenidas de fuentes oficiales. */}
                {punto.imagen && (
                  <img
                    className="punto-card__image"
                    src={punto.imagen}
                    alt={punto.imagenAlt}
                    loading="lazy"
                  />
                )}
                <div className="punto-card__heading">
                  <h3>{punto.nombre}</h3>
                </div>
                <p>{punto.descripcion}</p>
                <p><strong>Dirección:</strong> {punto.direccion}</p>
                {punto.horario && <p><strong>Horario:</strong> {punto.horario}</p>}
                {punto.telefonos?.map((telefono) => (
                  <p key={telefono.etiqueta}>
                    <strong>{telefono.etiqueta}:</strong>{" "}
                    <a href={`tel:${telefono.enlace}`}>{telefono.numero}</a>
                  </p>
                ))}
                {punto.correo && (
                  <p>
                    <strong>Correo:</strong> <a href={`mailto:${punto.correo}`}>{punto.correo}</a>
                  </p>
                )}
                <div className="punto-card__actions">
                  <a
                    className="punto-card__link"
                    href={punto.sitio}
                    target="_blank"
                    rel="noreferrer"
                  >
                    Sitio oficial
                  </a>
                  {punto.paginaSocial && (
                    <a
                      className="punto-card__link punto-card__link--secondary"
                      href={punto.paginaSocial.url}
                      target="_blank"
                      rel="noreferrer"
                    >
                      {punto.paginaSocial.etiqueta}
                    </a>
                  )}
                  <a
                    className="punto-card__link punto-card__link--secondary"
                    href={crearEnlaceRuta(punto, ubicacionUsuario)}
                    target="_blank"
                    rel="noreferrer"
                  >
                    Ruta en Maps
                  </a>
                </div>
              </article>
            ))}
          </div>
          {/* Abre la vista JSX independiente donde se gestionan los puntos registrados. */}
          <div className="mas-puntos">
            <button
              type="button"
              className="puntos-nearest-button mas-puntos__toggle"
              onClick={() => navigate("/puntos/registrados")}
            >
              Más puntos
              <span aria-hidden="true">+</span>
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
