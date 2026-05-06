import React, { useState, useEffect } from 'react';
import { collection, query, where, onSnapshot, getDocs } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Course, UserProgress, UserProfile } from '../types';
import { motion } from 'motion/react';
import { BookOpen, Award, PlayCircle } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function MyCoursesPage({ profile }: { profile: UserProfile | null }) {
  const [enrolledCourses, setEnrolledCourses] = useState<{ course: Course, progress: UserProgress }[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!profile) return;

    // 1. Listen to user progress
    const q = query(collection(db, 'progress'), where('userId', '==', profile.uid));
    const unsubscribe = onSnapshot(q, async (snapshot) => {
      const progressList = snapshot.docs.map(doc => doc.data() as UserProgress);
      
      if (progressList.length === 0) {
        setEnrolledCourses([]);
        setLoading(false);
        return;
      }

      try {
        // 2. Fetch all courses to map metadata
        // For performance in a large app, we'd fetch only the needed ones, 
        // but for Skilltour's curated catalog, fetching all is efficient.
        const coursesSnap = await getDocs(collection(db, 'courses'));
        const allCourses = coursesSnap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Course));

        const merged = progressList
          .map(prog => {
            const course = allCourses.find(c => c.id === prog.courseId);
            return course ? { course, progress: prog } : null;
          })
          .filter(Boolean) as { course: Course, progress: UserProgress }[];

        // Sort by last updated
        merged.sort((a, b) => {
          const dateA = new Date(a.progress.lastUpdated).getTime();
          const dateB = new Date(b.progress.lastUpdated).getTime();
          return dateB - dateA;
        });

        setEnrolledCourses(merged);
      } catch (err) {
        console.error("Skilltour: Error fetching enrolled courses:", err);
      } finally {
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, [profile]);

  if (loading) {
     return (
       <div className="p-20 text-center">
         <div className="animate-spin w-12 h-12 border-4 border-brand-primary border-t-transparent rounded-full mx-auto mb-6" />
         <div className="text-brand-light font-black uppercase tracking-widest text-sm">Cargando tu progreso...</div>
       </div>
     );
  }

  return (
    <div className="max-w-7xl mx-auto px-6 py-24 min-h-screen">
      <div className="mb-20">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="text-brand-primary text-xs font-black uppercase tracking-widest mb-4"
        >
          Panel del Estudiante
        </motion.div>
        <h1 className="text-5xl font-black text-brand-light mb-6 tracking-tighter leading-none">
          Mis <span className="text-brand-primary">Cursos.</span>
        </h1>
        <p className="text-brand-support text-lg font-medium max-w-xl leading-relaxed">
          Aquí tienes el control de tu carrera técnica. Gestión de progreso en tiempo real y acceso directo a tu certificación profesional.
        </p>
      </div>

      {enrolledCourses.length > 0 ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-10">
          {enrolledCourses.map(({ course, progress }, i) => {
            const totalLessons = 5; // Skilltour standard curriculum count
            const completedCount = progress.completedLessons.length;
            const percentage = Math.round((completedCount / totalLessons) * 100);
            const isCompleted = progress.isFinished;

            return (
              <motion.div
                key={course.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                className="group bg-brand-secondary rounded-[40px] border border-brand-secondary/50 overflow-hidden hover:border-brand-primary/30 transition-all duration-500 flex flex-col"
              >
                <div className="relative aspect-[16/9] overflow-hidden">
                  <img 
                    src={course.thumbnail} 
                    alt={course.title}
                    className="w-full h-full object-cover transform scale-100 group-hover:scale-110 transition-transform duration-700" 
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-brand-secondary to-transparent opacity-90" />
                  
                  {/* Status Badge */}
                  <div className="absolute top-6 left-6">
                    <div className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest shadow-xl flex items-center gap-2 ${
                      isCompleted ? 'bg-green-500 text-white' : completedCount > 0 ? 'bg-brand-primary text-white' : 'bg-brand-bg text-brand-support'
                    }`}>
                      {isCompleted ? <Award className="w-3 h-3" /> : completedCount > 0 ? <PlayCircle className="w-3 h-3" /> : null}
                      {isCompleted ? 'Completado' : completedCount > 0 ? 'En Progreso' : 'No Iniciado'}
                    </div>
                  </div>

                  {/* Percentage */}
                  <div className="absolute bottom-6 left-6">
                    <div className="text-4xl font-black text-brand-light leading-none">
                      {percentage}<span className="text-brand-primary text-lg ml-1">%</span>
                    </div>
                    <div className="text-[10px] font-black text-brand-support uppercase tracking-widest mt-1">Avance Curricular</div>
                  </div>
                </div>

                <div className="p-10 flex flex-col flex-grow">
                  <h3 className="text-2xl font-black text-brand-light mb-6 group-hover:text-brand-primary transition-colors leading-tight min-h-[3.5rem]">
                    {course.title}
                  </h3>
                  
                  {/* Progress Bar Container */}
                  <div className="mt-auto">
                    <div className="w-full h-1.5 bg-brand-bg rounded-full mb-6 overflow-hidden">
                      <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: `${percentage}%` }}
                        transition={{ duration: 1, delay: 0.2 }}
                        className={`h-full rounded-full ${isCompleted ? 'bg-green-500 shadow-[0_0_10px_rgba(34,197,94,0.5)]' : 'bg-brand-primary shadow-[0_0_10px_rgba(255,107,0,0.5)]'}`}
                      />
                    </div>

                    <div className="flex items-center justify-between pt-6 border-t border-brand-bg/50">
                      <div className="flex flex-col">
                        <span className="text-[10px] font-black text-brand-support uppercase tracking-widest mb-1">Unidades</span>
                        <span className="text-sm font-black text-brand-light">{completedCount} <span className="text-brand-support">/ {totalLessons}</span></span>
                      </div>
                      
                      <Link 
                        to={`/courses/${course.id}`}
                        className={`px-6 py-3 rounded-2xl font-black text-[10px] uppercase tracking-widest transition-all shadow-xl ${
                          isCompleted 
                            ? 'bg-brand-secondary text-brand-light hover:bg-brand-primary hover:text-white border border-brand-secondary' 
                            : 'bg-brand-primary text-white shadow-brand-primary/20 hover:scale-105 active:scale-95'
                        }`}
                      >
                        {isCompleted ? 'Ver Certificado' : completedCount > 0 ? 'Continuar' : 'Empezar'}
                      </Link>
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      ) : (
        <div className="py-32 text-center bg-brand-secondary/30 rounded-[40px] border border-dashed border-brand-secondary/50">
          <div className="w-24 h-24 bg-brand-secondary rounded-full flex items-center justify-center mx-auto mb-8 border border-brand-secondary">
             <BookOpen className="w-10 h-10 text-brand-primary opacity-20" />
          </div>
          <h3 className="text-3xl font-black text-brand-light mb-4 tracking-tight">¿Listo para especializarte?</h3>
          <p className="text-brand-support font-medium mb-12 max-w-md mx-auto">Aún no estás inscrito en ningún curso. La excelencia técnica comienza con el primer paso.</p>
          <Link 
            to="/courses"
            className="px-12 py-5 bg-brand-primary text-white rounded-2xl font-black uppercase tracking-widest text-sm shadow-2xl shadow-brand-primary/40 hover:scale-110 active:scale-95 transition-all inline-block"
          >
            Inscribirme Ahora
          </Link>
        </div>
      )}
    </div>
  );
}
