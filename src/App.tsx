import { useState } from 'react';
import { 
  Wand2, Download, Image as ImageIcon, Maximize, X 
} from 'lucide-react';
import { generateBrandImage, MEDIA_TYPES, GeneratedImage } from './services/geminiService';
import { motion, AnimatePresence } from 'motion/react';

export default function App() {
  const [description, setDescription] = useState('');
  const [images, setImages] = useState<GeneratedImage[]>(MEDIA_TYPES.map(m => ({ ...m, url: null, loading: false, error: null })));
  const [isGenerating, setIsGenerating] = useState(false);
  const [selectedMediaId, setSelectedMediaId] = useState(MEDIA_TYPES[0].id);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const handleGenerate = async () => {
    if (!description.trim()) return;
    
    setIsGenerating(true);
    
    const newImages = [...images];
    
    // Process sequentially or in parallel? Parallel might fail if too many requests, but 3 is usually fine.
    // To be safe, we'll process them with Promise.allSettled.
    const promises = MEDIA_TYPES.map(async (mediaType, index) => {
      // Mark as loading
      setImages(prev => {
        const next = [...prev];
        next[index] = { ...next[index], loading: true, error: null };
        return next;
      });

      try {
        const url = await generateBrandImage(description, mediaType);
        setImages(prev => {
          const next = [...prev];
          next[index] = { ...next[index], url, loading: false };
          return next;
        });
      } catch (err: any) {
        setImages(prev => {
          const next = [...prev];
          next[index] = { ...next[index], loading: false, error: err.message || "Erro." };
          return next;
        });
      }
    });

    await Promise.allSettled(promises);
    setIsGenerating(false);
  };

  const selectedImage = images.find(img => img.id === selectedMediaId);

  return (
    <div className="flex flex-col h-screen overflow-hidden text-sm relative">
      {/* HEADER */}
      <header className="h-[60px] bg-[var(--primary)] text-white flex items-center justify-between px-6 border-b border-white/10 z-20 shrink-0">
        <div className="flex items-center gap-2 font-bold text-lg tracking-tight">
          <div className="w-6 h-6 rounded flex items-center justify-center bg-[var(--banana-yellow)]">
             <ImageIcon size={14} className="text-[var(--primary)]" />
          </div>
          Estúdio de Marketing
        </div>
        
        <div className="flex items-center gap-2 text-xs text-white/70">
          <span>Projeto: Nano-Banana v2.1</span>
        </div>
        
        <div className="flex items-center gap-3">
           <button 
             className="px-4 py-2 bg-white/10 hover:bg-white/20 transition-colors rounded-md text-xs font-semibold flex items-center gap-2 text-white border border-white/10 disabled:opacity-50 disabled:cursor-not-allowed"
             onClick={() => {
               if (selectedImage?.url) {
                 const a = document.createElement('a');
                 a.href = selectedImage.url;
                 a.download = `estudio-de-marketing-${selectedImage.id}.png`;
                 document.body.appendChild(a);
                 a.click();
                 document.body.removeChild(a);
               }
             }}
             disabled={!selectedImage?.url}
           >
             <Download size={14} />
             Exportar
           </button>
        </div>
      </header>

      {/* WORKSPACE */}
      <div className="flex flex-1 overflow-hidden relative">
        
        {/* LEFT SIDEBAR (TOOLS & INPUT) */}
        <aside className="w-[280px] bg-[var(--sidebar-bg)] border-r border-[var(--border)] flex flex-col z-10 shrink-0">
          <div className="p-5 flex flex-col gap-4 border-b border-[var(--border)]">
            <div className="card shadow-none">
              <span className="label">Descrição do Produto</span>
              <textarea 
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Descreva seu produto em detalhes..."
                className="input-box h-28"
              />
            </div>
            
            <button 
              onClick={handleGenerate}
              disabled={isGenerating || !description.trim()}
              className="btn btn-primary mt-1"
            >
              {isGenerating ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Gerando Visualizações...
                </>
              ) : (
                <>
                  <Wand2 size={16} />
                  Gerar Visualizações
                </>
              )}
            </button>
          </div>

          <div className="p-5 flex-1 overflow-y-auto">
            <span className="label">Canvas de Mídias</span>
            <div className="space-y-2 mt-3">
              {images.map((img, idx) => (
                <button
                  key={img.id}
                  onClick={() => setSelectedMediaId(img.id)}
                  className={`w-full text-left p-3 rounded-lg border flex items-center justify-between transition-colors ${selectedMediaId === img.id ? 'bg-[var(--bg)] border-[var(--accent)]' : 'bg-white border-[var(--border)] hover:bg-[#f8fafc]'}`}
                >
                  <div className="flex flex-col">
                     <span className="font-medium text-[13px] text-[var(--text-main)] w-36 whitespace-nowrap overflow-hidden text-ellipsis">{img.label}</span>
                     <span className="text-[11px] text-[var(--text-muted)] mt-0.5">Ratio {img.aspectRatio}</span>
                  </div>
                  
                  {img.loading ? (
                    <div className="w-2 h-2 rounded-full bg-yellow-400 animate-pulse shrink-0" />
                  ) : img.url ? (
                    <div className="status-dot shrink-0" />
                  ) : img.error ? (
                    <div className="w-2 h-2 rounded-full bg-red-500 shrink-0" />
                  ) : (
                    <div className="w-2 h-2 rounded-full bg-gray-300 shrink-0" />
                  )}
                </button>
              ))}
            </div>
          </div>
        </aside>

        {/* DESIGN CANVAS (MAIN) */}
        <main className="flex-1 relative overflow-hidden flex flex-col pt-6">
          {/* Main View Header */}
          <div className="px-6 flex justify-between items-center mb-2 shrink-0">
            <h2 className="text-[20px] font-semibold text-[var(--text-main)]">Visualização de Campanha</h2>
            <div className="text-[12px] text-[var(--text-muted)] flex items-center">
               <span className="status-dot"></span>
               {selectedImage?.loading ? 'Processando Imagem' : selectedImage?.url ? 'Ativo Pronto' : 'Aguardando Geração'}
            </div>
          </div>

          {/* Canvas Toolbar */}
          <div className="h-10 border border-[var(--border)] bg-white flex items-center justify-center gap-1.5 px-3 shadow-sm z-10 w-max mx-auto mt-2 rounded-lg">
            <button 
              onClick={() => setIsFullscreen(true)}
              disabled={!selectedImage?.url}
              className="p-1.5 rounded transition-colors hover:bg-gray-100 text-[var(--text-muted)] disabled:opacity-50 disabled:cursor-not-allowed"
              title="Tela Cheia"
            >
              <Maximize size={16} />
            </button>
          </div>

          <div className="flex-1 relative flex items-center justify-center p-6 overflow-hidden">
            <AnimatePresence mode="popLayout">
              {selectedImage && selectedImage.url ? (
                <motion.div 
                  key={selectedImage.id}
                  initial={{ opacity: 0, scale: 0.95, y: 10 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95, y: -10 }}
                  transition={{ type: "spring", damping: 25, stiffness: 200 }}
                  className="relative group bg-white border border-[var(--border)] rounded-xl shadow-sm overflow-hidden cursor-default"
                  style={{
                    aspectRatio: selectedImage.aspectRatio.replace(':', '/'),
                    maxHeight: '100%',
                    maxWidth: '100%'
                  }}
                >
                   <img 
                     src={selectedImage.url} 
                     alt={selectedImage.label} 
                     className="w-full h-full object-cover"
                     referrerPolicy="no-referrer"
                   />
                   
                   {/* Editor Overlay Mockups */}
                   <div className="absolute inset-0 border-[2px] border-transparent group-hover:border-[var(--accent)] transition-colors pointer-events-none rounded-xl" />
                   
                   {/* Measurement Handles (decorative) */}
                   <div className="absolute top-0 left-0 w-2 h-2 bg-white border border-[var(--accent)] rounded-full pointer-events-none opacity-0 group-hover:opacity-100 transform -translate-x-1/2 -translate-y-1/2" />
                   <div className="absolute top-0 right-0 w-2 h-2 bg-white border border-[var(--accent)] rounded-full pointer-events-none opacity-0 group-hover:opacity-100 transform translate-x-1/2 -translate-y-1/2" />
                   <div className="absolute bottom-0 left-0 w-2 h-2 bg-white border border-[var(--accent)] rounded-full pointer-events-none opacity-0 group-hover:opacity-100 transform -translate-x-1/2 translate-y-1/2" />
                   <div className="absolute bottom-0 right-0 w-2 h-2 bg-white border border-[var(--accent)] rounded-full pointer-events-none opacity-0 group-hover:opacity-100 transform translate-x-1/2 translate-y-1/2" />
                </motion.div>
              ) : selectedImage?.loading ? (
                <motion.div 
                   key="loading"
                   initial={{ opacity: 0 }}
                   animate={{ opacity: 1 }}
                   exit={{ opacity: 0 }}
                   className="flex flex-col items-center gap-4"
                >
                   <div className="w-12 h-12 bg-white border border-[var(--border)] rounded-xl flex items-center justify-center shadow-sm">
                      <div className="w-6 h-6 border-2 border-[var(--accent)] border-t-transparent rounded-full animate-spin" />
                   </div>
                   <div className="text-center">
                     <h3 className="text-[14px] font-semibold text-[var(--text-main)] mb-1">Processando Imagem</h3>
                     <p className="text-[12px] text-[var(--text-muted)]">Gerando {selectedImage?.label}...</p>
                   </div>
                </motion.div>
              ) : selectedImage?.error ? (
                <motion.div 
                   key="error"
                   initial={{ opacity: 0 }}
                   animate={{ opacity: 1 }}
                   exit={{ opacity: 0 }}
                   className="text-center max-w-sm bg-white border border-red-200 p-6 rounded-xl shadow-sm"
                >
                   <h3 className="text-[14px] font-semibold text-red-600 mb-2">Erro na Geração</h3>
                   <p className="text-[13px] text-[var(--text-muted)] leading-relaxed">{selectedImage.error}</p>
                </motion.div>
              ) : (
                <motion.div 
                   key="empty"
                   initial={{ opacity: 0 }}
                   animate={{ opacity: 1 }}
                   exit={{ opacity: 0 }}
                   className="text-center text-[var(--text-muted)] flex flex-col items-center"
                >
                   <div className="w-16 h-16 bg-[#e2e8f0] rounded-2xl flex items-center justify-center mb-4">
                     <ImageIcon size={28} className="text-[#94a3b8]" />
                   </div>
                   <h3 className="text-[15px] font-semibold text-[var(--text-main)] mb-1">Nenhuma Visualização</h3>
                   <p className="text-[13px]">Descreva um produto na lateral para exibir resultados.</p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
          
          {/* Footer Timeline / Info */}
          {selectedImage && selectedImage.url && (
            <div className="absolute bottom-6 left-1/2 transform -translate-x-1/2 border border-[var(--border)] bg-white shadow-sm text-[12px] px-4 py-2 flex items-center gap-4 rounded-md text-[var(--text-main)] font-medium z-10">
              <span className="text-[var(--text-muted)] pointer-events-none">{selectedImage.aspectRatio} RATIO</span>
              <div className="w-px h-3 bg-[var(--border)] pointer-events-none" />
              <span className="pointer-events-none">{selectedImage.label}</span>
              <div className="w-px h-3 bg-[var(--border)] pointer-events-none" />
              <button 
                onClick={async () => {
                  try {
                    const res = await fetch(selectedImage.url!);
                    const blob = await res.blob();
                    await navigator.clipboard.write([
                      new ClipboardItem({ [blob.type]: blob })
                    ]);
                    alert('Imagem copiada! Abra o Figma, Canva ou Photoshop e pressione Ctrl+V / Cmd+V.');
                  } catch (e) {
                    alert('Seu navegador bloqueou a cópia direta. Tente o botão Exportar!');
                  }
                }}
                className="text-[var(--accent)] font-semibold hover:opacity-70 transition-opacity flex items-center gap-1.5 cursor-pointer"
                title="Copiar imagem para colar no seu editor"
              >
                Copiar para Design (Canva/Figma)
              </button>
            </div>
          )}
        </main>
        
      </div>
      
      {/* FULLSCREEN MODAL */}
      <AnimatePresence>
         {isFullscreen && selectedImage?.url && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-8 backdrop-blur-sm"
            >
              <button 
                onClick={() => setIsFullscreen(false)}
                className="absolute top-6 right-6 p-2 bg-white/10 hover:bg-white/20 transition-colors text-white rounded-full backdrop-blur"
              >
                <X size={24} />
              </button>
              
              <motion.img 
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: 'spring', damping: 25 }}
                src={selectedImage.url} 
                alt={selectedImage.label} 
                className="max-w-full max-h-full object-contain rounded-lg shadow-2xl"
                referrerPolicy="no-referrer"
              />
            </motion.div>
         )}
      </AnimatePresence>
    </div>
  );
}
