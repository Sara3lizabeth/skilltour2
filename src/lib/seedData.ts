import { collection, addDoc, getDocs, query, serverTimestamp, deleteDoc, doc, writeBatch } from 'firebase/firestore';
import { db } from './firebase';
import { handleFirestoreError, OperationType } from './firestoreUtils';
import { generateLessonContent } from './lessonContentGenerator';
import { COURSES_METADATA } from './courseData';
import { GoogleGenAI, Type } from "@google/genai";

let aiInstance: GoogleGenAI | null = null;
const getAI = () => {
  if (!aiInstance) {
    if (!process.env.GEMINI_API_KEY) {
      console.warn("GEMINI_API_KEY is missing. AI features will fail.");
    }
    aiInstance = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });
  }
  return aiInstance;
};

const COURSE_TITLES = [
  "Estilista en Belleza",
  "Uñas Acrílicas",
  "Auxiliar de Enfermería",
  "Informática Básica",
  "Inglés Básico",
  "Reparación y Mantenimiento de Celulares",
  "Barbería Profesional",
  "Auxiliar en Farmacia",
  "Cajero Bancario Computarizado",
  "Estilismo en Cejas y Pestañas",
  "Facial y Maquillaje",
  "Secretaria Recepcionista y Servicio al Cliente"
];

const LEVEL_NAMES = {
  easy: "Iniciación",
  intermediate: "Ejecución",
  difficult: "Maestría"
};

async function generateQuestionsWithAI(courseTitle: string, levelName: string, lessons: any[]) {
  const themes = lessons.map(l => l.title).join(", ");
  const prompt = `
    Eres un evaluador de certificación técnica rigurosa para Skilltour. 
    Tu objetivo es generar un examen de nivel ${levelName} para el curso ${courseTitle} que sea DIFÍCIL y rete al estudiante.
    En lugar de preguntas de definición simple, crea ESCENARIOS CRÍTICOS o CASOS DE ESTUDIO donde el estudiante deba aplicar los temas: ${themes}.
    
    Cada pregunta debe tener:
    1. Un planteamiento de problema o escenario laboral.
    2. 4 opciones donde al menos 2 parezcan correctas, pero solo una sea la mejor práctica profesional.
    3. El índice de la respuesta correcta (0-3).
    4. Una explicación técnica profunda que justifique la elección basada en estándares internacionales.
    
    Responde estrictamente en formato JSON.
  `;

  try {
    const response = await getAI().models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              question: { type: Type.STRING },
              options: { type: Type.ARRAY, items: { type: Type.STRING } },
              correctAnswer: { type: Type.NUMBER },
              explanation: { type: Type.STRING }
            },
            required: ["question", "options", "correctAnswer", "explanation"]
          }
        }
      }
    });

    const rawText = response.text || "[]";
    const cleanJson = rawText.replace(/```json\n?|```/g, "").trim();
    return JSON.parse(cleanJson);
  } catch (err) {
    console.error("AI Question Gen failed, using fallback:", err);
    return [
      {
        question: `¿Cuál es el enfoque principal de la metodología Skilltour en ${courseTitle}?`,
        options: ["Precisión técnica y eficiencia", "Terminar lo antes posible", "Usar los materiales más económicos", "Improvisar según el cliente"],
        correctAnswer: 0,
        explanation: "Skilltour se basa en la excelencia técnica y operativa."
      }
    ];
  }
}

export const seedEducationData = async (force = false, onProgress?: (msg: string) => void) => {
  try {
    const log = (msg: string) => {
      console.log(msg);
      if (onProgress) onProgress(msg);
    };

    log("Iniciando Sincronización Maestra Skilltour... 🚀");
    
    // Get all existing courses
    const existingSnap = await getDocs(collection(db, 'courses'));
    
    if (force) {
      log("Modo Purga: Eliminando base de datos previa...");
      for (const courseDoc of existingSnap.docs) {
        await deleteDoc(doc(db, 'courses', courseDoc.id));
      }
    } else {
      const existingTitles = new Set(existingSnap.docs.map(d => d.data().title));
      const allFound = COURSE_TITLES.every(t => existingTitles.has(t));
      if (allFound) {
        log("Currículo ya existe. Saltando inicialización.");
        return;
      }
    }

    let courseCounter = 1;
    for (const title of COURSE_TITLES) {
      const meta = COURSES_METADATA[title];
      log(`[${courseCounter}/${COURSE_TITLES.length}] Generando curso: ${title}`);
      
      // 1. Create Course
      const coursePath = 'courses';
      const courseRef = await addDoc(collection(db, coursePath), {
        title,
        description: meta?.description || `Formación técnica superior en ${title}. Currículo enriquecido con IA para estándares competitivos globales.`,
        thumbnail: meta?.thumbnail || `https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=800&q=80`,
        difficulty: 'expert',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        isAIPowered: true
      });

      const courseId = courseRef.id;

      // 2. Create Lessons and Evaluations
      const levels = ['easy', 'intermediate', 'difficult'] as const;
      let globalOrder = 1;

      for (const levelKey of levels) {
        const levelMeta = meta?.levels[levelKey];
        const numLessons = levelMeta?.lessons.length || (levelKey === 'easy' ? 1 : 2);
        const levelName = LEVEL_NAMES[levelKey];
        const currentLevelLessons: any[] = [];

        log(`  - Configurando Nivel: ${levelName}`);

        for (let i = 0; i < numLessons; i++) {
          const lessonMeta = levelMeta?.lessons[i];
          const lessonTitle = lessonMeta 
            ? `${levelName} - Unidad ${i + 1}: ${lessonMeta.title}`
            : `${levelName} - Unidad ${i + 1}: Módulo especializado`;
            
          log(`    - Generando Lección IA: ${lessonTitle}`);
          const lessonPath = `courses/${courseId}/lessons`;
          
          const { content, videoUrl } = await generateLessonContent({
            courseTitle: title,
            lessonTitle: lessonTitle,
            level: levelKey,
            theme: lessonMeta?.theme,
            contentPreview: lessonMeta?.contentPreview
          });

          await addDoc(collection(db, lessonPath), {
            title: lessonTitle,
            content: content,
            level: levelKey,
            order: globalOrder++,
            videoUrl: videoUrl,
            theme: lessonMeta?.theme || lessonTitle
          });

          currentLevelLessons.push({ title: lessonTitle });
        }

        // 3. Create Evaluation for the level
        const evalPath = `courses/${courseId}/evaluations`;
        let questions = levelMeta?.evaluation.questions;
        
        if (!questions) {
          log(`    - Generando Evaluación IA para ${levelName}...`);
          questions = await generateQuestionsWithAI(title, levelName, currentLevelLessons);
        }

        await addDoc(collection(db, evalPath), {
          title: `Evaluación: ${levelName}`,
          description: `Certificación técnica de nivel ${levelName} para ${title}.`,
          type: levelKey === 'difficult' ? 'final' : 'quiz',
          afterLevel: levelKey,
          questions: questions
        });
      }
      courseCounter++;
    }

    log("Sincronización Maestra Exitosa! ✨");
  } catch (error) {
    console.error("Master Seed Failed:", error);
    throw error;
  }
};

