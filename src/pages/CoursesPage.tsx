import React, { useState, useEffect } from 'react';
import { collection, onSnapshot, query, orderBy } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Course } from '../types';
import { motion } from 'motion/react';
import { Search, Filter, BookOpen, Clock, ChevronRight, Award } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function CoursesPage() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const q = query(collection(db, 'courses'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const courseData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Course[];
      setCourses(courseData);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const filteredCourses = courses.filter(c => 
    c.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="max-w-7xl mx-auto px-6 py-24 min-h-screen">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-12 mb-20">
        <div className="max-w-xl">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="text-brand-primary text-xs font-black uppercase tracking-widest mb-4"
          >
            Academia Profesional
          </motion.div>
          <h1 className="text-5xl font-black text-brand-light mb-6 tracking-tighter leading-none">
            Explora Nuestro <br /> <span className="text-brand-primary">Catálogo Técnico.</span>
          </h1>
          <p className="text-brand-support text-lg font-medium leading-relaxed">
            Desde fundamentos de informática hasta especializaciones en medicina y mecánica. Contenido real estructurado para el éxito.
          </p>
        </div>

        <div className="flex items-center gap-4 w-full md:w-auto">
          <div className="relative flex-grow md:w-96">
            <Search className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-brand-support" />
            <input 
              type="text"
              placeholder="¿Qué quieres aprender hoy?"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-14 pr-6 py-4 bg-brand-secondary border border-brand-secondary focus:border-brand-primary/50 rounded-2xl text-brand-light placeholder:text-brand-support outline-none transition-all font-bold"
            />
          </div>
          <button className="p-4 bg-brand-secondary border border-brand-secondary rounded-2xl text-brand-support hover:text-brand-primary transition-all">
            <Filter className="w-6 h-6" />
          </button>
        </div>
      </div>

      {loading ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-10">
          {[1, 2, 3, 4, 5, 6].map(i => (
            <div key={i} className="bg-brand-secondary animate-pulse aspect-video rounded-[32px] border border-brand-secondary/50" />
          ))}
        </div>
      ) : courses.length > 0 ? (
        <>
          {filteredCourses.length > 0 ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-10">
              {filteredCourses.map((course, i) => (
                <motion.div
                  key={course.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="group bg-brand-secondary rounded-[40px] border border-brand-secondary/50 overflow-hidden hover:border-brand-primary/30 transition-all duration-500"
                >
                  <div className="relative aspect-[16/10] overflow-hidden">
                    <img 
                       src={course.thumbnail || `https://images.unsplash.com/photo-1540221652346-e5dd6b50f3e7?w=800&q=80`} 
                       alt={course.title}
                       className="w-full h-full object-cover transform scale-100 group-hover:scale-110 transition-transform duration-700" 
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-brand-secondary to-transparent opacity-60" />
                    <div className="absolute top-6 left-6 flex flex-col gap-2">
                      <div className="px-4 py-1.5 bg-brand-primary text-white rounded-full text-[10px] font-black uppercase tracking-widest shadow-xl shadow-brand-primary/20">
                        {course.difficulty === 'beginner' ? 'Iniciación' : course.difficulty === 'intermediate' ? 'Técnico' : 'Experto'}
                      </div>
                      {(course as any).isAIPowered && (
                        <div className="px-4 py-1.5 bg-white/20 backdrop-blur-md text-white rounded-full text-[10px] font-black uppercase tracking-widest border border-white/30 flex items-center gap-2">
                           <span className="w-1.5 h-1.5 rounded-full bg-brand-primary animate-pulse" />
                           Contenido IA
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="p-10">
                    <h3 className="text-2xl font-black text-brand-light mb-4 group-hover:text-brand-primary transition-colors leading-tight">
                      {course.title}
                    </h3>
                    <p className="text-brand-support text-sm font-medium leading-relaxed mb-8 line-clamp-2">
                      {course.description}
                    </p>

                    <div className="flex items-center justify-between pt-8 border-t border-brand-bg/50">
                      <div className="flex items-center gap-6 text-xs font-black text-brand-support uppercase tracking-widest">
                        <span className="flex items-center gap-2">
                          <BookOpen className="w-4 h-4 text-brand-primary" /> 5 lecc
                        </span>
                        <span className="flex items-center gap-2">
                          <Award className="w-4 h-4 text-brand-primary" /> Diploma
                        </span>
                      </div>
                      
                      <Link 
                        to={`/courses/${course.id}`}
                        className="w-12 h-12 rounded-2xl bg-brand-bg flex items-center justify-center text-brand-support group-hover:bg-brand-primary group-hover:text-white transition-all shadow-xl"
                      >
                        <ChevronRight className="w-6 h-6" />
                      </Link>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          ) : searchTerm !== '' ? (
            <div className="py-32 text-center bg-brand-secondary/30 rounded-[40px] border border-dashed border-brand-secondary">
              <div className="w-24 h-24 bg-brand-secondary rounded-full flex items-center justify-center mx-auto mb-8 border border-brand-secondary">
                <Search className="w-10 h-10 text-brand-support" />
              </div>
              <h3 className="text-3xl font-black text-brand-light mb-4 tracking-tight">Sin coincidencias para "{searchTerm}"</h3>
              <p className="text-brand-support font-medium">Prueba con otros términos de búsqueda técnicos.</p>
            </div>
          ) : null}
        </>
      ) : (
        <div className="py-32 text-center bg-brand-secondary/30 rounded-[40px] border border-dashed border-brand-secondary">
          <BookOpen className="w-12 h-12 text-brand-primary mx-auto mb-6 opacity-20" />
          <h3 className="text-2xl font-black text-brand-light mb-2">Catálogo en Preparación</h3>
          <p className="text-brand-support font-medium">Estamos organizando los cursos de Skilltour para tu formación profesional.</p>
        </div>
      )}
    </div>
  );
}
