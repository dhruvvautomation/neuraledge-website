import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, ArrowRight, Zap, Bot, MessageCircle, BarChart3, Link as LinkIcon, Target, Award, Calendar } from 'lucide-react';

interface Service {
  id: number;
  title: string;
  description: string;
  icon: string;
}

interface CaseStudy {
  id: number;
  title: string;
  industry: string;
  results: string;
  description: string;
  image_url: string;
}

interface TeamMember {
  id: number;
  name: string;
  role: string;
  bio: string;
  avatar_url: string;
}

interface Testimonial {
  id: number;
  client_name: string;
  company: string;
  quote: string;
  rating: number;
}

interface ProcessStep {
  id: number;
  step_number: number;
  title: string;
  description: string;
}

const iconMap: { [key: string]: React.ReactNode } = {
  'zap': <Zap className="w-8 h-8" />,
  'bot': <Bot className="w-8 h-8" />,
  'message-circle': <MessageCircle className="w-8 h-8" />,
  'bar-chart-3': <BarChart3 className="w-8 h-8" />,
  'link': <LinkIcon className="w-8 h-8" />,
  'target': <Target className="w-8 h-8" />,
};

function App() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('home');
  const [services, setServices] = useState<Service[]>([]);
  const [caseStudies, setCaseStudies] = useState<CaseStudy[]>([]);
  const [team, setTeam] = useState<TeamMember[]>([]);
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [processSteps, setProcessSteps] = useState<ProcessStep[]>([]);
  const [loading, setLoading] = useState(true);

  // Form state
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    company: '',
    message: '',
    budget: '50k-100k'
  });
  const [formSubmitting, setFormSubmitting] = useState(false);
  const [formSuccess, setFormSuccess] = useState(false);
  const [formError, setFormError] = useState('');

  // Typing effect for hero
  const [displayedHeadline, setDisplayedHeadline] = useState('');
  const fullHeadline = "We Build AI That Moves Your Business Forward";

  // Metrics counters
  const [projectsCount, setProjectsCount] = useState(0);
  const [clientsCount, setClientsCount] = useState(0);
  const [retentionCount, setRetentionCount] = useState(0);

  // Fetch data from API
  const fetchData = async () => {
    try {
      const [servicesRes, casesRes, teamRes, testsRes, processRes] = await Promise.all([
        fetch('/api/services'),
        fetch('/api/case-studies'),
        fetch('/api/team'),
        fetch('/api/testimonials'),
        fetch('/api/process')
      ]);

      const servicesData = await servicesRes.json();
      const casesData = await casesRes.json();
      const teamData = await teamRes.json();
      const testsData = await testsRes.json();
      const processData = await processRes.json();

      setServices(servicesData);
      setCaseStudies(casesData);
      setTeam(teamData);
      setTestimonials(testsData);
      setProcessSteps(processData);
    } catch (err) {
      console.error('Failed to fetch data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Typing animation
  useEffect(() => {
    let i = 0;
    const typeInterval = setInterval(() => {
      if (i < fullHeadline.length) {
        setDisplayedHeadline(fullHeadline.slice(0, i + 1));
        i++;
      } else {
        clearInterval(typeInterval);
      }
    }, 80);

    return () => clearInterval(typeInterval);
  }, []);

  // Scroll spy for active nav
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const sectionId = entry.target.id;
            setActiveSection(sectionId);
          }
        });
      },
      { threshold: 0.5, rootMargin: '-80px 0px -20%' }
    );

    const sections = document.querySelectorAll('section[id]');
    sections.forEach((section) => observer.observe(section));

    return () => observer.disconnect();
  }, []);

  // Animate counters
  useEffect(() => {
    const animateCounters = () => {
      const animateValue = (start: number, end: number, setter: (val: number) => void, duration: number = 1500) => {
        let startTimestamp: number | null = null;
        const step = (timestamp: number) => {
          if (!startTimestamp) startTimestamp = timestamp;
          const progress = Math.min((timestamp - startTimestamp) / duration, 1);
          const current = Math.floor(progress * (end - start) + start);
          setter(current);
          if (progress < 1) {
            window.requestAnimationFrame(step);
          } else {
            setter(end);
          }
        };
        window.requestAnimationFrame(step);
      };

      animateValue(0, 150, setProjectsCount);
      animateValue(0, 42, setClientsCount);
      animateValue(0, 98, setRetentionCount);
    };

    const timer = setTimeout(animateCounters, 800);
    return () => clearTimeout(timer);
  }, []);

  const scrollToSection = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      const offset = 80;
      const bodyRect = document.body.getBoundingClientRect().top;
      const elementPosition = element.getBoundingClientRect().top;
      const offsetPosition = elementPosition - bodyRect - offset;

      window.scrollTo({
        top: offsetPosition,
        behavior: 'smooth'
      });
    }
    setMobileMenuOpen(false);
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormSubmitting(true);
    setFormError('');

    try {
      const res = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const result = await res.json();

      if (res.ok) {
        setFormSuccess(true);
        setFormData({ name: '', email: '', company: '', message: '', budget: '50k-100k' });
        setTimeout(() => {
          setFormSuccess(false);
        }, 4000);
      } else {
        setFormError(result.error || 'Failed to submit. Please try again.');
      }
    } catch (err) {
      setFormError('Network error. Please try again.');
    } finally {
      setFormSubmitting(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const [selectedCase, setSelectedCase] = useState<CaseStudy | null>(null);

  const openCaseModal = (study: CaseStudy) => setSelectedCase(study);
  const closeCaseModal = () => setSelectedCase(null);

  // Simple floating particles in hero
  const particles = Array.from({ length: 12 }).map((_, i) => (
    <motion.div
      key={i}
      className="absolute w-1 h-1 bg-[#00E5C3] rounded-full"
      initial={{ 
        x: Math.random() * window.innerWidth, 
        y: Math.random() * 400 + 100,
        opacity: 0.6 
      }}
      animate={{ 
        x: Math.random() * window.innerWidth,
        y: Math.random() * 300,
        opacity: [0.3, 0.8, 0.3]
      }}
      transition={{ 
        duration: 15 + Math.random() * 20, 
        repeat: Infinity, 
        ease: "linear" 
      }}
    />
  ));

  return (
    <div className="bg-[#0A0A0A] text-[#F0EDE8] overflow-hidden font-sans">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-[#0A0A0A]/95 backdrop-blur-md border-b border-white/10">
        <div className="max-w-7xl mx-auto px-8 flex items-center justify-between h-20">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-[#00E5C3] flex items-center justify-center">
              <span className="text-[#0A0A0A] font-bold text-xl tracking-[-2px]">N</span>
            </div>
            <div>
              <div className="font-serif text-3xl tracking-[-1px] font-medium">NEURALEDGE</div>
              <div className="text-[10px] text-white/40 -mt-1 tracking-[3px]">AI SYSTEMS</div>
            </div>
          </div>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-10 text-sm uppercase tracking-[1px]">
            {[
              { label: 'Services', id: 'services' },
              { label: 'Work', id: 'work' },
              { label: 'Process', id: 'process' },
              { label: 'About', id: 'about' },
              { label: 'Contact', id: 'contact' }
            ].map((item) => (
              <button
                key={item.id}
                onClick={() => scrollToSection(item.id)}
                className={`transition-colors hover:text-[#00E5C3] ${activeSection === item.id ? 'text-[#00E5C3]' : 'text-white/70'}`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="hidden md:block">
            <button 
              onClick={() => scrollToSection('contact')}
              className="px-8 py-3.5 bg-[#00E5C3] text-[#0A0A0A] font-medium text-sm tracking-[1px] uppercase hover:bg-white transition-colors flex items-center gap-2"
            >
              BOOK A CALL <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {/* Mobile Hamburger */}
          <button 
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)} 
            className="md:hidden text-white"
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {/* Mobile Menu */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div 
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="md:hidden bg-[#0A0A0A] border-t border-white/10"
            >
              <div className="px-8 py-8 flex flex-col gap-6 text-lg">
                {[
                  { label: 'Services', id: 'services' },
                  { label: 'Work', id: 'work' },
                  { label: 'Process', id: 'process' },
                  { label: 'About', id: 'about' },
                  { label: 'Contact', id: 'contact' }
                ].map((item) => (
                  <button
                    key={item.id}
                    onClick={() => scrollToSection(item.id)}
                    className="text-left py-1 text-white/80 hover:text-[#00E5C3] transition-colors"
                  >
                    {item.label}
                  </button>
                ))}
                <button 
                  onClick={() => scrollToSection('contact')}
                  className="mt-4 px-8 py-4 bg-[#00E5C3] text-[#0A0A0A] font-medium w-full"
                >
                  BOOK STRATEGY CALL
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>

      {/* HERO */}
      <section id="home" className="min-h-screen relative flex items-center pt-20 bg-black overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(#222_0.8px,transparent_1px)] bg-[length:4px_4px]"></div>
        
        {/* Floating particles */}
        <div className="absolute inset-0 pointer-events-none">{particles}</div>

        <div className="max-w-5xl mx-auto px-8 relative z-10 pt-12">
          <div className="max-w-4xl">
            <div className="inline-flex items-center gap-3 bg-white/5 text-xs tracking-[3px] px-6 py-3 rounded-full mb-8 border border-white/10">
              EST. 2019 • LONDON • NEW YORK
            </div>
            
            <h1 className="font-serif text-[92px] md:text-[120px] leading-[0.92] tracking-[-5.5px] mb-8">
              {displayedHeadline}
              <span className="inline-block w-2 h-[1.1em] bg-[#00E5C3] ml-1 align-middle animate-pulse" />
            </h1>
            
            <p className="max-w-lg text-xl md:text-2xl text-white/70 mb-14 font-light tracking-[-0.3px]">
              We craft bespoke artificial intelligence systems that deliver measurable competitive advantage.
            </p>

            <div className="flex flex-col sm:flex-row gap-4">
              <button 
                onClick={() => scrollToSection('work')}
                className="group px-10 py-5 border border-white/30 hover:border-[#00E5C3] text-lg flex items-center justify-center gap-3 transition-all hover:bg-white/5"
              >
                EXPLORE THE WORK
                <ArrowRight className="group-hover:-rotate-45 transition" />
              </button>
              <button 
                onClick={() => scrollToSection('contact')}
                className="px-10 py-5 bg-[#00E5C3] hover:bg-[#00E5C3]/90 text-[#0A0A0A] text-lg font-medium flex items-center justify-center gap-3 transition-all"
              >
                SCHEDULE STRATEGY CALL
              </button>
            </div>
          </div>
        </div>

        {/* Trusted by */}
        <div className="absolute bottom-16 left-1/2 -translate-x-1/2 hidden md:flex flex-col items-center gap-4">
          <div className="text-xs tracking-[2px] text-white/40 mb-1">TRUSTED BY INDUSTRY LEADERS</div>
          <div className="flex items-center gap-12 opacity-60">
            {['VANGUARD', 'SYNTH', 'ORION', 'HELIX', 'QUANTUM'].map((brand, index) => (
              <div key={index} className="font-mono text-lg tracking-[4px]">{brand}</div>
            ))}
          </div>
        </div>

        <motion.div 
          animate={{ y: [0, 20, 0] }}
          transition={{ duration: 3.5, repeat: Infinity }}
          className="absolute bottom-12 left-1/2 flex flex-col items-center text-xs tracking-widest text-white/40"
        >
          SCROLL TO BEGIN
          <div className="w-px h-12 bg-white/20 mt-4" />
        </motion.div>
      </section>

      {/* SERVICES */}
      <section id="services" className="py-28 border-t border-white/10">
        <div className="max-w-7xl mx-auto px-8">
          <div className="flex flex-col md:flex-row gap-6 md:items-end mb-16">
            <div className="flex-1">
              <div className="uppercase text-xs tracking-[3px] text-[#00E5C3] mb-3">EXPERTISE</div>
              <h2 className="font-serif text-7xl tracking-[-2.5px]">Services</h2>
            </div>
            <p className="max-w-md text-xl text-white/70">
              End-to-end AI development and deployment. From initial discovery through to enterprise scale.
            </p>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="h-80 bg-white/5 animate-pulse rounded-3xl" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {services.map((service, index) => (
                <motion.div 
                  key={service.id}
                  initial={{ opacity: 0, y: 60 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="group bg-[#111] border border-white/10 p-10 rounded-3xl hover:border-[#00E5C3]/50 transition-all duration-500 flex flex-col hover:-translate-y-2"
                >
                  <div className="text-[#00E5C3] mb-10 group-hover:scale-110 transition-transform duration-500">
                    {iconMap[service.icon] || <Zap className="w-8 h-8" />}
                  </div>
                  
                  <h3 className="text-3xl font-medium tracking-tight mb-6">{service.title}</h3>
                  <p className="text-lg text-white/70 flex-1">{service.description}</p>
                  
                  <div className="mt-auto pt-10 border-t border-white/10 flex justify-end">
                    <div className="text-xs uppercase tracking-widest text-white/40 group-hover:text-[#00E5C3]">Learn more →</div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* CASE STUDIES / WORK */}
      <section id="work" className="py-28 bg-black border-t border-white/10">
        <div className="max-w-7xl mx-auto px-8">
          <div className="mb-16 flex justify-between items-end">
            <div>
              <div className="uppercase tracking-[3px] text-xs text-[#00E5C3]">SELECTED ENGAGEMENTS</div>
              <h2 className="font-serif text-7xl tracking-[-2px]">Recent Work</h2>
            </div>
            <div className="hidden md:block text-white/40 text-sm max-w-[260px] text-right">Each project represents months of research, development and real-world impact.</div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {caseStudies.map((study, index) => (
              <motion.div 
                key={study.id}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                onClick={() => openCaseModal(study)}
                className="group cursor-pointer overflow-hidden rounded-3xl bg-zinc-950 border border-white/10 hover:border-[#00E5C3] transition-all"
              >
                <div className="relative h-[420px]">
                  <img 
                    src={study.image_url} 
                    alt={study.title} 
                    className="absolute inset-0 w-full h-full object-cover transition-all group-hover:scale-105 duration-700" 
                  />
                  <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-black/70 to-black" />
                  
                  <div className="absolute bottom-0 p-10 w-full">
                    <div className="inline px-4 py-1 text-xs tracking-widest bg-white/90 text-black mb-6">{study.industry}</div>
                    <h3 className="font-serif text-4xl leading-none mb-4 pr-12">{study.title}</h3>
                    <div className="flex items-center justify-between">
                      <div className="text-[#00E5C3] text-sm font-medium">{study.results}</div>
                      <div className="text-xs text-white/50 group-hover:text-white transition">VIEW CASE →</div>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* PROCESS */}
      <section id="process" className="py-28 border-t border-white/10">
        <div className="max-w-7xl mx-auto px-8">
          <div className="text-center mb-16">
            <div className="text-[#00E5C3] text-xs tracking-[3px] mb-4">METHODOLOGY</div>
            <h2 className="font-serif text-7xl tracking-[-2px]">Our Process</h2>
            <p className="mt-4 max-w-md mx-auto text-lg text-white/70">A rigorous four-phase framework designed to eliminate risk and accelerate value creation.</p>
          </div>

          <div className="grid md:grid-cols-4 gap-6">
            {processSteps.map((step, index) => (
              <motion.div 
                key={step.id}
                initial={{ opacity: 0, y: 50 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="relative bg-[#111] p-10 rounded-3xl border border-white/5 group"
              >
                <div className="font-mono text-[120px] leading-none font-bold text-white/5 group-hover:text-white/10 transition-colors absolute -top-8 right-4">{String(step.step_number).padStart(2, '0')}</div>
                
                <div className="relative z-10">
                  <div className="uppercase text-xs tracking-widest text-[#00E5C3] mb-6">{step.title}</div>
                  <p className="text-[15px] leading-relaxed text-white/80">{step.description}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* TEAM / ABOUT */}
      <section id="about" className="py-28 border-t border-white/10 bg-black">
        <div className="max-w-7xl mx-auto px-8">
          <div className="grid md:grid-cols-12 gap-x-16 mb-20">
            <div className="md:col-span-5">
              <div className="sticky top-24">
                <div className="uppercase text-xs tracking-[3px] text-[#00E5C3]">THE TEAM</div>
                <h2 className="font-serif text-7xl tracking-[-2.4px] leading-none mt-4">Meet the minds behind NeuralEdge</h2>
                <p className="mt-8 text-lg max-w-xs text-white/70">A collective of researchers, engineers, and designers who have spent their careers at the frontier of artificial intelligence.</p>
                
                <div className="mt-12 flex items-center gap-4 text-xs tracking-widest">
                  <div className="h-px flex-1 bg-white/20" />
                  <a href="#" className="hover:text-[#00E5C3] transition">WE ARE HIRING</a>
                </div>
              </div>
            </div>

            <div className="md:col-span-7 mt-16 md:mt-0">
              <div className="grid md:grid-cols-3 gap-8">
                {team.map((member, index) => (
                  <motion.div 
                    key={member.id} 
                    initial={{ opacity: 0, y: 60 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="group"
                  >
                    <div className="aspect-[4/3.1] overflow-hidden rounded-3xl mb-8">
                      <img 
                        src={member.avatar_url} 
                        alt={member.name} 
                        className="w-full h-full object-cover grayscale-[0.4] group-hover:grayscale-0 transition-all duration-500" 
                      />
                    </div>
                    <div className="font-medium text-3xl tracking-tight">{member.name}</div>
                    <div className="text-sm text-[#00E5C3] tracking-widest mt-1 mb-6">{member.role}</div>
                    <p className="text-white/70 text-[15px] leading-relaxed">{member.bio}</p>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="py-28 border-t border-white/10">
        <div className="max-w-7xl mx-auto px-8">
          <div className="flex justify-between mb-16 items-end">
            <div>
              <div className="uppercase text-xs text-[#00E5C3] tracking-[3px]">TESTIMONIALS</div>
              <h2 className="font-serif text-7xl tracking-[-2px]">What our clients say</h2>
            </div>
            <div className="hidden lg:block text-white/30">— Real outcomes, real organizations</div>
          </div>

          <div className="grid md:grid-cols-2 gap-8">
            {testimonials.map((testimonial, index) => (
              <motion.div 
                key={testimonial.id}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: Math.min(index * 0.1, 0.4) }}
                className="bg-[#111] p-12 rounded-3xl border border-white/10 flex flex-col"
              >
                <div className="flex mb-9">
                  {Array.from({ length: testimonial.rating }).map((_, i) => (
                    <Award key={i} className="w-5 h-5 text-[#00E5C3]" />
                  ))}
                </div>
                
                <blockquote className="text-2xl tracking-tight leading-tight mb-auto">
                  “{testimonial.quote}”
                </blockquote>
                
                <div className="mt-12 pt-9 border-t border-white/10 text-sm">
                  <div>{testimonial.client_name}</div>
                  <div className="text-white/50">{testimonial.company}</div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* METRICS BAR */}
      <div className="border-y border-white/10 py-12 bg-black">
        <div className="max-w-7xl mx-auto px-8 grid grid-cols-3 gap-8 text-center">
          <div>
            <div className="font-mono text-7xl tracking-[-2px] tabular-nums text-[#00E5C3]">{projectsCount}</div>
            <div className="mt-2 text-xs tracking-[2px] uppercase text-white/50">PROJECTS DELIVERED</div>
          </div>
          <div>
            <div className="font-mono text-7xl tracking-[-2px] tabular-nums text-[#00E5C3]">{clientsCount}</div>
            <div className="mt-2 text-xs tracking-[2px] uppercase text-white/50">ENTERPRISE CLIENTS</div>
          </div>
          <div>
            <div className="font-mono text-7xl tracking-[-2px] tabular-nums text-[#00E5C3]">{retentionCount}</div>
            <div className="mt-2 text-xs tracking-[2px] uppercase text-white/50">% RETAINED CLIENTS</div>
          </div>
        </div>
      </div>

      {/* CONTACT */}
      <section id="contact" className="pt-28 pb-24 border-t border-white/10 relative">
        <div className="max-w-4xl mx-auto px-8">
          <div className="text-center mb-16">
            <div className="text-[#00E5C3] tracking-[4px] text-xs mb-4">NEXT STEP</div>
            <h2 className="font-serif text-7xl tracking-[-3px]">Let's architect your AI advantage</h2>
            <p className="mt-6 text-xl max-w-xs mx-auto text-white/70">Tell us about your ambitions. Our team will get back within 48 hours.</p>
          </div>

          <div className="max-w-[620px] mx-auto">
            <AnimatePresence mode="wait">
              {!formSuccess ? (
                <form onSubmit={handleFormSubmit} className="space-y-8">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-xs tracking-[1px] mb-3 text-white/50">YOUR NAME</label>
                      <input 
                        type="text" 
                        name="name"
                        value={formData.name}
                        onChange={handleInputChange}
                        required
                        className="w-full bg-transparent border-b border-white/20 py-4 text-xl placeholder:text-white/30 focus:outline-none focus:border-[#00E5C3]" 
                        placeholder="Alex Rivera" 
                      />
                    </div>
                    <div>
                      <label className="block text-xs tracking-[1px] mb-3 text-white/50">WORK EMAIL</label>
                      <input 
                        type="email" 
                        name="email"
                        value={formData.email}
                        onChange={handleInputChange}
                        required
                        className="w-full bg-transparent border-b border-white/20 py-4 text-xl placeholder:text-white/30 focus:outline-none focus:border-[#00E5C3]" 
                        placeholder="you@company.com" 
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs tracking-[1px] mb-3 text-white/50">COMPANY</label>
                    <input 
                      type="text" 
                      name="company"
                      value={formData.company}
                      onChange={handleInputChange}
                      className="w-full bg-transparent border-b border-white/20 py-4 text-xl placeholder:text-white/30 focus:outline-none focus:border-[#00E5C3]" 
                      placeholder="Company name" 
                    />
                  </div>

                  <div>
                    <label className="block text-xs tracking-[1px] mb-3 text-white/50">PROJECT BUDGET RANGE</label>
                    <select 
                      name="budget"
                      value={formData.budget}
                      onChange={handleInputChange}
                      className="w-full bg-transparent border-b border-white/20 py-4 text-xl focus:outline-none focus:border-[#00E5C3] text-white/90"
                    >
                      <option value="Under 50k">Under $50,000</option>
                      <option value="50k-100k">$50,000 — $100,000</option>
                      <option value="100k-250k">$100,000 — $250,000</option>
                      <option value="250k+">$250,000+</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs tracking-[1px] mb-3 text-white/50">TELL US ABOUT YOUR PROJECT</label>
                    <textarea 
                      name="message"
                      value={formData.message}
                      onChange={handleInputChange}
                      required
                      rows={7}
                      className="w-full bg-transparent border-b border-white/20 py-4 text-xl placeholder:text-white/30 focus:outline-none focus:border-[#00E5C3] resize-y" 
                      placeholder="We need an intelligent automation system that can..." 
                    />
                  </div>

                  <button 
                    type="submit" 
                    disabled={formSubmitting}
                    className="mt-4 w-full py-6 bg-white text-[#0A0A0A] text-sm tracking-[2px] disabled:opacity-70 flex items-center justify-center gap-3 hover:bg-[#00E5C3] hover:text-black transition-all"
                  >
                    {formSubmitting ? "SUBMITTING..." : "SEND CONFIDENTIAL BRIEF"}
                    {!formSubmitting && <ArrowRight />}
                  </button>
                  
                  {formError && <div className="text-red-400 text-center text-sm mt-2">{formError}</div>}
                </form>
              ) : (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="text-center py-16 px-12 bg-[#111] border border-[#00E5C3]/30 rounded-3xl"
                >
                  <div className="mx-auto w-16 h-16 rounded-full border border-[#00E5C3] flex items-center justify-center mb-8">
                    <Calendar className="w-8 h-8 text-[#00E5C3]" />
                  </div>
                  <div className="text-4xl font-medium tracking-tight mb-3">Thank you.</div>
                  <div className="text-xl text-white/70">We received your message and will be in touch shortly.</div>
                  <button onClick={() => setFormSuccess(false)} className="mt-12 text-xs underline tracking-widest hover:text-[#00E5C3]">SEND ANOTHER MESSAGE</button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="bg-black border-t border-white/10 pt-20 pb-12 text-sm">
        <div className="max-w-7xl mx-auto px-8 grid grid-cols-12 gap-y-14">
          <div className="col-span-12 md:col-span-5">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-9 h-9 rounded-full bg-[#00E5C3] flex items-center justify-center">
                <span className="text-[#0A0A0A] font-bold text-2xl">N</span>
              </div>
              <div className="font-serif text-4xl tracking-[-1px]">NEURALEDGE</div>
            </div>
            
            <div className="max-w-xs text-white/60">Crafting the next generation of intelligent enterprise systems.</div>
            
            <div className="mt-16 text-xs text-white/40">© {new Date().getFullYear()} NEURALEDGE LTD. ALL RIGHTS RESERVED.</div>
          </div>

          <div className="col-span-6 md:col-span-3">
            <div className="uppercase tracking-[2px] text-xs mb-8">EXPLORE</div>
            <div className="space-y-4 text-lg">
              {['Services', 'Work', 'Process', 'Team', 'Journal'].map(l => (
                <div key={l} className="cursor-pointer hover:text-[#00E5C3] transition">{l}</div>
              ))}
            </div>
          </div>

          <div className="col-span-6 md:col-span-4">
            <div className="uppercase tracking-[2px] text-xs mb-8">GET IN TOUCH</div>
            
            <a href="mailto:hello@neuraledge.ai" className="block text-xl hover:text-[#00E5C3] transition mb-1">hello@neuraledge.ai</a>
            <a href="https://calendly.com" target="_blank" className="block text-xl hover:text-[#00E5C3] transition">Book 30 minute call</a>
            
            <div className="mt-20 flex gap-8 text-white/40">
              <a href="#" className="hover:text-white transition">𝕏</a>
              <a href="#" className="hover:text-white transition">IN</a>
              <a href="#" className="hover:text-white transition">IG</a>
            </div>
          </div>
        </div>
      </footer>

      {/* CASE STUDY MODAL */}
      <AnimatePresence>
        {selectedCase && (
          <div className="fixed inset-0 bg-black/90 z-[100] flex items-center justify-center p-6" onClick={closeCaseModal}>
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 40 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 30 }}
              className="max-w-4xl w-full bg-[#111] rounded-3xl overflow-hidden"
              onClick={e => e.stopPropagation()}
            >
              <div className="relative h-[460px]">
                <img src={selectedCase.image_url} alt="" className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#111] via-[#111]/70" />
                
                <button onClick={closeCaseModal} className="absolute top-8 right-8 text-white bg-black/60 px-5 py-2.5 rounded-full text-xs tracking-widest">CLOSE PREVIEW</button>
              </div>
              
              <div className="p-16">
                <div className="uppercase text-xs tracking-widest mb-4 text-[#00E5C3]">{selectedCase.industry}</div>
                <h3 className="font-serif text-6xl tracking-tight leading-none mb-8">{selectedCase.title}</h3>
                
                <div className="text-[#00E5C3] text-xl font-medium mb-10">{selectedCase.results}</div>
                
                <p className="text-lg text-white/80 max-w-prose">{selectedCase.description}</p>
                
                <div className="mt-16 pt-8 border-t border-white/10 text-xs tracking-[1.5px] flex justify-between text-white/50">
                  <div>CONFIDENTIAL ENGAGEMENT — 2024</div>
                  <div>NEURALEDGE</div>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default App;

