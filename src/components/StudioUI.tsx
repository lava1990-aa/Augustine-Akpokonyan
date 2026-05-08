/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Plus, 
  Trash2, 
  Layers, 
  Shield, 
  Zap, 
  Palette, 
  ChevronRight, 
  Loader2,
  Image as ImageIcon,
  Link as LinkIcon,
  Upload
} from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { GenerationTier } from '../types';
import { generateComicAsset } from '../services/geminiService';

export const StudioUI: React.FC = () => {
  const { 
    characters, 
    activeCharacterId, 
    addCharacter, 
    setActiveCharacter, 
    deleteCharacter,
    updateCharacterAsset,
    generationState,
    setGenerationState
  } = useAppStore();

  const [newName, setNewName] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [isAdding, setIsAdding] = useState(false);

  const activeChar = characters.find(c => c.id === activeCharacterId);

  const handleAdd = () => {
    if (!newName) return;
    addCharacter(newName, newDesc);
    setNewName('');
    setNewDesc('');
    setIsAdding(false);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>, key: 'styleRef' | 'base') => {
    const file = e.target.files?.[0];
    if (!file || !activeChar) return;
    
    const reader = new FileReader();
    reader.onload = (event) => {
      const result = event.target?.result as string;
      updateCharacterAsset(activeChar.id, key, result);
    };
    reader.readAsDataURL(file);
  };

  const handleGenerate = async (tier: GenerationTier) => {
    if (!activeChar) return;
    
    setGenerationState({ isGenerating: true, currentTier: tier, error: null });
    try {
      // For shading/polish, we pass the previous tier's result as reference
      let imageRef: string | undefined = undefined;
      if (tier === GenerationTier.SHADING) imageRef = activeChar.visualSpecs.sketch;
      if (tier === GenerationTier.POLISH) imageRef = activeChar.visualSpecs.shading;

      const result = await generateComicAsset(tier, activeChar, imageRef, activeChar.visualSpecs.styleRef);
      updateCharacterAsset(activeChar.id, tier, result);
    } catch (err) {
      setGenerationState({ error: err instanceof Error ? err.message : 'Generation failed' });
    } finally {
      setGenerationState({ isGenerating: false, currentTier: null });
    }
  };

  return (
    <div className="flex h-full w-full bg-[#E4E3E0] text-[#141414] font-sans selection:bg-[#141414] selection:text-[#E4E3E0]">
      {/* Sidebar */}
      <aside className="w-80 border-r border-[#141414] flex flex-col bg-[#DEDCD7]">
        <div className="p-6 border-b border-[#141414]">
          <div className="flex items-center justify-between mb-8">
            <h2 className="font-serif italic text-xs tracking-widest uppercase opacity-50 font-medium">Studio / Roster</h2>
            <button 
              onClick={() => setIsAdding(true)}
              className="p-1 hover:bg-[#141414] hover:text-[#E4E3E0] transition-colors rounded-sm"
              title="Initialize New Identity"
            >
              <Plus size={18} />
            </button>
          </div>

          <AnimatePresence>
            {isAdding && (
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="space-y-4 mb-8 p-4 bg-white border-2 border-[#141414] shadow-[6px_6px_0_0_#141414]"
              >
                <input 
                  type="text" 
                  placeholder="IDENTITY NAME" 
                  value={newName}
                  onChange={e => setNewName(e.target.value)}
                  className="w-full text-xs font-mono uppercase tracking-widest border-b border-[#141414] pb-1 focus:outline-none"
                />
                <textarea 
                  placeholder="IDENTITY DESCRIPTION" 
                  value={newDesc}
                  onChange={e => setNewDesc(e.target.value)}
                  className="w-full text-[10px] h-20 resize-none focus:outline-none border-b border-[#141414]"
                />
                <div className="flex justify-end gap-2">
                  <button onClick={() => setIsAdding(false)} className="text-[10px] uppercase font-bold opacity-50">Cancel</button>
                  <button onClick={handleAdd} className="text-[10px] uppercase font-bold hover:underline">Commit</button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="flex-1 overflow-y-auto">
          {characters.map(char => (
            <div 
              key={char.id}
              onClick={() => setActiveCharacter(char.id)}
              className={`
                group relative px-6 py-5 border-b border-[#141414] cursor-pointer transition-all
                ${activeCharacterId === char.id ? 'bg-[#141414] text-[#E4E3E0]' : 'hover:bg-white'}
              `}
            >
              <div className="flex items-center justify-between">
                <div className="flex flex-col gap-1">
                  <div className="flex items-center gap-2">
                    {char.visualSpecs.polish ? <div className="w-1 h-1 bg-green-500 rounded-full" /> : <div className="w-1 h-1 bg-gray-400 rounded-full" />}
                    <h3 className="text-xs font-mono font-bold tracking-widest uppercase truncate max-w-[160px]">{char.name}</h3>
                  </div>
                  <p className="text-[10px] opacity-40 uppercase tracking-widest leading-none">ID: {char.id.slice(0, 8)}</p>
                </div>
                <button 
                  onClick={(e) => { e.stopPropagation(); deleteCharacter(char.id); }}
                  className="p-1 opacity-0 group-hover:opacity-100 hover:text-red-500 transition-all"
                >
                  <Trash2 size={12} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </aside>

      {/* Main Studio Area */}
      <main className="flex-1 flex flex-col overflow-hidden bg-[#DEDCD7]">
        {activeChar ? (
          <>
            <header className="p-10 border-b border-[#141414] flex justify-between items-end bg-[#E4E3E0]">
              <div className="relative">
                <span className="text-[10px] font-mono opacity-50 uppercase tracking-[0.3em] mb-3 block">Node / Augustine v2.026</span>
                <h1 className="text-8xl font-black tracking-tighter uppercase mb-6 leading-[0.75] selection:bg-black selection:text-white">
                  {activeChar.name}
                </h1>
                <p className="max-w-2xl text-sm leading-relaxed opacity-80 border-l border-[#141414] pl-6 py-1">
                  {activeChar.description || "Experimental character identity awaiting visual confirmation via prompt chaining."}
                </p>
              </div>
              
              <div className="flex flex-col items-end gap-6">
                <div className="text-right">
                  <span className="text-[10px] font-mono opacity-40 uppercase block mb-1 tracking-widest">Protocol Stamped</span>
                  <span className="text-xs font-mono font-bold uppercase">{new Date(activeChar.updatedAt).toLocaleTimeString()}</span>
                </div>
                
                {/* Style Reference Slot */}
                <div className="flex flex-col items-end gap-2">
                   <span className="text-[10px] font-mono opacity-40 uppercase tracking-widest">Style Ref</span>
                   <div className="relative group w-12 h-12 bg-white border border-[#141414] flex items-center justify-center overflow-hidden cursor-pointer hover:shadow-[3px_3px_0_0_#141414] transition-all">
                      {activeChar.visualSpecs.styleRef ? (
                        <img src={activeChar.visualSpecs.styleRef} className="w-full h-full object-cover" alt="Style Ref" />
                      ) : (
                        <Upload size={14} className="opacity-30" />
                      )}
                      <input 
                        type="file" 
                        accept="image/*"
                        onChange={(e) => handleFileUpload(e, 'styleRef')}
                        className="absolute inset-0 opacity-0 cursor-pointer"
                      />
                   </div>
                </div>
              </div>
            </header>

            <div className="flex-1 overflow-y-auto p-12 custom-scrollbar">
              <div className="flex flex-col lg:flex-row items-stretch gap-12 relative">
                {/* Visual Anchors (Desktop only) */}
                <div className="hidden lg:block absolute top-[50%] left-0 w-full h-[1px] bg-[#141414]/10 -z-0" />

                {/* Tier 1: Sketch */}
                <div className="flex-1 z-10">
                  <AssetTier 
                    title="Phase 01: The Sketch"
                    tier={GenerationTier.SKETCH}
                    asset={activeChar.visualSpecs.sketch}
                    onGenerate={() => handleGenerate(GenerationTier.SKETCH)}
                    isGenerating={generationState.isGenerating && generationState.currentTier === GenerationTier.SKETCH}
                    disabled={generationState.isGenerating}
                    icon={<Layers size={14} />}
                    description="Anatomical precision and raw comic ink lines. Acts as the base Identity Anchor."
                  />
                </div>

                {/* Anchor Arrow 1 */}
                <div className="hidden lg:flex items-center justify-center opacity-30">
                  <motion.div
                    animate={activeChar.visualSpecs.sketch ? { opacity: 1, x: [0, 5, 0] } : { opacity: 0.2 }}
                    transition={{ repeat: Infinity, duration: 2 }}
                  >
                    <ChevronRight size={24} />
                  </motion.div>
                </div>

                {/* Tier 2: Shading */}
                <div className="flex-1 z-10 relative">
                  {activeChar.visualSpecs.sketch && (
                    <div className="absolute -top-3 left-4 px-2 bg-[#141414] text-[#E4E3E0] text-[8px] font-mono uppercase tracking-[0.2em] flex items-center gap-1 z-20">
                      <LinkIcon size={8} /> Identity Linked
                    </div>
                  )}
                  <AssetTier 
                    title="Phase 02: Deep Shading"
                    tier={GenerationTier.SHADING}
                    asset={activeChar.visualSpecs.shading}
                    onGenerate={() => handleGenerate(GenerationTier.SHADING)}
                    isGenerating={generationState.isGenerating && generationState.currentTier === GenerationTier.SHADING}
                    disabled={generationState.isGenerating || !activeChar.visualSpecs.sketch}
                    icon={<Shield size={14} />}
                    description="High-contrast chiaroscuro and rim lighting. Preserves every line of the Phase 01 sketch."
                  />
                </div>

                {/* Anchor Arrow 2 */}
                <div className="hidden lg:flex items-center justify-center opacity-30">
                  <motion.div
                    animate={activeChar.visualSpecs.shading ? { opacity: 1, x: [0, 5, 0] } : { opacity: 0.2 }}
                    transition={{ repeat: Infinity, duration: 2 }}
                  >
                    <ChevronRight size={24} />
                  </motion.div>
                </div>

                {/* Tier 3: Polish */}
                <div className="flex-1 z-10 relative">
                  {activeChar.visualSpecs.shading && (
                    <div className="absolute -top-3 left-4 px-2 bg-[#141414] text-[#E4E3E0] text-[8px] font-mono uppercase tracking-[0.2em] flex items-center gap-1 z-20">
                      <LinkIcon size={8} /> Identity Linked
                    </div>
                  )}
                  <AssetTier 
                    title="Phase 03: Final Polish"
                    tier={GenerationTier.POLISH}
                    asset={activeChar.visualSpecs.polish}
                    onGenerate={() => handleGenerate(GenerationTier.POLISH)}
                    isGenerating={generationState.isGenerating && generationState.currentTier === GenerationTier.POLISH}
                    disabled={generationState.isGenerating || !activeChar.visualSpecs.shading}
                    icon={<Zap size={14} />}
                    description={activeChar.visualSpecs.styleRef 
                      ? "Merged detail phase using provided Style Reference for the final comic asset." 
                      : "Final texturing and color mastery. Preserves shading and line art."}
                  />
                </div>
              </div>

              {generationState.error && (
                <div className="mt-12 p-6 bg-red-50 border-2 border-red-200 text-red-600 text-xs font-mono uppercase tracking-widest shadow-[4px_4px_0_0_rgba(220,38,38,0.1)]">
                  <div className="font-bold mb-2 flex items-center gap-2 underline tracking-tighter">
                    <Shield size={14} /> ERROR IN AUGUSTINE ENGINE
                  </div>
                  {generationState.error}
                </div>
              )}

              {/* Status Log Footer */}
              <footer className="mt-20 border-t-2 border-[#141414] pt-8 flex flex-col gap-6">
                 <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
                    <div className="space-y-1">
                      <span className="text-[9px] font-mono opacity-40 uppercase block tracking-widest">Active Model</span>
                      <span className="text-[10px] font-mono font-bold uppercase">Gemini-3-Flash-Pro</span>
                    </div>
                    <div className="space-y-1">
                      <span className="text-[9px] font-mono opacity-40 uppercase block tracking-widest">Temp Logic</span>
                      <span className="text-[10px] font-mono font-bold uppercase">0.4 Balanced</span>
                    </div>
                    <div className="space-y-1">
                      <span className="text-[9px] font-mono opacity-40 uppercase block tracking-widest">Protocol</span>
                      <span className="text-[10px] font-mono font-bold uppercase">Augustine Prompt Chain</span>
                    </div>
                    <div className="space-y-1">
                      <span className="text-[9px] font-mono opacity-40 uppercase block tracking-widest">Output Res</span>
                      <span className="text-[10px] font-mono font-bold uppercase">4K Technical Inks</span>
                    </div>
                 </div>

                 <div className="flex items-center gap-4 text-[9px] font-mono uppercase opacity-30">
                    <span className="flex items-center gap-1.5"><div className="w-1.5 h-1.5 rounded-full bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.6)]" /> System Online</span>
                    <span>/</span>
                    <span>Lat: 34.0522° N, Lon: 118.2437° W</span>
                    <span>/</span>
                    <span className="ml-auto">© 2026 Studio Augustine</span>
                 </div>
              </footer>
            </div>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center select-none bg-[#E4E3E0]">
            <div className="relative overflow-hidden p-20 border border-[#141414]/10">
              <h1 className="text-[14vw] font-black tracking-tighter uppercase leading-[0.75] opacity-[0.03] absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 whitespace-nowrap">
                AUGUSTINE
              </h1>
              <div className="relative z-10 flex flex-col items-center">
                <div className="w-16 h-16 border-2 border-[#141414] flex items-center justify-center mb-8 rotate-45">
                   <Shield size={32} className="-rotate-45" />
                </div>
                <h2 className="text-2xl font-bold tracking-[0.2em] uppercase mb-4">Initialize Studio</h2>
                <button 
                  onClick={() => setIsAdding(true)}
                  className="px-8 py-3 bg-[#141414] text-[#E4E3E0] text-xs font-mono font-bold uppercase tracking-[0.3em] hover:translate-x-[-4px] hover:translate-y-[-4px] hover:shadow-[8px_8px_0_0_#DEDCD7] transition-all border border-[#141414]"
                >
                  Create Identity
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

interface AssetTierProps {
  title: string;
  tier: GenerationTier;
  asset?: string;
  onGenerate: () => void;
  isGenerating: boolean;
  disabled: boolean;
  icon: React.ReactNode;
  description: string;
}

const AssetTier: React.FC<AssetTierProps> = ({ title, tier, asset, onGenerate, isGenerating, disabled, icon, description }) => {
  return (
    <div className="flex flex-col h-full bg-[#E4E3E0] border border-[#141414] shadow-[8px_8px_0_0_#141414]">
      <div className="p-4 border-b border-[#141414] flex items-center justify-between bg-white">
        <div className="flex items-center gap-2">
          {icon}
          <h3 className="text-[10px] font-bold font-mono uppercase tracking-widest">{title}</h3>
        </div>
        {asset && !isGenerating && (
          <span className="text-[8px] bg-[#141414] text-[#E4E3E0] px-1 py-0.5 rounded-xs uppercase">Confirmed</span>
        )}
      </div>

      <div className="relative flex-1 aspect-square bg-[#DEDCD7] flex items-center justify-center overflow-hidden border-b border-[#141414]">
        {isGenerating ? (
          <div className="flex flex-col items-center gap-4">
            <Loader2 className="animate-spin opacity-40" size={32} />
            <span className="text-[10px] font-mono uppercase animate-pulse">Running Augustine Logic...</span>
          </div>
        ) : asset ? (
          <img src={asset} alt={title} className="w-full h-full object-contain" />
        ) : (
          <div className="flex flex-col items-center gap-2 opacity-20">
            <ImageIcon size={48} strokeWidth={1} />
            <span className="text-[10px] font-mono uppercase italic">Awaiting Signal</span>
          </div>
        )}
      </div>

      <div className="p-4 flex flex-col gap-4 bg-white/50">
        <p className="text-[10px] leading-relaxed italic opacity-60">
          {description}
        </p>
        <button 
          onClick={onGenerate}
          disabled={disabled}
          className={`
            w-full py-3 text-[10px] font-bold font-mono uppercase tracking-[0.2em] border border-[#141414] transition-all
            ${disabled 
              ? 'opacity-30 cursor-not-allowed bg-transparent' 
              : 'bg-[#141414] text-[#E4E3E0] hover:translate-x-[-2px] hover:translate-y-[-2px] hover:shadow-[4px_4px_0_0_#141414] active:translate-x-0 active:translate-y-0 active:shadow-none'}
          `}
        >
          {asset ? 'Recalibrate' : 'Generate Asset'}
        </button>
      </div>
    </div>
  );
};
