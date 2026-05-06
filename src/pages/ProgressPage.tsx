import React, { useState, useEffect } from 'react';
import { collection, query, where, onSnapshot } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { UserProgress, Course, UserProfile } from '../types';
import { motion } from 'motion/react';
import { Award, BookOpen, Target, CheckCircle, ChevronRight, Rocket, Star } from 'lucide-react';
import { Link } from 'react-router-dom';
import { cn } from '../lib/utils';

export default function ProgressPage({ profile }: { profile: UserProfile | null }) {
  const [progresses, setProgresses] = useState<UserProgress[]>([]);
  const [courses, setCourses] = useState<{ [key: string]: Course }>({});
  const [loading, setLoading] = useState(true);

  const totalLessonsCompleted = progresses.reduce((acc, p) => acc + p.completedLessons.length, 0);
  const totalEvaluationsPassed = progresses.reduce((acc, p) => acc + Object.keys(p.quizScores).length, 0);
  const totalCoursesFinished = progresses.filter(p => p.isFinished).length;

  useEffect(() => {
    if (!profile) return;

    const q = query(collection(db, 'progress'), where('userId', '==', profile.uid));
    const unsubscribe = onSnapshot(q, async (snapshot) => {
      const progData = snapshot.docs.map(d => ({ id: d.id, ...d.data() } as UserProgress));
      setProgresses(progData);

      const courseIds = progData.map(p => p.courseId);
      if (courseIds.length > 0) {
        const coursesQ = query(collection(db, 'courses'));
        onSnapshot(coursesQ, (cSnap) => {
          const cMap: { [key: string]: Course } = {};
          cSnap.docs.forEach(d => {
            if (courseIds.includes(d.id)) {
              cMap[d.id] = { id: d.id, ...d.data() } as Course;
            }
          });
          setCourses(cMap);
          setLoading(false);
        });
      } else {
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, [profile]);

  if (loading) return <div className="p-20 text-center text-brand-support font-black uppercase tracking-widest">Sincronizando terminal...</div>;

  return (
    <div className="max-w-7xl mx-auto px-6 py-24 min-h-screen">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-8 mb-20">
        <div>
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="text-brand-primary text-xs font-black uppercase tracking-[0.3em] mb-4"
          >
            Dashboard de Alumno
          </motion.div>
          <h1 className="text-5xl font-black text-brand-light tracking-tighter leading-none">Tu Mapa <br /> de <span className="text-brand-primary italic">Dominio.</span></h1>
        </div>
        <div className="flex gap-4">
          <div className="p-6 bg-brand-secondary rounded-[32px] border border-brand-secondary flex items-center gap-4 shadow-xl">
             <div className="w-12 h-12 rounded-2xl bg-brand-primary/10 flex items-center justify-center">
                <Star className="w-6 h-6 text-brand-primary" />
             </div>
             <div>
                <div className="text-[10px] font-black text-brand-support uppercase tracking-widest">Puntos IQ</div>
                <div className="text-xl font-black text-brand-light">2,450</div>
             </div>
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-4 gap-8 mb-20">
        <div className="bg-brand-primary p-8 rounded-[40px] text-white shadow-2xl shadow-brand-primary/20 relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-24 h-24 bg-white/10 -skew-x-12 translate-x-10 -translate-y-6" />
          <div className="w-12 h-12 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center mb-6">
            <Rocket className="w-6 h-6" />
          </div>
          <h3 className="text-[10px] font-black uppercase tracking-[0.2em] opacity-80 mb-1">Cursos Activos</h3>
          <div className="text-4xl font-black">{progresses.filter(p => !p.isFinished).length}</div>
        </div>
        
        <div className="bg-brand-secondary p-8 rounded-[40px] border border-brand-secondary/50 shadow-xl relative overflow-hidden">
           <div className="w-12 h-12 rounded-2xl bg-brand-bg flex items-center justify-center mb-6 border border-brand-secondary">
              <Award className="w-6 h-6 text-brand-primary" />
           </div>
           <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-brand-support mb-1">Logros Finalizados</h3>
           <div className="text-4xl font-black text-brand-light">{totalCoursesFinished}</div>
        </div>

        <div className="bg-brand-secondary p-8 rounded-[40px] border border-brand-secondary/50 shadow-xl relative overflow-hidden">
           <div className="w-12 h-12 rounded-2xl bg-brand-bg flex items-center justify-center mb-6 border border-brand-secondary">
              <BookOpen className="w-6 h-6 text-brand-primary" />
           </div>
           <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-brand-support mb-1">Lecciones Vistas</h3>
           <div className="text-4xl font-black text-brand-light">{totalLessonsCompleted}</div>
        </div>

        <div className="bg-brand-secondary p-8 rounded-[40px] border border-brand-secondary/50 shadow-xl relative overflow-hidden">
           <div className="w-12 h-12 rounded-2xl bg-brand-bg flex items-center justify-center mb-6 border border-brand-secondary">
              <CheckCircle className="w-6 h-6 text-brand-primary" />
           </div>
           <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-brand-support mb-1">Test Aprobados</h3>
           <div className="text-4xl font-black text-brand-light">{totalEvaluationsPassed}</div>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-12">
        {/* Main List Column */}
        <div className="lg:col-span-3 space-y-10">
          <h2 className="text-2xl font-black text-brand-light flex items-center gap-4 px-2">
            <BookOpen className="w-7 h-7 text-brand-primary" />
            Control de Módulos
          </h2>

          {progresses.length > 0 ? (
            <div className="space-y-6">
              {progresses.map((prog, i) => {
                const course = courses[prog.courseId];
                if (!course) return null;

                const completionPercent = Math.round((prog.completedLessons.length / 5) * 100);

                return (
                  <motion.div 
                    key={prog.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.1 }}
                    className="bg-brand-secondary p-8 rounded-[40px] border border-brand-secondary/50 flex flex-col md:flex-row items-center gap-8 group hover:border-brand-primary/30 transition-all shadow-xl"
                  >
                    <div className="w-24 h-24 rounded-[32px] bg-brand-bg overflow-hidden shrink-0 border-2 border-brand-secondary">
                      <img src={course.thumbnail} alt={course.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                    </div>
                    
                    <div className="flex-grow min-w-0 w-full">
                      <div className="flex justify-between items-start mb-4">
                        <div>
                          <h4 className="text-xl font-black text-brand-light truncate mb-1">{course.title}</h4>
                          <span className="text-[10px] text-brand-support font-bold uppercase tracking-widest">{prog.isFinished ? 'Completo ✓' : `Nivel: ${prog.currentLevel}`}</span>
                        </div>
                        <span className={cn("text-lg font-black tracking-tighter", prog.isFinished ? "text-green-500" : "text-brand-primary")}>
                          {prog.isFinished ? '100%' : `${completionPercent}%`}
                        </span>
                      </div>
                      
                      <div className="h-3 bg-brand-bg rounded-full overflow-hidden border border-brand-secondary">
                        <motion.div 
                          initial={{ width: 0 }}
                          animate={{ width: `${prog.isFinished ? 100 : completionPercent}%` }}
                          className={cn("h-full transition-all", prog.isFinished ? "bg-green-500 shadow-[0_0_10px_rgba(34,197,94,0.3)]" : "bg-brand-primary shadow-[0_0_10px_rgba(255,59,104,0.3)]")}
                        />
                      </div>
                    </div>

                      <div className="flex flex-col md:flex-row items-center gap-4">
                        {prog.isFinished && prog.certificateId && (
                          <Link 
                            to={`/certificate/${prog.certificateId}`}
                            className="h-16 px-6 rounded-[24px] bg-green-500/10 text-green-500 hover:bg-green-500 hover:text-white flex items-center justify-center transition-all shadow-xl border border-green-500/20 text-[10px] font-black uppercase tracking-widest whitespace-nowrap"
                          >
                            Certificado
                          </Link>
                        )}
                        <Link 
                          to={`/courses/${course.id}`}
                          className="w-16 h-16 rounded-[24px] bg-brand-bg flex items-center justify-center text-brand-support group-hover:bg-brand-primary group-hover:text-white transition-all shadow-xl border border-brand-secondary shrink-0"
                        >
                          <ChevronRight className="w-8 h-8" />
                        </Link>
                      </div>
                    </motion.div>
                );
              })}
            </div>
          ) : (
             <div className="bg-brand-secondary/30 p-24 rounded-[48px] border border-dashed border-brand-secondary text-center">
                <div className="w-20 h-20 bg-brand-secondary rounded-3xl flex items-center justify-center mx-auto mb-8 shadow-xl">
                  <Rocket className="w-10 h-10 text-brand-support" />
                </div>
                <h3 className="text-2xl font-black text-brand-light mb-4">Interfaz Vacía</h3>
                <p className="text-brand-support font-medium mb-10">Aún no has activado ningún módulo de aprendizaje profesional.</p>
                <Link 
                  to="/courses" 
                  className="px-10 py-5 bg-brand-primary text-white font-black rounded-2xl hover:bg-brand-primary/90 transition-all shadow-xl shadow-brand-primary/20 uppercase tracking-widest text-xs"
                >
                  Ver Catálogo Elite
                </Link>
             </div>
          )}
        </div>
      </div>
    </div>
  );
}
