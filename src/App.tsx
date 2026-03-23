/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useMemo, useCallback } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Instagram, MapPin, Mail, Phone, Quote, Menu, X, ShoppingBag, Trash2, Plus, Minus, ArrowRight, MessageSquare } from "lucide-react";
import { Toaster, toast } from "sonner";
import { PRODUCTS, TESTIMONIALS } from "./constants";

interface CartItem {
  id: string;
  title: string;
  price: string;
  quantity: number;
}

export default function App() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [scrolled, setScrolled] = useState(false);

  const addToCart = useCallback((product: { title: string; price: string }) => {
    setCart(prev => {
      const existing = prev.find(item => item.title === product.title);
      if (existing) {
        return prev.map(item => 
          item.title === product.title ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prev, { ...product, id: Math.random().toString(36).substr(2, 9), quantity: 1 }];
    });
    toast.success(`Added ${product.title} to cart`, {
      description: "Artisanal quality, delivered with respect.",
      className: "bg-dark-bg text-white border-primary",
    });
  }, []);

  const removeFromCart = useCallback((id: string) => {
    setCart(prev => prev.filter(item => item.id !== id));
  }, []);

  const updateQuantity = useCallback((id: string, delta: number) => {
    setCart(prev => prev.map(item => {
      if (item.id === id) {
        const newQty = Math.max(1, item.quantity + delta);
        return { ...item, quantity: newQty };
      }
      return item;
    }));
  }, []);

  const cartTotal = useMemo(() => cart.reduce((acc, item) => {
    const price = parseInt(item.price.replace(/[^0-9]/g, "")) || 0;
    return acc + (price * item.quantity);
  }, 0), [cart]);

  const cartCount = useMemo(() => cart.reduce((acc, item) => acc + item.quantity, 0), [cart]);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const fadeIn = {
    initial: { opacity: 0, y: 15, scale: 0.98 },
    whileInView: { opacity: 1, y: 0, scale: 1 },
    viewport: { once: true, margin: "-50px" },
    transition: { duration: 0.8, ease: [0.21, 0.47, 0.32, 0.98] }
  };

  const staggerContainer = {
    initial: { opacity: 0 },
    whileInView: {
      opacity: 1,
      transition: {
        staggerChildren: 0.15,
        delayChildren: 0.1
      }
    },
    viewport: { once: true, margin: "-50px" }
  };

  const staggerItem = {
    initial: { opacity: 0, y: 10 },
    whileInView: { opacity: 1, y: 0 },
    transition: { duration: 0.6, ease: "easeOut" }
  };

  const shopCategories = [
    { name: "Beef", id: "beef-info" },
    { name: "Poultry", id: "poultry-info" },
    { name: "Deli", id: "deli-info" }
  ];

  const [activeCategory, setActiveCategory] = useState("All");
  const filteredProducts = useMemo(() => 
    activeCategory === "All" ? PRODUCTS : PRODUCTS.filter(p => p.category === activeCategory)
  , [activeCategory]);

  return (
    <div className="min-h-screen flex flex-col font-sans selection:bg-primary selection:text-white scroll-smooth">
      <Toaster position="bottom-right" />
      {/* Navigation */}
      <header 
        className={`fixed top-0 w-full z-50 transition-all duration-500 border-b-3 border-primary ${
          scrolled ? "bg-dark-bg py-3 shadow-lg" : "bg-dark-bg py-6"
        }`}
      >
        <div className="container mx-auto px-4 flex items-center justify-between">
          {/* Mobile Menu Toggle */}
          <button 
            className="lg:hidden text-white hover:text-accent transition-colors"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            aria-label={isMenuOpen ? "Close menu" : "Open menu"}
          >
            {isMenuOpen ? <X size={28} /> : <Menu size={28} />}
          </button>

          {/* Logo */}
          <h2 className="text-xl md:text-2xl tracking-[0.2em] uppercase font-sans m-0 text-white flex-shrink-0">
            Son of a Butcher
          </h2>

          {/* Desktop Nav */}
          <nav className="hidden lg:flex items-center gap-8">
            <a href="#meat-info" className="text-white text-xs font-bold uppercase tracking-widest hover:text-accent transition-colors">The Block</a>
            <a href="#shop" className="text-white text-xs font-bold uppercase tracking-widest hover:text-accent transition-colors">Shop</a>
            <a href="#about" className="text-white text-xs font-bold uppercase tracking-widest hover:text-accent transition-colors">Our Story</a>
            <a href="#testimonials" className="text-white text-xs font-bold uppercase tracking-widest hover:text-accent transition-colors">Testimonials</a>
            <a href="#contact-section" className="text-white text-xs font-bold uppercase tracking-widest hover:text-accent transition-colors">Contact</a>
          </nav>

          {/* Cart Icon */}
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setIsCartOpen(true)}
              className="text-white hover:text-accent transition-colors relative"
              aria-label={`Open cart with ${cartCount} items`}
            >
              <ShoppingBag size={22} />
              {cartCount > 0 && (
                <motion.span 
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="absolute -top-2 -right-2 bg-primary text-white text-[10px] w-4 h-4 rounded-full flex items-center justify-center font-bold"
                >
                  {cartCount}
                </motion.span>
              )}
            </button>
          </div>
        </div>

        {/* Cart Drawer */}
        <AnimatePresence>
          {isCartOpen && (
            <>
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setIsCartOpen(false)}
                className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[60]"
              />
              <motion.div 
                initial={{ x: "100%" }}
                animate={{ x: 0 }}
                exit={{ x: "100%" }}
                transition={{ type: "spring", damping: 30, stiffness: 300 }}
                className="fixed top-0 right-0 h-full w-full max-w-md bg-light-bg z-[70] shadow-lg flex flex-col"
              >
                <div className="p-8 border-b border-gray-100 flex items-center justify-between">
                  <div>
                    <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-gray-400 mb-1">Your Selection</h3>
                    <p className="text-2xl font-sans text-primary">The Block</p>
                  </div>
                  <button 
                    onClick={() => setIsCartOpen(false)} 
                    className="w-10 h-10 rounded-full border border-gray-100 flex items-center justify-center text-gray-400 hover:text-primary hover:border-primary transition-all duration-300"
                    aria-label="Close cart"
                  >
                    <X size={20} />
                  </button>
                </div>

                <div className="flex-grow overflow-y-auto p-8 custom-scrollbar">
                  {cart.length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center text-center opacity-40">
                      <ShoppingBag size={40} strokeWidth={1} className="mb-4" />
                      <p className="text-sm font-sans italic">Your block is currently empty.</p>
                    </div>
                  ) : (
                    <div className="space-y-10">
                      {cart.map((item) => (
                        <div key={item.id} className="flex gap-6 group">
                          <div className="flex-grow">
                            <div className="flex justify-between items-start mb-2">
                              <h4 className="font-sans text-lg text-dark-bg leading-tight">{item.title}</h4>
                              <button 
                                onClick={() => removeFromCart(item.id)}
                                className="text-gray-300 hover:text-red-500 transition-colors p-1"
                              >
                                <Trash2 size={14} />
                              </button>
                            </div>
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-4">
                                <div className="flex items-center border border-gray-100 rounded-full px-2 py-1">
                                  <button 
                                    onClick={() => updateQuantity(item.id, -1)}
                                    className="p-1 hover:text-primary transition-colors"
                                  >
                                    <Minus size={12} />
                                  </button>
                                  <span className="w-6 text-center text-[10px] font-bold">{item.quantity}</span>
                                  <button 
                                    onClick={() => updateQuantity(item.id, 1)}
                                    className="p-1 hover:text-primary transition-colors"
                                  >
                                    <Plus size={12} />
                                  </button>
                                </div>
                              </div>
                              <p className="text-primary font-bold text-sm">{item.price}</p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {cart.length > 0 && (
                  <div className="p-8 bg-white border-t border-gray-100 space-y-6">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-widest text-gray-400">
                        <span>Subtotal</span>
                        <span>R{cartTotal}</span>
                      </div>
                      <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-widest text-gray-400">
                        <span>Delivery</span>
                        <span>{cartTotal >= 1000 ? "FREE" : "Calculated at checkout"}</span>
                      </div>
                      <div className="pt-4 flex items-center justify-between">
                        <span className="text-xs font-bold uppercase tracking-widest text-dark-bg">Total Estimate</span>
                        <span className="text-3xl font-sans text-primary">R{cartTotal}</span>
                      </div>
                    </div>
                    <button 
                      onClick={() => {
                        toast.info("Checkout Coming Soon", {
                          description: "We're currently refining our online payment system. Please visit us in-store for now.",
                          className: "bg-dark-bg text-white border-accent",
                        });
                      }}
                      className="w-full bg-primary text-white py-5 font-bold uppercase tracking-[0.2em] text-xs hover:bg-primary/90 transition-all duration-500 shadow-lg"
                    >
                      Complete Order
                    </button>
                  </div>
                )}
              </motion.div>
            </>
          )}
        </AnimatePresence>

        {/* Mobile Menu Overlay */}
        <AnimatePresence>
          {isMenuOpen && (
            <>
              {/* Backdrop */}
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setIsMenuOpen(false)}
                className="fixed inset-0 bg-black/60 backdrop-blur-sm z-30 lg:hidden"
              />
              {/* Menu Content */}
              <motion.div 
                initial={{ x: "-100%" }}
                animate={{ x: 0 }}
                exit={{ x: "-100%" }}
                transition={{ type: "spring", damping: 30, stiffness: 300 }}
                className="fixed top-0 left-0 bottom-0 w-[85%] sm:w-1/2 bg-dark-bg z-40 lg:hidden flex flex-col shadow-lg border-r border-white/5"
              >
                <div className="p-8 border-b border-white/5 flex items-center justify-between">
                  <h2 className="text-lg tracking-[0.2em] uppercase font-sans text-white">Menu</h2>
                  <button 
                    onClick={() => setIsMenuOpen(false)}
                    className="w-10 h-10 rounded-full border border-white/10 flex items-center justify-center text-white/40 hover:text-white hover:border-white transition-all duration-300"
                  >
                    <X size={20} />
                  </button>
                </div>

                <div className="flex-grow overflow-y-auto p-8 custom-scrollbar">
                  <nav className="space-y-10 pb-12">
                    {shopCategories.map((cat, idx) => (
                      <a 
                        key={cat.name} 
                        href={`#${cat.id}`} 
                        onClick={() => setIsMenuOpen(false)}
                        className="group flex items-center gap-6"
                      >
                        <span className="text-[10px] font-bold text-accent opacity-30 group-hover:opacity-100 transition-opacity">0{idx + 1}</span>
                        <h4 className="text-white/60 font-sans text-3xl tracking-wide group-hover:text-accent group-hover:translate-x-2 transition-all duration-500">{cat.name}</h4>
                      </a>
                    ))}
                    
                    <div className="space-y-6 pt-10 border-t border-white/5">
                      <a href="#about" onClick={() => setIsMenuOpen(false)} className="block text-white/40 text-lg uppercase tracking-[0.2em] font-bold hover:text-white transition-colors">Our Story</a>
                      <a href="#testimonials" onClick={() => setIsMenuOpen(false)} className="block text-white/40 text-lg uppercase tracking-[0.2em] font-bold hover:text-white transition-colors">Testimonials</a>
                      <a href="#contact-section" onClick={() => setIsMenuOpen(false)} className="block text-white/40 text-lg uppercase tracking-[0.2em] font-bold hover:text-white transition-colors">Contact</a>
                    </div>
                  </nav>
                </div>

                <div className="p-8 bg-[#020617] border-t border-white/5">
                  <p className="text-[10px] text-white/30 uppercase tracking-[0.3em] mb-4">Get in touch</p>
                  <p className="text-white/60 text-xs font-bold">021 433 1530</p>
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>
      </header>

      <main className="flex-grow">
        {/* Hero Section */}
        <section className="relative h-screen flex items-center justify-center text-center px-4 overflow-hidden">
          <motion.div 
            initial={{ scale: 1.1 }}
            animate={{ scale: 1 }}
            transition={{ duration: 10, ease: "linear" }}
            className="absolute inset-0 z-0 bg-cover bg-center will-change-transform"
            style={{ 
              backgroundImage: "linear-gradient(rgba(15, 23, 42, 0.6), rgba(28, 28, 28, 0.8)), url('https://images.unsplash.com/photo-1603048297172-c92544798d5a?ixlib=rb-4.0.3&auto=format&fit=crop&w=1600&q=80')" 
            }}
          />
          <motion.div 
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.5 }}
            className="relative z-10 max-w-4xl"
          >
            <motion.span 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1 }}
              className="text-accent tracking-[0.4em] uppercase text-sm font-bold mb-6 block"
            >
              Est. 2016 • Cape Town
            </motion.span>
            <h1 className="text-5xl md:text-7xl lg:text-8xl mb-8 text-light-bg leading-tight">
              Artisanal <br /> <span className="italic">Butchery</span> & Deli
            </h1>
            <p className="text-lg md:text-xl max-w-2xl mx-auto mb-12 font-light text-white/90 leading-relaxed">
              Grass-fed, pasture-reared, and expertly dry-aged. Find us at our flagship butchery on Regent Road, Sea Point, or order the finest local cuts directly to your door.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
              <a 
                href="#shop" 
                className="w-full sm:w-auto inline-block bg-primary text-white px-10 py-5 text-sm tracking-widest font-bold uppercase rounded-lg border border-primary hover:bg-primary/90 transition-all duration-300"
              >
                Shop The Cuts
              </a>
              <a 
                href="#meat-info" 
                className="w-full sm:w-auto inline-block bg-transparent text-white px-10 py-5 text-sm tracking-widest font-bold uppercase rounded-lg border border-white/30 hover:border-white transition-all duration-300"
              >
                The Block
              </a>
            </div>
          </motion.div>
          
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 2, duration: 1 }}
            className="absolute bottom-10 left-1/2 -translate-x-1/2 text-white/30 flex flex-col items-center gap-2"
          >
            <span className="text-[10px] uppercase tracking-[0.3em]">Scroll</span>
            <div className="w-px h-12 bg-gradient-to-b from-white/30 to-transparent" />
          </motion.div>
        </section>

        {/* Our Story & Philosophy Section */}
        <section id="about" className="py-40 bg-white relative overflow-hidden">
          {/* Editorial Layout Elements */}
          <div className="absolute top-0 right-0 w-1/3 h-full bg-light-bg -z-0 hidden lg:block" />
          <div className="absolute top-20 left-10 text-[12vw] font-sans text-gray-50 opacity-[0.03] select-none pointer-events-none leading-none">
            Legacy
          </div>

          <div className="container mx-auto px-6 relative z-10">
            <div className="grid lg:grid-cols-2 gap-24 items-center">
              <div className="relative">
                <div className="aspect-[4/5] overflow-hidden rounded-lg shadow-xl">
                  <motion.img 
                    initial={{ scale: 1.2 }}
                    whileInView={{ scale: 1 }}
                    transition={{ duration: 1.5 }}
                    src="https://images.unsplash.com/photo-1607623814075-e51df1bdc82f?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80" 
                    alt="The Craft" 
                    className="w-full h-full object-cover grayscale hover:grayscale-0 transition-all duration-1000"
                    referrerPolicy="no-referrer"
                    loading="lazy"
                  />
                </div>
                {/* Floating Badge */}
                <motion.div 
                  initial={{ rotate: -10, scale: 0.8, opacity: 0 }}
                  whileInView={{ rotate: -5, scale: 1, opacity: 1 }}
                  className="absolute -bottom-10 -right-10 w-48 h-48 bg-primary flex flex-col items-center justify-center text-white p-6 text-center shadow-xl border-8 border-white"
                >
                  <span className="text-[10px] uppercase tracking-[0.3em] mb-2">Established</span>
                  <span className="text-3xl font-sans">2016</span>
                  <div className="w-8 h-px bg-white/30 my-2" />
                  <span className="text-[8px] uppercase tracking-widest leading-tight">Sea Point's Finest</span>
                </motion.div>
              </div>

              <div className="space-y-10">
                <div className="space-y-4">
                  <h3 className="text-xs font-bold uppercase tracking-[0.4em] text-primary">The Heritage</h3>
                  <h2 className="text-5xl md:text-7xl font-sans text-dark-bg leading-[0.9] tracking-tighter">
                    More than a <br /> <span className="italic text-primary">Name.</span>
                  </h2>
                </div>

                <div className="space-y-6 text-gray-600 leading-relaxed font-light text-lg">
                  <p>
                    The name <span className="font-bold text-dark-bg uppercase tracking-wider">Son of a Butcher</span> isn't just a brand—it's a lineage. Born from generations of masters who understood that the secret to the perfect cut lies in the soil, the season, and the slow passage of time.
                  </p>
                  <p>
                    Our philosophy is simple: <span className="italic">Respect the animal, support the farmer, and serve the community.</span> We exclusively source from local, regenerative farms where cattle roam freely on green pastures, resulting in meat that is as ethical as it is flavorful.
                  </p>
                  <p>
                    From our signature 28-day dry-aged steaks to our artisanal house-made deli goods, every piece that leaves our block in Sea Point is a testament to a craft that refuses to be rushed. We believe in transparency—knowing your farmer, understanding the cut, and celebrating the art of butchery.
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-8 pt-6 border-t border-gray-100">
                  <div>
                    <h4 className="text-[10px] font-bold uppercase tracking-widest text-dark-bg mb-2">The Process</h4>
                    <p className="text-xs text-gray-400 leading-relaxed">Dry-aged in-house for up to 35 days to concentrate flavor and ensure tenderness.</p>
                  </div>
                  <div>
                    <h4 className="text-[10px] font-bold uppercase tracking-widest text-dark-bg mb-2">The Source</h4>
                    <p className="text-xs text-gray-400 leading-relaxed">100% Grass-fed and pasture-reared. No hormones, no antibiotics, just nature.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Meat Information Section (The Block) */}
        <section id="meat-info" className="py-40 bg-white relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-full bg-light-bg/30 -z-0" />
          
          <div className="container mx-auto px-6 relative z-10">
            <motion.div {...fadeIn} className="max-w-3xl mx-auto text-center mb-32">
              <h3 className="text-xs font-bold uppercase tracking-[0.4em] text-primary mb-6">The Master's Guide</h3>
              <h2 className="text-6xl md:text-8xl font-sans text-dark-bg leading-[0.8] tracking-tighter mb-10">
                Understanding <br /> <span className="italic text-primary">The Block.</span>
              </h2>
              <p className="text-gray-500 text-lg font-light leading-relaxed">
                Quality is a conversation between the land, the animal, and the butcher. Explore our selection and discover the craft behind every cut.
              </p>
            </motion.div>

            <div className="grid lg:grid-cols-2 gap-x-24 gap-y-40">
              {/* Beef */}
              <motion.div id="beef-info" {...fadeIn} className="group scroll-mt-32">
                <div className="relative mb-10 overflow-hidden aspect-video rounded-lg shadow-lg">
                  <img 
                    src="https://images.unsplash.com/photo-1603048297172-c92544798d5a?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80" 
                    alt="Premium Raw Steak" 
                    className="w-full h-full object-cover transition-all duration-1000 group-hover:scale-105"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 bg-dark-bg/20 group-hover:bg-transparent transition-colors duration-700" />
                </div>
                <div className="space-y-6">
                  <div className="flex items-baseline gap-4 border-b border-dark-bg/10 pb-4">
                    <span className="text-5xl font-sans italic text-primary">01</span>
                    <h3 className="text-4xl font-sans text-dark-bg">Beef</h3>
                  </div>
                  <p className="text-gray-600 leading-relaxed text-lg font-light">
                    Our beef is sourced from local, regenerative farms where cattle roam freely on green pastures. We specialize in <span className="font-bold text-dark-bg">dry-aging</span>, a process that takes place in our custom-built aging room for up to 35 days. This traditional method allows natural enzymes to break down connective tissue, resulting in unparalleled tenderness and a deep, concentrated flavor profile that you won't find in supermarket cuts.
                  </p>
                  <div className="flex flex-wrap gap-3">
                    {["Dry-Aged", "Grass-Fed", "Pasture-Reared", "No Hormones"].map(tag => (
                      <span key={tag} className="text-[10px] font-bold uppercase tracking-widest border border-dark-bg/10 px-3 py-1 text-gray-400">{tag}</span>
                    ))}
                  </div>
                </div>
              </motion.div>

              {/* Poultry */}
              <motion.div id="poultry-info" {...fadeIn} className="group scroll-mt-32">
                <div className="relative mb-10 overflow-hidden aspect-video rounded-lg shadow-lg">
                  <img 
                    src="https://images.unsplash.com/photo-1587593810167-a84920ea0781?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80" 
                    alt="Free-Range Poultry" 
                    className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-1000 group-hover:scale-105"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 bg-dark-bg/20 group-hover:bg-transparent transition-colors duration-700" />
                </div>
                <div className="space-y-6">
                  <div className="flex items-baseline gap-4 border-b border-dark-bg/10 pb-4">
                    <span className="text-5xl font-sans italic text-primary">02</span>
                    <h3 className="text-4xl font-sans text-dark-bg">Poultry</h3>
                  </div>
                  <p className="text-gray-600 leading-relaxed text-lg font-light">
                    Our poultry selection focuses on <span className="font-bold text-dark-bg">free-range and pasture-reared</span> birds. Unlike commercially raised poultry, our chickens and ducks are allowed to grow at a natural pace, resulting in firmer texture and significantly more flavor. From our giant roasting chickens to our tender duck breasts, we ensure that every bird is raised without growth hormones or routine antibiotics.
                  </p>
                  <div className="flex flex-wrap gap-3">
                    {["Pasture-Reared", "No Antibiotics", "Natural Growth", "Local Farms"].map(tag => (
                      <span key={tag} className="text-[10px] font-bold uppercase tracking-widest border border-dark-bg/10 px-3 py-1 text-gray-400">{tag}</span>
                    ))}
                  </div>
                </div>
              </motion.div>

              {/* Deli */}
              <motion.div id="deli-info" {...fadeIn} className="group scroll-mt-32">
                <div className="relative mb-10 overflow-hidden aspect-video rounded-lg shadow-lg">
                  <img 
                    src="https://images.unsplash.com/photo-1541529086526-db283c563270?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80" 
                    alt="Premium Charcuterie Board" 
                    className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-1000 group-hover:scale-105"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 bg-dark-bg/20 group-hover:bg-transparent transition-colors duration-700" />
                </div>
                <div className="space-y-6">
                  <div className="flex items-baseline gap-4 border-b border-dark-bg/10 pb-4">
                    <span className="text-5xl font-sans italic text-primary">03</span>
                    <h3 className="text-4xl font-sans text-dark-bg">The Deli</h3>
                  </div>
                  <p className="text-gray-600 leading-relaxed text-lg font-light">
                    The <span className="font-bold text-dark-bg">Son of a Butcher Deli</span> is a celebration of artisanal craft. In general, our deli offers a curated range of house-made specialties including our famous <span className="italic">Artisanal Cheese</span> selection. We also stock a selection of premium charcuterie, local artisanal cheeses, house-made bone broths, and specialty preserves that perfectly complement our master-cut meats.
                  </p>
                  <div className="flex flex-wrap gap-3">
                    {["House-Made", "Artisanal", "Local Cheeses", "Specialty Selection"].map(tag => (
                      <span key={tag} className="text-[10px] font-bold uppercase tracking-widest border border-dark-bg/10 px-3 py-1 text-gray-400">{tag}</span>
                    ))}
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
        </section>

        {/* Featured Products */}
        <section id="shop" className="py-40 container mx-auto px-4 scroll-mt-32">
          <motion.div 
            {...fadeIn}
            className="text-center mb-20"
          >
            <h3 className="text-xs font-bold uppercase tracking-[0.4em] text-primary mb-6">The Selection</h3>
            <h2 className="text-4xl md:text-6xl text-dark-bg mb-4">From The Block</h2>
            <div className="w-24 h-1 bg-primary mx-auto mb-12" />
            
            {/* Category Filter */}
            <div className="flex flex-wrap justify-center gap-4 mb-16">
              {["All", "Beef", "Poultry", "Deli"].map(cat => (
                <button 
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className={`px-8 py-3 text-[10px] font-bold uppercase tracking-widest border transition-all duration-300 ${
                    activeCategory === cat 
                      ? "bg-primary text-white border-primary" 
                      : "bg-transparent text-gray-400 border-gray-100 hover:bg-primary hover:text-white"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </motion.div>
          
          <motion.div 
            layout
            variants={staggerContainer}
            initial="initial"
            whileInView="whileInView"
            viewport={{ once: true }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8"
          >
            <AnimatePresence mode="popLayout">
              {filteredProducts.map((product) => (
                <motion.div 
                  layout
                  key={product.id}
                  variants={staggerItem}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  className="bg-white rounded-lg shadow-md hover:shadow-xl hover:-translate-y-3 transition-all duration-500 flex flex-col h-full border border-gray-100 group overflow-hidden"
                >
                  <div className="relative aspect-[4/3] overflow-hidden bg-gray-50">
                    <img 
                      src={product.image} 
                      alt={product.title} 
                      className="w-full h-full object-cover transition-all duration-700 group-hover:scale-105"
                      referrerPolicy="no-referrer"
                      loading="lazy"
                    />
                    <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm px-3 py-1 text-[10px] font-bold tracking-widest uppercase text-dark-bg rounded-lg shadow-md">
                      {product.category}
                    </div>
                  </div>
                  <div className="p-8 flex flex-col flex-grow relative">
                    <span className="text-primary font-bold mb-2 block group-hover:scale-105 transition-transform origin-left">{product.price}</span>
                    <h3 className="text-2xl text-dark-bg mb-4 font-sans font-semibold">{product.title}</h3>
                    <p className="text-gray-500 mb-10 flex-grow leading-relaxed text-sm">{product.desc}</p>
                    <button 
                      onClick={() => addToCart({ title: product.title, price: product.price })}
                      className="w-full bg-primary text-white py-4 text-xs tracking-widest font-bold uppercase rounded-lg border border-primary hover:bg-primary/90 transition-all duration-300 text-center mt-auto"
                    >
                      Add to Cart
                    </button>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>
        </section>

        {/* Testimonials */}
        <section id="testimonials" className="bg-dark-bg text-light-bg py-40 relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-full opacity-5 pointer-events-none">
            <div className="absolute top-10 left-10 text-9xl font-sans">"</div>
            <div className="absolute bottom-10 right-10 text-9xl font-sans">"</div>
          </div>
          
          <div className="container mx-auto px-4 relative z-10">
            <motion.h2 
              {...fadeIn}
              className="text-4xl md:text-6xl text-accent text-center mb-20"
            >
              Word on the Street
            </motion.h2>
            
            <motion.div 
              variants={staggerContainer}
              initial="initial"
              whileInView="whileInView"
              viewport={{ once: true }}
              className="grid grid-cols-1 md:grid-cols-3 gap-16"
            >
              {TESTIMONIALS.map((test, i) => (
                <motion.div 
                  key={i}
                  variants={staggerItem}
                  className="text-center group"
                >
                  <Quote className="mx-auto mb-8 text-accent opacity-30 group-hover:opacity-100 transition-opacity duration-500" size={40} />
                  <p className="text-2xl italic font-sans mb-8 leading-relaxed text-white/90">"{test.quote}"</p>
                  <div className="w-12 h-px bg-accent mx-auto mb-4" />
                  <p className="text-accent tracking-[0.3em] uppercase text-xs font-bold">{test.author}</p>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </section>

        {/* Contact Form Section */}
        <section id="contact-section" className="py-40 bg-light-bg scroll-mt-32">
          <div className="container mx-auto px-6">
            <div className="grid lg:grid-cols-2 gap-24 items-start">
              <motion.div {...fadeIn} className="space-y-12">
                <div className="space-y-6">
                  <h3 className="text-xs font-bold uppercase tracking-[0.4em] text-primary">Get in Touch</h3>
                  <h2 className="text-5xl md:text-7xl font-sans text-dark-bg leading-[0.9] tracking-tighter">
                    Visit the <br /> <span className="italic text-primary">Butchery.</span>
                  </h2>
                  <p className="text-gray-500 text-lg font-light leading-relaxed max-w-md">
                    Whether you're looking for a specific cut, planning a large event, or just want to talk meat—we're here.
                  </p>
                </div>

                <div className="space-y-8">
                  <div className="flex items-start gap-6">
                    <div className="w-12 h-12 rounded-full bg-white flex items-center justify-center text-primary shadow-md">
                      <MapPin size={20} />
                    </div>
                    <div>
                      <h4 className="text-[10px] font-bold uppercase tracking-widest text-dark-bg mb-2">Location</h4>
                      <p className="text-gray-500 text-sm">77 Regent Road, Sea Point, Cape Town</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-6">
                    <div className="w-12 h-12 rounded-full bg-white flex items-center justify-center text-primary shadow-md">
                      <Phone size={20} />
                    </div>
                    <div>
                      <h4 className="text-[10px] font-bold uppercase tracking-widest text-dark-bg mb-2">Phone</h4>
                      <p className="text-gray-500 text-sm">021 433 1530</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-6">
                    <div className="w-12 h-12 rounded-full bg-white flex items-center justify-center text-primary shadow-md">
                      <Instagram size={20} />
                    </div>
                    <div>
                      <h4 className="text-[10px] font-bold uppercase tracking-widest text-dark-bg mb-2">Social</h4>
                      <p className="text-gray-500 text-sm">@son_of_a_butcher_cape_town</p>
                    </div>
                  </div>
                </div>
              </motion.div>

              <motion.div 
                {...fadeIn}
                className="bg-white p-12 rounded-lg shadow-xl border border-gray-100"
              >
                <form 
                  className="space-y-8"
                  onSubmit={(e) => {
                    e.preventDefault();
                    toast.success("Message Sent", {
                      description: "Our master butcher will get back to you shortly.",
                      className: "bg-dark-bg text-white border-primary",
                    });
                    (e.target as HTMLFormElement).reset();
                  }}
                >
                  <div className="grid md:grid-cols-2 gap-8">
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold uppercase tracking-widest text-gray-400">Full Name</label>
                      <input 
                        type="text" 
                        placeholder="John Doe"
                        className="w-full border-b border-gray-100 py-4 focus:outline-none focus:border-primary transition-colors text-sm"
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold uppercase tracking-widest text-gray-400">Email Address</label>
                      <input 
                        type="email" 
                        placeholder="john@example.com"
                        className="w-full border-b border-gray-100 py-4 focus:outline-none focus:border-primary transition-colors text-sm"
                        required
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold uppercase tracking-widest text-gray-400">Subject</label>
                    <select className="w-full border-b border-gray-100 py-4 focus:outline-none focus:border-primary transition-colors text-sm bg-transparent">
                      <option>General Inquiry</option>
                      <option>Custom Cut Request</option>
                      <option>Event Catering</option>
                      <option>Wholesale Inquiry</option>
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold uppercase tracking-widest text-gray-400">Message</label>
                    <textarea 
                      rows={4}
                      placeholder="How can we help you?"
                      className="w-full border-b border-gray-100 py-4 focus:outline-none focus:border-primary transition-colors text-sm resize-none"
                      required
                    ></textarea>
                  </div>
                  <button 
                    type="submit"
                    className="w-full bg-dark-bg text-white py-6 text-xs font-bold uppercase tracking-[0.3em] hover:bg-primary transition-all duration-500 shadow-lg flex items-center justify-center gap-4 group"
                  >
                    Send Message
                    <ArrowRight size={16} className="group-hover:translate-x-2 transition-transform" />
                  </button>
                </form>
              </motion.div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-[#020617] text-slate-400 py-40 px-4 border-t border-white/5">
        <div className="container mx-auto max-w-5xl text-center">
          <motion.div 
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
          >
            <h3 className="text-light-bg text-2xl tracking-[0.3em] uppercase mb-12 font-sans">
              Son of a Butcher
            </h3>
            
            <div className="flex flex-row flex-wrap items-center justify-center gap-x-12 gap-y-6 mb-20 text-sm tracking-widest uppercase font-bold">
              <div className="flex items-center gap-3 group cursor-pointer">
                <MapPin size={20} className="text-primary group-hover:scale-125 transition-transform" />
                <span className="text-white/80 group-hover:text-white transition-colors">77 Regent Road, Sea Point, Cape Town</span>
              </div>
              <div className="flex items-center gap-3 group cursor-pointer">
                <Phone size={20} className="text-primary group-hover:scale-125 transition-transform" />
                <span className="text-white/80 group-hover:text-white transition-colors">021 433 1530</span>
              </div>
              <a 
                href="https://www.instagram.com/son_of_a_butcher_cape_town" 
                target="_blank" 
                className="flex items-center gap-3 text-accent hover:text-white transition-all group"
              >
                <Instagram size={20} className="group-hover:rotate-12 transition-transform" />
                <span>@son_of_a_butcher_cape_town</span>
              </a>
            </div>
            
            <div className="bg-[#0f172a] p-10 md:p-16 rounded-lg border border-white/5 shadow-xl relative overflow-hidden">
              <div className="absolute top-0 left-0 w-1 h-full bg-primary" />
              <p className="text-white mb-8 font-sans text-2xl italic">Join the Butcher's Club</p>
              <p className="text-sm mb-10 max-w-md mx-auto leading-relaxed">Weekly specials, rare cuts notifications, and masterclass invites delivered to your inbox.</p>
              
              <form 
                className="flex flex-col md:flex-row gap-4 max-w-xl mx-auto" 
                onSubmit={(e) => {
                  e.preventDefault();
                  toast.success("Welcome to the Butcher's Club!", {
                    description: "Check your inbox for your first masterclass invite.",
                    className: "bg-dark-bg text-white border-primary",
                  });
                  (e.target as HTMLFormElement).reset();
                }}
              >
                <div className="relative flex-grow">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-600" size={18} />
                  <input 
                    type="email" 
                    placeholder="Your Email Address" 
                    className="w-full bg-[#020617] border border-white/10 text-white py-5 pl-12 pr-4 rounded-lg focus:outline-none focus:border-primary transition-all"
                    required
                  />
                </div>
                <button 
                  type="submit" 
                  className="bg-primary text-white px-10 py-5 font-bold uppercase tracking-widest hover:bg-white hover:text-dark-bg transition-all duration-500"
                >
                  Join Now
                </button>
              </form>
            </div>
            
            <div className="mt-24 pt-12 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-8 text-[10px] uppercase tracking-[0.4em]">
              <p>&copy; 2026 Son of a Butcher Cape Town. Crafted with Respect.</p>
              <div className="flex gap-10">
                <a href="#" className="hover:text-white transition-colors">Privacy</a>
                <a href="#" className="hover:text-white transition-colors">Terms</a>
                <a href="#" className="hover:text-white transition-colors">Shipping</a>
              </div>
            </div>
          </motion.div>
        </div>
      </footer>
    </div>
  );
}
