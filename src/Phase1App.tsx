import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';
import { 
  Heart, 
  Mail, 
  ChevronRight, 
  X, 
  Sparkles, 
  ChevronLeft
} from 'lucide-react';
import { FloatingHearts } from './components/FloatingHearts';
import { MusicPlayer } from './components/MusicPlayer';
import { LiveCounter } from './components/LiveCounter';
import { PlaylistSection } from './components/PlaylistSection';

export default function App() {
  const navigate = useNavigate();
  // Navigation & Screen States
  // 'landing' (Hero -> Gallery -> Love -> Letter -> Invitation)
  // 'destination-selection' (Choosing category)
  // 'restaurant-sub', 'park-sub', 'random-sub'
  // 'final-surprise'
  // 'ended'
  const [screen, setScreen] = useState<'landing' | 'destination-selection' | 'restaurant-sub' | 'park-sub' | 'random-sub' | 'final-surprise' | 'ended'>('landing');
  
  // Selection States
  const [selectedPlace, setSelectedPlace] = useState<string>('');
  const [selectedRandomIdea, setSelectedRandomIdea] = useState<string>('');
  
  // Photo Modal State
  const [activePhotoIdx, setActivePhotoIdx] = useState<number | null>(null);

  // Love Section Trigger
  const [hasClickedLove, setHasClickedLove] = useState(false);
  const [loveTypedText, setLoveTypedText] = useState('');

  // Letter Open State
  const [isLetterOpen, setIsLetterOpen] = useState(false);
  const [letterTypedText, setLetterTypedText] = useState('');

  // Date Invitation "No" Button States
  const [noCount, setNoCount] = useState(0);
  const [noScale, setNoScale] = useState(1);
  const [noPosition, setNoPosition] = useState({ x: 0, y: 0 });
  const [showInvitationSuccess, setShowInvitationSuccess] = useState(false);

  // Roulette State
  const [isSpinning, setIsSpinning] = useState(false);
  const [rouletteIndex, setRouletteIndex] = useState(0);

  // Final Surprise Step State
  const [finalSurpriseStep, setFinalSurpriseStep] = useState(1);

  // Constants
  const photos = [
    {
      src: '/fotos/foto1.jpg',
      caption: 'Aquele beijo inesquecível no Ipiranga ❤️',
      desc: 'O sol brilhando, a fonte dançando e nós dois ali, congelando esse momento lindo.'
    },
    {
      src: '/fotos/foto2.jpg',
      caption: 'Seu sorriso é a minha paz 🌳',
      desc: 'Caminhar do seu lado e ver essa risada gostosa faz qualquer dia comum se tornar o melhor dia.'
    },
    {
      src: '/fotos/foto3.jpg',
      caption: 'Juntos em cada cantinho especial 🌿',
      desc: 'Abraço apertado que encaixa perfeitamente. A melhor sensação do mundo.'
    },
    {
      src: '/fotos/foto4.jpg',
      caption: 'Nossas risadas e caretas inexplicáveis 🍿',
      desc: 'No escurinho do cinema ou em qualquer lugar, a gente sempre se diverte do nosso jeito.'
    },
    {
      src: '/fotos/foto5.jpg',
      caption: 'O melhor lugar do mundo é ao seu lado 🥰',
      desc: 'Mais um dia especial no Museu do Ipiranga, guardando memórias que vou levar para sempre.'
    },
    {
      src: '/fotos/foto6.jpg',
      caption: 'Flores especiais para o meu amor 🌹',
      desc: 'Surpresa com um buquê de rosas vermelhas para deixar o dia da garota mais linda ainda mais especial.'
    }
  ];

  const letterContent = `Meu amor,

Talvez eu não seja a melhor pessoa do mundo para demonstrar tudo o que sinto, mas queria criar algo especial para você.

Desde o dia 18 de abril, meus dias ficaram diferentes.

Entre conversas, risadas e momentos simples, você se tornou alguém muito importante para mim.

Obrigado por cada mensagem, cada encontro, cada momento que compartilhamos até aqui.

Você trouxe leveza, felicidade e muitos sorrisos para os meus dias.

Independentemente do que o futuro reserve, quero que você saiba que é uma pessoa muito especial para mim.

Feliz Dia dos Namorados ❤️`;

  const loveTextContent = `Desde o dia 18 de abril, você trouxe algo diferente para os meus dias.

Entre conversas, risadas, momentos simples e especiais, você se tornou alguém muito importante para mim.

Obrigado por cada momento que compartilhamos até aqui.

Espero continuar criando muitas memórias ao seu lado. ❤️`;

  const funnyNoMessages = [
    "Tem certeza? 🥺",
    "Pensa mais um pouquinho ❤️",
    "Olha o botão SIM ali 👉",
    "Meu amor, para de fugir 😭",
    "Você sabe a resposta 😏",
    "Eu vou sumir..."
  ];

  const restaurants = [
    { name: 'Pecorino', desc: 'Comida italiana aconchegante, massas artesanais saborosas e um ambiente à luz de velas super romântico.', icon: '🍝' },
    { name: 'Paris 6', desc: 'Clássico bistrô estilo parisiense, conhecido pelos pratos batizados com nomes de famosos e sobremesas deliciosas.', icon: '🗼' },
    { name: 'Madero', desc: 'Hambúrgueres suculentos grelhados no fogo a lenha e aquela batata frita crocante que a gente adora dividir.', icon: '🍔' },
    { name: 'Outback', desc: 'Ambiente descontraído, a famosa costelinha barbecue (Ribs) e momentos cheios de boas risadas.', icon: '🍖' },
    { name: 'Coco Bambu', desc: 'Frutos do mar incríveis com porções generosas para compartilharmos e brindarmos juntos.', icon: '🍤' },
    { name: 'Barbacoa', desc: 'Cortes de churrasco nobres servidos com excelência para um jantar premium digno de comemoração.', icon: '🥩' }
  ];

  const parks = [
    { name: 'Parque Ibirapuera', desc: 'O parque mais icônico de SP. Perfeito para estendermos uma toalha na grama, fazer um piquenique e ver o pôr do sol.', icon: '🌳' },
    { name: 'Parque Villa-Lobos', desc: 'Espaço amplo e ensolarado, ideal para andarmos de bicicleta, patins ou apenas caminhar de mãos dadas.', icon: '🚲' },
    { name: 'Parque do Povo', desc: 'Um refúgio verde e calmo no meio da cidade, ótimo para sentar embaixo de uma árvore e conversar por horas.', icon: '🌸' },
    { name: 'Horto Florestal', desc: 'Natureza exuberante e trilhas silenciosas sob a copa de árvores centenárias, perfeito para respirar ar puro.', icon: '🌲' },
    { name: 'Jardim Botânico', desc: 'O cenário mais pacífico de São Paulo, repleto de estufas históricas, lagos com vitórias-régias e fotos perfeitas.', icon: '🌺' }
  ];

  const randomIdeas = [
    "Jantar à luz de velas",
    "Airbnb romântico",
    "Viagem surpresa",
    "Piquenique no Ibirapuera",
    "Noite de jogos",
    "Café especial",
    "Passeio ao pôr do sol",
    "Campos do Jordão",
    "Paranapiacaba",
    "Rodízio de pizza + fondue"
  ];

  // Typing effect for Love section
  useEffect(() => {
    if (!hasClickedLove) return;
    let index = 0;
    let typed = '';
    setLoveTypedText('');
    const timer = setInterval(() => {
      if (index < loveTextContent.length) {
        typed += loveTextContent[index];
        setLoveTypedText(typed);
        index++;
      } else {
        clearInterval(timer);
      }
    }, 25);
    return () => clearInterval(timer);
  }, [hasClickedLove]);

  // Typing effect for Letter
  useEffect(() => {
    if (!isLetterOpen) return;
    let index = 0;
    let typed = '';
    setLetterTypedText('');
    const timer = setInterval(() => {
      if (index < letterContent.length) {
        typed += letterContent[index];
        setLetterTypedText(typed);
        index++;
      } else {
        clearInterval(timer);
      }
    }, 20);
    return () => clearInterval(timer);
  }, [isLetterOpen]);

  // Handle Invitation NO Click
  const handleNoButtonTrigger = () => {
    if (noCount < 6) {
      const nextCount = noCount + 1;
      setNoCount(nextCount);
      // Reduce scale slightly (to a minimum of 0.45)
      setNoScale(Math.max(0.45, 1 - nextCount * 0.09));
      
      // Calculate random translation offsets
      // Restrict button from jumping off screen
      const randomX = (Math.random() - 0.5) * 280; // between -140px and 140px
      const randomY = (Math.random() - 0.5) * 200; // between -100px and 100px
      setNoPosition({ x: randomX, y: randomY });
    }
  };

  // Spark Heart Confetti for "Eu Amo Você"
  const triggerLoveConfetti = () => {
    setHasClickedLove(true);
    const heart = confetti.shapeFromText({ text: '❤️', scalar: 2 });
    confetti({
      particleCount: 120,
      spread: 70,
      origin: { y: 0.6 },
      shapes: [heart],
      scalar: 2,
      colors: ['#fda4af', '#f43f5e', '#e11d48']
    });
  };

  // Spinner Roulette Animation
  const startRoulette = () => {
    if (isSpinning) return;
    setIsSpinning(true);
    
    let currentIdx = 0;
    let speed = 60; // Start fast
    const totalTicks = 35; // Total switches
    let tickCount = 0;

    const tick = () => {
      currentIdx = Math.floor(Math.random() * randomIdeas.length);
      setRouletteIndex(currentIdx);
      tickCount++;

      if (tickCount < totalTicks) {
        // Slow down gradually
        speed += tickCount * 0.7;
        setTimeout(tick, speed);
      } else {
        // Stop spinning and select
        setIsSpinning(false);
        setSelectedRandomIdea(randomIdeas[currentIdx]);
        // Trigger small heart confetti
        const heart = confetti.shapeFromText({ text: '❤️', scalar: 2 });
        confetti({
          particleCount: 50,
          spread: 50,
          shapes: [heart],
          scalar: 2,
          colors: ['#e11d48', '#fda4af']
        });
      }
    };

    tick();
  };

  // Scroll to Next Section helper
  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  // Final Surprise Step management
  useEffect(() => {
    if (screen === 'final-surprise') {
      const step1Timer = setTimeout(() => {
        setFinalSurpriseStep(2);
      }, 3500);

      const step2Timer = setTimeout(() => {
        setFinalSurpriseStep(3);
      }, 6500);

      return () => {
        clearTimeout(step1Timer);
        clearTimeout(step2Timer);
      };
    }
  }, [screen]);

  // Final Confetti Celebration
  const triggerFinalCelebration = () => {
    setScreen('ended');
    const duration = 6 * 1000;
    const animationEnd = Date.now() + duration;
    const heart = confetti.shapeFromText({ text: '❤️', scalar: 2 });
    const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 100, shapes: [heart], scalar: 2 };

    const randomInRange = (min: number, max: number) => Math.random() * (max - min) + min;

    const interval = setInterval(() => {
      const timeLeft = animationEnd - Date.now();

      if (timeLeft <= 0) {
        return clearInterval(interval);
      }

      const particleCount = 45 * (timeLeft / duration);
      
      // Corações e brilhos caindo
      confetti({
        ...defaults,
        particleCount,
        colors: ['#e11d48', '#f43f5e', '#fda4af'],
        origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 }
      });
      confetti({
        ...defaults,
        particleCount,
        colors: ['#e11d48', '#f43f5e', '#fda4af'],
        origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 }
      });
    }, 250);
  };

  return (
    <div className="relative min-h-screen font-sans overflow-hidden bg-gradient-to-b from-[#FFF5F6] via-[#FFF1F2] to-[#FFE4E6]">
      {/* Background Hearts */}
      <FloatingHearts />

      {/* Floating Music Button */}
      <MusicPlayer />

      {/* Main Content Area */}
      <AnimatePresence mode="wait">
        {screen === 'landing' && (
          <motion.div
            key="landing"
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.6 }}
            className="relative z-10 w-full"
          >
            {/* HERO SECTION */}
            <section className="min-h-screen flex flex-col items-center justify-center text-center px-4 relative">
              <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 1, ease: 'easeOut' }}
                className="max-w-2xl"
              >
                <div className="flex justify-center mb-6">
                  <motion.div
                    animate={{ scale: [1, 1.15, 1] }}
                    transition={{ repeat: Infinity, duration: 2.5, ease: 'easeInOut' }}
                    className="w-20 h-20 rounded-full bg-rose-100 flex items-center justify-center shadow-md border-2 border-rose-300"
                  >
                    <Heart size={40} className="text-rose-500 fill-rose-500" />
                  </motion.div>
                </div>

                <h1 className="text-4xl sm:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-rose-600 via-red-600 to-rose-700 tracking-tight leading-tight mb-4 font-serif">
                  Para a garota que mudou meus dias ❤️
                </h1>

                <p className="text-base sm:text-lg text-rose-800 font-medium max-w-lg mx-auto leading-relaxed mb-8">
                  Um pequeno presente digital para uma pessoa muito especial.
                </p>

                <motion.button
                  onClick={() => scrollToSection('moments')}
                  className="px-8 py-3.5 rounded-full bg-gradient-to-r from-rose-500 to-red-600 text-white font-semibold text-lg shadow-lg hover:shadow-xl hover:from-rose-600 hover:to-red-700 transition-all duration-300 focus:outline-none"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  Começar
                </motion.button>
              </motion.div>

              {/* Scroll Down Hint */}
              <div className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1.5 opacity-60">
                <span className="text-xs font-semibold text-rose-500 uppercase tracking-widest">Role para baixo</span>
                <motion.div 
                  animate={{ y: [0, 6, 0] }}
                  transition={{ repeat: Infinity, duration: 1.5 }}
                  className="w-1.5 h-1.5 rounded-full bg-rose-500"
                />
              </div>
            </section>

            {/* PHOTO ALBUM SECTION */}
            <section id="moments" className="py-20 px-4 max-w-5xl mx-auto">
              <div className="text-center mb-12">
                <h2 className="text-3xl font-extrabold text-rose-900 tracking-tight font-serif flex items-center justify-center gap-2">
                  <Sparkles className="text-rose-500 fill-rose-100" size={24} />
                  Nossos Momentos
                  <Sparkles className="text-rose-500 fill-rose-100" size={24} />
                </h2>
                <div className="w-16 h-1 bg-gradient-to-r from-rose-400 to-red-500 mx-auto mt-3 rounded-full" />
                <p className="text-sm text-rose-700/80 font-medium mt-3">
                  Cliques cheios de carinho e risadas que guardo no peito
                </p>
              </div>

              {/* Grid of Polaroids */}
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-8 px-2">
                {photos.map((photo, idx) => (
                  <motion.div
                    key={idx}
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: '-50px' }}
                    transition={{ delay: idx * 0.1, duration: 0.6 }}
                    onClick={() => setActivePhotoIdx(idx)}
                    className="bg-white p-4 pb-6 rounded-sm shadow-md border border-slate-100 cursor-pointer hover:shadow-xl hover:rotate-1 transition-all duration-300 group flex flex-col"
                  >
                    <div className="aspect-[4/3] overflow-hidden bg-slate-50 relative rounded-sm flex-grow">
                      <motion.img
                        src={photo.src}
                        alt={photo.caption}
                        className="w-full h-full object-cover grayscale-[10%] group-hover:grayscale-0"
                        whileHover={{ scale: 1.05 }}
                        transition={{ duration: 0.4 }}
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                    </div>
                    <div className="mt-4 text-center font-serif">
                      <p className="text-sm font-semibold text-rose-950 truncate">{photo.caption}</p>
                    </div>
                  </motion.div>
                ))}
              </div>

              {/* Photo Modal */}
              <AnimatePresence>
                {activePhotoIdx !== null && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4"
                    onClick={() => setActivePhotoIdx(null)}
                  >
                    <motion.div
                      initial={{ scale: 0.9, y: 20 }}
                      animate={{ scale: 1, y: 0 }}
                      exit={{ scale: 0.9, y: 20 }}
                      className="glass max-w-3xl w-full rounded-2xl overflow-hidden shadow-2xl relative border border-white/30"
                      onClick={(e) => e.stopPropagation()}
                    >
                      {/* Close Button */}
                      <button
                        onClick={() => setActivePhotoIdx(null)}
                        className="absolute top-4 right-4 z-10 w-9 h-9 rounded-full bg-black/50 text-white flex items-center justify-center hover:bg-black/80 transition-colors focus:outline-none"
                      >
                        <X size={18} />
                      </button>

                      <div className="grid grid-cols-1 md:grid-cols-5 bg-white">
                        {/* Image Column */}
                        <div className="md:col-span-3 aspect-[4/3] md:aspect-auto md:h-[450px] overflow-hidden bg-slate-900 relative">
                          <img
                            src={photos[activePhotoIdx].src}
                            alt={photos[activePhotoIdx].caption}
                            className="w-full h-full object-cover"
                          />
                        </div>

                        {/* Text Details Column */}
                        <div className="md:col-span-2 p-6 flex flex-col justify-center bg-gradient-to-b from-white to-rose-50/50">
                          <span className="text-rose-500 text-xs font-semibold uppercase tracking-wider mb-2">Momento Marcante</span>
                          <h3 className="text-xl font-bold text-rose-950 font-serif leading-tight mb-3">
                            {photos[activePhotoIdx].caption}
                          </h3>
                          <p className="text-slate-600 text-sm leading-relaxed mb-6">
                            {photos[activePhotoIdx].desc}
                          </p>

                          {/* Quick Navigation inside Modal */}
                          <div className="flex justify-between items-center mt-auto pt-4 border-t border-rose-100">
                            <button
                              onClick={() => setActivePhotoIdx((prev) => (prev! === 0 ? photos.length - 1 : prev! - 1))}
                              className="text-rose-700 hover:text-rose-500 font-semibold text-xs flex items-center gap-1 focus:outline-none"
                            >
                              <ChevronLeft size={16} /> Anterior
                            </button>
                            <span className="text-xs text-rose-400 font-mono">
                              {activePhotoIdx + 1} / {photos.length}
                            </span>
                            <button
                              onClick={() => setActivePhotoIdx((prev) => (prev! === photos.length - 1 ? 0 : prev! + 1))}
                              className="text-rose-700 hover:text-rose-500 font-semibold text-xs flex items-center gap-1 focus:outline-none"
                            >
                              Próximo <ChevronRight size={16} />
                            </button>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  </motion.div>
                )}
              </AnimatePresence>
            </section>

            {/* PLAYLIST SECTION */}
            <PlaylistSection />

            {/* LOVE SECTION */}
            <section className="py-20 px-4 bg-gradient-to-b from-[#FFF1F2] to-[#FFE4E6]">
              <div className="max-w-xl mx-auto text-center glass-rose rounded-3xl p-8 shadow-xl border border-rose-200/50 relative overflow-hidden">
                {/* Glow circle decorator */}
                <div className="absolute -top-10 -left-10 w-32 h-32 rounded-full bg-rose-200/40 blur-2xl pointer-events-none" />
                <div className="absolute -bottom-10 -right-10 w-32 h-32 rounded-full bg-rose-200/40 blur-2xl pointer-events-none" />

                <h2 className="text-2xl font-bold text-rose-900 mb-6 font-serif select-none">
                  Tenho Algo Para Te Dizer
                </h2>

                <AnimatePresence mode="wait">
                  {!hasClickedLove ? (
                    <motion.div
                      key="button-state"
                      exit={{ scale: 0.8, opacity: 0 }}
                      className="py-10 flex justify-center"
                    >
                      <motion.button
                        onClick={triggerLoveConfetti}
                        className="relative px-10 py-5 rounded-full bg-gradient-to-r from-red-500 via-rose-500 to-red-600 text-white text-xl font-bold shadow-xl hover:shadow-2xl active:scale-95 transition-all duration-300 focus:outline-none flex items-center gap-2 glow-rose"
                        animate={{ scale: [1, 1.06, 1] }}
                        transition={{ repeat: Infinity, duration: 1.6 }}
                      >
                        <Heart className="fill-white" size={20} />
                        Eu Amo Você ❤️
                      </motion.button>
                    </motion.div>
                  ) : (
                    <motion.div
                      key="message-state"
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ duration: 0.5 }}
                      className="text-left"
                    >
                      <div className="text-center mb-6">
                        <motion.h3 
                          initial={{ y: -10, opacity: 0 }}
                          animate={{ y: 0, opacity: 1 }}
                          transition={{ delay: 0.2 }}
                          className="text-2xl font-extrabold text-red-600 tracking-tight font-serif"
                        >
                          Larissa, eu te amo ❤️
                        </motion.h3>
                      </div>

                      <div className="p-5 bg-white/80 rounded-2xl border border-rose-200/40 shadow-inner">
                        <p className="text-base sm:text-lg text-rose-950 font-serif italic leading-relaxed whitespace-pre-line">
                          {loveTypedText}
                        </p>
                      </div>

                      {/* Replay action */}
                      <div className="mt-6 flex justify-end">
                        <button
                          onClick={triggerLoveConfetti}
                          className="text-xs text-rose-700 hover:text-rose-500 font-semibold flex items-center gap-1.5 bg-rose-100/50 hover:bg-rose-100 px-3 py-1.5 rounded-full transition-colors focus:outline-none"
                        >
                          <Sparkles size={12} /> Espalhar corações de novo
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </section>

            {/* LETTER SECTION */}
            <section className="py-20 px-4 max-w-3xl mx-auto">
              <div className="text-center mb-10">
                <h2 className="text-2xl font-bold text-rose-900 tracking-tight font-serif">
                  Uma carta para você ❤️
                </h2>
                <div className="w-12 h-0.5 bg-rose-400 mx-auto mt-2 rounded-full" />
              </div>

              {/* Envelope styling */}
              <div className="relative">
                <AnimatePresence mode="wait">
                  {!isLetterOpen ? (
                    <motion.div
                      key="envelope"
                      initial={{ scale: 0.95, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      exit={{ y: -40, opacity: 0 }}
                      transition={{ duration: 0.4 }}
                      onClick={() => setIsLetterOpen(true)}
                      className="glass-rose max-w-md mx-auto rounded-3xl p-8 text-center cursor-pointer shadow-lg hover:shadow-xl hover:bg-rose-100/40 border border-rose-300/60 flex flex-col items-center group"
                    >
                      <motion.div
                        className="text-rose-500 mb-4"
                        animate={{ y: [0, -4, 0] }}
                        transition={{ repeat: Infinity, duration: 2 }}
                      >
                        <Mail size={56} className="group-hover:scale-105 transition-transform" />
                      </motion.div>
                      <h3 className="text-lg font-bold text-rose-950 mb-2 font-serif">Você tem uma nova carta</h3>
                      <p className="text-xs text-rose-800/80 mb-5 max-w-xs leading-relaxed">
                        Toque no envelope para abri-la e ler a mensagem que preparei com carinho.
                      </p>
                      <button className="px-5 py-2 rounded-full bg-rose-500 hover:bg-rose-600 text-white font-semibold text-xs shadow-md transition-all">
                        Abrir Carta ✉️
                      </button>
                    </motion.div>
                  ) : (
                    <motion.div
                      key="letter"
                      initial={{ y: 50, opacity: 0, scale: 0.95 }}
                      animate={{ y: 0, opacity: 1, scale: 1 }}
                      transition={{ duration: 0.6, type: 'spring', stiffness: 100 }}
                      className="letter-paper rounded-2xl p-6 sm:p-10 shadow-2xl border border-amber-200/40 relative overflow-hidden"
                    >
                      {/* Decorative border line */}
                      <div className="absolute top-0 bottom-0 left-4 w-[1px] bg-red-100" />
                      
                      <div className="pl-6 select-none font-serif text-slate-800 text-sm sm:text-base leading-relaxed">
                        <p className="text-slate-700 whitespace-pre-line font-medium">
                          {letterTypedText}
                        </p>
                        
                        <div className="mt-8 text-right font-serif">
                          <p className="text-slate-500 italic text-xs mb-1">Com carinho,</p>
                          <p className="text-rose-950 font-bold text-base">Michel ❤️</p>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </section>

            {/* DATE SECTION (INVITATION) */}
            <section className="py-20 px-4 bg-rose-100/30">
              <div className="max-w-xl mx-auto text-center glass-rose rounded-3xl p-8 sm:p-12 shadow-xl border border-rose-300/40 relative">
                
                <h2 className="text-2xl sm:text-3xl font-extrabold text-rose-950 mb-6 font-serif">
                  Nosso Próximo Encontro ❤️
                </h2>

                <AnimatePresence mode="wait">
                  {!showInvitationSuccess ? (
                    <motion.div key="invite-screen" className="flex flex-col items-center">
                      <p className="text-lg font-bold text-rose-800 mb-8 font-serif">
                        Você quer sair comigo?
                      </p>

                      <div className="flex flex-col sm:flex-row items-center justify-center gap-6 w-full relative min-h-[120px]">
                        {/* YES BUTTON */}
                        <motion.button
                          onClick={() => {
                            setShowInvitationSuccess(true);
                            const heart = confetti.shapeFromText({ text: '❤️', scalar: 2 });
                            confetti({
                              particleCount: 100,
                              spread: 60,
                              shapes: [heart],
                              scalar: 2,
                              colors: ['#fda4af', '#f43f5e', '#e11d48']
                            });
                          }}
                          className="px-8 py-3.5 rounded-full bg-gradient-to-r from-rose-500 to-red-600 text-white font-bold shadow-lg hover:shadow-xl focus:outline-none z-10 w-36"
                          whileHover={{ scale: 1.15 }}
                          whileTap={{ scale: 0.95 }}
                          animate={noCount >= 6 ? { scale: [1, 1.1, 1], rotate: [0, 2, -2, 0] } : {}}
                          transition={noCount >= 6 ? { repeat: Infinity, duration: 1.5 } : {}}
                          style={{
                            border: noCount >= 6 ? '2px solid #eab308' : 'none'
                          }}
                        >
                          SIM ❤️
                        </motion.button>

                        {/* NO BUTTON */}
                        {noCount < 6 && (
                          <motion.button
                            onMouseEnter={handleNoButtonTrigger}
                            onTouchStart={handleNoButtonTrigger}
                            onClick={handleNoButtonTrigger}
                            style={{
                              scale: noScale,
                            }}
                            animate={{
                              x: noPosition.x,
                              y: noPosition.y,
                            }}
                            transition={{ type: 'spring', stiffness: 200, damping: 15 }}
                            className="px-8 py-3.5 rounded-full bg-slate-300 text-slate-700 font-semibold shadow-md focus:outline-none hover:bg-slate-400/80 transition-colors w-36"
                          >
                            NÃO 😒
                          </motion.button>
                        )}
                      </div>

                      {/* Display response count warnings */}
                      <AnimatePresence>
                        {noCount > 0 && noCount <= 6 && (
                          <motion.p
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0 }}
                            className="text-sm font-semibold text-red-500 mt-6 select-none font-serif"
                          >
                            {funnyNoMessages[noCount - 1]}
                          </motion.p>
                        )}
                      </AnimatePresence>
                    </motion.div>
                  ) : (
                    <motion.div
                      key="success-screen"
                      initial={{ scale: 0.9, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      className="py-6 text-center"
                    >
                      <h3 className="text-2xl font-bold text-rose-950 mb-3 font-serif">
                        Sabia que você aceitaria 😍
                      </h3>
                      <p className="text-sm text-rose-800 mb-8 max-w-sm mx-auto leading-relaxed">
                        Preparei algumas opções incríveis para o nosso encontro. Vamos escolher o passeio ideal?
                      </p>

                      <motion.button
                        onClick={() => setScreen('destination-selection')}
                        className="px-8 py-3 rounded-full bg-gradient-to-r from-amber-500 to-amber-600 text-white font-semibold shadow-lg hover:shadow-xl hover:from-amber-600 hover:to-amber-700 transition-all focus:outline-none flex items-center justify-center gap-1.5 mx-auto gold-glow"
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                      >
                        Escolher passeio <ChevronRight size={16} />
                      </motion.button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </section>

            {/* LIVE COUNTER SECTION */}
            <section className="py-12 border-t border-rose-100 bg-[#FFF5F6]">
              <LiveCounter />
            </section>

            {/* FOOTER */}
            <footer className="py-8 text-center text-xs text-rose-400 font-medium select-none bg-rose-50/20 border-t border-rose-100">
              <p className="mb-1">Estamos criando memórias desde 18 de abril de 2026 ❤️</p>
              <p className="mb-4">Feito com muito amor para Larissa ❤️</p>
              <motion.button
                onClick={() => navigate('/fase2')}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-rose-500 to-red-600 text-white text-xs font-semibold shadow-md hover:shadow-lg transition-all"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                animate={{ scale: [1, 1.03, 1] }}
                transition={{ duration: 2, repeat: Infinity }}
              >
                ❤️ Fase 2 — Nossa História Continua
              </motion.button>
            </footer>
          </motion.div>
        )}

        {/* DESTINATION SELECTION CATEGORIES */}
        {screen === 'destination-selection' && (
          <motion.div
            key="destination-selection"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="min-h-screen flex flex-col justify-center items-center py-16 px-4 z-10 relative max-w-4xl mx-auto"
          >
            <div className="text-center mb-10">
              <span className="text-rose-500 text-xs font-bold uppercase tracking-widest block mb-2">Opções de Passeio</span>
              <h2 className="text-3xl font-extrabold text-rose-950 font-serif leading-tight">
                Onde vamos criar nossa próxima memória?
              </h2>
              <p className="text-sm text-rose-800/80 mt-2 font-medium">Selecione uma categoria para definirmos o plano</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 w-full max-w-3xl px-2">
              {/* Category Cards */}
              {[
                { id: 'restaurant', name: 'Restaurante', icon: '🍝', color: 'from-amber-100 to-orange-100 border-amber-300 text-amber-950', hover: 'hover:border-amber-400', subScreen: 'restaurant-sub' },
                { id: 'park', name: 'Parque', icon: '🌳', color: 'from-green-100 to-emerald-100 border-emerald-300 text-emerald-950', hover: 'hover:border-emerald-400', subScreen: 'park-sub' },
                { id: 'random', name: 'Aleatório', icon: '🎲', color: 'from-purple-100 to-indigo-100 border-purple-300 text-purple-950', hover: 'hover:border-purple-400', subScreen: 'random-sub' }
              ].map((cat) => (
                <motion.div
                  key={cat.id}
                  onClick={() => {
                    setScreen(cat.subScreen as any);
                  }}
                  className={`bg-gradient-to-tr ${cat.color} p-6 rounded-2xl border-2 cursor-pointer shadow-md hover:shadow-xl flex flex-col items-center text-center transition-all group`}
                  whileHover={{ y: -6, scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <span className="text-5xl mb-4 group-hover:scale-110 transition-transform">{cat.icon}</span>
                  <h3 className="text-lg font-bold font-serif">{cat.name}</h3>
                  <span className="text-xs font-semibold text-slate-500 uppercase mt-2 group-hover:text-rose-600 transition-colors">Selecionar</span>
                </motion.div>
              ))}
            </div>

            {/* Back to landing */}
            <button
              onClick={() => setScreen('landing')}
              className="mt-10 text-xs text-rose-700 hover:text-rose-500 font-semibold flex items-center gap-1 bg-white hover:bg-rose-50 border border-rose-200 px-4 py-2 rounded-full shadow-sm transition-colors focus:outline-none"
            >
              ← Voltar ao início
            </button>
          </motion.div>
        )}

        {/* RESTAURANT SUB SCREEN */}
        {screen === 'restaurant-sub' && (
          <motion.div
            key="restaurant-sub"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="min-h-screen py-16 px-4 z-10 relative max-w-5xl mx-auto flex flex-col justify-center"
          >
            <div className="text-center mb-10">
              <span className="text-amber-600 text-xs font-bold uppercase tracking-widest block mb-2">🍝 Restaurantes</span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-rose-950 font-serif">Escolha o cardápio perfeito</h2>
              <p className="text-xs text-rose-800/80 mt-1 font-medium">Lugares selecionados especialmente para nós dois</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 mb-12">
              {restaurants.map((rest) => (
                <motion.div
                  key={rest.name}
                  onClick={() => setSelectedPlace(rest.name)}
                  className={`bg-white rounded-2xl p-6 border-2 shadow-sm cursor-pointer transition-all flex flex-col ${
                    selectedPlace === rest.name 
                      ? 'border-amber-500 bg-amber-50/20 ring-2 ring-amber-300' 
                      : 'border-slate-100 hover:border-amber-300'
                  }`}
                  whileHover={{ y: -4 }}
                >
                  <div className="flex justify-between items-start mb-4">
                    <span className="text-3xl">{rest.icon}</span>
                    {selectedPlace === rest.name && (
                      <span className="text-xs bg-amber-500 text-white font-bold px-2 py-0.5 rounded-full select-none">
                        Selecionado
                      </span>
                    )}
                  </div>
                  <h3 className="text-lg font-bold text-slate-800 font-serif mb-2">{rest.name}</h3>
                  <p className="text-xs text-slate-600 leading-relaxed flex-grow">{rest.desc}</p>
                </motion.div>
              ))}
            </div>

            {/* Selected feedback & Navigation */}
            <div className="flex flex-col items-center gap-6">
              <AnimatePresence mode="wait">
                {selectedPlace && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="glass-rose max-w-md p-4 rounded-2xl text-center border border-rose-200/50 shadow-md"
                  >
                    <p className="text-sm font-semibold text-rose-800">
                      Já consigo imaginar nós dois jantando juntos no {selectedPlace} ❤️
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="flex gap-4">
                <button
                  onClick={() => {
                    setSelectedPlace('');
                    setScreen('destination-selection');
                  }}
                  className="px-6 py-2.5 rounded-full border border-slate-300 text-slate-600 font-semibold text-sm hover:bg-slate-50 transition-colors focus:outline-none"
                >
                  Voltar
                </button>
                {selectedPlace && (
                  <motion.button
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    onClick={() => setScreen('final-surprise')}
                    className="px-8 py-2.5 rounded-full bg-gradient-to-r from-rose-500 to-red-600 text-white font-semibold text-sm shadow-md hover:shadow-lg focus:outline-none"
                  >
                    Avançar para a Surpresa ❤️
                  </motion.button>
                )}
              </div>
            </div>
          </motion.div>
        )}

        {/* PARK SUB SCREEN */}
        {screen === 'park-sub' && (
          <motion.div
            key="park-sub"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="min-h-screen py-16 px-4 z-10 relative max-w-5xl mx-auto flex flex-col justify-center"
          >
            <div className="text-center mb-10">
              <span className="text-emerald-600 text-xs font-bold uppercase tracking-widest block mb-2">🌳 Parques</span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-rose-950 font-serif">Escolha o parque perfeito</h2>
              <p className="text-xs text-rose-800/80 mt-1 font-medium">Um passeio agradável ao ar livre</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 mb-12">
              {parks.map((park) => (
                <motion.div
                  key={park.name}
                  onClick={() => setSelectedPlace(park.name)}
                  className={`bg-white rounded-2xl p-6 border-2 shadow-sm cursor-pointer transition-all flex flex-col ${
                    selectedPlace === park.name 
                      ? 'border-emerald-500 bg-emerald-50/20 ring-2 ring-emerald-300' 
                      : 'border-slate-100 hover:border-emerald-300'
                  }`}
                  whileHover={{ y: -4 }}
                >
                  <div className="flex justify-between items-start mb-4">
                    <span className="text-3xl">{park.icon}</span>
                    {selectedPlace === park.name && (
                      <span className="text-xs bg-emerald-500 text-white font-bold px-2 py-0.5 rounded-full select-none">
                        Selecionado
                      </span>
                    )}
                  </div>
                  <h3 className="text-lg font-bold text-slate-800 font-serif mb-2">{park.name}</h3>
                  <p className="text-xs text-slate-600 leading-relaxed flex-grow">{park.desc}</p>
                </motion.div>
              ))}
            </div>

            {/* Selected feedback & Navigation */}
            <div className="flex flex-col items-center gap-6">
              <AnimatePresence mode="wait">
                {selectedPlace && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="glass-rose max-w-md p-4 rounded-2xl text-center border border-rose-200/50 shadow-md"
                  >
                    <p className="text-sm font-semibold text-rose-800">
                      Um passeio com você no {selectedPlace} já seria suficiente para tornar o dia especial ❤️
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="flex gap-4">
                <button
                  onClick={() => {
                    setSelectedPlace('');
                    setScreen('destination-selection');
                  }}
                  className="px-6 py-2.5 rounded-full border border-slate-300 text-slate-600 font-semibold text-sm hover:bg-slate-50 transition-colors focus:outline-none"
                >
                  Voltar
                </button>
                {selectedPlace && (
                  <motion.button
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    onClick={() => setScreen('final-surprise')}
                    className="px-8 py-2.5 rounded-full bg-gradient-to-r from-rose-500 to-red-600 text-white font-semibold text-sm shadow-md hover:shadow-lg focus:outline-none"
                  >
                    Avançar para a Surpresa ❤️
                  </motion.button>
                )}
              </div>
            </div>
          </motion.div>
        )}

        {/* RANDOM IDEAS ROULETTE */}
        {screen === 'random-sub' && (
          <motion.div
            key="random-sub"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="min-h-screen py-16 px-4 z-10 relative max-w-2xl mx-auto flex flex-col justify-center"
          >
            <div className="text-center mb-10">
              <span className="text-purple-600 text-xs font-bold uppercase tracking-widest block mb-2">🎲 Aleatório</span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-rose-950 font-serif">Deixe o destino decidir</h2>
              <p className="text-xs text-rose-800/80 mt-1 font-medium">Gire a roleta de ideias de encontros</p>
            </div>

            {/* Roulette Visual Box */}
            <div className="flex flex-col items-center justify-center mb-12">
              <div className="relative w-64 h-36 rounded-2xl glass-rose flex items-center justify-center shadow-lg border-2 border-purple-300 overflow-hidden mb-6">
                
                {/* Visual arrow pointer */}
                <div className="absolute top-0 w-0 h-0 border-l-[10px] border-l-transparent border-r-[10px] border-r-transparent border-t-[15px] border-t-purple-500 z-10" />

                <AnimatePresence mode="wait">
                  <motion.div
                    key={rouletteIndex}
                    initial={{ y: isSpinning ? 20 : 0, opacity: isSpinning ? 0 : 1 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: isSpinning ? -20 : 0, opacity: isSpinning ? 0 : 1 }}
                    transition={{ duration: 0.1 }}
                    className="text-center px-4"
                  >
                    <p className="text-lg font-bold text-purple-950 font-serif select-none">
                      {randomIdeas[rouletteIndex]}
                    </p>
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* Roulette button */}
              <motion.button
                onClick={startRoulette}
                disabled={isSpinning}
                className={`px-8 py-3 rounded-full bg-gradient-to-r from-purple-500 to-indigo-600 text-white font-bold shadow-md hover:shadow-lg focus:outline-none flex items-center gap-1.5 ${
                  isSpinning ? 'opacity-50 cursor-not-allowed' : 'active:scale-95'
                }`}
                whileHover={isSpinning ? {} : { scale: 1.05 }}
              >
                🎲 {isSpinning ? 'Sorteando...' : 'Girar Roleta!'}
              </motion.button>
            </div>

            {/* Selected feedback & Navigation */}
            <div className="flex flex-col items-center gap-6">
              <AnimatePresence mode="wait">
                {selectedRandomIdea && !isSpinning && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="glass-rose max-w-md p-4 rounded-2xl text-center border border-rose-200/50 shadow-md"
                  >
                    <p className="text-sm font-semibold text-rose-800">
                      Sorteado: "{selectedRandomIdea}". Às vezes os melhores momentos são os que não planejamos ❤️
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="flex gap-4">
                <button
                  onClick={() => {
                    setSelectedRandomIdea('');
                    setScreen('destination-selection');
                  }}
                  className="px-6 py-2.5 rounded-full border border-slate-300 text-slate-600 font-semibold text-sm hover:bg-slate-50 transition-colors focus:outline-none"
                >
                  Voltar
                </button>
                {selectedRandomIdea && !isSpinning && (
                  <motion.button
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    onClick={() => {
                      setSelectedPlace(`Ideia sorteada: ${selectedRandomIdea}`);
                      setScreen('final-surprise');
                    }}
                    className="px-8 py-2.5 rounded-full bg-gradient-to-r from-rose-500 to-red-600 text-white font-semibold text-sm shadow-md hover:shadow-lg focus:outline-none"
                  >
                    Avançar para a Surpresa ❤️
                  </motion.button>
                )}
              </div>
            </div>
          </motion.div>
        )}

        {/* FINAL SURPRISE FULL SCREEN */}
        {screen === 'final-surprise' && (
          <motion.div
            key="final-surprise"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-[#881337]/95 backdrop-blur-lg flex items-center justify-center p-4"
          >
            {/* Subtle floating gold particles */}
            <div className="absolute inset-0 bg-radial-gradient from-amber-500/10 to-transparent pointer-events-none" />

            <div className="max-w-2xl w-full text-center px-4">
              <AnimatePresence mode="wait">
                {finalSurpriseStep === 1 && (
                  <motion.div
                    key="step-1"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    transition={{ duration: 1 }}
                    className="flex flex-col items-center"
                  >
                    <motion.div
                      animate={{ scale: [1, 1.2, 1] }}
                      transition={{ duration: 2, repeat: Infinity }}
                      className="text-amber-400 mb-6 text-6xl"
                    >
                      ❤️
                    </motion.div>
                    <h2 className="text-3xl sm:text-4xl font-extrabold text-white font-serif leading-tight">
                      Larissa, obrigado por fazer parte da minha vida ❤️
                    </h2>
                  </motion.div>
                )}

                {finalSurpriseStep === 2 && (
                  <motion.div
                    key="step-2"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    transition={{ duration: 0.8 }}
                  >
                    <h2 className="text-3xl sm:text-4xl font-extrabold text-amber-300 font-serif">
                      E então...
                    </h2>
                  </motion.div>
                )}

                {finalSurpriseStep === 3 && (
                  <motion.div
                    key="step-3"
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.8 }}
                    className="flex flex-col items-center"
                  >
                    <h2 className="text-3xl sm:text-4xl font-extrabold text-white font-serif leading-tight mb-8">
                      Você aceita continuar criando memórias comigo? ❤️
                    </h2>
                    
                    {selectedPlace && (
                      <p className="text-rose-200 text-xs sm:text-sm font-medium mb-10 tracking-wide bg-rose-950/60 border border-rose-900/30 px-5 py-2.5 rounded-full select-none">
                        📍 Nosso próximo destino: <span className="text-amber-300 font-bold">{selectedPlace.replace("Ideia sorteada: ", "")}</span>
                      </p>
                    )}

                    <motion.button
                      onClick={triggerFinalCelebration}
                      className="px-12 py-5 rounded-full bg-gradient-to-r from-amber-400 via-amber-50 to-amber-600 text-slate-900 text-xl font-bold shadow-xl hover:shadow-2xl hover:scale-105 active:scale-95 transition-all duration-300 focus:outline-none flex items-center gap-2 gold-glow"
                      animate={{ scale: [1, 1.05, 1] }}
                      transition={{ duration: 1.5, repeat: Infinity }}
                    >
                      Claro que sim ❤️
                    </motion.button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        )}

        {/* ENDED MESSAGE & SUMMARY */}
        {screen === 'ended' && (
          <motion.div
            key="ended"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="min-h-screen flex flex-col justify-center items-center py-12 px-4 z-10 relative max-w-xl mx-auto"
          >
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.2, type: 'spring', stiffness: 80 }}
              className="bg-white rounded-3xl p-8 sm:p-10 shadow-2xl border border-rose-100 flex flex-col items-center text-center relative overflow-hidden"
            >
              {/* Golden sparkles top details */}
              <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-amber-400 via-rose-500 to-red-500" />
              
              <div className="text-rose-500 text-5xl mb-6">
                💝
              </div>

              <h2 className="text-2xl sm:text-3xl font-extrabold text-rose-950 font-serif leading-tight mb-4">
                Obrigado, meu amor!
              </h2>

              <p className="text-sm text-slate-600 leading-relaxed mb-8 select-none">
                Esse foi apenas um pequeno presente para lembrar o quanto você é especial para mim.
              </p>

              {/* Polaroid Frame for Featured Photo */}
              <motion.div
                initial={{ rotate: -5, scale: 0.9 }}
                animate={{ rotate: 1, scale: 1 }}
                transition={{ delay: 0.4, type: 'spring' }}
                className="bg-white p-3 pb-8 rounded-sm shadow-lg border border-slate-100 max-w-[260px] mb-8 group"
              >
                <div className="aspect-[4/3] overflow-hidden bg-slate-50 relative rounded-sm">
                  {/* Shows photo5 (kiss / smile at museum) as final featured image */}
                  <img
                    src="/fotos/foto5.jpg"
                    alt="Larissa e Michel ❤️"
                    className="w-full h-full object-cover"
                  />
                </div>
                <p className="mt-3 text-center text-xs font-serif font-semibold text-rose-950">
                  Feliz Dia dos Namorados, meu amor ❤️
                </p>
              </motion.div>

              <div className="w-full p-4 rounded-2xl bg-amber-50/50 border border-amber-200/50 mb-6">
                <span className="text-[10px] font-bold text-amber-700 uppercase tracking-widest block mb-1">Nosso Encontro</span>
                <p className="text-xs font-semibold text-slate-700">
                  Mal posso esperar para ir ao <span className="text-rose-600 font-bold">{selectedPlace.replace("Ideia sorteada: ", "")}</span> com você!
                </p>
              </div>

              <LiveCounter />

              <p className="text-[10px] text-slate-400 mt-8 font-semibold uppercase tracking-wider select-none">
                Com todo carinho do mundo, Michel ❤️
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
