import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import recyclingImage from "../assets/img 1.jpg";
import bottlesImage from "../assets/img 2.jpg";
import seedlingImage from "../assets/img 3.jpg";
import plantingImage from "../assets/img 4.jpg";
import communityImage from "../assets/img 5.jpg";
import "../styles/carousel.css";

// El componente de carrusel reúne las imágenes del proyecto y sus mensajes.
const slides = [
  {
    image: recyclingImage,
    title: "Recicla con intención",
    text: "Separar y recuperar materiales ayuda a reducir los residuos.",
  },
  {
    image: bottlesImage,
    title: "Dale una segunda vida a los materiales",
    text: "Cada botella que se recupera evita que se convierta en un residuo más.",
  },
  {
    image: seedlingImage,
    title: "Siembra un futuro más verde",
    text: "Cuidar una planta hoy contribuye a un entorno más saludable mañana.",
  },
  {
    image: plantingImage,
    title: "El cambio empieza en comunidad",
    text: "Cuando colaboramos, podemos restaurar y cuidar nuestro entorno.",
  },
  {
    image: communityImage,
    title: "Pequeñas acciones, gran impacto",
    text: "Sembrar y cuidar la naturaleza es una tarea de todas las personas.",
  },
];

const Carousel = () => {
  const [currentSlide, setCurrentSlide] = useState(0);

  // Reinicia la espera al cambiar de slide, también cuando el cambio es manual.
  useEffect(() => {
    const timeout = setTimeout(() => {
      setCurrentSlide((previousSlide) => (previousSlide + 1) % slides.length);
    }, 4000);

    return () => clearTimeout(timeout);
  }, [currentSlide]);

  // Permite recorrer las imágenes manualmente desde los controles laterales.
  const showSlide = (direction) => {
    setCurrentSlide(
      (previousSlide) => (previousSlide + direction + slides.length) % slides.length,
    );
  };

  return (
    <section className="hero" aria-label="Descubre Eco-Pilot">
      <div className="hero-slider">
        <div className="hero-stage">
          {slides.map((slide, index) => (
            <div
              key={slide.title}
              className={`hero-slide ${index === currentSlide ? "active" : ""}`}
              aria-hidden={index !== currentSlide}
            >
              <img className="hero-image" src={slide.image} alt="" />
              <div className="hero-overlay" />
              <div className="hero-content">
                <span className="eyebrow">Eco-Pilot</span>
                <h1>{slide.title}</h1>
                <p>{slide.text}</p>
                <Link className="hero-cta" to="/nosotros">Conoce Eco-Pilot</Link>
              </div>
            </div>
          ))}
          <button
            type="button"
            className="slider-arrow slider-arrow--previous"
            onClick={() => showSlide(-1)}
            aria-label="Mostrar imagen anterior"
          >
            &#8249;
          </button>
          <button
            type="button"
            className="slider-arrow slider-arrow--next"
            onClick={() => showSlide(1)}
            aria-label="Mostrar imagen siguiente"
          >
            &#8250;
          </button>
        </div>
        {/* Ofrece las siguientes tres diapositivas como accesos rápidos. */}
        <div className="hero-thumbnails" role="group" aria-label="Próximas diapositivas">
          {[1, 2, 3].map((offset) => {
            const slideIndex = (currentSlide + offset) % slides.length;
            const slide = slides[slideIndex];
            return (
              <button
                key={slide.title}
                type="button"
                className="hero-thumbnail"
                onClick={() => setCurrentSlide(slideIndex)}
                aria-label={`Mostrar diapositiva: ${slide.title}`}
              >
                <img src={slide.image} alt="" />
              </button>
            );
          })}
        </div>
      </div>

      <div className="slider-dots" role="group" aria-label="Diapositivas del carrusel">
        {slides.map((slide, index) => (
          <button
            key={`${slide.title}-dot`}
            type="button"
            className={index === currentSlide ? "dot active" : "dot"}
            onClick={() => setCurrentSlide(index)}
            aria-label={`Mostrar diapositiva ${index + 1}: ${slide.title}`}
            aria-pressed={index === currentSlide}
          />
        ))}
      </div>
    </section>
  );
};

export default Carousel;