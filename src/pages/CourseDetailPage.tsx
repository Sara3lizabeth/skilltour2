import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { doc, getDoc, collection, query, where, getDocs, setDoc, updateDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Course, Lesson, Evaluation, UserProgress, UserProfile, Certificate } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { 
  CheckCircle, 
  Lock, 
  Play, 
  ChevronLeft, 
  BookOpen, 
  Award,
  Video,
  FileText,
  AlertCircle,
  HelpCircle,
  ShieldAlert,
  ChevronRight,
  Rocket
} from 'lucide-react';
import { cn } from '../lib/utils';
import { handleFirestoreError, OperationType } from '../lib/firestoreUtils';

export default function CourseDetailPage({ profile }: { profile: UserProfile | null }) {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const [course, setCourse] = useState<Course | null>(null);
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [evaluations, setEvaluations] = useState<Evaluation[]>([]);
  const [progress, setProgress] = useState<UserProgress | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeLesson, setActiveLesson] = useState<Lesson | null>(null);
  const [showEvaluation, setShowEvaluation] = useState(false);
  const [activeEvaluation, setActiveEvaluation] = useState<Evaluation | null>(null);
  const [isAdvancing, setIsAdvancing] = useState(false);

  const generateCertificate = async () => {
    if (!profile || !course || !courseId) return null;
    
    // Check if certificate already exists to avoid duplicates
    if (progress?.certificateId) return progress.certificateId;

    const certId = `cert_${Date.now()}_${profile.uid.slice(0, 5)}`;
    const verificationCode = Math.random().toString(36).substring(2, 10).toUpperCase();
    
    const certificateData: Certificate = {
      id: certId,
      userId: profile.uid,
      userName: profile.displayName || 'Estudiante',
      courseId: courseId,
      courseTitle: course.title,
      completionDate: new Date().toISOString(),
      verificationCode: verificationCode
    };

    try {
      await setDoc(doc(db, 'certificates', certId), certificateData);
      return certId;
    } catch (err) {
      console.error("Error generating certificate:", err);
      return null;
    }
  };

  useEffect(() => {
    async function fetchData() {
      if (!courseId || !profile) return;
      
      setLoading(true);
      try {
        const courseSnap = await getDoc(doc(db, 'courses', courseId));
        if (!courseSnap.exists()) {
          navigate('/courses');
          return;
        }
        setCourse({ id: courseSnap.id, ...courseSnap.data() } as Course);

        const lessonsSnap = await getDocs(query(collection(db, `courses/${courseId}/lessons`)));
        const lessonsData = lessonsSnap.docs.map(d => ({ id: d.id, ...d.data() } as Lesson)).sort((a, b) => a.order - b.order);
        setLessons(lessonsData);

        const evalsSnap = await getDocs(query(collection(db, `courses/${courseId}/evaluations`)));
        const evalsData = evalsSnap.docs.map(d => ({ id: d.id, ...d.data() } as Evaluation));
        setEvaluations(evalsData);

        const progressId = `${profile.uid}_${courseId}`;
        const progressSnap = await getDoc(doc(db, 'progress', progressId));
        if (progressSnap.exists()) {
          setProgress(progressSnap.data() as UserProgress);
        } else {
          const initialProgress: UserProgress = {
            id: progressId,
            userId: profile.uid,
            courseId: courseId,
            completedLessons: [],
            currentLevel: 'easy',
            quizScores: {},
            isFinished: false,
            lastUpdated: new Date().toISOString()
          };
          const progressPath = `progress/${progressId}`;
          await setDoc(doc(db, 'progress', progressId), initialProgress).catch(err => {
            handleFirestoreError(err, OperationType.CREATE, progressPath);
            throw err;
          });
          setProgress(initialProgress);
        }
      } catch (err) {
        console.error("Skilltour: Course data sync error:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, [courseId, profile]);

  const handleCompleteLesson = async (lessonId: string) => {
    if (!progress || !profile || !courseId || !activeLesson) return;
    
    // 1. Mark as completed in Firestore
    const isAlreadyCompleted = progress.completedLessons.includes(lessonId);
    let newCompleted = progress.completedLessons;
    
    if (!isAlreadyCompleted) {
      setIsAdvancing(true);
      newCompleted = [...progress.completedLessons, lessonId];
      const progressId = `${profile.uid}_${courseId}`;
      const updatedProgress = { 
        ...progress, 
        completedLessons: newCompleted,
        lastUpdated: new Date().toISOString() 
      };
      await updateDoc(doc(db, 'progress', progressId), updatedProgress as any);
      setProgress(updatedProgress);
      
      // Keep feedback for a moment
      setTimeout(() => setIsAdvancing(false), 1500);
    }

    // 2. Logic to find next step
    const currentLevelLessons = lessons.filter(l => l.level === progress.currentLevel);
    const isLevelLessonsComplete = currentLevelLessons.every(l => newCompleted.includes(l.id));

    if (isLevelLessonsComplete) {
      // Check for evaluation
      const evaluation = evaluations.find(e => e.afterLevel === progress.currentLevel);
      if (evaluation) {
        setTimeout(() => {
          setActiveEvaluation(evaluation);
          setShowEvaluation(true);
          setActiveLesson(null);
        }, isAlreadyCompleted ? 0 : 1500);
      }
    } else {
      // Find next lesson in the current level
      const currentIndex = currentLevelLessons.findIndex(l => l.id === lessonId);
      if (currentIndex !== -1 && currentIndex < currentLevelLessons.length - 1) {
        const nextLesson = currentLevelLessons[currentIndex + 1];
        
        // Finalizar lección feedback
        setTimeout(() => {
          setActiveLesson(nextLesson);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }, isAlreadyCompleted ? 0 : 1500);
      }
    }
  };

  const handlePassEvaluation = async (score: number) => {
    if (!progress || !activeEvaluation || !profile || !courseId) return;

    const progressId = `${profile.uid}_${courseId}`;
    let nextLevel = progress.currentLevel;
    let isFinished = progress.isFinished;

    if (progress.currentLevel === 'easy') nextLevel = 'intermediate';
    else if (progress.currentLevel === 'intermediate') nextLevel = 'difficult';
    else isFinished = true;

    let certId: string | null = progress.certificateId || null;
    if (isFinished && !certId) {
      certId = await generateCertificate();
    }

    const updatedProgress: UserProgress = {
      ...progress,
      currentLevel: nextLevel,
      isFinished,
      quizScores: { ...progress.quizScores, [activeEvaluation.id]: score },
      lastUpdated: new Date().toISOString()
    };

    if (certId) {
      updatedProgress.certificateId = certId;
    }

    await updateDoc(doc(db, 'progress', progressId), updatedProgress as any);
    setProgress(updatedProgress);
    setShowEvaluation(false);
    setActiveEvaluation(null);

    // Auto-activate first lesson of next level if not finished
    if (!isFinished) {
      const nextLevelLessons = lessons.filter(l => l.level === nextLevel).sort((a, b) => a.order - b.order);
      if (nextLevelLessons.length > 0) {
        setActiveLesson(nextLevelLessons[0]);
      }
    }
  };

  if (loading || !course) return <div className="p-20 text-center text-brand-light font-black uppercase tracking-widest">Sincronizando academia...</div>;

  const levels = [
    { id: 'easy', name: 'Nivel Inicial', count: 1 },
    { id: 'intermediate', name: 'Nivel Técnico', count: 2 },
    { id: 'difficult', name: 'Nivel Maestro', count: 2 }
  ];

  const canAccessLevel = (levelId: string) => {
    if (levelId === 'easy') return true;
    if (levelId === 'intermediate') return progress?.currentLevel === 'intermediate' || progress?.currentLevel === 'difficult';
    if (levelId === 'difficult') return progress?.currentLevel === 'difficult';
    return false;
  };

  const isLessonLocked = (lesson: Lesson) => {
    if (!canAccessLevel(lesson.level)) return true;
    
    const levelLessons = lessons.filter(l => l.level === lesson.level).sort((a, b) => a.order - b.order);
    const lessonIndex = levelLessons.findIndex(l => l.id === lesson.id);
    
    // First lesson of the unlocked level is always unlocked
    if (lessonIndex === 0) return false;
    
    // Subsequent lessons are unlocked only if the PREVIOUS one is completed
    const previousLesson = levelLessons[lessonIndex - 1];
    return !progress?.completedLessons.includes(previousLesson.id);
  };

  return (
    <div className="min-h-screen bg-brand-bg flex flex-col md:flex-row">
      {/* Sidebar: Course Content */}
      <aside className="w-full md:w-96 bg-brand-secondary border-r border-brand-secondary/50 flex flex-col h-[calc(100vh-4.5rem)] sticky top-18 z-20">
        <div className="p-8 border-b border-brand-bg/50">
          <button 
            onClick={() => navigate('/courses')}
            className="flex items-center gap-3 text-xs font-black text-brand-support hover:text-brand-primary mb-8 group transition-all uppercase tracking-widest"
          >
            <ChevronLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
            Catálogo
          </button>
          <h2 className="text-2xl font-black text-brand-light line-clamp-2 tracking-tighter leading-tight">{course.title}</h2>
          
          <div className="mt-8">
            <div className="flex justify-between items-end mb-3">
              <span className="text-[10px] text-brand-support font-black uppercase tracking-[0.2em]">Tu Progreso</span>
              <span className="text-xs text-brand-primary font-black uppercase tracking-widest">
                {Math.round((progress?.completedLessons.length || 0) / (lessons.length || 1) * 100)}%
              </span>
            </div>
            <div className="bg-brand-bg h-3 rounded-full overflow-hidden border border-brand-secondary">
              <motion.div 
                initial={{ width: 0 }}
                animate={{ width: `${(progress?.completedLessons.length || 0) / (lessons.length || 1) * 100}%` }}
                className="h-full bg-brand-primary shadow-[0_0_15px_rgba(255,59,104,0.4)]"
              />
            </div>
          </div>
        </div>

        <div className="flex-grow overflow-y-auto p-6 space-y-10">
          {levels.map((level) => (
            <div key={level.id} className="space-y-4">
              <div className="flex items-center justify-between px-2">
                <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-brand-support">{level.name}</h4>
                {!canAccessLevel(level.id) && <Lock className="w-3.5 h-3.5 text-brand-primary/40" />}
              </div>
              
              <div className="space-y-2">
                {lessons.filter(l => l.level === level.id).map((lesson) => {
                  const isCompleted = progress?.completedLessons.includes(lesson.id);
                  const isLocked = isLessonLocked(lesson);
                  const isActive = activeLesson?.id === lesson.id;

                  return (
                    <button
                      key={lesson.id}
                      onClick={() => !isLocked && setActiveLesson(lesson)}
                      disabled={isLocked}
                      className={cn(
                        "w-full flex items-center gap-4 p-4 rounded-2xl text-left transition-all group border",
                        isActive 
                          ? "bg-brand-bg border-brand-primary/30 text-brand-primary" 
                          : "bg-transparent border-transparent text-brand-support hover:bg-brand-bg hover:text-brand-light",
                        isLocked && "opacity-40 grayscale cursor-not-allowed"
                      )}
                    >
                      <div className={cn(
                        "w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border-2 transition-all",
                        isCompleted 
                          ? "bg-brand-primary border-brand-primary shadow-lg shadow-brand-primary/20" 
                          : (isActive ? "border-brand-primary" : "border-brand-bg bg-brand-bg")
                      )}>
                        {isCompleted ? (
                          <CheckCircle className="w-5 h-5 text-white" />
                        ) : isLocked ? (
                          <Lock className="w-4 h-4 text-brand-support" />
                        ) : (
                          <Play className={cn("w-4 h-4", isActive ? "text-brand-primary fill-current" : "text-brand-support")} />
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className={cn("text-sm font-black truncate leading-tight transition-colors", isActive && "text-brand-light")}>
                          {lesson.title}
                        </p>
                        <p className="text-[10px] text-brand-support mt-1 font-bold uppercase tracking-widest">Lección {lesson.order}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-grow p-8 md:p-16 pb-32 overflow-y-auto">
        <AnimatePresence mode="wait">
          {showEvaluation && activeEvaluation ? (
            <EvaluationView 
              evaluation={activeEvaluation} 
              onPass={handlePassEvaluation} 
              onCancel={() => setShowEvaluation(false)} 
            />
          ) : activeLesson ? (
            <motion.div
              key={activeLesson.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="max-w-4xl mx-auto"
            >
              {/* Header section with Title */}
              <div className="mb-12">
                <div className="flex items-center gap-4 mb-4">
                  <span className="px-3 py-1 bg-brand-primary/10 text-brand-primary text-[10px] font-black uppercase tracking-widest rounded-full border border-brand-primary/20">
                    Nivel {activeLesson.level}
                  </span>
                  <span className="text-brand-support text-[10px] font-bold uppercase tracking-widest opacity-40">
                    Unidad {activeLesson.order}
                  </span>
                </div>
                <h1 className="text-4xl md:text-5xl font-black text-brand-light tracking-tighter leading-tight">
                  {activeLesson.title}
                </h1>
              </div>

              {/* VIDEO SECTION */}
              <div className="mb-14">
                <div className="aspect-video rounded-[32px] bg-brand-secondary overflow-hidden shadow-2xl border border-brand-secondary/50">
                  <iframe 
                    className="w-full h-full"
                    src={activeLesson.videoUrl}
                    title="Skilltour Video"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  ></iframe>
                </div>
              </div>

              {/* LESSON CONTENT SECTION */}
              <div className="mb-16">
                <div className="bg-brand-secondary/10 p-8 md:p-12 rounded-[40px] border border-brand-secondary/30 relative overflow-hidden">
                  <div className="relative z-10 text-brand-light text-lg leading-relaxed">
                    <div dangerouslySetInnerHTML={{ __html: activeLesson.content }} />
                  </div>
                </div>
              </div>

              <div className="mt-20 pt-10 border-t border-brand-secondary/20 flex flex-col md:flex-row justify-between items-center gap-6">
                <div className="text-xs text-brand-support font-medium italic opacity-40">
                  © Skilltour Academy • Contenido de nivel internacional.
                </div>
                <button
                  onClick={() => handleCompleteLesson(activeLesson.id)}
                  disabled={isAdvancing}
                  className={cn(
                    "px-10 py-4 rounded-2xl font-black transition-all flex items-center gap-3 uppercase tracking-widest text-xs min-w-[200px] justify-center",
                    isAdvancing
                      ? "bg-green-500 text-white"
                      : progress?.completedLessons.includes(activeLesson.id) 
                        ? "bg-brand-secondary text-brand-support border border-brand-secondary cursor-default" 
                        : "bg-brand-primary text-white shadow-xl shadow-brand-primary/20 hover:scale-105 active:scale-95"
                  )}
                >
                  {isAdvancing ? "Avanzando..." : progress?.completedLessons.includes(activeLesson.id) ? "Superado" : "Finalizar Unidad"}
                </button>
              </div>
            </motion.div>
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-center max-w-2xl mx-auto">
              <div className="w-32 h-32 rounded-[48px] bg-brand-primary/10 border border-brand-primary/20 flex items-center justify-center mb-12 animate-pulse">
                <Rocket className="w-16 h-16 text-brand-primary" />
              </div>
              <h2 className="text-5xl font-black text-brand-light mb-6 tracking-tighter leading-none">
                {progress?.isFinished ? '¡Capacitación Exitosa!' : 'Tu Dominio Comienza Aquí.'}
              </h2>
              <p className="text-xl text-brand-support mb-12 font-medium leading-relaxed">
                {progress?.isFinished 
                  ? 'Has completado todos los módulos técnicos. Tu certificación oficial está lista para ser presentada en tu red profesional.'
                  : 'Cada terminal del curso está diseñada para una inmersión total. Selecciona un nodo en el panel lateral para activar tu interfaz de aprendizaje.'}
              </p>
              
              {progress?.isFinished && progress.certificateId && (
                <div className="mb-16">
                  <Link 
                    to={`/certificate/${progress.certificateId}`}
                    className="inline-flex items-center gap-4 px-12 py-6 bg-brand-primary text-white font-black rounded-3xl shadow-2xl shadow-brand-primary/30 hover:scale-105 active:scale-95 transition-all uppercase tracking-[0.2em] text-sm"
                  >
                    <Award className="w-6 h-6" />
                    Ver Certificado Oficial
                  </Link>
                </div>
              )}

              <div className="grid grid-cols-3 gap-8 w-full">
                <div className="p-8 bg-brand-secondary rounded-[32px] border border-brand-secondary/50">
                  <div className="text-3xl font-black text-brand-primary mb-2">01</div>
                  <div className="text-[10px] text-brand-support uppercase font-black tracking-widest">Fundamentos</div>
                </div>
                <div className="p-8 bg-brand-secondary rounded-[32px] border border-brand-secondary/50">
                  <div className="text-3xl font-black text-brand-primary mb-2">02</div>
                  <div className="text-[10px] text-brand-support uppercase font-black tracking-widest">Especialista</div>
                </div>
                <div className="p-8 bg-brand-secondary rounded-[32px] border border-brand-secondary/50">
                  <div className="text-3xl font-black text-brand-primary mb-2">03</div>
                  <div className="text-[10px] text-brand-support uppercase font-black tracking-widest">Maestría</div>
                </div>
              </div>
            </div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}

function EvaluationView({ evaluation, onPass, onCancel }: { 
  evaluation: Evaluation, 
  onPass: (score: number) => void, 
  onCancel: () => void 
}) {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [answers, setAnswers] = useState<number[]>([]);
  const [showResult, setShowResult] = useState(false);
  const [score, setScore] = useState(0);

  const handleNext = () => {
    if (selectedOption === null) return;
    
    const newAnswers = [...answers, selectedOption];
    setAnswers(newAnswers);
    setSelectedOption(null);

    if (currentQuestion < evaluation.questions.length - 1) {
      setCurrentQuestion(prev => prev + 1);
    } else {
      const totalCorrect = newAnswers.reduce((acc, ans, i) => {
        return ans === evaluation.questions[i].correctAnswer ? acc + 1 : acc;
      }, 0);
      const calculatedScore = (totalCorrect / evaluation.questions.length) * 100;
      setScore(calculatedScore);
      setShowResult(true);
    }
  };

  const isPassed = score >= 70;

  return (
    <div className="max-w-3xl mx-auto py-16">
      <AnimatePresence mode="wait">
        {!showResult ? (
          <motion.div
            key={currentQuestion}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.05 }}
          >
            <div className="mb-16 text-center">
              <div className="inline-flex items-center gap-3 px-4 py-2 rounded-full bg-brand-primary/10 border border-brand-primary/20 text-brand-primary text-[10px] font-black uppercase tracking-[0.3em] mb-8">
                {evaluation.type === 'quiz' ? 'Fase de Prueba' : 'Examen de Certificación'}
              </div>
              <h2 className="text-5xl font-black text-brand-light mb-4 tracking-tighter leading-none">Evaluación Técnica</h2>
              <p className="text-brand-support font-medium">Demuestra tu conocimiento para desbloquear la siguiente fase.</p>
              
              <div className="flex justify-center gap-3 mt-12">
                {evaluation.questions.map((_, i) => (
                  <div 
                    key={i} 
                    className={cn(
                      "h-1.5 w-16 rounded-full transition-all duration-500",
                      i === currentQuestion ? "bg-brand-primary shadow-[0_0_10px_rgba(255,59,104,0.5)]" : (i < currentQuestion ? "bg-brand-primary/40" : "bg-brand-secondary")
                    )}
                  />
                ))}
              </div>
            </div>

            <div className="bg-brand-secondary p-12 rounded-[48px] border border-brand-secondary/50 shadow-2xl mb-12">
              <p className="text-2xl font-black text-brand-light mb-12 leading-tight">
                {evaluation.questions[currentQuestion].question}
              </p>
              <div className="space-y-4">
                {evaluation.questions[currentQuestion].options.map((option, idx) => (
                  <button
                    key={idx}
                    onClick={() => setSelectedOption(idx)}
                    className={cn(
                      "w-full p-6 rounded-3xl text-left border-2 transition-all flex items-center justify-between group",
                      selectedOption === idx 
                        ? "border-brand-primary bg-brand-bg text-brand-primary" 
                        : "border-brand-bg bg-brand-bg/50 hover:border-brand-primary/30 text-brand-support"
                    )}
                  >
                    <span className="font-black text-lg">{option}</span>
                    <div className={cn(
                      "w-8 h-8 rounded-xl border-2 flex items-center justify-center transition-all",
                      selectedOption === idx ? "border-brand-primary bg-brand-primary" : "border-brand-secondary"
                    )}>
                      {selectedOption === idx && <CheckCircle className="w-5 h-5 text-white" />}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <button
               onClick={handleNext}
               disabled={selectedOption === null}
               className="w-full py-6 bg-brand-primary text-white font-black rounded-3xl hover:bg-brand-primary/90 transition-all shadow-2xl shadow-brand-primary/20 disabled:opacity-30 disabled:grayscale disabled:cursor-not-allowed uppercase tracking-widest text-sm"
            >
              Confirmar Respuesta
            </button>
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center"
          >
            <div className={cn(
              "w-24 h-24 rounded-[32px] flex items-center justify-center mx-auto mb-8 shadow-2xl",
              isPassed ? "bg-green-500/10 text-green-500 shadow-green-500/10" : "bg-brand-primary/10 text-brand-primary shadow-brand-primary/10"
            )}>
              {isPassed ? <Award className="w-12 h-12" /> : <ShieldAlert className="w-12 h-12" />}
            </div>
            <h2 className="text-5xl font-black text-brand-light mb-6 tracking-tighter leading-none">
              {isPassed ? 'Objetivo Logrado' : 'Análisis Fallido'}
            </h2>
            <div className="text-brand-support mb-12 max-w-sm mx-auto font-medium leading-relaxed">
              Tu índice de aciertos es del <span className={cn("font-black text-2xl", isPassed ? "text-green-500" : "text-brand-primary")}>{Math.round(score)}%</span>. 
              {isPassed ? ' Has demostrado competencias suficientes para avanzar.' : ' Es imperativo repasar los módulos anteriores para garantizar el dominio técnico.'}
            </div>

            <div className="bg-brand-secondary p-10 rounded-[40px] border border-brand-secondary/50 mb-12 max-w-xl mx-auto">
              <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-brand-support mb-8">Auditoría de Resultados</h4>
              <div className="space-y-4">
                 {evaluation.questions.map((q, i) => (
                    <div key={i} className="flex items-start gap-4 text-left bg-brand-bg/50 p-4 rounded-2xl border border-brand-bg shadow-inner">
                       <div className={cn(
                         "mt-1 w-6 h-6 shrink-0 rounded-lg flex items-center justify-center",
                         answers[i] === q.correctAnswer ? "bg-green-500/10 text-green-500" : "bg-brand-primary/10 text-brand-primary"
                       )}>
                         {answers[i] === q.correctAnswer ? <CheckCircle className="w-4 h-4" /> : <XSquare className="w-4 h-4" />}
                       </div>
                       <div>
                         <p className="text-xs font-black text-brand-light line-clamp-1 mb-1">{q.question}</p>
                         <p className="text-[10px] text-brand-support font-bold uppercase tracking-widest whitespace-nowrap">Correcto: {q.options[q.correctAnswer]}</p>
                       </div>
                    </div>
                 ))}
              </div>
            </div>

            <div className="flex flex-col md:flex-row gap-6 max-w-xl mx-auto">
              {isPassed ? (
                <button 
                  onClick={() => onPass(score)}
                  className="flex-grow py-6 bg-green-600 text-white font-black rounded-3xl hover:bg-green-700 transition-all shadow-2xl shadow-green-600/10 uppercase tracking-widest text-sm"
                >
                  Continuar Formación
                </button>
              ) : (
                <>
                  <button 
                    onClick={onCancel}
                    className="flex-grow py-6 bg-brand-secondary text-brand-support font-black rounded-3xl hover:text-brand-light transition-all border border-brand-secondary uppercase tracking-widest text-sm"
                  >
                    Repasar Módulo
                  </button>
                  <button 
                    onClick={() => {
                      setCurrentQuestion(0);
                      setSelectedOption(null);
                      setAnswers([]);
                      setShowResult(false);
                    }}
                    className="flex-grow py-6 bg-brand-primary text-white font-black rounded-3xl hover:bg-brand-primary/90 transition-all shadow-2xl shadow-brand-primary/10 uppercase tracking-widest text-sm"
                  >
                    Recalibrar y Reintentar
                  </button>
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function XSquare({ className }: { className?: string }) {
  return (
    <svg 
      xmlns="http://www.w3.org/2000/svg" 
      viewBox="0 0 24 24" 
      fill="none" 
      stroke="currentColor" 
      strokeWidth="3" 
      strokeLinecap="round" 
      strokeLinejoin="round" 
      className={className}
    >
      <rect width="18" height="18" x="3" y="3" rx="2" ry="2" />
      <path d="m15 9-6 6" />
      <path d="m9 9 6 6" />
    </svg>
  );
}
