'use client';

import { useEffect, useRef, useState, useCallback } from 'react';

export default function Features() {
  const [visibleFeatures, setVisibleFeatures] = useState<boolean[]>([]);
  const [visibleSteps, setVisibleSteps] = useState<boolean[]>([]);
  const [headerVisible, setHeaderVisible] = useState(false);
  const [stepsHeaderVisible, setStepsHeaderVisible] = useState(false);
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const [hoveredFeature, setHoveredFeature] = useState<number | null>(null);

  const headerRef = useRef<HTMLDivElement>(null);
  const featuresRef = useRef<HTMLDivElement>(null);
  const stepsHeaderRef = useRef<HTMLHeadingElement>(null);
  const stepsRef = useRef<HTMLDivElement>(null);
  const sectionRef = useRef<HTMLElement>(null);

  // Mouse tracking for parallax effect
  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (!sectionRef.current) return;
    const rect = sectionRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    setMousePosition({ x, y });
  }, []);

  const features = [
    {
      icon: '🔐',
      title: 'Nautilus TEE Execution',
      description: 'Run exploit PoCs in isolated Trusted Execution Environments with cryptographic verification. No risk of malicious code execution.',
      highlight: 'Zero Trust',
    },
    {
      icon: '📦',
      title: 'Walrus Storage',
      description: 'Encrypted bug reports stored on Walrus with Seal-powered time-locked disclosure for responsible vulnerability management.',
      highlight: 'Immutable',
    },
    {
      icon: '⚡',
      title: 'Instant Verification',
      description: 'Automated vulnerability verification using Move smart contracts. Get paid faster when your findings are confirmed.',
      highlight: 'Automated',
    },
    {
      icon: '🛡️',
      title: 'Prevented $260M+ in Hacks',
      description: 'Our audit trail system could have prevented major incidents like the Cetus hack. Security through transparency.',
      highlight: 'Proven',
    },
  ];

  useEffect(() => {
    // Use smaller rootMargin on mobile for better detection
    const isMobile = typeof window !== 'undefined' && window.innerWidth < 768;
    const observerOptions = {
      threshold: 0.1,
      rootMargin: isMobile ? '0px 0px -20px 0px' : '0px 0px -100px 0px',
    };

    // Header observer
    const headerObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          setHeaderVisible(true);
        }
      });
    }, observerOptions);

    // Steps header observer
    const stepsHeaderObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          setStepsHeaderVisible(true);
        }
      });
    }, observerOptions);

    // Features observer with spiral pattern
    const featuresObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const children = Array.from(entry.target.children);
          const pattern = [0, 3, 1, 2]; // Diagonal/spiral reveal pattern
          pattern.forEach((index, order) => {
            setTimeout(() => {
              setVisibleFeatures(prev => {
                const newState = [...prev];
                newState[index] = true;
                return newState;
              });
            }, order * 180);
          });
        }
      });
    }, observerOptions);

    // Steps observer
    const stepsObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const children = Array.from(entry.target.children);
          children.forEach((_, index) => {
            setTimeout(() => {
              setVisibleSteps(prev => {
                const newState = [...prev];
                newState[index] = true;
                return newState;
              });
            }, index * 250);
          });
        }
      });
    }, observerOptions);

    if (headerRef.current) headerObserver.observe(headerRef.current);
    if (stepsHeaderRef.current) stepsHeaderObserver.observe(stepsHeaderRef.current);
    if (featuresRef.current) featuresObserver.observe(featuresRef.current);
    if (stepsRef.current) stepsObserver.observe(stepsRef.current);

    // Mouse tracking
    const section = sectionRef.current;
    if (section) {
      section.addEventListener('mousemove', handleMouseMove);
    }

    return () => {
      if (headerRef.current) headerObserver.unobserve(headerRef.current);
      if (stepsHeaderRef.current) stepsHeaderObserver.unobserve(stepsHeaderRef.current);
      if (featuresRef.current) featuresObserver.unobserve(featuresRef.current);
      if (stepsRef.current) stepsObserver.unobserve(stepsRef.current);
      if (section) {
        section.removeEventListener('mousemove', handleMouseMove);
      }
    };
  }, [handleMouseMove]);

  return (
    <section
      ref={sectionRef}
      id="how-it-works"
      className="relative py-12 sm:py-16 lg:py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-b from-transparent via-zinc-900/20 to-transparent overflow-hidden"
    >
      {/* Animated background gradient orbs */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div
          className="absolute w-96 h-96 bg-[#00ff88]/5 rounded-full blur-3xl animate-float"
          style={{
            top: '10%',
            left: `${20 + mousePosition.x * 10}%`,
            animationDelay: '0s',
            transition: 'left 0.5s ease-out, top 0.5s ease-out',
          }}
        />
        <div
          className="absolute w-96 h-96 bg-blue-500/5 rounded-full blur-3xl animate-float"
          style={{
            bottom: '20%',
            right: `${15 + mousePosition.y * 10}%`,
            animationDelay: '2s',
            transition: 'right 0.5s ease-out, bottom 0.5s ease-out',
          }}
        />
      </div>

      <div className="max-w-7xl mx-auto relative z-10">
        <div
          ref={headerRef}
          className={`text-center mb-10 sm:mb-12 lg:mb-16 transition-all duration-1200 ease-out ${
            headerVisible
              ? 'opacity-100 translate-y-0 scale-100 blur-0'
              : 'opacity-0 translate-y-12 scale-95 blur-sm'
          }`}
          style={{
            transform: headerVisible
              ? `translateY(${mousePosition.y * -5}px)`
              : 'translateY(48px)',
            transition: 'all 1.2s cubic-bezier(0.16, 1, 0.3, 1)',
          }}
        >
          <h2 className="text-3xl sm:text-4xl font-bold text-white mb-3 sm:mb-4 px-4 bg-clip-text text-transparent bg-gradient-to-r from-white via-white to-[#00ff88] animate-gradient">
            How SuiGuard Works
          </h2>
          <p className="text-base sm:text-lg lg:text-xl text-zinc-400 max-w-2xl mx-auto px-4">
            Next-generation bug bounty platform built for the Sui ecosystem
          </p>
        </div>

        <div ref={featuresRef} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 perspective-1000">
          {features.map((feature, idx) => {
            const isHovered = hoveredFeature === idx;
            const rotateX = isHovered ? (mousePosition.y - 0.5) * -10 : 0;
            const rotateY = isHovered ? (mousePosition.x - 0.5) * 10 : 0;

            return (
              <div
                key={idx}
                onMouseEnter={() => setHoveredFeature(idx)}
                onMouseLeave={() => setHoveredFeature(null)}
                className={`relative bg-zinc-900/50 backdrop-blur-sm border border-zinc-800 rounded-xl p-5 sm:p-6 transition-all duration-700 group ${
                  visibleFeatures[idx]
                    ? 'opacity-100 translate-y-0 rotate-0 scale-100'
                    : 'opacity-0 translate-y-16 -rotate-6 scale-90'
                }`}
                style={{
                  transformStyle: 'preserve-3d',
                  transform: visibleFeatures[idx]
                    ? `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateZ(${isHovered ? '20px' : '0px'}) scale(${isHovered ? 1.05 : 1})`
                    : 'translateY(64px) rotate(-6deg) scale(0.9)',
                  transition: 'all 0.7s cubic-bezier(0.16, 1, 0.3, 1)',
                  boxShadow: isHovered
                    ? '0 20px 60px rgba(0, 255, 136, 0.15), 0 0 40px rgba(0, 255, 136, 0.1)'
                    : '0 4px 20px rgba(0, 0, 0, 0.3)',
                }}
              >
                {/* Gradient overlay on hover */}
                <div className={`absolute inset-0 rounded-xl bg-gradient-to-br from-[#00ff88]/0 via-[#00ff88]/0 to-[#00ff88]/0 group-hover:from-[#00ff88]/5 group-hover:via-transparent group-hover:to-blue-500/5 transition-all duration-500 pointer-events-none`} />

                {/* Animated border */}
                <div className={`absolute inset-0 rounded-xl transition-all duration-500 ${
                  isHovered
                    ? 'border-2 border-[#00ff88]/50 animate-pulse-glow'
                    : 'border border-zinc-800'
                }`} />

                {/* Badge */}
                <div className="absolute top-3 sm:top-4 right-3 sm:right-4 z-10">
                  <span
                    className="text-[9px] sm:text-[10px] font-bold text-[#00ff88] bg-[#00ff88]/10 px-1.5 sm:px-2 py-0.5 sm:py-1 rounded-full border border-[#00ff88]/20 group-hover:bg-[#00ff88]/30 group-hover:shadow-lg group-hover:shadow-[#00ff88]/50 transition-all duration-300"
                    style={{
                      animation: `float 6s ease-in-out infinite ${idx * 0.2}s both`
                    }}
                  >
                    {feature.highlight}
                  </span>
                </div>

                {/* Icon */}
                <div
                  className="text-3xl sm:text-4xl mb-3 sm:mb-4 transform group-hover:scale-125 group-hover:rotate-12 transition-all duration-500 relative z-10"
                  style={{
                    filter: isHovered ? 'drop-shadow(0 0 20px rgba(0, 255, 136, 0.5))' : 'none',
                    animation: visibleFeatures[idx] ? `bounce-in 0.6s ease-out ${idx * 0.1}s both` : 'none',
                  }}
                >
                  {feature.icon}
                </div>

                {/* Content */}
                <h3 className="relative z-10 text-base sm:text-lg lg:text-xl font-bold text-white mb-2 sm:mb-3 group-hover:text-[#00ff88] transition-all duration-500 pr-16 sm:pr-0 group-hover:tracking-wide">
                  {feature.title}
                </h3>
                <p className="relative z-10 text-zinc-400 text-xs sm:text-sm leading-relaxed group-hover:text-zinc-200 transition-all duration-500">
                  {feature.description}
                </p>

                {/* Shine effect */}
                <div className="absolute inset-0 rounded-xl overflow-hidden pointer-events-none">
                  <div className={`absolute inset-0 bg-gradient-to-r from-transparent via-white/0 to-transparent group-hover:via-white/10 transition-all duration-700 ${
                    isHovered ? 'translate-x-full' : '-translate-x-full'
                  }`} style={{ transition: 'transform 0.7s ease' }} />
                </div>
              </div>
            );
          })}
        </div>

        {/* How It Works Steps */}
        <div className="mt-12 sm:mt-16 lg:mt-20">
          <h3
            ref={stepsHeaderRef}
            className={`text-xl sm:text-2xl font-bold text-white text-center mb-8 sm:mb-12 px-4 transition-all duration-1200 ${
              stepsHeaderVisible
                ? 'opacity-100 translate-y-0 scale-100'
                : 'opacity-0 translate-y-8 scale-90'
            }`}
            style={{
              transition: 'all 1.2s cubic-bezier(0.34, 1.56, 0.64, 1)',
            }}
          >
            Submit a Vulnerability in 3 Steps
          </h3>

          <div ref={stepsRef} className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8 relative">
            {/* Connection line */}
            <div className="hidden md:block absolute top-6 left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-zinc-700 to-transparent" />

            {[
              {
                title: 'Find a Vulnerability',
                description: 'Discover a security issue in any active bounty program on Sui',
              },
              {
                title: 'Submit with Proof',
                description: 'Upload encrypted PoC to Walrus. TEE executes safely and verifies the exploit',
              },
              {
                title: 'Get Paid',
                description: 'Receive instant payment to your Sui wallet when vulnerability is confirmed',
              },
            ].map((step, idx) => (
              <div
                key={idx}
                className={`relative transition-all duration-900 ${
                  visibleSteps[idx]
                    ? 'opacity-100 translate-y-0 scale-100 rotate-0'
                    : 'opacity-0 translate-y-20 scale-75 rotate-12'
                }`}
                style={{
                  transitionDelay: `${idx * 100}ms`,
                  transition: 'all 0.9s cubic-bezier(0.34, 1.56, 0.64, 1)',
                }}
              >
                <div className="flex items-start gap-3 sm:gap-4 group cursor-pointer relative">
                  {/* Pulse ring effect */}
                  <div className="relative">
                    <div
                      className="absolute inset-0 bg-[#00ff88] rounded-full opacity-0 group-hover:opacity-20"
                      style={{ animation: 'ping 2s cubic-bezier(0, 0, 0.2, 1) infinite' }}
                    />
                    <div
                      className="absolute inset-0 bg-[#00ff88] rounded-full opacity-0 group-hover:opacity-30"
                      style={{ animation: 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) 0.5s infinite' }}
                    />

                    <div
                      className="relative w-10 h-10 sm:w-12 sm:h-12 bg-gradient-to-br from-[#00ff88] via-[#00ff88] to-emerald-400 rounded-full flex items-center justify-center text-black font-bold text-lg sm:text-xl flex-shrink-0 group-hover:scale-125 group-hover:rotate-12 transition-all duration-500 shadow-lg shadow-[#00ff88]/30 group-hover:shadow-2xl group-hover:shadow-[#00ff88]/60 z-10"
                      style={{
                        animation: `float 6s ease-in-out ${idx * 0.3}s infinite both`,
                        boxShadow: visibleSteps[idx]
                          ? '0 10px 40px rgba(0, 255, 136, 0.4), 0 0 20px rgba(0, 255, 136, 0.3)'
                          : '0 4px 10px rgba(0, 255, 136, 0.2)',
                      }}
                    >
                      {idx + 1}
                    </div>
                  </div>

                  <div className="flex-1">
                    <h4 className="text-base sm:text-lg font-semibold text-white mb-1.5 sm:mb-2 group-hover:text-[#00ff88] transition-all duration-500 group-hover:translate-x-1">
                      {step.title}
                    </h4>
                    <p className="text-zinc-400 text-xs sm:text-sm leading-relaxed group-hover:text-zinc-200 transition-all duration-500">
                      {step.description}
                    </p>
                  </div>

                  {/* Arrow connector */}
                  {idx < 2 && (
                    <div className="hidden md:block absolute -right-8 top-6 text-zinc-600 group-hover:text-[#00ff88] transition-all duration-500 group-hover:translate-x-2">
                      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <line x1="5" y1="12" x2="19" y2="12"></line>
                        <polyline points="12 5 19 12 12 19"></polyline>
                      </svg>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <style jsx>{`
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-20px); }
        }

        @keyframes gradient {
          0%, 100% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
        }

        @keyframes pulse-glow {
          0%, 100% { box-shadow: 0 0 20px rgba(0, 255, 136, 0.3); }
          50% { box-shadow: 0 0 40px rgba(0, 255, 136, 0.6); }
        }

        @keyframes bounce-in {
          0% { transform: scale(0) rotate(-180deg); opacity: 0; }
          50% { transform: scale(1.2) rotate(10deg); }
          100% { transform: scale(1) rotate(0deg); opacity: 1; }
        }

        .animate-float {
          animation: float 6s ease-in-out infinite;
        }

        .animate-gradient {
          background-size: 200% 200%;
          animation: gradient 8s ease infinite;
        }

        .animate-pulse-glow {
          animation: pulse-glow 2s ease-in-out infinite;
        }

        .perspective-1000 {
          perspective: 1000px;
        }
      `}</style>
    </section>
  );
}
