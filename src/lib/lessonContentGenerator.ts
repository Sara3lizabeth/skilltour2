import { GoogleGenAI } from "@google/genai";

export interface LessonParams {
  courseTitle: string;
  lessonTitle: string;
  level: 'easy' | 'intermediate' | 'difficult';
  theme?: string;
  contentPreview?: string;
}

let aiInstance: GoogleGenAI | null = null;
const getAI = () => {
  if (!aiInstance) {
    aiInstance = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });
  }
  return aiInstance;
};

const VIDEO_MAP: Record<string, string> = {
  "Estilista en Belleza": "https://www.youtube.com/embed/S2qYAnp_yR0",
  "Uñas Acrílicas": "https://www.youtube.com/embed/nUeX374gGkY",
  "Auxiliar de Enfermería": "https://www.youtube.com/embed/q3p8x9W-xO8",
  "Informática Básica": "https://www.youtube.com/embed/U3B97_V6s-A",
  "Inglés Básico": "https://www.youtube.com/embed/pSj7S0J7F7I",
  "Reparación y Mantenimiento de Celulares": "https://www.youtube.com/embed/XqE6oX_n26A",
  "Barbería Profesional": "https://www.youtube.com/embed/8-GzCqg11U4",
  "Auxiliar en Farmacia": "https://www.youtube.com/embed/L1mE_t_tX8w",
  "Cajero Bancario Computarizado": "https://www.youtube.com/embed/W_3xK_6-6pY",
  "Estilismo en Cejas y Pestañas": "https://www.youtube.com/embed/v8h3G9G9Y8Y",
  "Facial y Maquillaje": "https://www.youtube.com/embed/zH0j9xS-xOI",
  "Secretaria Recepcionista y Servicio al Cliente": "https://www.youtube.com/embed/uY6f_r4-lS8"
};

export async function generateLessonContent({ courseTitle, lessonTitle, level, theme, contentPreview }: LessonParams) {
  const cleanTitle = lessonTitle.split(': ').pop() || lessonTitle;
  const subtopic = theme || cleanTitle;
  
  const prompt = `
    Tu tarea es redactar el contenido de una lección técnica para la plataforma Skilltour.
    
    Curso: ${courseTitle}
    Subtema a desarrollar: ${subtopic}
    Contexto adicional: ${contentPreview || ''}

    Reglas estrictas de redacción:
    1. Cero relleno: Sin saludos ni introducciones vacías.
    2. Enfoque Educativo: Explica el subtema como si fueras un mentor guiando a un principiante. Usa analogías si es necesario para facilitar la comprensión.
    3. Estructura de "Acción": Divide el contenido en pasos numerados o viñetas claras que el usuario pueda seguir fácilmente.
    4. Aplicación práctica: Incluye un ejemplo real "En el campo..." que conecte la teoría con la práctica laboral.
    5. Formato: HTML semántico (p, strong, ul, li, h4).
    6. Extensión: Mínimo 450 palabras de puro valor instructivo.
  `;

  try {
    const response = await getAI().models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
    });

    const aiContent = response.text || `<p>Contenido técnico en proceso de actualización...</p>`;

    return {
      content: `
        <div class="space-y-8 animate-in fade-in duration-700">
          <div class="bg-brand-secondary/5 rounded-3xl border border-brand-secondary/10 overflow-hidden shadow-2xl">
            <div class="bg-brand-secondary/15 px-8 py-4 border-b border-white/5 flex items-center justify-between">
              <div class="flex items-center gap-3">
                <div class="w-3 h-3 rounded-full bg-brand-primary"></div>
                <span class="text-white/80 text-xs font-mono uppercase tracking-[0.3em] font-bold">Unidad Técnica</span>
              </div>
              <div class="text-[10px] font-mono text-brand-support/30 uppercase tracking-tighter">
                Ref: ${courseTitle.toUpperCase().replace(/\s+/g, '_')}_MOD_${level.toUpperCase()}
              </div>
            </div>
            
            <div class="p-8 md:p-12">
              <h2 class="text-3xl md:text-4xl font-black text-white mb-8 tracking-tight border-l-4 border-brand-primary pl-6">
                ${subtopic}
              </h2>

              <div class="prose prose-invert max-w-none text-brand-support/90 leading-relaxed text-lg font-light">
                ${aiContent}
              </div>
            </div>

            <div class="bg-brand-primary/10 p-6 border-t border-brand-primary/20 flex items-center gap-4">
              <span class="flex-shrink-0 w-10 h-10 rounded-xl bg-brand-primary/20 flex items-center justify-center text-xl">🛡️</span>
              <p class="text-xs text-brand-primary font-bold uppercase tracking-wider leading-tight">
                Protocolo Skilltour: El dominio de este subtema es requisito para el examen de certificación de nivel ${level === 'easy' ? 'Iniciación' : level === 'intermediate' ? 'Intermedio' : 'Maestría'}.
              </p>
            </div>
          </div>
        </div>
      `,
      videoUrl: VIDEO_MAP[courseTitle] || "https://www.youtube.com/embed/dQw4w9WgXcQ"
    };
  } catch (error) {
    console.error("Gemini Generation Error:", error);
    return {
      content: `
        <div class="p-12 rounded-3xl bg-red-500/5 border border-red-500/20 text-center">
           <h3 class="text-white font-bold text-xl mb-4 text-red-500">Error de Generación AI</h3>
           <p class="text-brand-support">Lo sentimos, no pudimos generar el contenido técnico en este momento. Por favor, recarga la página o inténtalo más tarde.</p>
        </div>
      `,
      videoUrl: VIDEO_MAP[courseTitle] || "https://www.youtube.com/embed/dQw4w9WgXcQ"
    };
  }
}
