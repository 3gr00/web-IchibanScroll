import { useEffect, useRef, useState } from 'react'; // Importamos hooks básicos de React
import { gsap } from 'gsap'; // Importamos el motor de animaciones GSAP
import { ScrollTrigger } from 'gsap/ScrollTrigger'; // Importamos el plugin para animar según el scroll
import './App.css'; // Estilos CSS

// Registramos el plugin ScrollTrigger en GSAP para habilitar sus funciones
gsap.registerPlugin(ScrollTrigger);

function App() {
  // Creamos referencias (refs) para acceder a los elementos del DOM directamente sin re-renderizar
  const imgRef = useRef(null);      // Referencia para la etiqueta <img> de la moto
  const sectionRef = useRef(null);  // Referencia para el <main> (el contenedor que marca la altura del scroll)
  const textRef = useRef(null);     // Referencia para el <div> del texto informativo
  
  // Estado para manejar la pantalla de carga inicial
  const [loading, setLoading] = useState(true);
  
  // Constante para definir el total de imágenes (frames) de la secuencia
  const MAX_FRAMES = 151;

  // --- PRIMER EFFECT: Lógica de precarga de imágenes ---
  // Esto evita que la animación parpadee al descargar las imágenes por primera vez
  useEffect(() => {
    let loadedCount = 0; // Contador interno de imágenes descargadas
    
    for (let i = 1; i <= MAX_FRAMES; i++) {
      const img = new Image(); // Creamos un objeto de imagen en memoria (no visible)
      const id = i.toString().padStart(3, '0'); // Convertimos el número a formato '001', '002', etc.
      
      // Asignamos la ruta. Nota: es recomendable usar la carpeta 'public' para esto
      img.src = `../src/assets/frames/moto-${id}.webp`; 
      
      // Cuando la imagen se descarga con éxito
      img.onload = () => {
        loadedCount++;
        // Si el contador llega al máximo, cambiamos el estado para quitar el loader
        if (loadedCount === MAX_FRAMES) setLoading(false);
      };

      // Si una imagen falla (error 404), sumamos igual para no bloquear la carga de la web
      img.onerror = () => {
        loadedCount++;
        if (loadedCount === MAX_FRAMES) setLoading(false);
      };
    }
  }, []); // Se ejecuta solo una vez al montar la aplicación

  // --- SEGUNDO EFFECT: Configuración de la animación GSAP ---
  // Este efecto depende del estado 'loading'; solo corre cuando las fotos están listas
  useEffect(() => {
    if (loading) return; // Si aún carga, no ejecutamos la animación

    // Objeto ficticio para que GSAP anime una propiedad numérica de 1 a 151
    const airbnb = { frame: 1 };
    
    // Creamos una línea de tiempo (timeline) vinculada al scroll
    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: sectionRef.current, // El elemento que dispara el scroll (el main)
        start: "top top",           // La animación empieza cuando el top del main toca el top de la pantalla
        end: "bottom bottom",       // Termina cuando el fondo del main llega al fondo de la pantalla
        scrub: 1,                   // Suavizado: la animación tarda 1s en alcanzar la posición del scroll
      }
    });

    // 1. Animamos el cambio de frames de la moto
    tl.to(airbnb, {
      frame: MAX_FRAMES, // Destino: frame 151
      snap: "frame",     // Fuerza a que el número sea entero (evita decimales al buscar la foto)
      ease: "none",      // Sin aceleración, para que vaya exactamente con el dedo/ratón
      onUpdate: () => {
        // Esta función se ejecuta en cada pequeño movimiento del scroll
        if (imgRef.current) {
          const id = Math.round(airbnb.frame).toString().padStart(3, '0');
          // Cambiamos el atributo src de la imagen real por el nuevo frame
          imgRef.current.src = `../src/assets/frames/moto-${id}.webp`;
        }
      }
    }, 0); // El '0' indica que esta animación empieza al segundo 0 del scroll

    // 2. Animamos la entrada y salida del texto
    tl.fromTo(textRef.current, 
      { x: "-100%", opacity: 0 },           // Estado inicial: fuera por la izquierda y transparente
      { x: "0%", opacity: 1, duration: 0.5 }, // Aparece en su sitio al avanzar el scroll
      0.2 // Empieza cuando el usuario ha bajado un 20% del recorrido total
    )
    .to(textRef.current, 
      { x: "50%", opacity: 0, duration: 0.5 }, // Se desplaza a la derecha y desaparece
      0.7 // Empieza a desaparecer cuando el usuario llega al 70% del scroll
    );

    // Limpieza: Al cerrar el componente, destruimos las animaciones para liberar memoria
    return () => {
      tl.kill(); 
      ScrollTrigger.getAll().forEach(t => t.kill());
    };
  }, [loading]); // Se vuelve a ejecutar cuando 'loading' pasa de true a false

  // Renderizado condicional para la pantalla de carga
  if (loading) return (
    <div className="loader">
      <div className="spinner"></div>
      <p>Cargando experiencia...</p>
    </div>
  );

  return (
    <main ref={sectionRef}> {/* Referenciamos el main para que ScrollTrigger sepa cuánto medir */}
      <header>
        <img src="../src/assets/logo.png" alt="Logo" className="logo" />
      </header>

      {/* Imagen principal que se queda fija por CSS y cambia por GSAP */}
      <img 
        ref={imgRef} 
        src='../src/assets/frames/moto-001.webp' 
        className="moto-frame" 
        alt="Moto" 
      />

      {/* Bloque de texto que se anima lateralmente */}
      <div className="info-container" ref={textRef}>
        <h2>MOTOR V-TWIN 1200cc</h2>
        <p>Potencia pura en cada revolución.</p>
      </div>

      {/* Bloque del div que tapa la iamgen */}
      <div>

      </div>

    </main>
  );
}

export default App;
