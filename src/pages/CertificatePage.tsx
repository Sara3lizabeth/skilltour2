import React, { useEffect, useState, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Certificate as CertificateType } from '../types';
import { motion } from 'motion/react';
import { Award, ShieldCheck, Download, Share2, Rocket, MapPin, Calendar, CheckCircle2, Printer, Loader2 } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';

export default function CertificatePage() {
  const { certificateId } = useParams();
  const [certificate, setCertificate] = useState<CertificateType | null>(null);
  const [loading, setLoading] = useState(true);
  const [isGenerating, setIsGenerating] = useState(false);
  const certificateRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    async function fetchCertificate() {
      if (!certificateId) return;
      try {
        const certSnap = await getDoc(doc(db, 'certificates', certificateId));
        if (certSnap.exists()) {
          setCertificate(certSnap.data() as CertificateType);
        }
      } catch (err) {
        console.error("Error fetching certificate:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchCertificate();
  }, [certificateId]);

  const handleDownloadPDF = async () => {
    if (!certificateRef.current || !certificate) return;
    
    setIsGenerating(true);
    try {
      const element = certificateRef.current;
      const canvas = await html2canvas(element, {
        scale: 2,
        useCORS: true,
        logging: false,
        backgroundColor: '#ffffff',
        onclone: (clonedDoc) => {
          // html2canvas doesn't support oklab/oklch colors.
          // 1. Fix Style Tags
          const styleTags = clonedDoc.getElementsByTagName('style');
          for (let i = 0; i < styleTags.length; i++) {
            let css = styleTags[i].innerHTML;
            if (css.includes('oklab') || css.includes('oklch')) {
              // Replace with fallback (e.g., brand-primary or black)
              styleTags[i].innerHTML = css
                .replace(/oklab\([^)]+\)/g, '#ff3b68')
                .replace(/oklch\([^)]+\)/g, '#ff3b68');
            }
          }

          // 2. Fix Inline Styles and Computed Styles on all elements
          const allElements = clonedDoc.getElementsByTagName("*");
          for (let i = 0; i < allElements.length; i++) {
            const el = allElements[i] as HTMLElement;
            
            // Fix inline styles
            if (el.style) {
              const props = ['color', 'backgroundColor', 'borderColor', 'outlineColor', 'stopColor', 'fill', 'stroke', 'boxShadow', 'background'];
              props.forEach(prop => {
                const val = (el.style as any)[prop];
                if (val && (val.includes('oklab') || val.includes('oklch'))) {
                  (el.style as any)[prop] = val
                    .replace(/oklab\([^)]+\)/g, '#ff3b68')
                    .replace(/oklch\([^)]+\)/g, '#ff3b68');
                }
              });
            }
          }
        }
      });
      
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF({
        orientation: 'landscape',
        unit: 'px',
        format: [canvas.width, canvas.height]
      });
      
      pdf.addImage(imgData, 'PNG', 0, 0, canvas.width, canvas.height);
      pdf.save(`Certificado_Skilltour_${certificate.userName.replace(/\s+/g, '_')}.pdf`);
    } catch (error) {
      console.error("Error generating PDF:", error);
      alert("Hubo un error al generar el PDF. Por favor, intenta de nuevo o usa la opción de imprimir.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-brand-bg flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-brand-primary border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!certificate) {
    return (
      <div className="min-h-screen bg-brand-bg flex flex-col items-center justify-center p-6 text-center">
        <Award className="w-20 h-20 text-brand-support opacity-20 mb-6" />
        <h1 className="text-3xl font-black text-brand-light mb-4">Certificado No Encontrado</h1>
        <p className="text-brand-support mb-8">El código de verificación proporcionado no es válido o ha expirado.</p>
        <Link to="/" className="px-8 py-3 bg-brand-primary text-white font-black rounded-xl uppercase tracking-widest text-xs">
          Volver al Inicio
        </Link>
      </div>
    );
  }

  const verificationUrl = window.location.href;

  return (
    <div className="min-h-screen bg-brand-bg py-20 px-6 font-sans">
      <div className="max-w-5xl mx-auto">
        
        {/* Certificate Card */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-[40px] shadow-2xl overflow-hidden border-[16px] border-brand-secondary/10 relative"
          ref={certificateRef}
        >
          {/* Decorative Elements */}
          <div className="absolute top-0 right-0 w-64 h-64 bg-brand-primary/5 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl"></div>
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-brand-primary/5 rounded-full translate-y-1/2 -translate-x-1/2 blur-3xl"></div>
          
          <div className="relative z-10 p-12 md:p-20 flex flex-col items-center text-center">
            {/* Header */}
            <div className="flex items-center gap-4 mb-16">
              <div className="w-12 h-12 bg-brand-primary rounded-xl flex items-center justify-center shadow-lg shadow-brand-primary/20">
                <Rocket className="w-7 h-7 text-white" />
              </div>
              <span className="text-3xl font-black tracking-tight text-brand-bg">Skilltour <span className="text-brand-primary">Academy</span></span>
            </div>

            <div className="mb-12">
              <p className="text-brand-primary font-black uppercase tracking-[0.4em] text-xs mb-6">Certificado de Excelencia</p>
              <h1 className="text-4xl md:text-6xl font-black text-brand-bg tracking-tighter leading-none mb-4">
                CERTIFICADO DE <br/> FINALIZACIÓN
              </h1>
              <div className="h-1.5 w-40 bg-brand-primary mx-auto rounded-full"></div>
            </div>

            <p className="text-brand-bg/60 text-lg font-medium max-w-2xl mb-12">
              Se otorga el presente reconocimiento por haber cumplido satisfactoriamente con todos los requisitos académicos y evaluaciones técnicas del programa:
            </p>

            <div className="mb-16">
              <h2 className="text-3xl md:text-5xl font-black text-brand-primary tracking-tight mb-8">
                {certificate.courseTitle}
              </h2>
              <div className="flex flex-col items-center gap-4">
                <p className="text-brand-bg/40 text-sm font-bold uppercase tracking-widest">Otorgado a:</p>
                <p className="text-4xl md:text-5xl font-black text-brand-bg border-b-4 border-brand-bg/10 pb-4 px-12">
                  {certificate.userName}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-12 w-full pt-12 border-t border-brand-bg/5">
              <div className="flex flex-col items-center gap-2">
                <Calendar className="w-6 h-6 text-brand-primary" />
                <p className="text-[10px] font-black uppercase tracking-widest text-brand-bg/40">Fecha de Emisión</p>
                <p className="text-sm font-black text-brand-bg">{new Date(certificate.completionDate).toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
              </div>

              <div className="flex flex-col items-center gap-2">
                <ShieldCheck className="w-10 h-10 text-brand-primary mb-2" />
                <div className="bg-brand-bg/5 p-4 rounded-2xl">
                  <QRCodeSVG value={verificationUrl} size={80} level="H" />
                </div>
                <p className="text-[10px] font-black uppercase tracking-widest text-brand-bg/40 mt-2">Verificación Digital</p>
              </div>

              <div className="flex flex-col items-center gap-2">
                <MapPin className="w-6 h-6 text-brand-primary" />
                <p className="text-[10px] font-black uppercase tracking-widest text-brand-bg/40">ID de Verificación</p>
                <p className="text-sm font-black text-brand-bg font-mono">{certificate.verificationCode}</p>
              </div>
            </div>

            {/* Signature Area */}
            <div className="mt-20 flex flex-col items-center">
              <div className="w-64 border-b-2 border-brand-bg/20 mb-4"></div>
              <p className="text-xs font-black text-brand-bg/80 uppercase tracking-widest">Dirección Académica</p>
              <p className="text-[10px] text-brand-bg/40 font-bold">Skilltour International Education</p>
            </div>
          </div>
        </motion.div>

        {/* Actions */}
        <div className="mt-12 flex flex-col md:flex-row items-center justify-center gap-6 no-print">
          <button 
            onClick={handleDownloadPDF}
            disabled={isGenerating}
            className="flex items-center gap-3 px-10 py-4 bg-brand-primary text-brand-bg font-black rounded-2xl shadow-2xl shadow-brand-primary/20 hover:scale-105 active:scale-95 transition-all text-xs uppercase tracking-widest disabled:opacity-50 disabled:hover:scale-100"
          >
            {isGenerating ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Generando PDF...
              </>
            ) : (
              <>
                <Download className="w-4 h-4" />
                Descargar PDF
              </>
            )}
          </button>

          <button 
            onClick={handlePrint}
            className="flex items-center gap-3 px-10 py-4 bg-white text-brand-bg font-black rounded-2xl border-2 border-brand-bg shadow-xl hover:bg-brand-bg hover:text-white transition-all text-xs uppercase tracking-widest"
          >
            <Printer className="w-4 h-4" />
            Imprimir Certificado
          </button>
          
          <button 
            onClick={() => {
              navigator.clipboard.writeText(verificationUrl);
              alert("Enlace de verificación copiado al portapapeles");
            }}
            className="flex items-center gap-3 px-10 py-4 bg-brand-secondary text-brand-light font-black rounded-2xl border border-brand-secondary/50 hover:bg-brand-bg transition-all text-xs uppercase tracking-widest"
          >
            <Share2 className="w-4 h-4" />
            Compartir Enlace
          </button>
        </div>

        <div className="mt-8 text-center text-brand-support text-xs font-medium no-print">
          Este es un documento oficial emitido por Skilltour Academy. 
          Cualquier alteración invalida el ID de verificación.
        </div>
      </div>

      <style>{`
        @media print {
          .no-print { display: none !important; }
          body { background: white !important; }
          .min-h-screen { min-height: 0 !important; padding: 0 !important; }
          .max-w-5xl { max-width: 100% !important; border: none !important; }
          .bg-brand-bg { background: white !important; }
        }
      `}</style>
    </div>
  );
}
