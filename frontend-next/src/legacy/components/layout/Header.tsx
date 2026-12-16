import { useState, useEffect, useRef, useCallback } from 'react';
import { Link, useLocation, useNavigate } from '../../navigation';
import { motion, AnimatePresence } from 'motion/react';
import { useLenis } from 'lenis/react';
import { useGlobalStore } from '../../stores/globalStore';
import { useTranslation } from '../../i18n/translations';
import { AnimatedJirjirakLogo } from '../ui/AnimatedJirjirakLogo';

const LANDING_SECTIONS = [
  { id: 'hero' },
  { id: 'services' },
  { id: 'work' },
  { id: 'case-study' },
  { id: 'about' },
  { id: 'journal' },
  { id: 'contact' },
];

export function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [isVisible, setIsVisible] = useState(true);
  const [activeSectionId, setActiveSectionId] = useState<string>('hero');
  const [hoveredNav, setHoveredNav] = useState<string | null>(null);

  const lastScrollY = useRef(0);
  const scrolledRef = useRef(false);
  const visibleRef = useRef(true);
  const activeSectionRef = useRef('hero');
  const updateVisibility = useCallback((next: boolean) => {
    if (visibleRef.current === next) return;
    visibleRef.current = next;
    setIsVisible(next);
  }, []);
  const currentLang = useGlobalStore((state) => state.currentLang);
  const isNight = useGlobalStore((state) => state.isNight);
  const t = useTranslation()(currentLang);
  const isFa = currentLang === 'FA';
  const location = useLocation();
  const navigate = useNavigate();
  const lenis = useLenis();
  const isHomePage = location.pathname === '/' || location.pathname === '/home';

  const toggleMenu = () => setIsMenuOpen(!isMenuOpen);
  const closeMenu = () => setIsMenuOpen(false);

  // Smooth Section Jump with Lenis Integration
  const handleNavClick = (e: React.MouseEvent, href: string, to: string) => {
    if (href.startsWith('#') && isHomePage) {
      e.preventDefault();
      closeMenu();
      if (lenis) {
        lenis.scrollTo(href, { offset: -30, duration: 1.2 });
      } else {
        const el = document.querySelector(href);
        el?.scrollIntoView({ behavior: 'smooth' });
      }
    } else if (href.startsWith('#')) {
      e.preventDefault();
      closeMenu();
      navigate(to);
    } else {
      closeMenu();
    }
  };

  // Keep the original per-event thresholds and hysteresis; only enqueue
  // React updates when the actual header state changes.
  const updateScrollState = useCallback((currentScrollY: number, smooth: boolean) => {
    const diff = currentScrollY - lastScrollY.current;
    const top = smooth ? 50 : 45;
    const hideAfter = smooth ? 160 : 140;
    const directionThreshold = smooth ? 14 : 8;
    const nextScrolled = currentScrollY > top;
    if (scrolledRef.current !== nextScrolled) {
      scrolledRef.current = nextScrolled;
      setIsScrolled(nextScrolled);
    }
    if (currentScrollY <= top) {
      updateVisibility(true);
    } else if (diff > directionThreshold && currentScrollY > hideAfter) {
      updateVisibility(false);
    } else if (diff < -directionThreshold) {
      updateVisibility(true);
    }
    lastScrollY.current = currentScrollY;
  }, [updateVisibility]);

  const handleLenisScroll = useCallback((instance: {scroll: number}) => {
    updateScrollState(instance.scroll, true);
  }, [updateScrollState]);
  useLenis(handleLenisScroll);

  // Passive fallback for environments without Lenis.
  useEffect(() => {
    if (lenis) return;
    const handleScroll = () => updateScrollState(window.scrollY, false);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [lenis, updateScrollState]);

  // Active section tracking via zero-cost IntersectionObserver (guarded state update)
  useEffect(() => {
    if (!isHomePage) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting && activeSectionRef.current !== entry.target.id) {
            activeSectionRef.current = entry.target.id;
            setActiveSectionId(entry.target.id);
          }
        }
      },
      { rootMargin: '-20% 0px -60% 0px', threshold: 0.1 }
    );

    LANDING_SECTIONS.forEach((section) => {
      const el = document.getElementById(section.id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [isHomePage]);

  // Header suppression state (e.g. when interacting with filter dock in #work section)
  const [isSuppressed, setIsSuppressed] = useState(false);

  useEffect(() => {
    const handleSuppress = (e: Event) => {
      const customEvent = e as CustomEvent<boolean>;
      setIsSuppressed(Boolean(customEvent.detail));
    };
    window.addEventListener('jirjirak:suppress-header', handleSuppress);
    return () => window.removeEventListener('jirjirak:suppress-header', handleSuppress);
  }, []);

  // Reveal header ONLY when mouse touches the very top edge of screen (< 10px)
  // and NOT when hovering over elements that request header suppression (like filter dock)
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (e.clientY < 10) {
        const target = e.target;
        if (target instanceof Element && target.closest('[data-suppress-header="true"]')) {
          return;
        }
        updateVisibility(true);
      }
    };
    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, [updateVisibility]);

  // Animation variants for mobile drawer
  const menuVariants = {
    closed: { 
      clipPath: isFa ? "circle(0% at 0% 0%)" : "circle(0% at 100% 0%)",
      transition: { type: "spring" as const, bounce: 0, duration: 0.8 }
    },
    open: { 
      clipPath: isFa ? "circle(150% at 0% 0%)" : "circle(150% at 100% 0%)",
      transition: { type: "spring" as const, bounce: 0, duration: 0.8 }
    }
  };

  const navItemVariants = {
    closed: { y: 40, opacity: 0 },
    open: (i: number) => ({
      y: 0, 
      opacity: 1,
      transition: { delay: i * 0.08 + 0.15, duration: 0.45, ease: "easeOut" as const }
    })
  };

  const navLinks = [
    { href: '#services', to: '/#services', label: t.nav.services, id: 'services' },
    { href: '/work', to: '/work', label: t.nav.work, id: 'work' },
    { href: '/about', to: '/about', label: t.nav.about, id: 'about' },
    { href: '/journal', to: '/journal', label: t.nav.journal, id: 'journal' },
    { href: '/contact', to: '/contact', label: t.nav.contact, id: 'contact' },
  ];

  return (
    <>
      <header 
        style={{ transform: 'translate3d(0, 0, 0)', willChange: 'transform, opacity' }}
        className={`fixed top-0 left-0 w-full z-[60] pt-3 sm:pt-4 px-4 sm:px-6 pointer-events-none transition-[transform,opacity] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          isVisible && !isSuppressed ? 'translate-y-0 opacity-100' : '-translate-y-full opacity-0'
        }`}
      >
        <div 
          className={`mx-auto pointer-events-auto transition-[background-color,border-color,box-shadow,opacity] duration-300 ease-out max-w-5xl rounded-full px-5 sm:px-7 py-2 sm:py-2.5 ${
            isScrolled
              ? (isNight 
                  ? 'bg-brand-dark/95 border border-white/10 text-brand-light shadow-[0_12px_40px_rgba(0,0,0,0.5)] backdrop-blur-md' 
                  : 'bg-brand-light/95 border border-brand-dark/15 text-brand-dark shadow-[0_12px_40px_rgba(0,0,0,0.08)] backdrop-blur-md')
              : 'bg-transparent border border-transparent shadow-none text-current'
          } ${
            isNight ? 'text-brand-light' : 'text-brand-dark'
          }`}
        >
          <div className="flex items-center justify-between w-full relative z-10">
            <Link 
              to="/" 
              className="flex items-center group focus:outline-none cursor-pointer" 
              onClick={closeMenu}
              aria-label="Jirjirak Studio"
            >
              <AnimatedJirjirakLogo 
                variant={isNight ? 'header' : 'footer'}
                className="h-8 sm:h-9 w-auto" 
              />
            </Link>

            {/* Desktop Navigation Links with Magnetic Floating Pill */}
            <nav 
              className="hidden lg:flex items-center gap-1 xl:gap-2 text-[11px] font-semibold tracking-wider uppercase relative"
              onMouseLeave={() => setHoveredNav(null)}
            >
              {navLinks.map((item) => {
                const isActive = isHomePage && activeSectionId === item.id;

                return (
                  <div key={item.id} className="relative">
                    {hoveredNav === item.id && (
                      <motion.div
                        layoutId="headerHoverPill"
                        className={`absolute inset-0 rounded-full pointer-events-none -z-10 ${
                          isNight ? 'bg-white/12' : 'bg-black/8'
                        }`}
                        transition={{ type: "spring", stiffness: 450, damping: 32 }}
                      />
                    )}

                    {item.href.startsWith('#') && isHomePage ? (
                      <a
                        href={item.href}
                        onClick={(e) => handleNavClick(e, item.href, item.to)}
                        onMouseEnter={() => setHoveredNav(item.id)}
                        className={`px-3 py-1.5 rounded-full transition-colors duration-200 block select-none cursor-pointer ${
                          isActive
                            ? (isNight ? 'text-brand-yellow font-bold' : 'text-[#b3a85c] font-bold')
                            : (isNight ? 'text-white/85 hover:text-brand-yellow' : 'text-brand-dark/85 hover:text-[#b3a85c]')
                        }`}
                      >
                        {item.label}
                      </a>
                    ) : (
                      <Link
                        to={item.to}
                        onClick={(e) => handleNavClick(e, item.href, item.to)}
                        onMouseEnter={() => setHoveredNav(item.id)}
                        className={`px-3 py-1.5 rounded-full transition-colors duration-200 block select-none cursor-pointer ${
                          (location.pathname === item.to || (item.to === '/journal' && location.pathname.startsWith('/journal')))
                            ? (isNight ? 'text-brand-yellow font-bold' : 'text-[#b3a85c] font-bold')
                            : (isNight ? 'text-white/85 hover:text-brand-yellow' : 'text-brand-dark/85 hover:text-[#b3a85c]')
                        }`}
                      >
                        {item.label}
                      </Link>
                    )}
                  </div>
                );
              })}
            </nav>

            {/* Desktop CTA Button */}
            <div className="hidden sm:flex items-center gap-3">
              <a 
                href="#world" 
                onClick={(e) => handleNavClick(e, '#world', '/#world')}
                className={`px-4 lg:px-5 py-1.5 lg:py-2 rounded-full text-[11px] font-bold uppercase tracking-wider transition-all duration-300 select-none shadow-sm cursor-pointer ${
                  isNight
                    ? 'border border-brand-yellow text-brand-yellow hover:bg-brand-yellow hover:text-brand-dark hover:shadow-[0_0_15px_rgba(255,240,131,0.4)]'
                    : 'border border-[#b3a85c] text-[#b3a85c] hover:bg-[#b3a85c] hover:text-brand-dark hover:shadow-[0_0_15px_rgba(179,168,92,0.3)]'
                }`}
              >
                {t.nav.enterWorld}
              </a>
            </div>

            {/* Mobile Hamburger */}
            <div className="flex lg:hidden items-center">
              <button 
                className={`flex flex-col justify-center items-center w-9 h-9 rounded-full transition-colors cursor-pointer ${
                  isNight ? 'hover:bg-white/10' : 'hover:bg-black/10'
                }`}
                onClick={toggleMenu}
                aria-label={isMenuOpen ? t.nav.close : t.nav.menu}
                data-cursor="pointer"
              >
                <motion.span 
                  animate={isMenuOpen ? { rotate: 45, y: 7 } : { rotate: 0, y: 0 }}
                  className={`w-6 h-0.5 block transition-all duration-300 ${
                    isNight ? 'bg-brand-yellow' : 'bg-[#b3a85c]'
                  }`} 
                />
                <motion.span 
                  animate={isMenuOpen ? { opacity: 0, scale: 0.5 } : { opacity: 1, scale: 1 }}
                  className={`w-6 h-0.5 block my-1 transition-all duration-300 ${
                    isNight ? 'bg-white' : 'bg-brand-dark/70'
                  }`} 
                />
                <motion.span 
                  animate={isMenuOpen ? { rotate: -45, y: -7 } : { rotate: 0, y: 0 }}
                  className={`w-6 h-0.5 block transition-all duration-300 ${
                    isNight ? 'bg-brand-yellow' : 'bg-[#b3a85c]'
                  }`} 
                />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {isMenuOpen && (
          <motion.div 
            initial="closed"
            animate="open"
            exit="closed"
            variants={menuVariants}
            className={`fixed inset-0 z-[70] flex flex-col justify-center px-8 sm:px-12 pointer-events-auto transition-colors duration-500 ${
              isNight ? 'bg-brand-dark text-brand-light' : 'bg-brand-light text-brand-dark'
            }`}
          >
            <button
              onClick={closeMenu}
              aria-label={t.nav.close}
              className={`absolute top-6 right-6 sm:top-8 sm:right-8 w-12 h-12 rounded-full border flex items-center justify-center transition-colors ${
                isNight 
                  ? 'border-white/20 text-brand-yellow hover:bg-white/10' 
                  : 'border-brand-dark/20 text-[#b3a85c] hover:bg-black/10'
              }`}
            >
              <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>

            <div className="absolute inset-0 pointer-events-none opacity-20 flex justify-center items-center">
              <div className={`w-[320px] h-[320px] rounded-full filter blur-[120px] ${
                isNight ? 'bg-brand-yellow' : 'bg-[#b3a85c]'
              }`}></div>
            </div>

            <nav className="flex flex-col gap-5 sm:gap-6 text-2xl sm:text-3xl font-bold tracking-tight uppercase relative z-10">
              {[
                { href: '#services', to: '/#services', label: t.nav.services, step: isFa ? '۰۲' : '02' },
                { href: '/work', to: '/work', label: t.nav.work, step: isFa ? '۰۳' : '03' },
                { href: '/about', to: '/about', label: t.nav.about, step: isFa ? '۰۴' : '04' },
                { href: '/journal', to: '/journal', label: t.nav.journal, step: isFa ? '۰۵' : '05' },
                { href: '/contact', to: '/contact', label: t.nav.contact, step: isFa ? '۰۶' : '06' },
              ].map((item, i) => (
                <motion.div 
                  custom={i} 
                  variants={navItemVariants} 
                  initial="closed" 
                  animate="open" 
                  exit="closed" 
                  key={item.label}
                  className="flex items-center gap-4 group"
                >
                  <span className={`text-xs font-mono transition-colors ${
                    isNight ? 'text-brand-yellow/80 group-hover:text-brand-yellow' : 'text-[#b3a85c]/90 group-hover:text-[#b3a85c]'
                  }`}>
                    {item.step}
                  </span>
                  {item.href.startsWith('#') && isHomePage ? (
                    <a 
                      href={item.href} 
                      onClick={(e) => handleNavClick(e, item.href, item.to)}
                      className={`transition-colors inline-block ${
                        isNight ? 'hover:text-brand-yellow' : 'hover:text-[#b3a85c]'
                      }`}
                    >
                      {item.label}
                    </a>
                  ) : (
                    <Link 
                      to={item.to} 
                      onClick={(e) => handleNavClick(e, item.href, item.to)}
                      className={`transition-colors inline-block ${
                        isNight ? 'hover:text-brand-yellow' : 'hover:text-[#b3a85c]'
                      }`}
                    >
                      {item.label}
                    </Link>
                  )}
                </motion.div>
              ))}
            </nav>
            
            <motion.div 
              custom={7} 
              variants={navItemVariants} 
              initial="closed" 
              animate="open" 
              exit="closed" 
              className="mt-10 sm:mt-12 relative z-10 max-w-xs"
            >
              <a 
                href="#world" 
                onClick={(e) => handleNavClick(e, '#world', '/#world')}
                className={`inline-block text-center px-6 py-3.5 border-2 rounded-full text-xs font-bold uppercase tracking-widest transition-all duration-300 w-full shadow-lg ${
                  isNight 
                    ? 'border-brand-yellow text-brand-yellow hover:bg-brand-yellow hover:text-brand-dark' 
                    : 'border-[#b3a85c] text-[#b3a85c] hover:bg-[#b3a85c] hover:text-brand-dark'
                }`}
              >
                {t.nav.enterWorld}
              </a>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
