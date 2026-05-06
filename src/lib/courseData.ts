import { LessonLevel } from '../types';

export interface CourseMetadata {
  title: string;
  description?: string;
  thumbnail?: string;
  levels: {
    [key in LessonLevel]: {
      lessons: {
        title: string;
        theme: string;
        contentPreview: string; // Brief description to guide content generation
      }[];
      evaluation: {
        questions: {
          question: string;
          options: string[];
          correctAnswer: number;
          explanation: string;
        }[];
      };
    };
  };
}

export const COURSES_METADATA: Record<string, CourseMetadata> = {
  "Estilista en Belleza": {
    title: "Estilista en Belleza",
    levels: {
      easy: {
        lessons: [
          { title: "Fundamentos de la Estética", theme: "Higiene y seguridad en el salón", contentPreview: "Conceptos básicos de esterilización, atención al cliente y ética profesional en el entorno de la belleza." }
        ],
        evaluation: {
          questions: [
            { question: "¿Cuál es el primer paso antes de atender a un cliente?", options: ["Empezar el corte", "Lavarse las manos y esterilizar herramientas", "Cobrar el servicio", "Preguntar el nombre"], correctAnswer: 1, explanation: "La higiene es fundamental para prevenir infecciones y mantener estándares profesionales." }
          ]
        }
      },
      intermediate: {
        lessons: [
          { title: "Colorimetría Básica", theme: "Teoría del color aplicada al cabello", contentPreview: "Círculo cromático, pigmentos naturales y selección de tonos para diferentes tipos de cabello." },
          { title: "Corte y Estructura", theme: "Técnicas de partición y ángulos de corte", contentPreview: "División de la cabeza por zonas y manejo técnico de tijeras para cortes rectos." }
        ],
        evaluation: {
          questions: [
            { question: "En colorimetría, ¿qué color neutraliza al naranja?", options: ["Verde", "Rojo", "Azul", "Violeta"], correctAnswer: 2, explanation: "El azul es el color opuesto al naranja en el círculo cromático y se usa para neutralizarlo." },
            { question: "¿Qué ángulo de corte se utiliza para crear capas?", options: ["0 grados", "90 grados o más", "45 grados fijos", "180 grados únicamente"], correctAnswer: 1, explanation: "Los ángulos superiores a 90 grados permiten la elevación del cabello para crear capas y volumen." }
          ]
        }
      },
      difficult: {
        lessons: [
          { title: "Química Capilar Avanzada", theme: "Procesos químicos y salud del cabello", contentPreview: "Decoloraciones extremas, permanentes y tratamientos de reestructuración profunda con polímeros." },
          { title: "Tendencias de Vanguardia", theme: "Estilos modernos y alta peluquería", contentPreview: "Técnicas de Balayage avanzado, cortes asimétricos modernos y acabados de alta definición para pasarela." }
        ],
        evaluation: {
          questions: [
            { question: "¿Qué factor determina el tiempo de exposición en una decoloración?", options: ["El precio del servicio", "La porosidad y salud de la fibra capilar", "El clima del día", "El color de ojos del cliente"], correctAnswer: 1, explanation: "La porosidad determina qué tan rápido penetra el químico sin dañar la estructura interna de la fibra capilar." }
          ]
        }
      }
    }
  },
  "Uñas Acrílicas": {
    title: "Uñas Acrílicas",
    levels: {
      easy: {
        lessons: [
          { title: "Anatomía de la Uña", theme: "Estructura natural y preparación", contentPreview: "Estudio de las capas de la uña natural, retiro técnico de cutícula y limado de preparación para adherencia." }
        ],
        evaluation: {
          questions: [
            { question: "¿Por qué es vital retirar la cutícula correctamente?", options: ["Para que brille más", "Para prevenir levantamientos del producto", "Para que la uña crezca más rápido", "No es necesario retirarla"], correctAnswer: 1, explanation: "La piel restante en la placa de la uña impide que el acrílico se adhiera correctamente, causando desprendimientos." }
          ]
        }
      },
      intermediate: {
        lessons: [
          { title: "Control del Polímero", theme: "Ratio monómero-polvo y manejo de perlas", contentPreview: "Dominio de la consistencia del acrílico, aplicación en tres perlas y nivelación de superficie." },
          { title: "Estructuras Comerciales", theme: "Formas Square y Coffin", contentPreview: "Colocación de moldes, estructura de limado para formas básicas y balance de la uña." }
        ],
        evaluation: {
          questions: [
            { question: "¿Cuál es la consistencia ideal de una perla de acrílico?", options: ["Muy líquida", "Seca y arenosa", "Cremosa y brillante", "Pura humedad"], correctAnswer: 2, explanation: "Una perla cremosa permite el moldeado correcto sin escurrirse por los laterales." }
          ]
        }
      },
      difficult: {
        lessons: [
          { title: "Diseño 3D y Relieve", theme: "Escultura artística tridimensional", contentPreview: "Técnicas de esculpido de flores en 3D, bajo relieve y encapsulados con decoraciones complejas." },
          { title: "Perfeccionamiento de Ápice", theme: "Resistencia estructural avanzada", contentPreview: "Construcción del punto de tensión (Ápice) para uñas extralargas y técnicas de limado de alta precisión." }
        ],
        evaluation: {
          questions: [
            { question: "¿Cuál es la función del Ápice en una uña larga?", options: ["Decoración", "Proporcionar resistencia ante golpes", "Hacer la uña más pesada", "Ninguna"], correctAnswer: 1, explanation: "El ápice refuerza la zona de mayor tensión (zona de estrés) para evitar fracturas dolorosas." }
          ]
        }
      }
    }
  },
  "Auxiliar de Enfermería": {
    title: "Auxiliar de Enfermería",
    levels: {
      easy: {
        lessons: [
          { title: "Signos Vitales I", theme: "Monitoreo básico: Presión y Pulso", contentPreview: "Técnicas correctas de medición de presión arterial y frecuencia cardíaca en reposo." }
        ],
        evaluation: {
          questions: [
            { question: "¿Cuál es el rango normal de presión arterial en adultos?", options: ["150/90 mmHg", "120/80 mmHg", "100/60 mmHg", "140/100 mmHg"], correctAnswer: 1, explanation: "120/80 es el estándar internacional para adultos sanos." }
          ]
        }
      },
      intermediate: {
        lessons: [
          { title: "Cuidado de Heridas", theme: "Asepsia, limpieza y curación", contentPreview: "Protocolos de limpieza de heridas quirúrgicas y traumáticas, uso de antisépticos y vendajes." },
          { title: "Farmacología Básica", theme: "Administración segura de medicamentos", contentPreview: "Los '10 correctos' de enfermería y vías de administración más comunes (oral, IM, SC)." }
        ],
        evaluation: {
          questions: [
            { question: "En la curación de heridas, se debe limpiar de:", options: ["Afuera hacia adentro", "Centro hacia la periferia", "Abajo hacia arriba", "Cualquier dirección"], correctAnswer: 1, explanation: "La limpieza del centro hacia afuera reduce el riesgo de arrastrar bacterias de la piel sana hacia la herida." }
          ]
        }
      },
      difficult: {
        lessons: [
          { title: "Soporte Vital Básico", theme: "RCP y maniobras de emergencia", contentPreview: "Protocolo de reanimación cardiopulmonar en adultos, uso del DEA y maniobra de Heimlich." },
          { title: "Cuidados Paliativos", theme: "Atención al paciente en fase terminal", contentPreview: "Manejo del dolor, cambios posturales, apoyo emocional y ética en el cuidado del final de vida." }
        ],
        evaluation: {
          questions: [
            { question: "¿Cuál es la frecuencia de compresiones en RCP adulto?", options: ["40-60 por minuto", "100-120 por minuto", "150-200 por minuto", "80-90 por minuto"], correctAnswer: 1, explanation: "Se recomiendan entre 100 y 120 compresiones por minuto para mantener un flujo sanguíneo efectivo." }
          ]
        }
      }
    }
  },
  "Informática Básica": {
    title: "Informática Básica",
    levels: {
      easy: {
        lessons: [
          { title: "Arquitectura del PC", theme: "Hardware y Software de entrada", contentPreview: "Identificación de periféricos, componentes internos básicos y el rol del Sistema Operativo." }
        ],
        evaluation: {
          questions: [
            { question: "¿Cuál de estos es un componente de Hardware?", options: ["Windows", "Microsoft Word", "Memoria RAM", "Excel"], correctAnswer: 2, explanation: "La RAM es un componente físico tangible, a diferencia de los programas." }
          ]
        }
      },
      intermediate: {
        lessons: [
          { title: "Domótica de Oficina", theme: "Microsoft Word y Excel esencial", contentPreview: "Creación de documentos profesionales, tablas dinámicas básicas y fórmulas matemáticas en hojas de cálculo." },
          { title: "Ciber-Ciudadanía", theme: "Navegación segura y correo", contentPreview: "Uso avanzado de buscadores, gestión de riesgos en Internet y etiquetas de comunicación digital." }
        ],
        evaluation: {
          questions: [
            { question: "¿Qué símbolo inicia una fórmula en Excel?", options: ["+", "@", "=", "#"], correctAnswer: 2, explanation: "El signo '=' es el operador que indica el inicio de cualquier función o fórmula en Excel." }
          ]
        }
      },
      difficult: {
        lessons: [
          { title: "Seguridad Digital", theme: "Protección contra Malware y Phishing", contentPreview: "Identificación de amenazas avanzadas, uso de gestores de contraseñas y autenticación de dos factores." },
          { title: "Gestión de Recursos", theme: "Optimización del sistema y backups", contentPreview: "Limpieza de archivos temporales, gestión de actualizaciones y estrategias de respaldo en la nube." }
        ],
        evaluation: {
          questions: [
            { question: "¿Qué es el Phishing?", options: ["Un videojuego", "Técnica de robo de datos mediante engaño", "Un tipo de monitor", "La velocidad del internet"], correctAnswer: 1, explanation: "El phishing suplanta identidades para robar claves bancarias y datos personales." }
          ]
        }
      }
    }
  },
  "Inglés Básico": {
    title: "Inglés Básico",
    levels: {
      easy: {
        lessons: [
          { title: "The Foundation", theme: "Greetings, Numbers and Colors", contentPreview: "Aprendizaje del Verbo TO BE, presentaciones personales básicas y vocabulario de entorno inmediato." }
        ],
        evaluation: {
          questions: [
            { question: "Choose the correct form: 'I ___ a student.'", options: ["is", "are", "am", "be"], correctAnswer: 2, explanation: "'Am' es la forma única de conjugación para el pronombre 'I'." }
          ]
        }
      },
      intermediate: {
        lessons: [
          { title: "Life in Progress", theme: "Present Continuous and Daily Routines", contentPreview: "Descripción de acciones actuales, adverbios de frecuencia y rutinas del día a día." },
          { title: "Past Experiences", theme: "Simple Past and Irregular Verbs", contentPreview: "Relato de sucesos terminados, reglas de verbos regulares e identificación de verbos irregulares comunes." }
        ],
        evaluation: {
          questions: [
            { question: "What is the past tense of 'GO'?", options: ["Goed", "Went", "Gonned", "Going"], correctAnswer: 1, explanation: "'Went' es la forma irregular obligatoria del pasado de 'go'." }
          ]
        }
      },
      difficult: {
        lessons: [
          { title: "The World of Work", theme: "Business English and Future Plans", contentPreview: "Vocabulario de oficina, entrevistas de trabajo y uso de 'Will' vs 'Going to' para el futuro." },
          { title: "Advanced Socializing", theme: "Modal Verbs and Conditional Basics", contentPreview: "Uso de Can, Could, Should para dar consejos, pedir permiso y expresar habilidades complejas." }
        ],
        evaluation: {
          questions: [
            { question: "Which auxiliary is used for sudden decisions?", options: ["Going to", "Will", "Am", "Do"], correctAnswer: 1, explanation: "'Will' se usa para decisiones tomadas en el momento del habla." }
          ]
        }
      }
    }
  },
  "Reparación y Mantenimiento de Celulares": {
    title: "Reparación y Mantenimiento de Celulares",
    levels: {
      easy: {
        lessons: [
          { title: "Introducción a la Electrónica Móvil", theme: "Componentes básicos y herramientas", contentPreview: "Identificación de capacitores, resistencias, bobinas y el uso correcto del multímetro y la estación de soldadura." }
        ],
        evaluation: {
          questions: [
            { question: "¿Qué herramienta es indispensable para medir la continuidad en una placa?", options: ["Estación de calor", "Multímetro", "Batea ultrasónica", "Destornillador Pentalobe"], correctAnswer: 1, explanation: "El multímetro permite verificar si existe conexión eléctrica entre dos puntos de un circuito." }
          ]
        }
      },
      intermediate: {
        lessons: [
          { title: "Diagnóstico de Energía", theme: "Ciclo de carga y protocolos de encendido", contentPreview: "Análisis de fallas en el pin de carga, IC de carga (Tristar/Hydra) y consumos en fuente de poder." },
          { title: "Arquitectura de Pantallas", theme: "Cambio de módulos LCD y OLED", contentPreview: "Técnicas de desmontaje sin dañar el FaceID o TouchID, y transferencia de ICs para True Tone." }
        ],
        evaluation: {
          questions: [
            { question: "¿Qué sucede si no se desconecta la batería antes de cambiar una pantalla?", options: ["No pasa nada", "Se puede quemar el backlight de la placa", "La pantalla queda sucia", "El teléfono se formatea"], correctAnswer: 1, explanation: "Al manipular la placa con energía residual, un corto accidental puede dañar los filtros de imagen o iluminación." }
          ]
        }
      },
      difficult: {
        lessons: [
          { title: "Micro-soldadura Avanzada", theme: "Reballing y sustitución de ICs", contentPreview: "Uso de stencils, tipos de estaño (138/183/217) y técnica para remover integrados con resina." },
          { title: "Placas Sandwich y RF", theme: "Separación de capas y reparaciones de señal", contentPreview: "Técnicas para separar placas de doble capa y solución a fallas de Baseband o Wi-Fi." }
        ],
        evaluation: {
          questions: [
            { question: "¿A qué temperatura aproximada funde el estaño de baja temperatura?", options: ["138°C", "183°C", "350°C", "450°C"], correctAnswer: 0, explanation: "El estaño de 138°C se usa para evitar recalentar componentes sensibles durante el reballing." }
          ]
        }
      }
    }
  },
  "Barbería Profesional": {
    title: "Barbería Profesional",
    levels: {
      easy: {
        lessons: [
          { title: "Higiene y Herramientas del Barbero", theme: "Ergonomía y esterilización", contentPreview: "Postura correcta del barbero, mantenimiento de Clipper y uso de desinfectantes líquidos y por spray." }
        ],
        evaluation: {
          questions: [
            { question: "¿Cuál es la función del Cool Care?", options: ["Dar brillo", "Enfriar, lubricar y desinfectar cuchillas", "Fijar el peinado", "Lavar el cabello"], correctAnswer: 1, explanation: "Es vital para mantener la vida útil de la máquina y la higiene entre clientes." }
          ]
        }
      },
      intermediate: {
        lessons: [
          { title: "Geometría del Fade", theme: "Técnicas de desvanecido y sombras", contentPreview: "Creación de la línea guía, uso de la técnica C-Stroke y conexión con la parte superior." },
          { title: "Barboterapia Moderna", theme: "Protocolos de afeitado tradicional", contentPreview: "Uso de vapor de ozono, aceites pre-shave y técnica de estiramiento de piel para navaja." }
        ],
        evaluation: {
          questions: [
            { question: "¿En qué ángulo debe usarse la navaja de afeitar?", options: ["90 grados", "30 grados aproximadamente", "45 grados", "0 grados"], correctAnswer: 1, explanation: "Un ángulo de 30 grados permite que la hoja corte el vello sin lastimar la dermis." }
          ]
        }
      },
      difficult: {
        lessons: [
          { title: "Visagismo y Estilo", theme: "Adaptación del corte a la forma craneal", contentPreview: "Análisis de rostros ovalados, cuadrados y redondos para elegir el volumen correcto." },
          { title: "Texturizado Capilar", theme: "Uso de tijera de entresacar y navaja", contentPreview: "Cómo crear movimiento y quitar peso sin comprometer la estructura del estilo final." }
        ],
        evaluation: {
          questions: [
            { question: "¿Qué tipo de rostro se considera el 'ideal' para equilibrar facciones?", options: ["Redondo", "Ovalado", "Diamante", "Cuadrado"], correctAnswer: 1, explanation: "El rostro ovalado permite casi cualquier estilo debido a su simetría natural." }
          ]
        }
      }
    }
  },
  "Auxiliar en Farmacia": {
    title: "Auxiliar en Farmacia",
    levels: {
      easy: {
        lessons: [
          { title: "Introducción a la Farmacología", theme: "Definiciones y Rol del Auxiliar", contentPreview: "Diferencia entre fármaco y medicamento, principios activos y ética en la atención farmacéutica." }
        ],
        evaluation: {
          questions: [
            { question: "¿Qué es el principio activo de un medicamento?", options: ["El empaque", "La sustancia responsable del efecto terapéutico", "El nombre comercial", "La fecha de vencimiento"], correctAnswer: 1, explanation: "Es el componente que realmente ejerce la acción medicinal en el organismo." }
          ]
        }
      },
      intermediate: {
        lessons: [
          { title: "Gestión de Almacenamiento", theme: "Cadena de frío y sistema FEFO", contentPreview: "Protocolos para medicamentos termolábiles y organización por fecha de vencimiento." },
          { title: "Farmacodinamia Básica", theme: "Mecanismo de acción de grupos terapéuticos", contentPreview: "Cómo actúan los AINES, antibióticos y antihipertensivos comunes." }
        ],
        evaluation: {
          questions: [
            { question: "¿A qué temperatura debe mantenerse la cadena de frío?", options: ["0°C a -5°C", "2°C a 8°C", "15°C a 20°C", "Ambiental"], correctAnswer: 1, explanation: "El rango de 2 a 8 grados es el estándar para la mayoría de vacunas e insulinas." }
          ]
        }
      },
      difficult: {
        lessons: [
          { title: "Farmacovigilancia y RAMs", theme: "Seguridad del paciente", contentPreview: "Identificación de Reacciones Adversas a Medicamentos y sistema de reporte de alertas sanitarias." },
          { title: "Legislación y Recetas", theme: "Control de sustancias psicotrópicas", contentPreview: "Manejo de libros de control, recetas retenidas y normativas vigentes del sector salud." }
        ],
        evaluation: {
          questions: [
            { question: "¿Qué se debe hacer ante una sospecha de RAM grave?", options: ["Ignorarlo", "Reportar al sistema de farmacovigilancia", "Cambiar el medicamento", "Llamar al fabricante"], correctAnswer: 1, explanation: "El reporte oficial permite evaluar la seguridad de los medicamentos en la población." }
          ]
        }
      }
    }
  },
  "Cajero Bancario Computarizado": {
    title: "Cajero Bancario Computarizado",
    levels: {
      easy: {
        lessons: [
          { title: "Ética y Seguridad Bancaria", theme: "Confidencialidad y Prevención de fraudes", contentPreview: "Importancia del secreto bancario, manejo de claves personales y perfil del cajero profesional." }
        ],
        evaluation: {
          questions: [
            { question: "¿Qué es el secreto bancario?", options: ["Una clave secreta", "La obligación de no revelar información de clientes", "Esconder el dinero", "Un tipo de cuenta"], correctAnswer: 1, explanation: "Es un pilar legal que protege la privacidad financiera de los usuarios." }
          ]
        }
      },
      intermediate: {
        lessons: [
          { title: "Grafotecnia y Moneda", theme: "Identificación de falsificaciones", contentPreview: "Análisis de firmas, sellos y elementos de seguridad en billetes nacionales y dólares." },
          { title: "Operativa de Caja", theme: "Gestión de transacciones en sistema", contentPreview: "Depósitos, retiros, pagos de servicios y transferencias interbancarias." }
        ],
        evaluation: {
          questions: [
            { question: "¿Qué elemento es fundamental revisar en una firma?", options: ["El color de la tinta", "La presión, velocidad y rasgos caligráficos", "El tamaño del papel", "El lapicero"], correctAnswer: 1, explanation: "Estos rasgos son difíciles de imitar con exactitud por un falsificador." }
          ]
        }
      },
      difficult: {
        lessons: [
          { title: "Arqueo y Cuadre de Caja", theme: "Balance final de jornada", contentPreview: "Procedimientos ante sobrantes y faltantes, y remesas de efectivo a bóveda." },
          { title: "Prevención de Lavado de activos", theme: "Normativa AML y debida diligencia", contentPreview: "Identificación de operaciones inusuales y formulario de transacciones en efectivo." }
        ],
        evaluation: {
          questions: [
            { question: "¿Qué significa un arqueo de caja?", options: ["Guardar el dinero", "El recuento físico de efectivo frente al saldo contable", "Cobrar comisiones", "Abrir el sistema"], correctAnswer: 1, explanation: "El arqueo verifica que no haya discrepancias entre lo físico y lo registrado." }
          ]
        }
      }
    }
  },
  "Estilismo en Cejas y Pestañas": {
    title: "Estilismo en Cejas y Pestañas",
    levels: {
      easy: {
        lessons: [
          { title: "Morfología Facial", theme: "Visagismo de cejas", contentPreview: "Técnica de los 3 puntos (inicio, altura y final) según la forma del rostro y ojos." }
        ],
        evaluation: {
          questions: [
            { question: "¿Qué determina el punto más alto de la ceja?", options: ["El gusto del cliente", "La aleta de la nariz pasando por la pupila", "El centro de la frente", "La oreja"], correctAnswer: 1, explanation: "Esta medida asegura una elevación natural y armoniosa del arco." }
          ]
        }
      },
      intermediate: {
        lessons: [
          { title: "Química del Pelo", theme: "Laminado y Permanente", contentPreview: "Uso de agentes reductores y neutralizantes para cambiar la estructura del pelo de forma segura." },
          { title: "Micro-pigmentación Temporal", theme: "Henna y Tinte", contentPreview: "Preparación de la piel, colorimetría en tintes y técnica de degradado (Ombré)." }
        ],
        evaluation: {
          questions: [
            { question: "¿Cuál es la función del neutralizante en un lifting?", options: ["Limpiar", "Fijar la nueva forma del pelo", "Dar color", "Abrir la cutícula"], correctAnswer: 1, explanation: "El neutralizante cierra los puentes de disulfuro en la nueva posición deseada." }
          ]
        }
      },
      difficult: {
        lessons: [
          { title: "Extensiones de Pestañas", theme: "Aislamiento y Mapping", contentPreview: "Técnica de aislamiento de fibras naturales y diseño de mapas (Cat eye, Doll eye) para potenciar la mirada." },
          { title: "Higiene y Patologías Oculares", theme: "Seguridad y contraindicaciones", contentPreview: "Identificación de blefaritis, conjuntivitis y protocolos de desinfección de pinzas." }
        ],
        evaluation: {
          questions: [
            { question: "¿Por qué es crucial el aislamiento 1:1?", options: ["Para que se vea más negro", "Para evitar que se arranquen las pestañas en crecimiento", "Para ahorrar pegamento", "Para ir más rápido"], correctAnswer: 1, explanation: "Cada pestaña tiene su ciclo de vida; pegarlas juntas causa dolor y calvicie prematura (alopecia por tracción)." }
          ]
        }
      }
    }
  },
  "Facial y Maquillaje": {
    title: "Facial y Maquillaje",
    levels: {
      easy: {
        lessons: [
          { title: "Anatomía de la Piel y Dermatología Básica", theme: "Capas de la piel y glándulas", contentPreview: "Estudio de la epidermis, dermis e hipodermis para entender la absorción de productos." }
        ],
        evaluation: {
          questions: [
            { question: "¿En qué capa de la piel se encuentran los melanocitos?", options: ["Dermis", "Epidermis", "Hipodermis", "Músculo"], correctAnswer: 1, explanation: "Los melanocitos, que dan el pigmento, están en la capa basal de la epidermis." }
          ]
        }
      },
      intermediate: {
        lessons: [
          { title: "Limpieza Profunda Técnica", theme: "Extracción cosmética y peeling", contentPreview: "Apertura de poros con vapor, técnica de extracción manual versus ultrasónica." },
          { title: "Teoría del Maquillaje Profesional", theme: "Colorimetría y Correctores", contentPreview: "Uso del círculo cromático para neutralizar manchas, ojeras y rojeces mediante precorrectores." }
        ],
        evaluation: {
          questions: [
            { question: "¿Qué color neutraliza una mancha violácea en la piel?", options: ["Verde", "Amarillo", "Naranja", "Azul"], correctAnswer: 1, explanation: "El amarillo es el complementario del violeta y funciona para cancelar ojeras lilas." }
          ]
        }
      },
      difficult: {
        lessons: [
          { title: "Técnicas de Esculpido Facial", theme: "Contouring y Strobbling avanzado", contentPreview: "Uso de luces y sombras para modificar visualmente la estructura ósea del rostro." },
          { title: "Maquillaje de Alta Definición (HD)", theme: "Texturas y durabilidad para cámara", contentPreview: "Uso de bases siliconadas, polvos micro-finos y fijadores para entornos de televisión o fotografía." }
        ],
        evaluation: {
          questions: [
            { question: "¿Qué logra el efecto de luz (hightlight) en el maquillaje?", options: ["Hacer que la zona se contraiga", "Hacer que la zona resalte o avance visualmente", "Ocultar arrugas", "Quitar el brillo"], correctAnswer: 1, explanation: "La luz atrae la atención y crea la ilusión de mayor volumen o prominencia." }
          ]
        }
      }
    }
  },
  "Secretaria Recepcionista y Servicio al Cliente": {
    title: "Secretaria Recepcionista y Servicio al Cliente",
    levels: {
      easy: {
        lessons: [
          { title: "Protocolo de Recepción de Alto Impacto", theme: "Gestión de la primera impresión digital y física", contentPreview: "Diseño de flujos de bienvenida, etiqueta en entornos híbridos y el rol de la recepcionista como embajadora estratégica de la marca." }
        ],
        evaluation: {
          questions: [
            { question: "En un entorno corporativo moderno, ¿cuál es el protocolo correcto al recibir una visita no agendada?", options: ["Pedirle que se retire inmediatamente", "Validar disponibilidad con el área, ofrecer asiento y gestionar la espera con cortesía profesional", "Ignorar la visita hasta que se marche", "Llamar directamente a seguridad sin hablar con el visitante"], correctAnswer: 1, explanation: "La gestión profesional de imprevistos protege la reputación de la empresa mientras se mantienen los filtros de seguridad." }
          ]
        }
      },
      intermediate: {
        lessons: [
          { title: "Sistemas ERP y CRM para Recepción", theme: "Automatización de flujos de trabajo y bases de datos", contentPreview: "Uso técnico de software de gestión de clientes, registro de incidencias y optimización de agendas colaborativas en la nube." },
          { title: "Ingeniería de la Voz y Redacción Ejecutiva", theme: "Optimización de la comunicación multicanal", contentPreview: "Técnicas de fonación para atención telefónica y reglas de oro para correos electrónicos corporativos de alta eficacia." }
        ],
        evaluation: {
          questions: [
            { question: "¿Cuál es el objetivo principal de utilizar un CRM en el área de recepción?", options: ["Jugar en la computadora", "Centralizar la información del cliente para un seguimiento personalizado y eficiente", "Guardar fotos personales", "Sustituir al jefe"], correctAnswer: 1, explanation: "El CRM permite que cualquier miembro del equipo conozca el historial del cliente, garantizando una atención sin fisuras." }
          ]
        }
      },
      difficult: {
        lessons: [
          { title: "Crisis Management y Contención Emocional", theme: "Resolución de conflictos críticos y negociación", contentPreview: "Protocolos de actuación ante clientes hostiles, técnicas de asertividad bajo presión y desescalada de conflictos." },
          { title: "Dirección de Protocolo y Eventos Corporativos", theme: "Logística y seguridad en entornos ejecutivos de élite", contentPreview: "Planificación de juntas de directorio, manejo de personalidades VIP y gestión de servicios de catering y seguridad externa." }
        ],
        evaluation: {
          questions: [
            { question: "Ante una crisis de reputación donde un cliente reclama airadamente en la recepción pública, el protocolo de 'Dirección' dicta:", options: ["Gritar más fuerte que el cliente", "Trasladar al cliente a un área privada para escucha activa y contención, evitando el impacto en otros usuarios", "Llamar a la policía inmediatamente sin mediar palabra", "Darle la razón en todo para que se calle"], correctAnswer: 1, explanation: "El aislamiento del conflicto permite una resolución enfocada sin contaminar el ambiente laboral ni la percepción de otros clientes." }
          ]
        }
      }
    }
  }
};

