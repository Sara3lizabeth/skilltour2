import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { collection, onSnapshot, query, addDoc, deleteDoc, doc, updateDoc, orderBy, getDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Lesson, Evaluation, Course } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Plus, 
  Trash2, 
  Edit, 
  ChevronLeft, 
  Video, 
  Settings,
  X,
  BookOpen,
  LayoutDashboard,
  Type,
  FileText
} from 'lucide-react';
import { cn } from '../lib/utils';

export default function AdminCourseEditor() {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const [course, setCourse] = useState<Course | null>(null);
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [showAddLesson, setShowAddLesson] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editId, setEditId] = useState('');

  // Lesson Form
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [level, setLevel] = useState<'easy' | 'intermediate' | 'difficult'>('easy');
  const [order, setOrder] = useState(1);
  const [videoUrl, setVideoUrl] = useState('');

  useEffect(() => {
    if (!courseId) return;
    
    getDoc(doc(db, 'courses', courseId)).then(snap => {
      if (snap.exists()) setCourse({ id: snap.id, ...snap.data() } as Course);
    });

    const qL = query(collection(db, `courses/${courseId}/lessons`), orderBy('order', 'asc'));
    const unsubscribeL = onSnapshot(qL, (snap) => {
      setLessons(snap.docs.map(d => ({ id: d.id, ...d.data() } as Lesson)));
    });

    return () => unsubscribeL();
  }, [courseId]);

  const handleSaveLesson = async (e: React.FormEvent) => {
    e.preventDefault();
    const data = { title, content, level, order: Number(order), videoUrl };
    
    try {
      if (isEditing) {
        await updateDoc(doc(db, `courses/${courseId}/lessons`, editId), data);
      } else {
        await addDoc(collection(db, `courses/${courseId}/lessons`), data);
      }
      resetForm();
    } catch (err) {
      console.error(err);
    }
  };

  const resetForm = () => {
    setTitle('');
    setContent('');
    setLevel('easy');
    setOrder(lessons.length + 1);
    setVideoUrl('');
    setShowAddLesson(false);
    setIsEditing(false);
    setEditId('');
  };

  const handleEdit = (lesson: Lesson) => {
    setTitle(lesson.title);
    setContent(lesson.content);
    setLevel(lesson.level);
    setOrder(lesson.order);
    setVideoUrl(lesson.videoUrl || '');
    setEditId(lesson.id);
    setIsEditing(true);
    setShowAddLesson(true);
  };

  const handleDelete = async (id: string) => {
    if (confirm('¿Eliminar lección?')) {
      await deleteDoc(doc(db, `courses/${courseId}/lessons`, id));
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-6 py-24 min-h-screen">
      <button 
        onClick={() => navigate('/admin')}
        className="flex items-center gap-3 text-brand-support hover:text-brand-primary transition-all mb-12 group uppercase tracking-[0.2em] text-[10px] font-black"
      >
        <div className="p-2 bg-brand-secondary rounded-lg group-hover:-translate-x-1 transition-transform">
          <ChevronLeft className="w-4 h-4" />
        </div>
        Regresar al Centro de Control
      </button>

      <div className="flex flex-col md:flex-row items-center justify-between gap-8 mb-16 bg-brand-secondary/30 p-10 rounded-[48px] border border-brand-secondary">
        <div>
          <div className="flex items-center gap-3 text-brand-primary text-xs font-black uppercase tracking-[0.3em] mb-4">
            <BookOpen className="w-4 h-4" />
            Configuración de Nodos
          </div>
          <h1 className="text-4xl font-black text-brand-light tracking-tighter">Arquitectura de <span className="text-brand-primary">Lecciones</span></h1>
        </div>
        <button 
          onClick={() => setShowAddLesson(true)}
          className="px-8 py-4 bg-brand-primary text-white font-black rounded-2xl hover:scale-105 active:scale-95 transition-all flex items-center gap-3 shadow-2xl shadow-brand-primary/20 uppercase tracking-widest text-xs"
        >
          <Plus className="w-5 h-5" />
          Nueva Lección
        </button>
      </div>

      <div className="grid lg:grid-cols-3 gap-10">
        {(['easy', 'intermediate', 'difficult'] as const).map((lvl) => (
          <div key={lvl} className="space-y-8">
            <div className="px-6 py-4 bg-brand-secondary rounded-2xl border border-brand-secondary/50 text-center relative overflow-hidden">
              <div className="absolute top-0 left-0 w-1 h-full bg-brand-primary opacity-50" />
              <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-brand-light">
                {lvl === 'easy' ? 'Fase 01: Iniciación' : lvl === 'intermediate' ? 'Fase 02: Ejecución' : 'Fase 03: Maestría'}
              </h3>
            </div>
            
            <div className="space-y-4">
              {lessons.filter(l => l.level === lvl).map((lesson) => (
                <motion.div 
                  key={lesson.id} 
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="bg-brand-secondary/50 p-6 rounded-[32px] border border-brand-secondary/30 flex items-center justify-between group hover:border-brand-primary/20 transition-all"
                >
                  <div className="min-w-0 pr-4">
                    <div className="flex items-center gap-3 mb-2">
                      <span className="text-brand-primary text-[10px] font-black opacity-50">#{lesson.order.toString().padStart(2, '0')}</span>
                      <p className="text-sm font-black text-brand-light truncate">{lesson.title}</p>
                    </div>
                    <div className="flex items-center gap-4 text-[10px] text-brand-support font-bold uppercase tracking-widest">
                      <div className="flex items-center gap-1.5">
                        <Video className={cn("w-3.5 h-3.5", lesson.videoUrl ? "text-green-500" : "text-brand-support/20")} />
                        {lesson.videoUrl ? 'Video OK' : 'Sin Video'}
                      </div>
                      <div className="flex items-center gap-1.5">
                        <FileText className="w-3.5 h-3.5" />
                        {Math.round(lesson.content.length / 5)} Palabras
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button 
                      onClick={() => handleEdit(lesson)} 
                      className="p-3 bg-brand-bg text-brand-primary rounded-xl shadow-xl hover:bg-brand-primary hover:text-white transition-all transform hover:rotate-6"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    <button 
                      onClick={() => handleDelete(lesson.id)} 
                      className="p-3 bg-brand-bg text-brand-support hover:text-red-500 rounded-xl shadow-xl transition-all"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </motion.div>
              ))}
              
              {lessons.filter(l => l.level === lvl).length === 0 && (
                <div className="py-12 text-center border-2 border-dashed border-brand-secondary rounded-[32px] text-brand-support/20 text-[10px] font-black uppercase tracking-[0.3em]">
                  Módulo Vacío
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Lesson Modal */}
      <AnimatePresence>
        {showAddLesson && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-brand-bg/80 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 30 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 30 }}
              className="w-full max-w-2xl bg-brand-secondary rounded-[48px] shadow-2xl border border-brand-secondary/50 p-12 overflow-y-auto max-h-[90vh]"
            >
              <div className="flex justify-between items-start mb-12">
                <div>
                  <h2 className="text-4xl font-black text-brand-light tracking-tighter">
                    {isEditing ? 'Editar Nodo' : 'Nueva Unidad'}
                  </h2>
                  <p className="text-brand-support font-medium mt-2">Configura los parámetros de la lección.</p>
                </div>
                <button onClick={resetForm} className="p-3 bg-brand-bg text-brand-support hover:text-brand-primary rounded-2xl transition-all">
                  <X className="w-6 h-6" />
                </button>
              </div>

              <form onSubmit={handleSaveLesson} className="space-y-8">
                <div className="grid grid-cols-2 gap-8">
                  <div className="space-y-3">
                    <label className="text-[10px] font-black uppercase tracking-widest text-brand-support ml-4 text-brand-primary mb-1 block">Título de Lección</label>
                    <div className="relative">
                      <Type className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-brand-support" />
                      <input 
                        type="text" 
                        value={title} 
                        onChange={e => setTitle(e.target.value)} 
                        required 
                        className="w-full pl-14 pr-6 py-4 bg-brand-bg border border-brand-secondary rounded-2xl focus:border-brand-primary/50 text-brand-light font-bold outline-none transition-all" 
                      />
                    </div>
                  </div>
                  <div className="space-y-3">
                    <label className="text-[10px] font-black uppercase tracking-widest text-brand-support ml-4 text-brand-primary mb-1 block">Nivel Estratégico</label>
                    <div className="relative">
                      <LayoutDashboard className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-brand-support" />
                      <select 
                        value={level} 
                        onChange={e => setLevel(e.target.value as any)} 
                        className="w-full pl-14 pr-6 py-4 bg-brand-bg border border-brand-secondary rounded-2xl focus:border-brand-primary/50 text-brand-light font-bold outline-none transition-all appearance-none cursor-pointer"
                      >
                        <option value="easy">Iniciación (Fácil)</option>
                        <option value="intermediate">Ejecución (Medio)</option>
                        <option value="difficult">Maestría (Difícil)</option>
                      </select>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-8">
                  <div className="space-y-3">
                    <label className="text-[10px] font-black uppercase tracking-widest text-brand-support ml-4 text-brand-primary mb-1 block">Orden de Aparición</label>
                    <div className="relative">
                      <Settings className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-brand-support" />
                      <input 
                        type="number" 
                        value={order} 
                        onChange={e => setOrder(Number(e.target.value))} 
                        required 
                        className="w-full pl-14 pr-6 py-4 bg-brand-bg border border-brand-secondary rounded-2xl focus:border-brand-primary/50 text-brand-light font-bold outline-none transition-all" 
                      />
                    </div>
                  </div>
                  <div className="space-y-3">
                    <label className="text-[10px] font-black uppercase tracking-widest text-brand-support ml-4 text-brand-primary mb-1 block">Recurso de Video (URL)</label>
                    <div className="relative">
                      <Video className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-brand-support" />
                      <input 
                        type="text" 
                        value={videoUrl} 
                        onChange={e => setVideoUrl(e.target.value)} 
                        placeholder="Youtube Embed URL" 
                        className="w-full pl-14 pr-6 py-4 bg-brand-bg border border-brand-secondary rounded-2xl focus:border-brand-primary/50 text-brand-light font-bold outline-none transition-all text-xs" 
                      />
                    </div>
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="flex justify-between items-end mb-1">
                    <label className="text-[10px] font-black uppercase tracking-widest text-brand-support ml-4 text-brand-primary block">Contenido Instruccional</label>
                  </div>
                  <div className="relative">
                    <FileText className="absolute left-5 top-5 w-5 h-5 text-brand-support" />
                    <textarea 
                      value={content} 
                      onChange={e => setContent(e.target.value)} 
                      required 
                      className="w-full pl-14 pr-6 py-4 bg-brand-bg border border-brand-secondary rounded-2xl focus:border-brand-primary/50 text-brand-light font-bold outline-none transition-all h-64 resize-none leading-relaxed" 
                    />
                  </div>
                </div>

                <div className="flex flex-col md:flex-row gap-6 pt-6">
                  <button 
                    type="button" 
                    onClick={resetForm} 
                    className="flex-grow py-5 bg-brand-bg border border-brand-secondary text-brand-support font-black rounded-2xl hover:text-brand-light transition-all uppercase tracking-widest text-xs"
                  >
                    Descartar Cambios
                  </button>
                  <button 
                    type="submit" 
                    className="flex-grow py-5 bg-brand-primary text-white font-black rounded-2xl hover:bg-brand-primary/90 transition-all shadow-2xl shadow-brand-primary/20 uppercase tracking-widest text-xs"
                  >
                    Persistir Nodo
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
