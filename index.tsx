
import React, { useState, useEffect, useMemo, useRef } from 'react';
import { createRoot } from 'react-dom/client';
import { 
  ShoppingBag, 
  Plus, 
  Minus, 
  X, 
  ChevronRight, 
  Phone, 
  Instagram, 
  Clock, 
  MapPin, 
  Search,
  Sparkles,
  UtensilsCrossed,
  Check,
  ExternalLink,
  Globe,
  Heart,
  Truck,
  ChefHat,
  PackageCheck,
  Timer,
  PlusCircle,
  MessageCircle,
  Users,
  Briefcase,
  Star
} from 'lucide-react';
import { motion as motionBase, AnimatePresence } from 'framer-motion';
import { GoogleGenAI } from "@google/genai";

const motion = motionBase as any;

// --- Types ---
interface Extra {
  name: string;
  price: number;
}

interface MenuItem {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  image: string;
  availableExtras?: Extra[];
}

interface CartItem extends MenuItem {
  cartId: string;
  quantity: number;
  selectedExtras: Extra[];
}

interface UserDetails {
  name: string;
  phone: string;
  address: string;
  notes: string;
}

interface OrderStatus {
  step: number;
  label: string;
  description: string;
  icon: any;
}

interface GroundingChunk {
  web?: {
    uri?: string;
    title?: string;
  };
}

// --- Constants & Data ---
const RESTAURANT_PHONE = "2348000000000"; 
const THEME_GOLD = "#D4AF37"; 
const CATEGORIES = ["All", "Specialties", "Local Platters", "Continental", "Catering Packages", "Desserts", "Refreshments"];

const COMMON_EXTRAS: Extra[] = [
  { name: "Extra Protein (Beef/Fish)", price: 2500 },
  { name: "Spicy Pepper Sauce", price: 500 },
  { name: "Fried Plantain Side", price: 1000 },
  { name: "Coleslaw/Salad", price: 800 },
  { name: "Catering Setup (Warmer)", price: 5000 }
];

const MENU_ITEMS: MenuItem[] = [
  {
    id: 'sb1',
    name: 'The Golden Jollof Platter',
    description: 'Our signature smoky party jollof, served with slow-roasted beef, plantain, and moin-moin.',
    price: 8500,
    category: 'Local Platters',
    image: 'https://images.unsplash.com/photo-1604329760661-e71dc83f8f26?auto=format&fit=crop&q=80&w=800',
    availableExtras: [COMMON_EXTRAS[0], COMMON_EXTRAS[2]]
  },
  {
    id: 'sb2',
    name: 'Slim Bees Honey Glazed Wings',
    description: 'Crispy wings tossed in our secret honey and ginger reduction. Sweet, spicy, and unforgettable.',
    price: 5500,
    category: 'Specialties',
    image: 'https://images.unsplash.com/photo-1567620832903-9fc6debc209f?auto=format&fit=crop&q=80&w=800',
    availableExtras: [{ name: "Extra Glaze", price: 500 }, COMMON_EXTRAS[1]]
  },
  {
    id: 'sb3',
    name: 'Seafood Okra Royale',
    description: 'Luxury okra soup loaded with jumbo prawns, calamari, crabs, and premium fish.',
    price: 15000,
    category: 'Specialties',
    image: 'https://images.unsplash.com/photo-1512058564366-18510be2db19?auto=format&fit=crop&q=80&w=800',
    availableExtras: [{ name: "Extra Jumbo Prawn", price: 3500 }]
  },
  {
    id: 'sb4',
    name: 'Corporate Lunch Box',
    description: 'Perfectly balanced meal for one: Protein of choice, Rice, Steamed Veggies, and a drink.',
    price: 6500,
    category: 'Catering Packages',
    image: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&q=80&w=800',
    availableExtras: [COMMON_EXTRAS[3]]
  },
  {
    id: 'sb5',
    name: 'Grilled Croaker Delight',
    description: 'Whole grilled croaker fish seasoned with local herbs, served with yam chips or fried plantain.',
    price: 12500,
    category: 'Continental',
    image: 'https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?auto=format&fit=crop&q=80&w=800',
    availableExtras: [COMMON_EXTRAS[1], COMMON_EXTRAS[2]]
  },
  {
    id: 'sb6',
    name: 'Village Feast (Buffet Style)',
    description: 'A massive catering spread including 3 rice types, 2 swallows, 4 proteins, and salads. (Min 10 people)',
    price: 85000,
    category: 'Catering Packages',
    image: 'https://images.unsplash.com/photo-1555244162-803834f70033?auto=format&fit=crop&q=80&w=800',
    availableExtras: [COMMON_EXTRAS[4]]
  }
];

const ORDER_STEPS: OrderStatus[] = [
  { step: 0, label: "Order Received", description: "The Bees are buzzin'—your order is confirmed.", icon: Check },
  { step: 1, label: "In the Kitchen", description: "Our chefs are crafting your meal with precision.", icon: ChefHat },
  { step: 2, label: "On the Way", description: "Your feast is out for delivery.", icon: Truck },
  { step: 3, label: "Delivered", description: "Enjoy the Slim Bees experience!", icon: PackageCheck },
];

// --- UI Components ---

const Navbar = ({ cartCount, onOpenCart, onGoHome }: { cartCount: number, onOpenCart: () => void, onGoHome: () => void }) => (
  <header className="fixed top-0 left-0 right-0 z-[100] bg-black/80 backdrop-blur-xl border-b border-white/10 px-4 md:px-8 py-4 transition-all duration-300">
    <nav className="max-w-7xl mx-auto flex justify-between items-center">
      <div className="flex items-center gap-2 cursor-pointer group" onClick={onGoHome}>
        <div className="relative">
          <div className="w-10 h-10 bg-gradient-to-tr from-[#D4AF37] to-[#FDB813] rounded-xl flex items-center justify-center shadow-lg group-hover:rotate-12 transition-transform duration-500">
            <ChefHat className="text-black" size={24} />
          </div>
          <Star className="absolute -top-1 -right-1 text-white fill-white animate-pulse" size={12} />
        </div>
        <div>
          <h1 className="text-lg md:text-xl font-black tracking-tighter text-white uppercase leading-none">SLIM BEES</h1>
          <p className="text-[10px] text-[#D4AF37] font-bold tracking-[0.2em] uppercase">Catering & Co.</p>
        </div>
      </div>

      <div className="hidden lg:flex gap-10 text-[11px] uppercase tracking-[0.2em] font-bold text-white/60">
        <a href="#services" className="hover:text-[#D4AF37] transition-colors">Our Services</a>
        <a href="#menu" className="hover:text-[#D4AF37] transition-colors">The Menu</a>
        <a href="#about" className="hover:text-[#D4AF37] transition-colors">Our Story</a>
        <a href="#contact" className="hover:text-[#D4AF37] transition-colors">Contact</a>
      </div>

      <div className="flex items-center gap-4">
        <motion.button 
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={onOpenCart}
          className="relative bg-white/5 hover:bg-white/10 p-3 rounded-2xl border border-white/10 text-white transition-all group"
        >
          <ShoppingBag size={20} className="group-hover:text-[#D4AF37] transition-colors" />
          <AnimatePresence>
            {cartCount > 0 && (
              <motion.span 
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0, opacity: 0 }}
                className="absolute -top-1 -right-1 bg-[#D4AF37] text-black text-[10px] font-black h-5 w-5 rounded-full flex items-center justify-center border-2 border-black"
              >
                {cartCount}
              </motion.span>
            )}
          </AnimatePresence>
        </motion.button>
        <button className="lg:hidden p-2 text-white"><Users size={24} /></button>
      </div>
    </nav>
  </header>
);

const FloatingWhatsApp = () => (
  <motion.a 
    href={`https://wa.me/${RESTAURANT_PHONE}`}
    target="_blank"
    rel="noopener noreferrer"
    initial={{ scale: 0, opacity: 0 }}
    animate={{ scale: 1, opacity: 1 }}
    whileHover={{ scale: 1.1 }}
    className="fixed bottom-6 right-6 z-[90] bg-[#25D366] text-white p-4 rounded-full shadow-2xl flex items-center gap-3 group"
  >
    <MessageCircle size={28} />
    <span className="max-w-0 overflow-hidden group-hover:max-w-xs transition-all duration-500 whitespace-nowrap font-bold text-sm">Chat with Us</span>
  </motion.a>
);

const Hero = () => (
  <section className="relative min-h-[100svh] flex items-center justify-center overflow-hidden">
    <div className="absolute inset-0 z-0">
      <img 
        src="https://images.unsplash.com/photo-1555244162-803834f70033?auto=format&fit=crop&q=80&w=1920" 
        className="w-full h-full object-cover brightness-[0.4] scale-105 animate-slow-zoom" 
        alt="Slim Bees Hero" 
      />
      <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-transparent to-black" />
    </div>
    
    <div className="relative z-10 text-center px-6 max-w-5xl">
      <motion.div 
        initial={{ opacity: 0, y: 20 }} 
        animate={{ opacity: 1, y: 0 }} 
        className="inline-flex items-center gap-3 bg-white/10 backdrop-blur-md px-6 py-2 rounded-full border border-white/20 mb-8"
      >
        <span className="w-2 h-2 bg-[#D4AF37] rounded-full animate-pulse" />
        <span className="text-white uppercase tracking-[0.4em] text-[10px] font-black">Lagos' Premier Catering & Dining</span>
      </motion.div>
      
      <motion.h1 
        initial={{ opacity: 0, y: 30 }} 
        animate={{ opacity: 1, y: 0 }} 
        transition={{ delay: 0.2 }}
        className="text-5xl md:text-7xl lg:text-9xl font-black text-white mb-8 leading-[0.9] tracking-tighter"
      >
        TASTE THE <br />
        <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#D4AF37] via-[#FDB813] to-[#D4AF37] bg-300% animate-gradient-shift">PERFECTION</span>
      </motion.h1>
      
      <motion.p 
        initial={{ opacity: 0 }} 
        animate={{ opacity: 1 }} 
        transition={{ delay: 0.3 }}
        className="text-white/60 max-w-xl mx-auto mb-12 text-lg md:text-xl font-medium"
      >
        Unforgettable catering and restaurant experiences tailored for your most precious moments.
      </motion.p>
      
      <motion.div 
        initial={{ opacity: 0, y: 20 }} 
        animate={{ opacity: 1, y: 0 }} 
        transition={{ delay: 0.4 }}
        className="flex flex-col sm:flex-row items-center justify-center gap-6"
      >
        <a href="#menu" className="w-full sm:w-auto bg-[#D4AF37] text-black px-10 py-5 rounded-2xl font-black uppercase tracking-widest hover:bg-white transition-all transform hover:-translate-y-1 shadow-2xl">
          Order Online
        </a>
        <a href="#services" className="w-full sm:w-auto bg-white/10 backdrop-blur-md text-white border border-white/20 px-10 py-5 rounded-2xl font-black uppercase tracking-widest hover:bg-white/20 transition-all">
          Our Services
        </a>
      </motion.div>
    </div>
  </section>
);

const ServicesSection = () => {
  const services = [
    { icon: Briefcase, title: "Corporate Catering", desc: "Impress your clients and fuel your team with premium lunch boxes and event spreads." },
    { icon: Users, title: "Social Events", desc: "Weddings, birthdays, and anniversaries. We bring the feast to your celebration." },
    { icon: UtensilsCrossed, title: "Private Dining", desc: "A personal chef experience in the comfort of your home or our intimate restaurant." }
  ];

  return (
    <section id="services" className="py-24 px-6 bg-[#0A0A0A]">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {services.map((s, i) => (
            <motion.div 
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="group p-10 bg-white/5 rounded-[2.5rem] border border-white/10 hover:border-[#D4AF37]/40 transition-all"
            >
              <div className="w-16 h-16 bg-[#D4AF37] rounded-2xl flex items-center justify-center text-black mb-8 group-hover:scale-110 transition-transform">
                <s.icon size={32} />
              </div>
              <h3 className="text-2xl font-black text-white mb-4 uppercase tracking-tight">{s.title}</h3>
              <p className="text-white/40 leading-relaxed font-medium">{s.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

const MenuSection = ({ onAddToCart }: { onAddToCart: (item: MenuItem) => void }) => {
  const [activeCategory, setActiveCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");

  const filteredItems = MENU_ITEMS.filter(item => {
    const matchesCategory = activeCategory === "All" || item.category === activeCategory;
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <section id="menu" className="py-24 px-6 bg-[#0D0D0D]">
      <div className="max-w-7xl mx-auto">
        <div className="mb-20 text-center md:text-left">
          <h2 className="text-5xl md:text-7xl font-black text-white mb-8 tracking-tighter uppercase">THE BEE'S LIST</h2>
          <div className="flex flex-col md:flex-row gap-8 items-center justify-between">
            <div className="flex gap-3 overflow-x-auto pb-4 no-scrollbar w-full md:w-auto">
              {CATEGORIES.map(cat => (
                <button 
                  key={cat} 
                  onClick={() => setActiveCategory(cat)}
                  className={`px-8 py-3 rounded-xl whitespace-nowrap text-[10px] font-black uppercase tracking-widest border transition-all duration-300 ${
                    activeCategory === cat ? "bg-[#D4AF37] border-[#D4AF37] text-black" : "bg-white/5 border-white/10 text-white/40 hover:text-white"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
            <div className="relative w-full md:w-80">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30" size={18} />
              <input 
                type="text" 
                placeholder="Search flavors..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-xl py-4 pl-12 pr-4 text-white placeholder:text-white/20 focus:outline-none focus:border-[#D4AF37]/50"
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          <AnimatePresence mode="popLayout">
            {filteredItems.map((item) => (
              <motion.div 
                layout
                key={item.id}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="group relative bg-white/5 border border-white/5 rounded-[2rem] overflow-hidden hover:bg-white/[0.08] transition-all duration-500"
              >
                <div className="relative h-64 overflow-hidden">
                  <img src={item.image} alt={item.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />
                  <div className="absolute bottom-4 left-4">
                    <span className="bg-[#D4AF37] text-black px-4 py-1 rounded-lg text-xs font-black tracking-widest uppercase">
                      ₦{item.price.toLocaleString()}
                    </span>
                  </div>
                </div>
                <div className="p-8">
                  <h3 className="text-2xl font-black text-white mb-2 uppercase tracking-tight group-hover:text-[#D4AF37] transition-colors">{item.name}</h3>
                  <p className="text-white/40 text-sm mb-8 line-clamp-2 leading-relaxed font-medium">{item.description}</p>
                  <motion.button 
                    whileTap={{ scale: 0.95 }}
                    onClick={() => onAddToCart(item)}
                    className="w-full bg-white/5 hover:bg-[#D4AF37] hover:text-black text-white/60 py-4 rounded-xl font-black uppercase tracking-widest text-[10px] border border-white/10 hover:border-[#D4AF37] transition-all"
                  >
                    Customize & Add
                  </motion.button>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
};

const CustomizationModal = ({ item, isOpen, onClose, onConfirm }: any) => {
  const [selected, setSelected] = useState<Extra[]>([]);
  if (!item) return null;

  const toggleExtra = (extra: Extra) => {
    setSelected(prev => 
      prev.find(e => e.name === extra.name) ? prev.filter(e => e.name !== extra.name) : [...prev, extra]
    );
  };

  const total = item.price + selected.reduce((a, b) => a + b.price, 0);

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center p-4">
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} className="absolute inset-0 bg-black/95 backdrop-blur-xl" />
          <motion.div initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9, y: 20 }} className="relative bg-[#121212] w-full max-w-lg rounded-[2.5rem] p-8 md:p-12 border border-white/10 overflow-hidden shadow-4xl">
            <div className="flex justify-between items-start mb-10">
              <div>
                <h2 className="text-3xl font-black text-white uppercase tracking-tighter mb-2">ADD MORE BUZZ</h2>
                <p className="text-white/40 text-sm">Fine-tune your Slim Bees experience.</p>
              </div>
              <button onClick={onClose} className="p-2 text-white/20 hover:text-white transition-colors"><X size={24} /></button>
            </div>
            
            <div className="space-y-4 mb-10 max-h-[40vh] overflow-y-auto pr-2 custom-scrollbar">
              {item.availableExtras?.map((extra: Extra, idx: number) => {
                const isSelected = selected.find(e => e.name === extra.name);
                return (
                  <button 
                    key={idx}
                    onClick={() => toggleExtra(extra)}
                    className={`w-full flex justify-between items-center p-5 rounded-2xl border transition-all ${
                      isSelected ? 'bg-[#D4AF37]/10 border-[#D4AF37]' : 'bg-white/5 border-white/10'
                    }`}
                  >
                    <div className="flex items-center gap-4 text-left">
                      <div className={`w-6 h-6 rounded-lg border-2 flex items-center justify-center ${isSelected ? 'bg-[#D4AF37] border-[#D4AF37]' : 'border-white/20'}`}>
                        {isSelected && <Check size={14} className="text-black" />}
                      </div>
                      <span className={`text-sm font-bold uppercase tracking-widest ${isSelected ? 'text-white' : 'text-white/40'}`}>{extra.name}</span>
                    </div>
                    <span className="text-[#D4AF37] font-black text-xs">+₦{extra.price.toLocaleString()}</span>
                  </button>
                );
              })}
            </div>

            <div className="flex justify-between items-center mb-8">
              <span className="text-white/40 text-[10px] font-black uppercase tracking-[0.3em]">Subtotal</span>
              <span className="text-2xl font-black text-white">₦{total.toLocaleString()}</span>
            </div>
            <button 
              onClick={() => { onConfirm(selected); setSelected([]); onClose(); }}
              className="w-full bg-[#D4AF37] text-black py-5 rounded-xl font-black uppercase tracking-widest shadow-2xl hover:scale-[1.02] transition-all"
            >
              Add to Order
            </button>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

const CartDrawer = ({ isOpen, onClose, items, onUpdateQty, onRemove, onCheckout }: any) => {
  const total = items.reduce((sum: number, item: CartItem) => {
    const extrasTotal = item.selectedExtras.reduce((a, b) => a + b.price, 0);
    return sum + ((item.price + extrasTotal) * item.quantity);
  }, 0);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} className="fixed inset-0 bg-black/90 backdrop-blur-md z-[110]" />
          <motion.div initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ type: 'spring', damping: 30, stiffness: 200 }} className="fixed right-0 top-0 bottom-0 w-full max-w-md bg-[#121212] z-[120] shadow-2xl flex flex-col border-l border-white/10">
            <div className="p-8 border-b border-white/10 flex justify-between items-center bg-[#0A0A0A]">
              <h2 className="text-2xl font-black text-white uppercase tracking-tighter">YOUR FEAST</h2>
              <button onClick={onClose} className="p-2 text-white/40 hover:text-white"><X size={24} /></button>
            </div>
            <div className="flex-1 overflow-y-auto p-8 space-y-6 custom-scrollbar">
              {items.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center opacity-20"><ChefHat size={64} className="mb-4" /><p className="font-black uppercase tracking-widest text-sm text-center">Your basket is empty.<br/>Add some buzz!</p></div>
              ) : (
                items.map((item: CartItem) => (
                  <div key={item.cartId} className="flex gap-4 p-4 bg-white/5 rounded-2xl border border-white/5 group relative">
                    <img src={item.image} className="w-20 h-20 object-cover rounded-xl" alt={item.name} />
                    <div className="flex-1">
                      <div className="flex justify-between items-start mb-1">
                        <h4 className="text-white font-black text-sm uppercase tracking-tight">{item.name}</h4>
                        <button onClick={() => onRemove(item.cartId)} className="text-white/20 hover:text-rose-500 transition-colors"><X size={14} /></button>
                      </div>
                      <div className="text-[9px] text-white/30 uppercase tracking-widest mb-2">
                        {item.selectedExtras.map(e => e.name).join(' • ') || 'No Extras'}
                      </div>
                      <div className="flex justify-between items-center mt-4">
                        <div className="flex items-center bg-black/40 rounded-lg p-1 border border-white/5">
                          <button onClick={() => onUpdateQty(item.cartId, -1)} className="p-1 text-white/40 hover:text-white"><Minus size={12} /></button>
                          <span className="w-8 text-center text-white text-xs font-black">{item.quantity}</span>
                          <button onClick={() => onUpdateQty(item.cartId, 1)} className="p-1 text-white/40 hover:text-white"><Plus size={12} /></button>
                        </div>
                        <span className="text-[#D4AF37] font-black text-sm">₦{((item.price + item.selectedExtras.reduce((a, b) => a + b.price, 0)) * item.quantity).toLocaleString()}</span>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
            {items.length > 0 && (
              <div className="p-8 border-t border-white/10 bg-[#0A0A0A]">
                <div className="flex justify-between items-center mb-8">
                  <span className="text-white/40 uppercase tracking-[0.3em] text-[10px] font-black">Grand Total</span>
                  <span className="text-3xl font-black text-white">₦{total.toLocaleString()}</span>
                </div>
                <button 
                  onClick={onCheckout}
                  className="w-full bg-[#D4AF37] text-black py-5 rounded-xl font-black uppercase tracking-widest shadow-2xl hover:scale-[1.02] transition-all"
                >
                  Confirm Feast
                </button>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

const CheckoutModal = ({ isOpen, onClose, cart, total, onOrderPlaced }: any) => {
  const [formData, setFormData] = useState<UserDetails>({ name: '', phone: '', address: '', notes: '' });
  const [isSuccess, setIsSuccess] = useState(false);
  const orderId = useMemo(() => `SB-${Math.random().toString(36).substr(2, 6).toUpperCase()}`, [isSuccess]);

  const handleWhatsAppOrder = () => {
    const orderItems = cart.map((item: CartItem) => {
      const extrasStr = item.selectedExtras.length > 0 ? ` (Extras: ${item.selectedExtras.map(e => e.name).join(', ')})` : '';
      return `• ${item.name}${extrasStr} x${item.quantity}`;
    }).join('%0A');
    
    const message = `*SLIM BEES CATERING - NEW ORDER*%0A%0A*Customer:* ${formData.name}%0A*Phone:* ${formData.phone}%0A*Address:* ${formData.address}%0A%0A*Items:*%0A${orderItems}%0A%0A*Total:* ₦${total.toLocaleString()}%0A*Order ID:* ${orderId}%0A%0A*Notes:* ${formData.notes || 'N/A'}%0A%0A_Sent via Slim Bees Website_`;
    
    window.open(`https://wa.me/${RESTAURANT_PHONE}?text=${message}`, '_blank');
    setIsSuccess(true);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[130] flex items-center justify-center p-4">
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-black/95 backdrop-blur-xl" onClick={onClose} />
          <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }} className="relative bg-[#121212] w-full max-w-lg rounded-[2.5rem] p-10 border border-white/10 overflow-hidden shadow-4xl">
            {!isSuccess ? (
              <>
                <div className="text-center mb-10">
                  <h2 className="text-3xl font-black text-white uppercase tracking-tighter mb-2">WHERE TO BUZZ?</h2>
                  <p className="text-white/40 text-sm">Your feast is just a WhatsApp message away.</p>
                </div>
                <div className="space-y-4 mb-8">
                  <input placeholder="Full Name" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full bg-white/5 border border-white/10 rounded-xl py-4 px-6 text-white focus:border-[#D4AF37] outline-none transition-all" />
                  <input placeholder="Phone Number" value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} className="w-full bg-white/5 border border-white/10 rounded-xl py-4 px-6 text-white focus:border-[#D4AF37] outline-none transition-all" />
                  <textarea placeholder="Delivery/Event Address" rows={2} value={formData.address} onChange={e => setFormData({...formData, address: e.target.value})} className="w-full bg-white/5 border border-white/10 rounded-xl py-4 px-6 text-white focus:border-[#D4AF37] outline-none transition-all resize-none" />
                  <input placeholder="Special Requests (e.g. Allergies)" value={formData.notes} onChange={e => setFormData({...formData, notes: e.target.value})} className="w-full bg-white/5 border border-white/10 rounded-xl py-4 px-6 text-white focus:border-[#D4AF37] outline-none transition-all" />
                </div>
                <button 
                  onClick={handleWhatsAppOrder} 
                  disabled={!formData.name || !formData.phone || !formData.address}
                  className="w-full bg-[#25D366] text-white py-5 rounded-xl font-black uppercase tracking-widest flex items-center justify-center gap-3 hover:brightness-110 transition-all disabled:opacity-20"
                >
                  <MessageCircle size={20} /> Order on WhatsApp
                </button>
              </>
            ) : (
              <div className="text-center py-10">
                <div className="w-20 h-20 bg-[#D4AF37] rounded-full flex items-center justify-center mx-auto mb-8 shadow-2xl"><Check className="text-black" size={40} /></div>
                <h2 className="text-3xl font-black text-white uppercase tracking-tighter mb-4">FEAST CONFIRMED</h2>
                <p className="text-white/40 text-sm mb-10 leading-relaxed">Our team has been notified. Redirecting you to WhatsApp for final confirmation.</p>
                <button onClick={() => { onOrderPlaced(orderId); onClose(); }} className="w-full bg-white/5 text-white py-5 rounded-xl font-black uppercase tracking-widest border border-white/10 hover:bg-white/10 transition-all">Track Order Status</button>
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

const AIAssistant = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [prompt, setPrompt] = useState("");
  const [response, setResponse] = useState("");
  const [loading, setLoading] = useState(false);

  const handleAsk = async () => {
    if (!prompt.trim()) return;
    setLoading(true);
    setResponse("");
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const menuContext = MENU_ITEMS.map(i => `${i.name}: ${i.description} (₦${i.price})`).join('\n');
      const res = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `You are the "Bee-Concierge" for Slim Bees Catering & Restaurant, a premium Lagos brand. A guest asks: "${prompt}". Our menu includes:\n${menuContext}\nProvide a helpful, energetic, and professional recommendation (max 60 words). Suggest catering packages if they mention a crowd.`,
        config: { temperature: 0.7 }
      });
      setResponse(res.text || "I recommend the Golden Jollof Platter—it's the heart of our kitchen!");
    } catch (e) { 
      setResponse("My apologies, I'm currently busy in the kitchen! Try our signature wings in the meantime."); 
    } finally { 
      setLoading(false); 
    }
  };

  return (
    <>
      <button 
        onClick={() => setIsOpen(true)} 
        className="fixed bottom-6 left-6 z-[90] bg-[#D4AF37] text-black p-4 rounded-full shadow-2xl hover:scale-110 transition-transform group"
      >
        <Sparkles size={28} />
      </button>
      <AnimatePresence>
        {isOpen && (
          <motion.div 
            initial={{ opacity: 0, y: 20, scale: 0.95 }} 
            animate={{ opacity: 1, y: 0, scale: 1 }} 
            exit={{ opacity: 0, y: 20, scale: 0.95 }} 
            className="fixed bottom-24 left-6 z-[100] w-[350px] bg-[#121212] border border-white/10 rounded-[2rem] p-6 shadow-4xl flex flex-col"
          >
            <div className="flex justify-between items-center mb-6">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-[#D4AF37] rounded-lg flex items-center justify-center text-black"><ChefHat size={16} /></div>
                <h3 className="text-white font-black text-sm uppercase tracking-tighter">BEE CONCIERGE</h3>
              </div>
              <button onClick={() => setIsOpen(false)} className="text-white/20 hover:text-white"><X size={20} /></button>
            </div>
            <div className="space-y-4 mb-6">
              <p className="text-[10px] text-white/40 uppercase tracking-widest font-black">"What are we cooking up today?"</p>
              <div className="relative">
                <textarea 
                  value={prompt} 
                  onChange={e => setPrompt(e.target.value)}
                  placeholder="Ask for recommendations..." 
                  className="w-full bg-white/5 border border-white/10 rounded-xl p-4 text-xs text-white focus:border-[#D4AF37] outline-none transition-all resize-none" 
                  rows={2} 
                />
                <button 
                  onClick={handleAsk}
                  disabled={loading}
                  className="absolute right-2 bottom-2 bg-[#D4AF37] p-2 rounded-lg text-black hover:scale-105 transition-all"
                >
                  {loading ? <div className="animate-spin h-3 w-3 border-2 border-black border-t-transparent rounded-full" /> : <ChevronRight size={16} />}
                </button>
              </div>
            </div>
            {response && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="p-4 bg-white/5 rounded-xl border-l-4 border-[#D4AF37]">
                <p className="text-xs text-white/80 leading-relaxed italic">{response}</p>
              </motion.div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

const Footer = () => (
  <footer id="contact" className="bg-[#0A0A0A] pt-24 pb-12 px-6 border-t border-white/5">
    <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-16 mb-20">
      <div className="col-span-1 md:col-span-1">
        <div className="flex items-center gap-2 mb-8">
          <div className="w-10 h-10 bg-[#D4AF37] rounded-xl flex items-center justify-center text-black"><ChefHat size={20} /></div>
          <h2 className="text-xl font-black text-white uppercase">SLIM BEES</h2>
        </div>
        <p className="text-white/30 text-sm leading-relaxed font-medium mb-8">Elevating the Nigerian culinary landscape with premium catering services and a restaurant experience that hums with flavor.</p>
        <div className="flex gap-4">
          <a href="#" className="w-12 h-12 rounded-xl bg-white/5 flex items-center justify-center text-white/40 hover:text-[#D4AF37] transition-all"><Instagram size={20} /></a>
          <a href="#" className="w-12 h-12 rounded-xl bg-white/5 flex items-center justify-center text-white/40 hover:text-[#D4AF37] transition-all"><MessageCircle size={20} /></a>
        </div>
      </div>
      
      <div>
        <h4 className="text-white text-xs font-black uppercase tracking-[0.3em] mb-8">Quick Buzz</h4>
        <ul className="space-y-4 text-white/40 text-xs font-bold uppercase tracking-widest">
          <li><a href="#menu" className="hover:text-[#D4AF37] transition-colors">Order Now</a></li>
          <li><a href="#services" className="hover:text-[#D4AF37] transition-colors">Catering</a></li>
          <li><a href="#about" className="hover:text-[#D4AF37] transition-colors">Our Story</a></li>
          <li><a href="#contact" className="hover:text-[#D4AF37] transition-colors">Concierge</a></li>
        </ul>
      </div>

      <div>
        <h4 className="text-white text-xs font-black uppercase tracking-[0.3em] mb-8">The Hive</h4>
        <ul className="space-y-6 text-white/40 text-sm">
          <li className="flex gap-4">
            <MapPin className="text-[#D4AF37] shrink-0" size={20} />
            <address className="not-italic leading-relaxed">Plot 12, Admiralty Way,<br/>Lekki Phase 1, Lagos</address>
          </li>
          <li className="flex gap-4">
            <Clock className="text-[#D4AF37] shrink-0" size={20} />
            <span>Daily: 9:00 AM - 10:00 PM</span>
          </li>
        </ul>
      </div>

      <div>
        <h4 className="text-white text-xs font-black uppercase tracking-[0.3em] mb-8">Newsletter</h4>
        <p className="text-white/30 text-xs font-medium mb-6">Get weekly taste alerts and discounts.</p>
        <form className="flex gap-2" onSubmit={e => e.preventDefault()}>
          <input type="email" placeholder="Email Address" className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-xs text-white focus:border-[#D4AF37] outline-none" />
          <button className="bg-[#D4AF37] text-black px-4 rounded-xl font-black text-[10px] uppercase tracking-widest">Join</button>
        </form>
      </div>
    </div>
    
    <div className="max-w-7xl mx-auto pt-12 border-t border-white/5 text-center">
      <p className="text-white/10 text-[10px] font-black uppercase tracking-[0.5em]">&copy; 2024 SLIM BEES CATERING & RESTAURANT. DESIGNED WITH PRECISION.</p>
    </div>
  </footer>
);

// --- App Container ---

export default function App() {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [activeTrackingOrderId, setActiveTrackingOrderId] = useState<string | null>(null);
  const [customizingItem, setCustomizingItem] = useState<MenuItem | null>(null);

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const total = cart.reduce((sum, item) => {
    const extrasTotal = item.selectedExtras.reduce((a, b) => a + b.price, 0);
    return sum + ((item.price + extrasTotal) * item.quantity);
  }, 0);

  const confirmAddToCart = (item: MenuItem, extras: Extra[]) => {
    setCart(prev => {
      const cartId = `${item.id}-${extras.map(e => e.name).sort().join(',')}`;
      const existing = prev.find(i => i.cartId === cartId);
      if (existing) return prev.map(i => i.cartId === cartId ? { ...i, quantity: i.quantity + 1 } : i);
      return [...prev, { ...item, cartId, quantity: 1, selectedExtras: extras }];
    });
    setIsCartOpen(true);
  };

  const updateQty = (id: string, delta: number) => {
    setCart(prev => prev.map(item => item.cartId === id ? { ...item, quantity: Math.max(1, item.quantity + delta) } : item));
  };

  const removeItem = (id: string) => {
    setCart(prev => prev.filter(item => item.cartId !== id));
  };

  return (
    <div className="bg-[#0D0D0D] text-white selection:bg-[#D4AF37] selection:text-black min-h-screen">
      <Navbar cartCount={cartCount} onOpenCart={() => setIsCartOpen(true)} onGoHome={() => setActiveTrackingOrderId(null)} />
      
      <main className="pt-0">
        <Hero />
        <ServicesSection />
        <MenuSection onAddToCart={setCustomizingItem} />
        
        {/* Why Slim Bees Section */}
        <section id="about" className="py-24 px-6 bg-[#0A0A0A]">
          <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-20 items-center">
            <div className="relative group">
              <div className="absolute -inset-4 border-4 border-[#D4AF37]/20 rounded-[3rem] translate-x-4 translate-y-4 group-hover:translate-x-0 group-hover:translate-y-0 transition-transform duration-700" />
              <img src="https://images.unsplash.com/photo-1551218808-94e220e084d2?auto=format&fit=crop&q=80&w=1000" className="relative rounded-[3rem] shadow-2xl z-10" alt="Kitchen Action" />
              <div className="absolute top-10 right-10 z-20 bg-[#D4AF37] p-8 rounded-[2rem] text-black shadow-2xl rotate-3 group-hover:rotate-0 transition-transform">
                <p className="text-4xl font-black mb-1 leading-none uppercase tracking-tighter">10k+</p>
                <p className="text-[10px] font-black uppercase tracking-[0.2em]">Events Served</p>
              </div>
            </div>
            
            <div className="space-y-10">
              <div className="inline-flex items-center gap-2 text-[#D4AF37] font-black uppercase tracking-[0.5em] text-[10px]">
                <span className="w-12 h-[2px] bg-[#D4AF37]" />
                OUR STORY
              </div>
              <h2 className="text-5xl md:text-7xl font-black text-white leading-[0.9] tracking-tighter uppercase">WE BRING THE <br/> BUZZ TO THE TABLE.</h2>
              <p className="text-white/50 text-xl font-medium leading-relaxed">Starting as a boutique kitchen in Lagos, Slim Bees has evolved into a powerhouse of flavor. We specialize in infusing traditional recipes with modern elegance.</p>
              
              <div className="grid grid-cols-2 gap-8 pt-8">
                <div className="p-6 bg-white/5 rounded-3xl border border-white/10">
                  <Star className="text-[#D4AF37] mb-4" size={24} />
                  <h4 className="text-white font-black uppercase tracking-tight text-lg mb-1">Premium Grade</h4>
                  <p className="text-white/30 text-[10px] font-black uppercase">Only the best ingredients</p>
                </div>
                <div className="p-6 bg-white/5 rounded-3xl border border-white/10">
                  <Clock className="text-[#D4AF37] mb-4" size={24} />
                  <h4 className="text-white font-black uppercase tracking-tight text-lg mb-1">Always Fresh</h4>
                  <p className="text-white/30 text-[10px] font-black uppercase">Cooked per order</p>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
      <FloatingWhatsApp />
      <AIAssistant />
      
      <CustomizationModal 
        isOpen={!!customizingItem} 
        item={customizingItem} 
        onClose={() => setCustomizingItem(null)} 
        onConfirm={(extras: Extra[]) => confirmAddToCart(customizingItem, extras)} 
      />
      
      <CartDrawer 
        isOpen={isCartOpen} 
        onClose={() => setIsCartOpen(false)} 
        items={cart} 
        onUpdateQty={updateQty} 
        onRemove={removeItem} 
        onCheckout={() => { setIsCartOpen(false); setIsCheckoutOpen(true); }} 
      />
      
      <CheckoutModal 
        isOpen={isCheckoutOpen} 
        cart={cart} 
        total={total} 
        onClose={() => setIsCheckoutOpen(false)} 
        onOrderPlaced={setActiveTrackingOrderId} 
      />

      {/* Global CSS for Animations and Custom Scrollbars */}
      <style>{`
        @keyframes gradient-shift {
          0% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }
        .animate-gradient-shift {
          background-size: 300% 300%;
          animation: gradient-shift 4s ease-infinite;
        }
        @keyframes slow-zoom {
          0% { transform: scale(1); }
          100% { transform: scale(1.1); }
        }
        .animate-slow-zoom {
          animation: slow-zoom 20s linear infinite alternate;
        }
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #D4AF37; border-radius: 10px; }
        .no-scrollbar::-webkit-scrollbar { display: none; }
        html { scroll-behavior: smooth; }
      `}</style>
    </div>
  );
}

const root = createRoot(document.getElementById('root')!);
root.render(<App />);
