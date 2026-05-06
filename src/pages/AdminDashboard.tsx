import React, { useState, useEffect } from 'react';
import { collection, onSnapshot, query, addDoc, deleteDoc, doc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { seedEducationData } from '../lib/seedData';
import { Course } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Plus, 
  Trash2, 
  Edit, 
  ChevronRight, 
  Settings,
  Image as ImageIcon,
  Type,
  FileText,
  BarChart3,
  ShieldCheck,
  X,
  LayoutDashboard
} from 'lucide-react';
import { cn } from '../lib/utils';
import { Link } from 'react-router-dom';

export default function AdminDashboard() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [activeTab, setActiveTab] = useState<'courses' | 'users' | 'stats'>('courses');
  const [showAddCourse, setShowAddCourse] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editId, setEditId] = useState('');
  const [isSeeding, setIsSeeding] = useState(false);
  const [seedProgress, setSeedProgress] = useState('');

  // Form states
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [thumbnail, setThumbnail] = useState('');
  const [difficulty, setDifficulty] = useState<'beginner' | 'intermediate' | 'expert'>('beginner');

  useEffect(() => {
    const q = query(collection(db, 'courses'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setCourses(snapshot.docs.map(d => ({ id: d.id, ...d.data() } as Course)));
    });
    return () => unsubscribe();
  }, []);


  const handleCreateCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    const data = {
      title,
      description,
      thumbnail: thumbnail || 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=800&q=80',
      difficulty,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    };

    try {
      if (isEditing) {
        await updateDoc(doc(db, 'courses', editId), { ...data, updatedAt: serverTimestamp() });
      } else {
        await addDoc(collection(db, 'courses'), data);
      }
      resetForm();
    } catch (err) {
      console.error(err);
    }
  };

  const resetForm = () => {
    setTitle('');
    setDescription('');
    setThumbnail('');
    setDifficulty('beginner');
    setShowAddCourse(false);
    setIsEditing(false);
    setEditId('');
  };

  const handleEdit = (course: Course) => {
    setTitle(course.title);
    setDescription(course.description);
    setThumbnail(course.thumbnail);
    setDifficulty(course.difficulty);
    setEditId(course.id);
    setIsEditing(true);
    setShowAddCourse(true);
  };

  const handleDelete = async (id: string) => {
    if (confirm('¿Estás seguro de eliminar este curso? Se borrarán todas sus lecciones.')) {
      await deleteDoc(doc(db, 'courses', id));
    }
  };

  const handleSeed = async () => {
    const isConfirmed = confirm(
      '⚠️ ATENCIÓN: Esta acción eliminará TODOS los cursos y el progreso para re-generar 12 cursos completos con IA. ¿Deseas continuar?'
    );
    if (!isConfirmed) return;

    setIsSeeding(true);
    setSeedProgress("Iniciando...");
    console.log("Starting master seed process...");
    try {
      await seedEducationData(true, (msg) => setSeedProgress(msg));
      alert('¡Éxito! El sistema ha sido re-generado totalmente.');
    } catch (error) {
      console.error("Seed error:", error);
      alert('Error durante la generación. Revisa la consola.');
    } finally {
      setIsSeeding(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-6 py-24 min-h-screen">
      <div className="flex flex-col md:flex-row items-center justify-between gap-8 mb-16">
        <div>
          <div className="flex items-center gap-3 text-brand-primary text-xs font-black uppercase tracking-[0.3em] mb-4">
            <ShieldCheck className="w-4 h-4" />
            Terminal de Control
          </div>
          <h1 className="text-5xl font-black text-brand-light tracking-tighter leading-none">Panel <span className="text-brand-primary">Admin.</span></h1>
        </div>
        
        <div className="flex gap-2 p-1.5 bg-brand-secondary rounded-[24px] border border-brand-secondary">
          <button 
            onClick={() => setActiveTab('courses')}
            className={cn(
              "px-6 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all", 
              activeTab === 'courses' ? "bg-brand-primary text-white shadow-xl shadow-brand-primary/20" : "text-brand-support hover:text-brand-light"
            )}
          >
            Cursos
          </button>
          <button 
            onClick={() => setActiveTab('users')}
            className={cn(
              "px-6 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all", 
              activeTab === 'users' ? "bg-brand-primary text-white shadow-xl shadow-brand-primary/20" : "text-brand-support hover:text-brand-light"
            )}
          >
            Usuarios
          </button>
          <button 
            onClick={() => setActiveTab('stats')}
            className={cn(
              "px-6 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all", 
              activeTab === 'stats' ? "bg-brand-primary text-white shadow-xl shadow-brand-primary/20" : "text-brand-support hover:text-brand-light"
            )}
          >
            Métricas
          </button>
        </div>
      </div>

      {activeTab === 'courses' && (
        <div className="space-y-12">
          <div className="flex justify-between items-center bg-brand-secondary/30 p-8 rounded-[32px] border border-brand-secondary">
            <div>
              <h3 className="text-xl font-black text-brand-light">Catálogo de Cursos</h3>
              <p className="text-brand-support text-xs font-bold mt-1 uppercase tracking-widest">{courses.length} Cursos Activos</p>
            </div>
            <div className="flex gap-4">
              <button 
                onClick={() => setShowAddCourse(true)}
                className="px-8 py-4 bg-brand-primary text-white font-black rounded-2xl hover:scale-105 active:scale-95 transition-all flex items-center gap-3 shadow-2xl shadow-brand-primary/20 uppercase tracking-widest text-xs"
              >
                <Plus className="w-5 h-5" />
                Nuevo Objetivo
              </button>
            </div>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-10">
            {courses.map((course) => (
              <motion.div 
                key={course.id} 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-brand-secondary rounded-[40px] border border-brand-secondary/50 flex flex-col group overflow-hidden hover:border-brand-primary/30 transition-all"
              >
                <div className="aspect-video bg-brand-bg relative overflow-hidden">
                  <img src={course.thumbnail} alt={course.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                  <div className="absolute inset-0 bg-gradient-to-t from-brand-secondary to-transparent" />
                  <div className="absolute top-6 right-6 flex gap-3">
                    <button 
                      onClick={() => handleEdit(course)}
                      className="p-3 bg-brand-secondary text-brand-primary rounded-xl shadow-xl hover:bg-brand-primary hover:text-white transition-all transform hover:rotate-6"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    <button 
                      onClick={() => handleDelete(course.id)}
                      className="p-3 bg-brand-secondary text-brand-support hover:text-red-500 rounded-xl shadow-xl transition-all"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                <div className="p-8 grow flex flex-col">
                  <h3 className="text-xl font-black text-brand-light mb-3 group-hover:text-brand-primary transition-colors">{course.title}</h3>
                  <p className="text-brand-support text-sm font-medium line-clamp-2 mb-8">{course.description}</p>
                  <Link 
                    to={`/admin/courses/${course.id}`}
                    className="mt-auto w-full py-4 bg-brand-bg text-brand-support font-black rounded-2xl hover:bg-brand-primary hover:text-white transition-all flex items-center justify-center gap-3 uppercase tracking-widest text-[10px]"
                  >
                    <Settings className="w-4 h-4" />
                    Gestionar Contenido
                    <ChevronRight className="w-4 h-4" />
                  </Link>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      )}

      {activeTab !== 'courses' && (
        <div className="bg-brand-secondary/30 py-32 rounded-[48px] border border-dashed border-brand-secondary text-center">
          <div className="w-24 h-24 bg-brand-secondary rounded-[32px] flex items-center justify-center mx-auto mb-8 shadow-2xl">
            <BarChart3 className="w-10 h-10 text-brand-support/30" />
          </div>
          <h3 className="text-3xl font-black text-brand-light mb-4">Sincronizando Módulo</h3>
          <p className="text-brand-support font-medium">Esta terminal de datos se habilitará en la siguiente fase administrativa.</p>
        </div>
      )}

      {/* Modal Add/Edit */}
      <AnimatePresence>
        {showAddCourse && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-brand-bg/80 backdrop-blur-md">
            <motion.div 
               initial={{ opacity: 0, scale: 0.9, y: 20 }}
               animate={{ opacity: 1, scale: 1, y: 0 }}
               exit={{ opacity: 0, scale: 0.9, y: 20 }}
               className="relative w-full max-w-2xl bg-brand-secondary rounded-[48px] shadow-2xl border border-brand-secondary/50 overflow-hidden"
            >
              <div className="p-12">
                <div className="flex justify-between items-start mb-12">
                  <div>
                    <h2 className="text-4xl font-black text-brand-light tracking-tighter">
                      {isEditing ? 'Configurar Curso' : 'Iniciar Nuevo Nodo'}
                    </h2>
                    <p className="text-brand-support font-medium mt-2">Diligencia los parámetros del curso maestro.</p>
                  </div>
                  <button onClick={resetForm} className="p-3 bg-brand-bg text-brand-support hover:text-brand-primary rounded-2xl transition-all">
                    <X className="w-6 h-6" />
                  </button>
                </div>

                <form onSubmit={handleCreateCourse} className="space-y-8">
                  <div className="grid md:grid-cols-2 gap-8">
                    <div className="space-y-3">
                       <label className="text-[10px] font-black uppercase tracking-widest text-brand-support ml-4">
                         Nombre del Curso
                       </label>
                       <div className="relative">
                         <Type className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-brand-support" />
                         <input 
                           type="text" 
                           value={title}
                           onChange={(e) => setTitle(e.target.value)}
                           className="w-full pl-14 pr-6 py-4 bg-brand-bg border border-brand-secondary rounded-2xl focus:border-brand-primary/50 text-brand-light font-bold outline-none transition-all"
                           required
                         />
                       </div>
                    </div>
                    <div className="space-y-3">
                       <label className="text-[10px] font-black uppercase tracking-widest text-brand-support ml-4">
                         Dificultad Técnica
                       </label>
                       <div className="relative">
                         <LayoutDashboard className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-brand-support" />
                         <select 
                           value={difficulty}
                           onChange={(e) => setDifficulty(e.target.value as any)}
                           className="w-full pl-14 pr-6 py-4 bg-brand-bg border border-brand-secondary rounded-2xl focus:border-brand-primary/50 text-brand-light font-bold outline-none transition-all appearance-none cursor-pointer"
                         >
                           <option value="beginner">Introductorio</option>
                           <option value="intermediate">Técnico</option>
                           <option value="expert">Maestría</option>
                         </select>
                       </div>
                    </div>
                  </div>

                  <div className="space-y-3">
                     <label className="text-[10px] font-black uppercase tracking-widest text-brand-support ml-4">
                       Descripción de Contenido
                     </label>
                     <div className="relative">
                       <FileText className="absolute left-5 top-5 w-5 h-5 text-brand-support" />
                       <textarea 
                          value={description}
                          onChange={(e) => setDescription(e.target.value)}
                          className="w-full pl-14 pr-6 py-4 bg-brand-bg border border-brand-secondary rounded-2xl focus:border-brand-primary/50 text-brand-light font-bold outline-none transition-all h-32 resize-none"
                          required
                       />
                     </div>
                  </div>

                  <div className="space-y-3">
                     <label className="text-[10px] font-black uppercase tracking-widest text-brand-support ml-4">
                       Identificador Visual (Thumbnail URL)
                     </label>
                     <div className="relative">
                       <ImageIcon className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-brand-support" />
                       <input 
                         type="text" 
                         value={thumbnail}
                         onChange={(e) => setThumbnail(e.target.value)}
                         className="w-full pl-14 pr-6 py-4 bg-brand-bg border border-brand-secondary rounded-2xl focus:border-brand-primary/50 text-brand-light font-bold outline-none transition-all"
                       />
                     </div>
                  </div>

                  <div className="flex flex-col md:flex-row gap-6 pt-6">
                    <button 
                      type="button"
                      onClick={resetForm}
                      className="flex-grow py-5 bg-brand-bg border border-brand-secondary text-brand-support font-black rounded-2xl hover:text-brand-light transition-all uppercase tracking-widest text-xs"
                    >
                      Abortar Operación
                    </button>
                    <button 
                      type="submit"
                      className="flex-grow py-5 bg-brand-primary text-white font-black rounded-2xl hover:bg-brand-primary/90 transition-all shadow-2xl shadow-brand-primary/20 uppercase tracking-widest text-xs"
                    >
                      {isEditing ? 'Salvar Configuración' : 'Desplegar Curso'}
                    </button>
                  </div>
                </form>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
