import React, { useState, useEffect, useRef, createContext, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import {
    motion, useInView, useScroll,
    useTransform, AnimatePresence
} from 'framer-motion';
import {
    Zap, Shield, Globe, ArrowRight, Star, Send,
    Clock, Users, CheckCircle, Menu, X, Sparkles,
    TrendingUp, Lock, CreditCard, Smartphone, BarChart3,
    Twitter, Github, Linkedin, Play, ChevronRight,
    Award, Wallet, MessageCircle, DollarSign, Building2,
    Upload, Download, User as UserIcon, Settings, LogOut,
    LayoutDashboard, FileText, Banknote, PlusCircle,
    Sun, Moon
} from 'lucide-react';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Separator } from '@/components/ui/separator';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
    Accordion, AccordionContent,
    AccordionItem, AccordionTrigger,
} from '@/components/ui/accordion';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { API_ENDPOINTS } from '@/config/api';

// ═════════════════════════════════════════════════════════════════════════════
//  THEME CONTEXT
// ═════════════════════════════════════════════════════════════════════════════

const ThemeContext = createContext({ theme: 'dark', toggleTheme: () => { } });
const useTheme = () => useContext(ThemeContext);

const ThemeProvider = ({ children }) => {
    const [theme, setTheme] = useState(() => {
        if (typeof window === 'undefined') return 'dark';
        return localStorage.getItem('vaultsend-theme') || 'dark';
    });

    useEffect(() => {
        localStorage.setItem('vaultsend-theme', theme);
        document.documentElement.classList.toggle('dark', theme === 'dark');
    }, [theme]);

    const toggleTheme = () => setTheme(t => (t === 'dark' ? 'light' : 'dark'));

    return (
        <ThemeContext.Provider value={{ theme, toggleTheme }}>
            {children}
        </ThemeContext.Provider>
    );
};

const tk = (theme) => ({
    // Background
    bgBase: theme === 'dark' ? 'bg-gradient-to-br from-gray-900 to-gray-800' : 'bg-gradient-to-br from-gray-50 to-gray-100',
    bgRaised: theme === 'dark' ? 'bg-gray-800' : 'bg-white',
    bgRaisedHover: theme === 'dark' ? 'hover:bg-gray-700/70' : 'hover:bg-gray-50',
    bgSubtle: theme === 'dark' ? 'bg-gray-900/40' : 'bg-gray-50/60',
    bgSurface: theme === 'dark' ? 'bg-gray-800' : 'bg-white',
    bgInput: theme === 'dark' ? 'bg-gray-700/50' : 'bg-gray-100',

    // Text
    text: theme === 'dark' ? 'text-white' : 'text-gray-900',
    textMuted: theme === 'dark' ? 'text-gray-300' : 'text-gray-600',
    textSubtle: theme === 'dark' ? 'text-gray-400' : 'text-gray-500',
    textFaint: theme === 'dark' ? 'text-gray-500' : 'text-gray-400',

    // Borders
    border: theme === 'dark' ? 'border-gray-700' : 'border-gray-200',
    borderHover: theme === 'dark' ? 'hover:border-orange-500/50' : 'hover:border-orange-400',
    borderStrong: theme === 'dark' ? 'border-gray-600' : 'border-gray-300',
    divider: theme === 'dark' ? 'bg-gray-700' : 'bg-gray-200',

    // Nav background (scrolled)
    navScrolled: theme === 'dark' ? 'rgba(17,24,39,0.95)' : 'rgba(249,250,251,0.92)',
    navTop: theme === 'dark' ? 'rgba(17,24,39,0)' : 'rgba(249,250,251,0)',
});

//  ANIMATION VARIANTS

const fadeUp = {
    hidden: { opacity: 0, y: 40 },
    show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: 'easeOut' } },
};
const scaleIn = {
    hidden: { opacity: 0, scale: 0.88 },
    show: { opacity: 1, scale: 1, transition: { duration: 0.55 } },
};
const stagger = (d = 0.1) => ({
    hidden: {},
    show: { transition: { staggerChildren: d } },
});

//  THEME TOGGLE BUTTON

const ThemeToggle = ({ className = '' }) => {
    const { theme, toggleTheme } = useTheme();
    const t = tk(theme);
    return (
        <button
            onClick={toggleTheme}
            aria-label="Toggle theme"
            className={`relative w-9 h-9 rounded-xl ${t.bgRaised} border ${t.borderStrong}
                        ${t.bgRaisedHover} flex items-center justify-center
                        transition-all duration-300 overflow-hidden group ${className}`}
        >
            <AnimatePresence mode="wait" initial={false}>
                {theme === 'dark' ? (
                    <motion.div
                        key="moon"
                        initial={{ y: -20, opacity: 0, rotate: -90 }}
                        animate={{ y: 0, opacity: 1, rotate: 0 }}
                        exit={{ y: 20, opacity: 0, rotate: 90 }}
                        transition={{ duration: 0.25 }}
                    >
                        <Moon className="w-4 h-4 text-orange-300" />
                    </motion.div>
                ) : (
                    <motion.div
                        key="sun"
                        initial={{ y: -20, opacity: 0, rotate: -90 }}
                        animate={{ y: 0, opacity: 1, rotate: 0 }}
                        exit={{ y: 20, opacity: 0, rotate: 90 }}
                        transition={{ duration: 0.25 }}
                    >
                        <Sun className="w-4 h-4 text-orange-500" />
                    </motion.div>
                )}
            </AnimatePresence>
        </button>
    );
};

//  TYPEWRITER CYCLE

const CYCLE_WORDS = ['Securest', 'Fastest', 'Smartest', 'Easiest'];

const TypewriterCycle = () => {
    const [wordIndex, setWordIndex] = useState(0);
    const [displayed, setDisplayed] = useState('');
    const [isDeleting, setIsDeleting] = useState(false);
    const [showCursor, setShowCursor] = useState(true);

    useEffect(() => {
        const id = setInterval(() => setShowCursor(c => !c), 500);
        return () => clearInterval(id);
    }, []);

    useEffect(() => {
        const current = CYCLE_WORDS[wordIndex];
        if (!isDeleting && displayed === current) {
            const pause = setTimeout(() => setIsDeleting(true), 1600);
            return () => clearTimeout(pause);
        }
        if (isDeleting && displayed === '') {
            setIsDeleting(false);
            setWordIndex(i => (i + 1) % CYCLE_WORDS.length);
            return;
        }
        const speed = isDeleting ? 60 : 100;
        const id = setTimeout(() => {
            setDisplayed(prev =>
                isDeleting ? prev.slice(0, -1) : current.slice(0, prev.length + 1)
            );
        }, speed);
        return () => clearTimeout(id);
    }, [displayed, isDeleting, wordIndex]);

    return (
        <span className="relative inline-flex items-baseline">
            <span className="bg-gradient-to-r from-orange-500 via-orange-600 to-amber-500
                             bg-clip-text text-transparent min-w-[2ch]">
                {displayed}
            </span>
            <span
                className={`ml-[2px] inline-block w-[3px] rounded-full self-stretch mb-1
                            bg-gradient-to-b from-orange-500 to-amber-500
                            transition-opacity duration-100
                            ${showCursor ? 'opacity-100' : 'opacity-0'}`}
                aria-hidden="true"
            />
            <motion.span
                key={wordIndex}
                initial={{ scaleX: 0, opacity: 0 }}
                animate={{ scaleX: 1, opacity: 1 }}
                transition={{ duration: 0.35, ease: 'easeOut' }}
                className="absolute bottom-0 left-0 right-0 h-[3px] rounded-full origin-left
                           bg-gradient-to-r from-orange-500 via-orange-600 to-amber-500"
            />
        </span>
    );
};

//  ANIMATED COUNTER

const AnimatedCounter = ({ target, suffix = '', prefix = '' }) => {
    const [count, setCount] = useState(0);
    const ref = useRef(null);
    const inView = useInView(ref, { once: true });

    useEffect(() => {
        if (!inView) return;
        let n = 0;
        const step = target / (2000 / 16);
        const id = setInterval(() => {
            n += step;
            if (n >= target) { setCount(target); clearInterval(id); }
            else setCount(Math.floor(n));
        }, 16);
        return () => clearInterval(id);
    }, [inView, target]);

    return <span ref={ref}>{prefix}{count.toLocaleString()}{suffix}</span>;
};

//  FLOATING CARD

const FloatingCard = ({ className = '', delay = 0, children }) => {
    const { theme } = useTheme();
    return (
        <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay }}
            className={`absolute backdrop-blur-xl rounded-2xl p-3 sm:p-4 shadow-2xl z-10
                ${theme === 'dark'
                    ? 'bg-gray-800/90 border border-gray-700'
                    : 'bg-white/90 border border-gray-200 shadow-orange-200/30'}
                ${className}`}
        >
            {children}
        </motion.div>
    );
};

//  SCROLL-TRIGGERED SECTION WRAPPER

const Section = ({ children, className = '', id = '' }) => {
    const ref = useRef(null);
    const inView = useInView(ref, { once: true, amount: 0.12 });
    return (
        <section id={id} ref={ref} className={className}>
            <motion.div
                variants={stagger(0.1)}
                initial="hidden"
                animate={inView ? 'show' : 'hidden'}
            >
                {children}
            </motion.div>
        </section>
    );
};

//  HOW IT WORKS — Detailed MVP Flow

const MVP_STEPS = [
    {
        step: '01', icon: <Users className="w-5 h-5 sm:w-6 sm:h-6" />, title: 'Create Your Account',
        color: 'orange', tag: 'Takes 2 minutes', tagIcon: <Clock className="w-3 h-3" />,
        desc: "Sign up with just your email. Verify your identity once and you're ready to start uploading and selling files globally.",
        points: [
            'Email + password signup — no credit card needed',
            'One-time KYC verification for payouts',
            'Instant dashboard access after signup',
            'Set your payout method — UPI, bank, or PayPal',
        ],
    },
    {
        step: '02', icon: <Upload className="w-5 h-5 sm:w-6 sm:h-6" />, title: 'Upload File & Set Details',
        color: 'amber', tag: 'Any file up to 5GB', tagIcon: <Shield className="w-3 h-3" />,
        desc: "Upload any file, set your asking price, and enter the receiver's email. VaultSend encrypts the file and generates a unique, locked payment link.",
        points: [
            'Drag & drop any file — PDF, ZIP, video, PSD, audio, code',
            'Set price in INR, USD, EUR or any currency',
            "Enter receiver's email — they'll get a payment request",
            'Optional: set download limit, expiry date, or one-time access',
            'File is AES-256 encrypted and locked until payment clears',
        ],
    },
    {
        step: '03', icon: <CreditCard className="w-5 h-5 sm:w-6 sm:h-6" />, title: 'Receiver Pays & File Unlocks',
        color: 'yellow', tag: 'Instant auto-delivery', tagIcon: <Zap className="w-3 h-3" />,
        desc: 'The receiver gets an email with a secure payment page. Once they complete the payment, the file is automatically unlocked and available for download — no waiting, no manual approval.',
        points: [
            'Receiver gets a branded payment email with file preview',
            'Pay via credit/debit card, UPI, net banking, or crypto',
            'Payment processed via Stripe / Razorpay — PCI-DSS compliant',
            'File download link unlocks the instant payment is confirmed',
            'Seller gets notified immediately with sale details',
        ],
    },
    {
        step: '04', icon: <CheckCircle className="w-5 h-5 sm:w-6 sm:h-6" />, title: 'Get File + Valid Receipt',
        color: 'green', tag: 'Automated & instant', tagIcon: <Award className="w-3 h-3" />,
        desc: 'Payment is confirmed → the receiver instantly gets the download link and a valid GST/tax receipt on email. The seller sees earnings in their dashboard and gets paid on the next payout cycle.',
        points: [
            'Receiver gets download link active immediately after payment',
            'Auto-generated invoice / receipt with transaction ID emailed',
            'Receipt includes file name, amount, date, buyer & seller details',
            "Seller's dashboard updates in real time with the new sale",
            'Earnings settled weekly to bank / UPI — or instant payout on request',
        ],
    },
];

const COLOR = {
    orange: { ring: 'border-orange-500/50 group-hover:border-orange-400/80', icon: 'from-orange-600/25 to-amber-600/25', glow: 'bg-orange-500/20', dot: 'bg-orange-500', line: 'from-orange-500 to-amber-500', tag: 'bg-orange-500/10 text-orange-600 dark:text-orange-300 border-orange-500/25', number: 'from-orange-500 to-amber-600' },
    amber: { ring: 'border-amber-500/50 group-hover:border-amber-400/80', icon: 'from-amber-600/25 to-orange-600/25', glow: 'bg-amber-500/20', dot: 'bg-amber-500', line: 'from-amber-500 to-yellow-500', tag: 'bg-amber-500/10 text-amber-600 dark:text-amber-300 border-amber-500/25', number: 'from-amber-500 to-orange-600' },
    yellow: { ring: 'border-yellow-500/50 group-hover:border-yellow-400/80', icon: 'from-yellow-600/25 to-orange-600/25', glow: 'bg-yellow-500/20', dot: 'bg-yellow-500', line: 'from-yellow-500 to-green-500', tag: 'bg-yellow-500/10 text-yellow-700 dark:text-yellow-300 border-yellow-500/25', number: 'from-yellow-500 to-orange-600' },
    green: { ring: 'border-green-500/50 group-hover:border-green-400/80', icon: 'from-green-600/25 to-yellow-600/25', glow: 'bg-green-500/20', dot: 'bg-green-500', line: 'from-green-500 to-orange-500', tag: 'bg-green-500/10 text-green-700 dark:text-green-300 border-green-500/25', number: 'from-green-500 to-orange-600' },
};

// Theme-aware mockups for each step
const StepMockup = ({ stepNum }) => {
    const { theme } = useTheme();
    const t = tk(theme);

    const mockupBase = `${theme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'} border rounded-xl p-4 sm:p-5 space-y-3`;
    const fieldBase = `${theme === 'dark' ? 'bg-gray-700/50 border-gray-600 text-gray-200' : 'bg-gray-50 border-gray-200 text-gray-700'} border rounded-lg px-3 py-2 text-xs`;
    const labelCls = `text-[10px] ${t.textSubtle} mb-1 uppercase tracking-wide`;
// How to Use it ...
    if (stepNum === '01') {
        return (
            <div className={mockupBase}>
                <div className="flex items-center gap-2 mb-4">
                    {[{ n: '1', label: 'Verify Email', active: true }, { n: '2', label: 'Set Password', active: false }].map((s, i, arr) => (
                        <React.Fragment key={s.n}>
                            <div className="flex items-center gap-1.5">
                                <div className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold border
                                    ${s.active ? 'bg-orange-500/20 border-orange-500/50 text-orange-600 dark:text-orange-300'
                                        : `${t.bgInput} ${t.borderStrong} ${t.textFaint}`}`}>
                                    {s.n}
                                </div>
                                <span className={`text-[10px] font-medium ${s.active ? t.text : t.textFaint}`}>{s.label}</span>
                            </div>
                            {i < arr.length - 1 && <div className={`flex-1 h-px ${t.divider} rounded-full`} />}
                        </React.Fragment>
                    ))}
                </div>
                <div>
                    <p className={labelCls}>Username</p>
                    <div className={`flex items-center gap-2 ${fieldBase}`}>
                        <span className="flex-1 truncate">rahul_design</span>
                        <span className="inline-flex items-center gap-1 text-[9px] font-medium bg-green-500/15 text-green-600 dark:text-green-400 border border-green-500/25 rounded-full px-2 py-0.5 flex-shrink-0">
                            <svg className="w-2.5 h-2.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>
                            Available
                        </span>
                    </div>
                </div>
                <div>
                    <p className={labelCls}>Mobile Number</p>
                    <div className={`flex items-center gap-2 ${fieldBase}`}>
                        <span>🇮🇳</span>
                        <span className={`text-[10px] ${t.textSubtle} border-r ${t.borderStrong} pr-2`}>+91</span>
                        <span className="flex-1 truncate">98765 43210</span>
                    </div>
                </div>
                <div>
                    <p className={labelCls}>Email Address</p>
                    <div className={`${fieldBase} truncate`}>rahul@example.com</div>
                </div>
                <div className="w-full bg-gradient-to-r from-orange-600 to-amber-600 rounded-lg py-2 text-center text-xs text-white font-semibold flex items-center justify-center gap-1.5">
                    <Send className="w-3 h-3" /> Send Verification Code
                </div>
                <div className={`${theme === 'dark' ? 'bg-orange-500/5 border-orange-500/20' : 'bg-orange-50 border-orange-200'} border rounded-xl p-3 space-y-2.5 mt-1`}>
                    <p className={`text-[10px] ${t.textMuted}`}>6-digit code sent to <span className="text-orange-600 dark:text-orange-300 font-medium">rahul@example.com</span></p>
                    <div className={`${fieldBase} flex items-center justify-between`}>
                        <span className={`${t.text} font-mono tracking-[0.3em]`}>4  8  2  1  9  3</span>
                        <CheckCircle className="w-3.5 h-3.5 text-green-500" />
                    </div>
                    <div className="w-full bg-gradient-to-r from-amber-600 to-orange-600 rounded-lg py-1.5 text-center text-[11px] text-white font-semibold flex items-center justify-center gap-1.5">
                        <Shield className="w-3 h-3" /> Verify Email
                    </div>
                </div>
            </div>
        );
    }

    if (stepNum === '02') {
        return (
            <div className={mockupBase}>
                <p className={`text-xs ${t.textSubtle} uppercase tracking-wide mb-3`}>Upload File</p>
                <div className={`border-2 border-dashed ${theme === 'dark' ? 'border-amber-500/40 bg-amber-500/5' : 'border-amber-300 bg-amber-50'} rounded-xl p-4 flex flex-col items-center gap-2`}>
                    <Upload className="w-6 h-6 text-amber-500" />
                    <p className={`text-xs ${t.textMuted}`}>ui_kit_v2.fig</p>
                    <div className={`w-full ${t.bgInput} rounded-full h-1.5 overflow-hidden`}>
                        <motion.div initial={{ width: '0%' }} animate={{ width: '100%' }}
                            transition={{ duration: 2, repeat: Infinity, repeatDelay: 1 }}
                            className="h-full bg-gradient-to-r from-amber-500 to-orange-500 rounded-full" />
                    </div>
                    <p className="text-[10px] text-amber-500">Encrypting & uploading...</p>
                </div>
                <div className="grid grid-cols-2 gap-2">
                    <div>
                        <p className={labelCls}>Price</p>
                        <div className={`${fieldBase} text-green-600 dark:text-green-400 font-semibold`}>$49.00 USD</div>
                    </div>
                    <div>
                        <p className={labelCls}>Access</p>
                        <div className={`${fieldBase} text-amber-600 dark:text-yellow-400 font-semibold`}>1× Download</div>
                    </div>
                </div>
                <div>
                    <p className={labelCls}>Receiver Email</p>
                    <div className={`${fieldBase} truncate`}>sophie@example.com</div>
                </div>
                <div className="w-full bg-gradient-to-r from-amber-600 to-orange-600 rounded-lg py-2 text-center text-xs text-white font-semibold">
                    Generate Payment Link →
                </div>
            </div>
        );
    }

    if (stepNum === '03') {
        return (
            <div className={mockupBase}>
                <p className={`text-xs ${t.textSubtle} uppercase tracking-wide`}>Payment Request</p>
                <div className={`flex items-center gap-3 ${t.bgInput} rounded-xl p-3 border ${t.border}`}>
                    <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-yellow-600/30 to-orange-600/30 border border-yellow-500/30 flex items-center justify-center flex-shrink-0">
                        <Lock className="w-4 h-4 text-yellow-600 dark:text-yellow-400" />
                    </div>
                    <div className="flex-1 min-w-0">
                        <p className={`text-xs ${t.text} font-medium truncate`}>ui_kit_v2.fig</p>
                        <p className={`text-[10px] ${t.textSubtle} truncate`}>Locked · 1× download · Expires in 48h</p>
                    </div>
                    <p className="text-sm font-bold text-green-600 dark:text-green-400 flex-shrink-0">$49</p>
                </div>
                <div className="space-y-1.5">
                    <p className={labelCls}>Pay with</p>
                    <div className="grid grid-cols-3 gap-1.5">
                        {['💳 Card', 'UPI', 'Crypto'].map((m, i) => (
                            <div key={m} className={`text-center text-[10px] py-1.5 rounded-lg border
                                ${i === 0 ? 'bg-yellow-500/15 border-yellow-500/40 text-yellow-700 dark:text-yellow-300'
                                    : `${t.bgInput} ${t.borderStrong} ${t.textSubtle}`}`}>
                                {m}
                            </div>
                        ))}
                    </div>
                    <div className={fieldBase}>4242  4242  4242  4242</div>
                </div>
                <div className="w-full bg-gradient-to-r from-yellow-600 to-orange-600 rounded-lg py-2 text-center text-xs text-white font-semibold">
                    Pay $49.00 & Unlock File →
                </div>
            </div>
        );
    }

    if (stepNum === '04') {
        return (
            <div className={mockupBase}>
                <div className="flex items-center gap-2 bg-green-500/10 border border-green-500/25 rounded-xl px-3 py-2.5">
                    <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0" />
                    <p className="text-xs text-green-700 dark:text-green-300 font-medium">Payment confirmed! Your file is ready.</p>
                </div>
                <div className="w-full bg-gradient-to-r from-green-600 to-orange-600 rounded-lg py-2.5 text-center text-xs text-white font-semibold flex items-center justify-center gap-2">
                    <Download className="w-3.5 h-3.5" /> Download ui_kit_v2.fig
                </div>
                <div className={`${theme === 'dark' ? 'bg-gray-700/40 border-gray-600' : 'bg-gray-50 border-gray-200'} border rounded-xl p-3 space-y-2`}>
                    <div className="flex items-center justify-between mb-2">
                        <p className={labelCls}>Receipt / Invoice</p>
                        <span className="text-[9px] bg-green-500/15 text-green-600 dark:text-green-400 border border-green-500/25 rounded-full px-2 py-0.5">Valid</span>
                    </div>
                    {[
                        ['Transaction ID', '#VSN-20260223-4821'],
                        ['File', 'ui_kit_v2.fig'],
                        ['Amount Paid', '$49.00 USD'],
                        ['Buyer', 'sophie@example.com'],
                        ['Seller', 'rahul@example.com'],
                        ['Date', '23 Feb 2026 · 10:42 AM'],
                    ].map(([k, v]) => (
                        <div key={k} className="flex items-center justify-between gap-2">
                            <span className={`text-[10px] ${t.textFaint} flex-shrink-0`}>{k}</span>
                            <span className={`text-[10px] ${t.textMuted} font-medium truncate`}>{v}</span>
                        </div>
                    ))}
                </div>
            </div>
        );
    }
    return null;
};

const HowItWorksDetailed = () => {
    const { theme } = useTheme();
    const t = tk(theme);
    const ref = useRef(null);
    const inView = useInView(ref, { once: true, amount: 0.08 });

    return (
        <div ref={ref} className="space-y-0">
            {MVP_STEPS.map((s, i) => {
                const c = COLOR[s.color];
                const isEven = i % 2 === 0;
                const isLast = i === MVP_STEPS.length - 1;
                const stepDelay = i * 0.3;
                return (
                    <div key={i} className="relative">
                        {!isLast && (
                            <div className={`absolute left-[23px] sm:left-[27px] top-[80px] sm:top-[88px] w-[2px] h-[calc(100%-60px)]
                                            rounded-full ${theme === 'dark' ? 'bg-gray-700' : 'bg-gray-200'} overflow-hidden z-0 hidden md:block`}>
                                <motion.div
                                    initial={{ scaleY: 0 }} animate={inView ? { scaleY: 1 } : {}}
                                    transition={{ duration: 0.7, delay: stepDelay + 0.45, ease: 'easeInOut' }}
                                    className={`absolute inset-0 origin-top rounded-full bg-gradient-to-b ${c.line}`}
                                />
                                <motion.div
                                    initial={{ top: '0%', opacity: 0 }} animate={inView ? { top: '100%', opacity: [0, 1, 1, 0] } : {}}
                                    transition={{ duration: 0.7, delay: stepDelay + 0.45, ease: 'easeInOut' }}
                                    className={`absolute left-1/2 -translate-x-1/2 w-3 h-3 rounded-full ${theme === 'dark' ? 'bg-white' : 'bg-orange-500'} shadow-lg border-2 border-orange-400`}
                                />
                            </div>
                        )}
                        <div className={`grid md:grid-cols-2 gap-6 sm:gap-8 items-center pb-12 sm:pb-16 ${isEven ? '' : 'md:grid-flow-dense'}`}>
                            <motion.div
                                initial={{ opacity: 0, x: isEven ? -32 : 32 }}
                                animate={inView ? { opacity: 1, x: 0 } : {}}
                                transition={{ duration: 0.6, delay: stepDelay, ease: 'easeOut' }}
                                className={`flex gap-4 sm:gap-5 ${isEven ? 'md:col-start-1' : 'md:col-start-2'}`}
                            >
                                <div className="flex flex-col items-center flex-shrink-0">
                                    <div className={`relative w-12 h-12 sm:w-14 sm:h-14 rounded-2xl z-10 bg-gradient-to-br ${c.icon}
                                                     border ${c.ring} flex items-center justify-center
                                                     group transition-all duration-300 hover:shadow-xl`}>
                                        <motion.div initial={{ opacity: 0 }} animate={inView ? { opacity: 1 } : {}}
                                            transition={{ duration: 0.4, delay: stepDelay + 0.2 }}
                                            className={`absolute inset-0 rounded-2xl ${c.glow} blur-lg`} />
                                        <span className={`relative z-10 ${theme === 'dark' ? 'text-white' : 'text-gray-800'}`}>{s.icon}</span>
                                        <motion.span
                                            initial={{ scale: 0 }} animate={inView ? { scale: 1 } : {}}
                                            transition={{ type: 'spring', stiffness: 280, damping: 14, delay: stepDelay + 0.25 }}
                                            className={`absolute -top-2.5 -right-2.5 w-5 h-5 sm:w-6 sm:h-6 rounded-full
                                                        bg-gradient-to-br ${c.number} text-white text-[9px] sm:text-[10px] font-bold
                                                        flex items-center justify-center border-2 ${theme === 'dark' ? 'border-gray-900' : 'border-gray-50'} shadow-lg z-20`}
                                        >
                                            {s.step}
                                        </motion.span>
                                    </div>
                                </div>
                                <div className="flex-1 min-w-0 space-y-3 sm:space-y-4 pt-1">
                                    <motion.span initial={{ opacity: 0, y: -8 }} animate={inView ? { opacity: 1, y: 0 } : {}}
                                        transition={{ duration: 0.4, delay: stepDelay + 0.15 }}
                                        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium border ${c.tag}`}>
                                        {s.tagIcon} {s.tag}
                                    </motion.span>
                                    <motion.h3 initial={{ opacity: 0 }} animate={inView ? { opacity: 1 } : {}}
                                        transition={{ duration: 0.4, delay: stepDelay + 0.2 }}
                                        className={`text-xl sm:text-2xl font-bold ${t.text}`}>{s.title}
                                    </motion.h3>
                                    <motion.p initial={{ opacity: 0 }} animate={inView ? { opacity: 1 } : {}}
                                        transition={{ duration: 0.4, delay: stepDelay + 0.25 }}
                                        className={`${t.textMuted} text-sm leading-relaxed`}>{s.desc}
                                    </motion.p>
                                    <motion.ul initial={{ opacity: 0 }} animate={inView ? { opacity: 1 } : {}}
                                        transition={{ duration: 0.5, delay: stepDelay + 0.3 }} className="space-y-2">
                                        {s.points.map((pt, j) => (
                                            <motion.li key={j} initial={{ opacity: 0, x: -10 }}
                                                animate={inView ? { opacity: 1, x: 0 } : {}}
                                                transition={{ duration: 0.3, delay: stepDelay + 0.35 + j * 0.06 }}
                                                className={`flex items-start gap-2.5 text-xs sm:text-sm ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                                                <div className={`w-1.5 h-1.5 rounded-full mt-1.5 flex-shrink-0 ${c.dot}`} />
                                                {pt}
                                            </motion.li>
                                        ))}
                                    </motion.ul>
                                </div>
                            </motion.div>

                            <motion.div
                                initial={{ opacity: 0, x: isEven ? 32 : -32, scale: 0.95 }}
                                animate={inView ? { opacity: 1, x: 0, scale: 1 } : {}}
                                transition={{ duration: 0.65, delay: stepDelay + 0.15, ease: 'easeOut' }}
                                className={`${isEven ? 'md:col-start-2' : 'md:col-start-1 md:row-start-1'}`}
                            >
                                <div className="relative group">
                                    <div className={`absolute -inset-1 rounded-2xl ${c.glow} blur-xl opacity-0 group-hover:opacity-60 transition-opacity duration-500`} />
                                    <div className={`relative rounded-2xl border ${t.border} ${theme === 'dark' ? 'bg-gray-800/60' : 'bg-white'} backdrop-blur-sm p-2 shadow-2xl ${theme === 'light' ? 'shadow-gray-300/40' : ''}`}>
                                        <div className="flex items-center gap-1.5 px-3 py-2 mb-2">
                                            <div className="w-2.5 h-2.5 rounded-full bg-red-500/60" />
                                            <div className="w-2.5 h-2.5 rounded-full bg-yellow-500/60" />
                                            <div className="w-2.5 h-2.5 rounded-full bg-green-500/60" />
                                            <div className={`flex-1 mx-3 h-5 rounded-md ${t.bgInput} flex items-center px-2 min-w-0`}>
                                                <span className={`text-[9px] ${t.textFaint} truncate`}>app.vaultsend.io / step-{s.step}</span>
                                            </div>
                                        </div>
                                        <StepMockup stepNum={s.step} />
                                    </div>
                                </div>
                            </motion.div>
                        </div>
                    </div>
                );
            })}
        </div>
    );
};

//  Features..

const FEATURES = [
    { icon: <Lock className="w-6 h-6 text-orange-500" />, title: 'Payment-Gated Delivery', desc: 'Files unlock automatically the instant payment is confirmed. No manual approvals, no delays — ever.', badge: 'Core Feature', badgeClass: 'bg-orange-500/15 text-orange-700 dark:text-orange-300 border-orange-500/30' },
    { icon: <Shield className="w-6 h-6 text-green-500" />, title: 'End-to-End Encryption', desc: 'Every file is AES-256 encrypted at rest and in transit. Only the verified payer can download it.', badge: 'Secure', badgeClass: 'bg-green-500/15 text-green-700 dark:text-green-300 border-green-500/30' },
    { icon: <Globe className="w-6 h-6 text-blue-500" />, title: 'Global Payments', desc: 'Accept payments from 180+ countries via cards, UPI, crypto and local payment methods worldwide.', badge: '180+ Countries', badgeClass: 'bg-blue-500/15 text-blue-700 dark:text-blue-300 border-blue-500/30' },
    { icon: <BarChart3 className="w-6 h-6 text-amber-500" />, title: 'Sales Analytics', desc: 'Track every view, payment, and download in real time. Know exactly who bought what and when.', badge: 'Real-time', badgeClass: 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30' },
    { icon: <Clock className="w-6 h-6 text-pink-500" />, title: 'Expiry & Download Limits', desc: 'Set one-time access, download count limits, or time-based expiry links for total control over your files.', badge: 'New ✦', badgeClass: 'bg-pink-500/15 text-pink-700 dark:text-pink-300 border-pink-500/30' },
    { icon: <Smartphone className="w-6 h-6 text-yellow-500" />, title: 'Any File Type', desc: 'PDFs, ZIPs, videos, PSD, audio, code archives — any format up to 5GB supported out of the box.', badge: 'Up to 5GB', badgeClass: 'bg-yellow-500/15 text-yellow-700 dark:text-yellow-300 border-yellow-500/30' },
];
// Feedbacks
const TESTIMONIALS = [
    { avatar: 'RV', name: 'Rahul Verma', role: 'UI/UX Designer', stars: 5, text: "I sell my Figma template packs through VaultSend. Buyers pay and get the file instantly — I haven't manually sent a single ZIP file since I switched. Absolute time saver." },
    { avatar: 'ST', name: 'Sophie Turner', role: 'Indie Developer', stars: 5, text: "VaultSend is the cleanest way to sell scripts and code packs. Setup took 5 minutes and the payment-gated delivery works flawlessly. My refund requests dropped to zero." },
    { avatar: 'AK', name: 'Arjun Kapoor', role: 'Course Creator', stars: 5, text: "I've tried Gumroad and Payhip — VaultSend beats both on simplicity. The download expiry links give me full control and my students love how fast delivery is." },
];
// Common Questions
const FAQS = [
    { q: 'When does the recipient receive the file?', a: 'The moment payment is confirmed — usually within seconds. The download link is unlocked and emailed to the buyer automatically. No delays, no manual steps.' },
    { q: 'What file types and sizes are supported?', a: 'Any file type — PDFs, ZIPs, videos, PSD, audio, executables, and more. Individual file size limit is 5GB on the free plan and unlimited on Business.' },
    { q: 'How do I receive my earnings?', a: 'Earnings are settled to your bank account or UPI weekly. You can also request instant payouts at any time from your dashboard with zero holding period on verified accounts.' },
    { q: 'Is my file stored securely?', a: 'Yes. All files are AES-256 encrypted at rest and in transit. Buyers only get a time-limited, one-use signed URL after payment is confirmed.' },
    { q: 'What payment methods do buyers support?', a: 'Credit/debit cards, UPI, net banking, PayPal, and select cryptocurrencies. Payments are processed via Stripe and Razorpay with full PCI-DSS compliance.' },
    { q: 'Can I limit how many times a file is downloaded?', a: 'Yes. You can set a maximum download count, an expiry date/time, or make it a strict one-time access link — all configurable per file from your dashboard.' },
];
// Free Model
const PERSONAL_FEATURES = [
    'Free account — no credit card needed',
    'Upload any file up to 5GB',
    'Auto-delivery after payment confirmed',
    'Unique payment link per file',
    'Download & sales analytics dashboard',
    'One-time & expiry link controls',
];
// Subscription Model
const BUSINESS_FEATURES = [
    'Unlimited file hosting & bandwidth',
    'REST API + webhook integrations',
    'Bulk upload & batch pricing tools',
    'Multi-user team management seats',
    'Custom branded payment pages',
    'Priority 24/7 dedicated support',
];
// Nav Buttons
const QUICK_ACTIONS = [
    { icon: <PlusCircle className="w-5 h-5" />, label: 'Upload File', sub: 'Start earning now', href: '/send', gradient: 'from-orange-600 to-amber-600', glow: 'group-hover:shadow-orange-600/30', border: 'group-hover:border-orange-500/50' },
    { icon: <LayoutDashboard className="w-5 h-5" />, label: 'Dashboard', sub: 'View your stats', href: '/dashboard', gradient: 'from-amber-600 to-yellow-600', glow: 'group-hover:shadow-amber-600/30', border: 'group-hover:border-amber-500/50' },
    { icon: <FileText className="w-5 h-5" />, label: 'My Files', sub: 'Manage uploads', href: '/files', gradient: 'from-yellow-600 to-orange-600', glow: 'group-hover:shadow-yellow-600/30', border: 'group-hover:border-yellow-500/50' },
    { icon: <Banknote className="w-5 h-5" />, label: 'Earnings', sub: 'View payouts', href: '/earnings', gradient: 'from-green-600 to-orange-600', glow: 'group-hover:shadow-green-600/30', border: 'group-hover:border-green-500/50' },
];

//  LANDING PAGE (inner — has access to theme)

const LandingPageInner = () => {
    const { theme } = useTheme();
    const t = tk(theme);
    const navigate = useNavigate();
    const [menuOpen, setMenuOpen] = useState(false);
    const [email, setEmail] = useState('');
    const [submitted, setSubmitted] = useState(false);
    const [authUser, setAuthUser] = useState(null);
    const [dropdownOpen, setDropdownOpen] = useState(false);

    const { scrollY } = useScroll();
    const dropdownRef = useRef(null);
    const navBg = useTransform(scrollY, [0, 80], [t.navTop, t.navScrolled]);
    const navBlur = useTransform(scrollY, [0, 80], ['blur(0px)', 'blur(18px)']);

    useEffect(() => {
        const token = localStorage.getItem('token');
        const tokenFromUrl = new URLSearchParams(window.location.search).get('token');
        if (tokenFromUrl) {
            localStorage.setItem('token', tokenFromUrl);
            window.history.replaceState({}, '', window.location.pathname);
            fetchUserProfile(tokenFromUrl);
        } else if (token) {
            fetchUserProfile(token);
        }
    }, []);
// fetch User Details
    const fetchUserProfile = async (token) => {
        try {
            const res = await axios.get(API_ENDPOINTS.PROFILE.GET, {
                headers: { Authorization: `Bearer ${token}` },
            });
            if (res.data.success) {
                setAuthUser(res.data.user);
                localStorage.setItem('userName', res.data.user.userName);
            }
        } catch (err) {
            if (err.response?.status === 401) {
                localStorage.removeItem('token');
                localStorage.removeItem('userName');
                setAuthUser(null);
            }
        }
    };

    useEffect(() => {
        const handler = (e) => {
            if (dropdownRef.current && !dropdownRef.current.contains(e.target))
                setDropdownOpen(false);
        };
        document.addEventListener('mousedown', handler);
        return () => document.removeEventListener('mousedown', handler);
    }, []);
// Logout
    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('userName');
        setAuthUser(null);
        setDropdownOpen(false);
        navigate('/');
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (email) setSubmitted(true);
    };

    const NAV_LINKS = [
        { label: 'Features', href: '#features' },
        { label: 'How it Works', href: '#how' },
        { label: 'Pricing', href: '#pricing' },
        { label: 'FAQ', href: '#faq' },
    ];

    const userInitial = authUser?.name?.charAt(0)?.toUpperCase() || authUser?.userName?.charAt(0)?.toUpperCase() || 'U';
    const displayName = authUser?.name || authUser?.userName || '';

    return (
        <div className={`${t.bgBase} ${t.text} font-sans antialiased overflow-x-hidden transition-colors duration-500 min-h-screen`}>

            {/* ── Global Gradient Orbs ───────────────────────────────── */}
            <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
                <div className={`absolute -top-40 -left-40 w-[400px] sm:w-[500px] md:w-[700px] h-[400px] sm:h-[500px] md:h-[700px] rounded-full blur-[100px] sm:blur-[130px]
                    ${theme === 'dark' ? 'bg-orange-700/15' : 'bg-orange-300/30'}`} />
                <div className={`absolute top-[35%] -right-40 w-[350px] sm:w-[450px] md:w-[600px] h-[350px] sm:h-[450px] md:h-[600px] rounded-full blur-[90px] sm:blur-[120px]
                    ${theme === 'dark' ? 'bg-amber-700/10' : 'bg-amber-300/25'}`} />
                <div className={`absolute bottom-0 left-[25%] w-[300px] sm:w-[400px] md:w-[500px] h-[300px] sm:h-[400px] md:h-[500px] rounded-full blur-[80px] sm:blur-[110px]
                    ${theme === 'dark' ? 'bg-yellow-700/10' : 'bg-yellow-200/25'}`} />

                {/* Subtle grid pattern (light mode) */}
                {theme === 'light' && (
                    <div className="absolute inset-0 opacity-[0.025]"
                        style={{
                            backgroundImage: 'linear-gradient(to right, #f97316 1px, transparent 1px), linear-gradient(to bottom, #f97316 1px, transparent 1px)',
                            backgroundSize: '64px 64px',
                        }}
                    />
                )}
            </div>

            {/* NAVBAR  */}
            <motion.nav
                style={{ backgroundColor: navBg, backdropFilter: navBlur }}
                className={`fixed top-0 left-0 right-0 z-50 border-b ${t.border}`}
            >
                <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 sm:py-4 flex items-center justify-between">

                    <Link to="/" className="flex items-center gap-2 sm:gap-2.5">
                        <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-gradient-to-br from-orange-500 to-amber-500
                                        flex items-center justify-center shadow-lg shadow-orange-600/30">
                            <Upload className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-white" />
                        </div>
                        <span className={`text-base sm:text-lg font-bold tracking-tight ${t.text}`}>VaultSend</span>
                    </Link>

                    <div className="hidden lg:flex items-center gap-6 xl:gap-8">
                        {NAV_LINKS.map(({ label, href }) => (
                            <a key={label} href={href}
                                className={`text-sm ${t.textMuted} hover:${theme === 'dark' ? 'text-white' : 'text-gray-900'} transition-colors duration-200`}>
                                {label}
                            </a>
                        ))}
                    </div>

                    <div className="hidden md:flex items-center gap-2 sm:gap-3">
                        <ThemeToggle />

                        {authUser ? (
                            <div className="relative" ref={dropdownRef}>
                                <button
                                    onClick={() => setDropdownOpen(!dropdownOpen)}
                                    className={`flex items-center gap-2 sm:gap-2.5 ${t.bgRaised} ${t.bgRaisedHover}
                                               border ${t.borderStrong} hover:border-orange-500/40
                                               rounded-xl px-2.5 sm:px-3 py-1.5 transition-all duration-200 focus:outline-none`}
                                >
                                    <div className="relative">
                                        <Avatar className="w-7 h-7">
                                            <AvatarImage src={authUser.profilePicture?.url} alt={authUser.name} />
                                            <AvatarFallback className="bg-gradient-to-br from-orange-500 to-amber-500 text-white text-[10px] font-bold">
                                                {userInitial}
                                            </AvatarFallback>
                                        </Avatar>
                                        <span className={`absolute -bottom-0.5 -right-0.5 w-2 h-2 bg-green-400 rounded-full border ${theme === 'dark' ? 'border-gray-900' : 'border-white'}`} />
                                    </div>
                                    <span className={`hidden lg:inline text-sm ${t.textMuted} font-medium max-w-[100px] truncate`}>
                                        {displayName}
                                    </span>
                                    <ChevronRight className={`w-3.5 h-3.5 ${t.textSubtle} transition-transform duration-200 ${dropdownOpen ? 'rotate-90' : ''}`} />
                                </button>

                                <AnimatePresence>
                                    {dropdownOpen && (
                                        <motion.div
                                            initial={{ opacity: 0, scale: 0.95, y: -8 }}
                                            animate={{ opacity: 1, scale: 1, y: 0 }}
                                            exit={{ opacity: 0, scale: 0.95, y: -8 }}
                                            transition={{ duration: 0.15 }}
                                            className={`absolute right-0 mt-3 w-56 rounded-2xl
                                                       ${theme === 'dark' ? 'bg-gray-800' : 'bg-white'} border ${t.borderStrong}
                                                       shadow-2xl ${theme === 'dark' ? 'shadow-black/50' : 'shadow-gray-300/60'} backdrop-blur-xl overflow-hidden z-50`}
                                        >
                                            <div className={`px-4 py-3 border-b ${t.border}`}>
                                                <div className="flex items-center gap-3">
                                                    <Avatar className="w-8 h-8">
                                                        <AvatarImage src={authUser.profilePicture?.url} />
                                                        <AvatarFallback className="bg-gradient-to-br from-orange-500 to-amber-500 text-white text-xs font-bold">
                                                            {userInitial}
                                                        </AvatarFallback>
                                                    </Avatar>
                                                    <div className="min-w-0">
                                                        <p className={`${t.text} text-sm font-semibold truncate`}>{authUser.name || authUser.userName}</p>
                                                        <p className={`${t.textSubtle} text-xs truncate`}>@{authUser.userName}</p>
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="py-2 px-2">
                                                {[
                                                    { icon: <LayoutDashboard className="w-3.5 h-3.5 text-orange-500" />, bg: 'bg-orange-500/15 group-hover:bg-orange-500/25', label: 'Dashboard', action: () => { navigate('/dashboard'); setDropdownOpen(false); } },
                                                    { icon: <UserIcon className="w-3.5 h-3.5 text-amber-500" />, bg: 'bg-amber-500/15 group-hover:bg-amber-500/25', label: 'Profile', action: () => { navigate(`/profile/${authUser.userName}`); setDropdownOpen(false); } },
                                                    { icon: <Settings className="w-3.5 h-3.5 text-yellow-600" />, bg: 'bg-yellow-500/15 group-hover:bg-yellow-500/25', label: 'Settings', action: () => { navigate(`/edit-profile/${authUser.userName}`); setDropdownOpen(false); } },
                                                ].map((item) => (
                                                    <button key={item.label} onClick={item.action}
                                                        className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl
                                                                   ${t.textMuted} hover:${theme === 'dark' ? 'text-white' : 'text-gray-900'} ${t.bgRaisedHover}
                                                                   transition-all duration-150 text-sm group`}>
                                                        <div className={`w-7 h-7 rounded-lg ${item.bg} flex items-center justify-center transition-colors`}>
                                                            {item.icon}
                                                        </div>
                                                        {item.label}
                                                    </button>
                                                ))}
                                            </div>

                                            <div className={`px-2 pb-2 border-t ${t.border} pt-2`}>
                                                <button onClick={handleLogout}
                                                    className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl
                                                               text-red-500 hover:text-red-600 hover:bg-red-500/10
                                                               transition-all duration-150 text-sm group">
                                                    <div className="w-7 h-7 rounded-lg bg-red-500/10 group-hover:bg-red-500/20 flex items-center justify-center transition-colors">
                                                        <LogOut className="w-3.5 h-3.5" />
                                                    </div>
                                                    Sign Out
                                                </button>
                                            </div>
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </div>
                        ) : (
                            <>
                                <Link to="/login">
                                    <Button variant="ghost" size="sm"
                                        className={`${t.textMuted} hover:${theme === 'dark' ? 'text-white' : 'text-gray-900'} ${t.bgRaisedHover} text-sm`}>
                                        Log in
                                    </Button>
                                </Link>
                                <Link to="/register">
                                    <Button size="sm"
                                        className="bg-orange-600 hover:bg-orange-700
                                                   text-white border-0 shadow-lg shadow-orange-600/25 text-sm gap-1.5">
                                        <span className="hidden sm:inline">Get Started Free</span>
                                        <span className="sm:hidden">Sign Up</span>
                                        <ArrowRight className="w-3.5 h-3.5" />
                                    </Button>
                                </Link>
                            </>
                        )}
                    </div>

                    <div className="md:hidden flex items-center gap-2">
                        <ThemeToggle />
                        <button className={`${t.textMuted} hover:${theme === 'dark' ? 'text-white' : 'text-gray-900'} p-1`}
                            onClick={() => setMenuOpen(!menuOpen)}>
                            {menuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
                        </button>
                    </div>
                </div>

                {/* Mobile Drawer */}
                <AnimatePresence>
                    {menuOpen && (
                        <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            className={`md:hidden border-t ${t.border} ${theme === 'dark' ? 'bg-gray-900/98' : 'bg-white/98'}
                                       backdrop-blur-2xl px-4 sm:px-6 py-5 space-y-4 max-h-[calc(100vh-60px)] overflow-y-auto`}
                        >
                            {NAV_LINKS.map(({ label, href }) => (
                                <a key={label} href={href}
                                    className={`block ${t.textMuted} hover:${theme === 'dark' ? 'text-white' : 'text-gray-900'} text-sm py-1`}
                                    onClick={() => setMenuOpen(false)}>
                                    {label}
                                </a>
                            ))}
                            <Separator className={t.divider} />

                            {authUser ? (
                                <div className="space-y-3 pt-1">
                                    <div className={`flex items-center gap-3 ${t.bgRaised} border ${t.borderStrong} rounded-xl px-3 py-2.5`}>
                                        <Avatar className="w-9 h-9">
                                            <AvatarImage src={authUser.profilePicture?.url} />
                                            <AvatarFallback className="bg-gradient-to-br from-orange-500 to-amber-500 text-white text-xs font-bold">
                                                {userInitial}
                                            </AvatarFallback>
                                        </Avatar>
                                        <div className="min-w-0">
                                            <p className={`${t.text} text-sm font-semibold truncate`}>{displayName}</p>
                                            <p className={`${t.textSubtle} text-xs`}>@{authUser.userName}</p>
                                        </div>
                                    </div>
                                    <div className="grid grid-cols-2 gap-2">
                                        {[
                                            { label: 'Dashboard', href: '/dashboard', icon: <LayoutDashboard className="w-4 h-4 text-orange-500" /> },
                                            { label: 'Upload', href: '/send', icon: <Upload className="w-4 h-4 text-amber-500" /> },
                                            { label: 'My Files', href: '/files', icon: <FileText className="w-4 h-4 text-yellow-600" /> },
                                            { label: 'Earnings', href: '/earnings', icon: <Banknote className="w-4 h-4 text-green-500" /> },
                                        ].map((item) => (
                                            <Link key={item.label} to={item.href} onClick={() => setMenuOpen(false)}>
                                                <div className={`flex items-center gap-2 ${t.bgRaised} ${t.bgRaisedHover} border ${t.borderStrong} rounded-xl px-3 py-2.5 transition-all`}>
                                                    {item.icon}
                                                    <span className={`text-sm ${t.textMuted}`}>{item.label}</span>
                                                </div>
                                            </Link>
                                        ))}
                                    </div>
                                    <button
                                        onClick={() => { handleLogout(); setMenuOpen(false); }}
                                        className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl
                                                   text-red-500 hover:text-red-600 bg-red-500/8 hover:bg-red-500/15
                                                   border border-red-500/20 text-sm transition-all"
                                    >
                                        <LogOut className="w-4 h-4" /> Sign Out
                                    </button>
                                </div>
                            ) : (
                                <div className="flex flex-col gap-3 pt-1">
                                    <Link to="/login" onClick={() => setMenuOpen(false)}>
                                        <Button variant="outline" size="sm" className={`w-full ${t.borderStrong} ${t.text} ${t.bgRaisedHover}`}>
                                            Log in
                                        </Button>
                                    </Link>
                                    <Link to="/register" onClick={() => setMenuOpen(false)}>
                                        <Button size="sm" className="w-full bg-orange-600 hover:bg-orange-700 text-white">
                                            Start for Free
                                        </Button>
                                    </Link>
                                </div>
                            )}
                        </motion.div>
                    )}
                </AnimatePresence>
            </motion.nav>

            {/* HERO  */}
            <section className="relative min-h-screen flex flex-col items-center
                                justify-center pt-24 sm:pt-28 pb-16 sm:pb-24 px-4 sm:px-6 z-10">

                <motion.div
                    initial={{ opacity: 0, scale: 0.88 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.5, delay: 0.1 }}
                    className="mb-6 sm:mb-8 max-w-full"
                >
                    {authUser ? (
                        <span className={`inline-flex items-center gap-2 sm:gap-2.5 px-3 sm:px-5 py-1.5 sm:py-2 rounded-full text-xs sm:text-sm
                                         font-medium ${theme === 'dark' ? 'bg-gradient-to-r from-orange-500/10 to-amber-500/10' : 'bg-white/80'}
                                         ${t.text} border border-orange-500/25 shadow-lg shadow-orange-500/10 backdrop-blur-sm text-center`}>
                            <span className="relative flex h-2 w-2 flex-shrink-0">
                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75" />
                                <span className="relative inline-flex rounded-full h-2 w-2 bg-green-400" />
                            </span>
                            <span className="truncate">Welcome back, <strong className="text-orange-600 dark:text-orange-300">{displayName}!</strong> Ready to sell? 🚀</span>
                        </span>
                    ) : (
                        <span>
                            
                        </span>
                    )}
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.7, delay: 0.2 }}
                    className="text-center max-w-4xl w-full"
                >
                    <h1 className="text-3xl sm:text-4xl md:text-6xl lg:text-7xl font-extrabold leading-[1.1] tracking-tight mb-4 sm:mb-6">
                        <span className="flex flex-wrap justify-center items-baseline gap-x-2 sm:gap-x-4">
                            <span className={t.text}>The</span>
                            <TypewriterCycle />
                            <span className={t.text}>Way</span>
                        </span>
                        <span className={`block ${t.text} mt-2`}>to Share Files & Get Paid</span>
                    </h1>
                    <p className={`text-base sm:text-lg md:text-xl ${t.textMuted} max-w-2xl mx-auto leading-relaxed px-2`}>
                        Upload any file, set a price, share the link. Your recipient only
                        gets access the moment their payment clears — fully automated,
                        zero manual work, 100% secure.
                    </p>
                </motion.div>

                <AnimatePresence mode="wait">
                    {authUser ? (
                        <motion.div
                            key="quick-actions"
                            initial={{ opacity: 0, y: 24 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.55, delay: 0.35 }}
                            className="w-full max-w-2xl mt-8 sm:mt-12"
                        >
                            <p className={`text-center text-xs ${t.textFaint} uppercase tracking-widest mb-4 sm:mb-5 font-medium`}>
                                Quick Actions
                            </p>
                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3">
                                {QUICK_ACTIONS.map((action, i) => (
                                    <motion.div
                                        key={action.label}
                                        initial={{ opacity: 0, y: 16 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ duration: 0.4, delay: 0.4 + i * 0.07 }}
                                    >
                                        <Link to={action.href}>
                                            <div className={`group relative ${t.bgRaised} ${t.bgRaisedHover}
                                                             border ${t.border} ${action.border}
                                                             rounded-2xl p-3 sm:p-4 text-center cursor-pointer
                                                             transition-all duration-300 hover:-translate-y-1
                                                             hover:shadow-xl ${action.glow}`}>
                                                <div className={`w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-gradient-to-br ${action.gradient}
                                                                 flex items-center justify-center mx-auto mb-2 sm:mb-3 text-white shadow-lg`}>
                                                    {action.icon}
                                                </div>
                                                <p className={`${t.text} text-xs sm:text-sm font-semibold`}>{action.label}</p>
                                                <p className={`${t.textSubtle} text-[10px] sm:text-xs mt-0.5`}>{action.sub}</p>
                                            </div>
                                        </Link>
                                    </motion.div>
                                ))}
                            </div>

                            <motion.div
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                transition={{ duration: 0.5, delay: 0.75 }}
                                className="flex flex-wrap justify-center items-center gap-2 sm:gap-3 mt-6 sm:mt-8"
                            >
                                {[
                                    { icon: <CheckCircle className="w-3 h-3 sm:w-3.5 sm:h-3.5" />, label: 'Account Active', cls: 'bg-green-500/10 text-green-600 dark:text-green-400 border-green-500/25' },
                                    { icon: <Lock className="w-3 h-3 sm:w-3.5 sm:h-3.5" />, label: 'Files Encrypted', cls: 'bg-orange-500/10 text-orange-600 dark:text-orange-400 border-orange-500/25' },
                                    { icon: <Zap className="w-3 h-3 sm:w-3.5 sm:h-3.5" />, label: 'Payments Enabled', cls: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/25' },
                                ].map((pill) => (
                                    <span key={pill.label}
                                        className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-full text-[10px] sm:text-xs font-medium border ${pill.cls}`}>
                                        {pill.icon} {pill.label}
                                    </span>
                                ))}
                            </motion.div>
                        </motion.div>
                    ) : (
                        <motion.div
                            key="cta-buttons"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.6, delay: 0.4 }}
                            className="flex flex-col items-center gap-5 sm:gap-6 mt-8 sm:mt-10 w-full"
                        >
                            <div className="flex flex-col sm:flex-row items-center gap-3 sm:gap-4 w-full sm:w-auto px-4 sm:px-0">
                                <Link to="/register" className="w-full sm:w-auto">
                                    <Button size="lg"
                                        className="w-full sm:w-auto px-7 sm:px-9 bg-orange-600 hover:bg-orange-700 text-white
                                                   font-semibold shadow-2xl shadow-orange-600/30 gap-2 group">
                                        Start Selling Files
                                        <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                                    </Button>
                                </Link>
                                <a href="#how" className="w-full sm:w-auto">
                                    <Button variant="outline" size="lg"
                                        className={`w-full sm:w-auto px-7 sm:px-9 ${t.borderStrong} ${t.text} ${t.bgRaisedHover} gap-2 backdrop-blur-sm`}>
                                        <Play className="w-4 h-4 text-orange-500 fill-orange-500" />
                                        See How It Works
                                    </Button>
                                </a>
                            </div>
                            <div className="flex flex-wrap justify-center items-center gap-3 sm:gap-4 px-2">
                                <div className="flex -space-x-3">
                                    {['RV', 'ST', 'AK', 'JK', 'MP'].map((init, i) => (
                                        <div key={i} className={`w-8 h-8 sm:w-9 sm:h-9 rounded-full border-2 ${theme === 'dark' ? 'border-gray-900' : 'border-white'}
                                                                 bg-gradient-to-br from-orange-500 to-amber-500
                                                                 flex items-center justify-center text-[10px] sm:text-xs font-bold text-white`}>
                                            {init}
                                        </div>
                                    ))}
                                </div>
                                <div className="flex items-center gap-2">
                                    <div className="flex">
                                        {[...Array(5)].map((_, i) => (
                                            <Star key={i} className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-yellow-400 fill-yellow-400" />
                                        ))}
                                    </div>
                                    <span className={`text-xs sm:text-sm ${t.textMuted}`}>
                                        <strong className={t.text}>4.9/5</strong> · 15,000+ creators
                                    </span>
                                </div>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* Dashboard mockup — desktop only */}
                <div className="relative w-full max-w-5xl mt-16 lg:mt-20 h-[420px] hidden lg:flex justify-center">
                    <motion.div
                        initial={{ opacity: 0, y: 40 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.9, delay: 0.5 }}
                        className="w-full max-w-2xl"
                    >
                        <div className={`${theme === 'dark' ? 'bg-gradient-to-b from-gray-800 to-gray-900' : 'bg-white'}
                                        border ${t.borderStrong} rounded-2xl
                                        shadow-2xl ${theme === 'dark' ? 'shadow-orange-900/20' : 'shadow-orange-300/30'} overflow-hidden`}>
                            <div className={`flex items-center gap-2 px-4 py-3 border-b ${t.border} ${t.bgSubtle}`}>
                                <div className="w-3 h-3 rounded-full bg-red-500/60" />
                                <div className="w-3 h-3 rounded-full bg-yellow-500/60" />
                                <div className="w-3 h-3 rounded-full bg-green-500/60" />
                                <div className={`flex-1 mx-4 h-6 rounded-md ${t.bgInput} flex items-center px-3`}>
                                    <span className={`text-xs ${t.textFaint}`}>app.vaultsend.io/dashboard</span>
                                </div>
                            </div>

                            <div className="p-6 grid grid-cols-3 gap-4">
                                <div className={`col-span-2 ${t.bgInput} rounded-xl p-4`}>
                                    <p className={`text-xs ${t.textSubtle} mb-1`}>Total Earnings</p>
                                    <p className={`text-3xl font-bold ${t.text}`}>$12,430.80</p>
                                    <div className="mt-2 flex items-center gap-1 text-green-500 text-xs">
                                        <TrendingUp className="w-3 h-3" /> +18.2% this month
                                    </div>
                                    <div className="mt-4 flex items-end gap-1.5 h-10">
                                        {[40, 65, 45, 80, 55, 90, 70, 85, 60, 95].map((h, i) => (
                                            <motion.div key={i}
                                                initial={{ height: 0 }}
                                                animate={{ height: `${h}%` }}
                                                transition={{ duration: 0.55, delay: 0.8 + i * 0.05 }}
                                                className="flex-1 rounded-sm bg-gradient-to-t from-orange-600/70 to-orange-400/20"
                                            />
                                        ))}
                                    </div>
                                </div>

                                <div className="flex flex-col gap-3">
                                    <div className={`${t.bgInput} rounded-xl p-3 flex-1`}>
                                        <p className={`text-xs ${t.textSubtle}`}>Paid Out</p>
                                        <p className="text-lg font-bold text-red-500">−$1,200</p>
                                    </div>
                                    <div className={`${t.bgInput} rounded-xl p-3 flex-1`}>
                                        <p className={`text-xs ${t.textSubtle}`}>Received</p>
                                        <p className="text-lg font-bold text-green-500">+$5,640</p>
                                    </div>
                                </div>

                                <div className={`col-span-3 ${t.bgInput} rounded-xl p-4`}>
                                    <p className={`text-xs ${t.textSubtle} mb-3`}>Recent File Sales</p>
                                    {[
                                        { name: 'Rahul Verma', amt: '+$49.00', t: '1m ago', c: 'text-green-500', file: 'ui_kit.fig' },
                                        { name: 'Sophie Turner', amt: '+$129.00', t: '45m ago', c: 'text-green-500', file: 'course_pack.zip' },
                                        { name: 'James Walker', amt: '+$79.00', t: '2h ago', c: 'text-green-500', file: 'scripts_v2.zip' },
                                    ].map((tx, i) => (
                                        <div key={i} className={`flex items-center justify-between py-1.5 border-b ${t.border} last:border-0`}>
                                            <div className="flex items-center gap-2">
                                                <div className="w-7 h-7 rounded-full bg-gradient-to-br from-orange-500 to-amber-500 flex items-center justify-center text-[10px] font-bold text-white">
                                                    {tx.name.split(' ').map(n => n[0]).join('')}
                                                </div>
                                                <div>
                                                    <span className={`text-xs ${t.textMuted} block`}>{tx.name}</span>
                                                    <span className={`text-[10px] ${t.textFaint}`}>{tx.file}</span>
                                                </div>
                                            </div>
                                            <div className="text-right">
                                                <p className={`text-xs font-semibold ${tx.c}`}>{tx.amt}</p>
                                                <p className={`text-[10px] ${t.textFaint}`}>{tx.t}</p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </motion.div>

                    <FloatingCard className="top-2 -left-8 w-64" delay={0.85}>
                        <div className="flex items-center gap-3">
                            <div className="w-9 h-9 rounded-full bg-green-500/15 flex items-center justify-center flex-shrink-0">
                                <CheckCircle className="w-4 h-4 text-green-500" />
                            </div>
                            <div className="min-w-0">
                                <p className={`text-xs font-semibold ${t.text}`}>File Delivered 🎉</p>
                                <p className={`text-[11px] ${t.textMuted} truncate`}>design_kit.zip → Rahul · just now</p>
                            </div>
                        </div>
                    </FloatingCard>

                    <FloatingCard className="bottom-10 -left-8 w-56" delay={1.05}>
                        <p className={`text-[10px] ${t.textSubtle} mb-1.5 uppercase tracking-wide`}>Upload Status</p>
                        <div className="flex items-center gap-2 text-sm font-bold">
                            <span className={`${t.text} truncate`}>pitch_deck.pdf</span>
                            <span className="text-orange-500 text-xs">·</span>
                            <span className="text-amber-500">Ready</span>
                        </div>
                    </FloatingCard>

                    <FloatingCard className="top-2 -right-8 w-52" delay={0.95}>
                        <p className={`text-[10px] ${t.textSubtle} mb-1.5 uppercase tracking-wide`}>File Security</p>
                        <div className="flex items-center gap-2">
                            <Lock className="w-4 h-4 text-green-500" />
                            <span className={`text-xs ${t.text} font-medium`}>AES-256 Encrypted</span>
                        </div>
                    </FloatingCard>
                </div>
            </section>

            {/* FEATURES */}
            <Section id="features" className="relative z-10 py-16 sm:py-24 md:py-28 px-4 sm:px-6">
                <div className="max-w-6xl mx-auto">
                    <motion.div variants={fadeUp} className="text-center mb-12 sm:mb-16">
                        <span className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium
                                         bg-amber-500/10 text-amber-600 dark:text-amber-300 border border-amber-500/20 mb-4 sm:mb-5`}>
                            <Award className="w-3 h-3" /> Everything You Need
                        </span>
                        <h2 className={`text-3xl sm:text-4xl md:text-5xl font-bold mb-3 sm:mb-4 ${t.text}`}>
                            Built to{' '}
                            <span className="bg-gradient-to-r from-orange-500 to-amber-500 bg-clip-text text-transparent">
                                Protect & Monetize
                            </span>
                        </h2>
                        <p className={`${t.textMuted} text-base sm:text-lg max-w-xl mx-auto px-2`}>
                            Every feature is designed so your files get paid for — and only paid-for files get delivered.
                        </p>
                    </motion.div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
                        {FEATURES.map((f, i) => (
                            <motion.div key={i} variants={fadeUp}>
                                <Card className={`group relative ${t.bgRaised} border ${t.border}
                                                 hover:border-orange-500/40 ${t.bgRaisedHover}
                                                 transition-all duration-300 rounded-2xl overflow-hidden h-full
                                                 ${theme === 'light' ? 'shadow-sm hover:shadow-lg hover:shadow-orange-200/40' : ''}`}>
                                    <div className="absolute inset-0 bg-gradient-to-br from-orange-600/5 to-amber-600/5
                                                    opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
                                    <CardHeader className="pb-3">
                                        <div className="flex items-start justify-between mb-1 gap-2">
                                            <div className={`w-11 h-11 sm:w-12 sm:h-12 rounded-xl ${t.bgInput} flex items-center justify-center flex-shrink-0`}>
                                                {f.icon}
                                            </div>
                                            <span className={`inline-flex items-center px-2 sm:px-2.5 py-0.5 rounded-full
                                                              text-[10px] sm:text-xs font-medium border backdrop-blur-sm ${f.badgeClass}`}>
                                                {f.badge}
                                            </span>
                                        </div>
                                        <CardTitle className={`${t.text} text-base mt-2`}>{f.title}</CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        <CardDescription className={`${t.textMuted} text-sm leading-relaxed`}>{f.desc}</CardDescription>
                                    </CardContent>
                                </Card>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </Section>

            {/* PRICING */}
            <Section id="pricing" className={`relative z-10 py-16 sm:py-20 md:py-24 px-4 sm:px-6 ${t.bgSubtle}`}>
                <div className="max-w-4xl mx-auto">
                    <motion.div variants={fadeUp} className="text-center mb-10 sm:mb-12">
                        <h2 className={`text-3xl sm:text-4xl font-bold mb-3 ${t.text}`}>
                            Built for{' '}
                            <span className="bg-gradient-to-r from-orange-500 to-amber-500 bg-clip-text text-transparent">
                                Every Creator
                            </span>
                        </h2>
                        <p className={`${t.textMuted} text-sm sm:text-base`}>Whether you sell solo or run a content business.</p>
                    </motion.div>

                    <motion.div variants={fadeUp}>
                        <Tabs defaultValue="personal" className="w-full">
                            <TabsList className={`mx-auto flex w-fit ${t.bgInput} border ${t.borderStrong} rounded-xl p-1 mb-8 sm:mb-10`}>
                                <TabsTrigger value="personal"
                                    className={`rounded-lg px-5 sm:px-8 py-2 text-xs sm:text-sm font-medium
                                               data-[state=active]:bg-orange-600 data-[state=active]:text-white
                                               ${t.textMuted} transition-all duration-200`}>
                                    Personal
                                </TabsTrigger>
                                <TabsTrigger value="business"
                                    className={`rounded-lg px-5 sm:px-8 py-2 text-xs sm:text-sm font-medium
                                               data-[state=active]:bg-orange-600 data-[state=active]:text-white
                                               ${t.textMuted} transition-all duration-200`}>
                                    Business
                                </TabsTrigger>
                            </TabsList>

                            <TabsContent value="personal">
                                <Card className={`${t.bgRaised} border ${t.borderStrong} rounded-2xl ${theme === 'light' ? 'shadow-lg shadow-gray-200/50' : ''}`}>
                                    <CardContent className="p-5 sm:p-8">
                                        <div className="grid md:grid-cols-2 gap-8 md:gap-10 items-center">
                                            <div className="space-y-5">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-10 h-10 rounded-xl bg-orange-500/10 flex items-center justify-center flex-shrink-0">
                                                        <Users className="w-5 h-5 text-orange-500" />
                                                    </div>
                                                    <h3 className={`text-xl sm:text-2xl font-bold ${t.text}`}>For Creators & Freelancers</h3>
                                                </div>
                                                <p className={`${t.textMuted} text-sm leading-relaxed`}>
                                                    Perfect for designers, developers, writers, and educators who want to
                                                    monetize their digital files without building a full store. Start free,
                                                    no credit card needed.
                                                </p>
                                                <ul className="space-y-3">
                                                    {PERSONAL_FEATURES.map(item => (
                                                        <li key={item} className={`flex items-center gap-3 text-sm ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                                                            <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0" />
                                                            {item}
                                                        </li>
                                                    ))}
                                                </ul>
                                                <Link to="/register">
                                                    <Button className="mt-2 bg-orange-600 hover:bg-orange-700 text-white gap-2">
                                                        Start Selling for Free <ArrowRight className="w-4 h-4" />
                                                    </Button>
                                                </Link>
                                            </div>
                                            <div className={`${theme === 'dark' ? 'bg-gradient-to-br from-orange-600/10 to-amber-600/10' : 'bg-gradient-to-br from-orange-50 to-amber-50'} border ${t.borderStrong} rounded-2xl p-5 sm:p-6 space-y-5`}>
                                                <div className="flex items-center justify-between gap-2 flex-wrap">
                                                    <span className={`text-xs ${t.textSubtle} uppercase tracking-wide`}>Starter Plan</span>
                                                    <span className="text-xs bg-green-500/15 text-green-600 dark:text-green-400 border border-green-500/30 rounded-full px-2.5 py-0.5">Free Forever</span>
                                                </div>
                                                <div>
                                                    <span className={`text-3xl sm:text-4xl font-extrabold ${t.text}`}>$0</span>
                                                    <span className={`${t.textSubtle} text-sm`}> / month</span>
                                                </div>
                                                <Separator className={t.divider} />
                                                <div className="space-y-2">
                                                    {['Up to 10 files hosted', 'Unlimited payment links', '1 custom expiry rule', 'Standard email support'].map(f => (
                                                        <div key={f} className={`flex items-center gap-2 text-sm ${t.textMuted}`}>
                                                            <div className="w-1.5 h-1.5 rounded-full bg-orange-500 flex-shrink-0" /> {f}
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        </div>
                                    </CardContent>
                                </Card>
                            </TabsContent>

                            <TabsContent value="business">
                                <Card className={`${t.bgRaised} border ${t.borderStrong} rounded-2xl ${theme === 'light' ? 'shadow-lg shadow-gray-200/50' : ''}`}>
                                    <CardContent className="p-5 sm:p-8">
                                        <div className="grid md:grid-cols-2 gap-8 md:gap-10 items-center">
                                            <div className="space-y-5">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-10 h-10 rounded-xl bg-amber-500/10 flex items-center justify-center flex-shrink-0">
                                                        <Building2 className="w-5 h-5 text-amber-500" />
                                                    </div>
                                                    <h3 className={`text-xl sm:text-2xl font-bold ${t.text}`}>For Teams & Agencies</h3>
                                                </div>
                                                <p className={`${t.textMuted} text-sm leading-relaxed`}>
                                                    Built for agencies, SaaS teams, and high-volume sellers. Automate file
                                                    delivery at scale with REST API, webhooks, and full team management tools.
                                                </p>
                                                <ul className="space-y-3">
                                                    {BUSINESS_FEATURES.map(item => (
                                                        <li key={item} className={`flex items-center gap-3 text-sm ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                                                            <CheckCircle className="w-4 h-4 text-amber-500 flex-shrink-0" />
                                                            {item}
                                                        </li>
                                                    ))}
                                                </ul>
                                                <Link to="/register?plan=business">
                                                    <Button className="mt-2 bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-700 hover:to-orange-700 text-white gap-2">
                                                        Start Business Trial <ArrowRight className="w-4 h-4" />
                                                    </Button>
                                                </Link>
                                            </div>
                                            <div className={`${theme === 'dark' ? 'bg-gradient-to-br from-amber-600/10 to-yellow-600/10' : 'bg-gradient-to-br from-amber-50 to-yellow-50'} border ${t.borderStrong} rounded-2xl p-5 sm:p-6 space-y-5`}>
                                                <div className="flex items-center justify-between gap-2 flex-wrap">
                                                    <span className={`text-xs ${t.textSubtle} uppercase tracking-wide`}>Business Plan</span>
                                                    <span className="text-xs bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/30 rounded-full px-2.5 py-0.5">14-day Free Trial</span>
                                                </div>
                                                <div>
                                                    <span className={`text-3xl sm:text-4xl font-extrabold ${t.text}`}>$29</span>
                                                    <span className={`${t.textSubtle} text-sm`}> / month</span>
                                                </div>
                                                <Separator className={t.divider} />
                                                <div className="space-y-2">
                                                    {['Unlimited file hosting', 'Full REST API access', 'Up to 5 team seats', 'Priority 24/7 support'].map(f => (
                                                        <div key={f} className={`flex items-center gap-2 text-sm ${t.textMuted}`}>
                                                            <div className="w-1.5 h-1.5 rounded-full bg-amber-500 flex-shrink-0" /> {f}
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        </div>
                                    </CardContent>
                                </Card>
                            </TabsContent>
                        </Tabs>
                    </motion.div>
                </div>
            </Section>

            {/* HOW IT WORKS  */}
            <Section id="how" className="relative z-10 py-16 sm:py-24 md:py-28 px-4 sm:px-6">
                <div className="max-w-5xl mx-auto">
                    <motion.div variants={fadeUp} className="text-center mb-12 sm:mb-16 md:mb-20">
                        <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full
                                       text-xs font-medium bg-yellow-500/10 text-yellow-700 dark:text-yellow-300
                                       border border-yellow-500/20 mb-4 sm:mb-5">
                            <Clock className="w-3 h-3" /> Up & Running in Minutes
                        </span>
                        <h2 className={`text-3xl sm:text-4xl md:text-5xl font-bold mb-3 sm:mb-4 ${t.text}`}>
                            How{' '}
                            <span className="bg-gradient-to-r from-orange-500 to-amber-500 bg-clip-text text-transparent">
                                VaultSend
                            </span>{' '}Works
                        </h2>
                        <p className={`${t.textMuted} max-w-lg mx-auto text-sm sm:text-base px-2`}>
                            From uploading a file to delivering it securely after payment —
                            here's every step of the journey, explained.
                        </p>
                    </motion.div>

                    <HowItWorksDetailed />
                </div>
            </Section>

            {/* TESTIMONIALS */}
            <Section className={`relative z-10 py-16 sm:py-20 md:py-24 px-4 sm:px-6 ${t.bgSubtle}`}>
                <div className="max-w-6xl mx-auto">
                    <motion.div variants={fadeUp} className="text-center mb-10 sm:mb-14">
                        <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full
                                       text-xs font-medium bg-yellow-500/10 text-yellow-700 dark:text-yellow-300
                                       border border-yellow-500/20 mb-4 sm:mb-5">
                            <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" /> Loved by Creators
                        </span>
                        <h2 className={`text-3xl sm:text-4xl font-bold mb-3 ${t.text}`}>
                            Real Creators,{' '}
                            <span className="bg-gradient-to-r from-orange-500 to-amber-500 bg-clip-text text-transparent">
                                Real Results
                            </span>
                        </h2>
                        <p className={`${t.textMuted} max-w-md mx-auto text-sm sm:text-base px-2`}>
                            Thousands of creators trust VaultSend to deliver their files and collect payments every single day.
                        </p>
                    </motion.div>

                    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
                        {TESTIMONIALS.map((tm, i) => (
                            <motion.div key={i} variants={scaleIn}>
                                <Card className={`${t.bgRaised} border ${t.border}
                                               hover:border-orange-500/30 rounded-2xl
                                               transition-all duration-300 ${t.bgRaisedHover} h-full
                                               ${theme === 'light' ? 'shadow-sm hover:shadow-lg hover:shadow-orange-200/40' : ''}`}>
                                    <CardContent className="p-5 sm:p-6 flex flex-col h-full">
                                        <div className="flex gap-1 mb-4">
                                            {[...Array(tm.stars)].map((_, j) => (
                                                <Star key={j} className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                                            ))}
                                        </div>
                                        <p className={`${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'} text-sm leading-relaxed flex-1 mb-6`}>
                                            "{tm.text}"
                                        </p>
                                        <div className={`flex items-center gap-3 pt-4 border-t ${t.border}`}>
                                            <Avatar className="w-10 h-10">
                                                <AvatarFallback className="bg-gradient-to-br from-orange-500 to-amber-500 text-white text-xs font-bold">
                                                    {tm.avatar}
                                                </AvatarFallback>
                                            </Avatar>
                                            <div>
                                                <p className={`${t.text} text-sm font-medium`}>{tm.name}</p>
                                                <p className={`${t.textSubtle} text-xs`}>{tm.role}</p>
                                            </div>
                                        </div>
                                    </CardContent>
                                </Card>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </Section>

            {/* FAQ */}
            <Section id="faq" className="relative z-10 py-16 sm:py-24 md:py-28 px-4 sm:px-6">
                <div className="max-w-2xl mx-auto">
                    <motion.div variants={fadeUp} className="text-center mb-10 sm:mb-12">
                        <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full
                                       text-xs font-medium bg-orange-500/10 text-orange-600 dark:text-orange-300
                                       border border-orange-500/20 mb-4 sm:mb-5">
                            <MessageCircle className="w-3 h-3" /> Common Questions
                        </span>
                        <h2 className={`text-3xl sm:text-4xl font-bold ${t.text}`}>
                            Frequently Asked{' '}
                            <span className="bg-gradient-to-r from-orange-500 to-amber-500 bg-clip-text text-transparent">
                                Questions
                            </span>
                        </h2>
                    </motion.div>

                    <motion.div variants={fadeUp}>
                        <Accordion type="single" collapsible className="space-y-3">
                            {FAQS.map((faq, i) => (
                                <AccordionItem
                                    key={i}
                                    value={`item-${i}`}
                                    className={`${t.bgRaised} border ${t.border}
                                             rounded-xl px-4 sm:px-5 data-[state=open]:border-orange-500/40
                                             transition-all duration-200`}
                                >
                                    <AccordionTrigger
                                        className={`${t.text} text-sm font-medium py-4
                                                 hover:no-underline hover:text-orange-500
                                                 transition-colors text-left`}>
                                        {faq.q}
                                    </AccordionTrigger>
                                    <AccordionContent className={`${t.textMuted} text-sm leading-relaxed pb-4`}>
                                        {faq.a}
                                    </AccordionContent>
                                </AccordionItem>
                            ))}
                        </Accordion>
                    </motion.div>
                </div>
            </Section>

            {/* CTA / NEWSLETTER */}
            <Section className="relative z-10 py-16 sm:py-24 md:py-28 px-4 sm:px-6">
                <div className="max-w-3xl mx-auto">
                    <motion.div
                        variants={scaleIn}
                        className={`relative rounded-2xl sm:rounded-3xl overflow-hidden
                                  ${theme === 'dark'
                                ? 'bg-gradient-to-br from-orange-700/60 to-amber-700/60'
                                : 'bg-gradient-to-br from-orange-600 to-amber-600'}
                                  border border-orange-500/20 p-6 sm:p-10 md:p-12 text-center
                                  shadow-2xl shadow-orange-900/40`}
                    >
                        <div className="absolute inset-0 pointer-events-none">
                            <div className="absolute -top-10 -right-10 w-48 sm:w-64 h-48 sm:h-64 rounded-full bg-orange-500/15 blur-[60px]" />
                            <div className="absolute -bottom-10 -left-10 w-48 sm:w-64 h-48 sm:h-64 rounded-full bg-amber-500/10 blur-[60px]" />
                        </div>

                        <div className="relative z-10">
                            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full
                                           text-xs font-medium bg-white/15 text-orange-100
                                           border border-white/20 mb-5 sm:mb-6">
                                <Upload className="w-3 h-3" /> Free 30-Day Pro Trial
                            </span>

                            <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold mb-3 sm:mb-4 leading-tight text-white">
                                Ready to Earn From Your Files?
                            </h2>
                            <p className="text-orange-50 text-base sm:text-lg mb-6 sm:mb-8 max-w-xl mx-auto px-2">
                                Join 15,000+ creators already monetizing their digital files
                                with VaultSend. Upload your first file free —
                                no credit card required.
                            </p>

                            <AnimatePresence mode="wait">
                                {!submitted ? (
                                    <motion.form
                                        key="form"
                                        initial={{ opacity: 1 }}
                                        exit={{ opacity: 0, y: -10 }}
                                        onSubmit={handleSubmit}
                                        className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto"
                                    >
                                        <Input
                                            type="email"
                                            placeholder="Enter your email..."
                                            value={email}
                                            onChange={e => setEmail(e.target.value)}
                                            required
                                            className="flex-1 bg-white/15 border-white/25 text-white
                                                     placeholder-orange-100/60 focus:border-white
                                                     focus:ring-white/20 rounded-xl"
                                        />
                                        <Button type="submit"
                                            className="bg-white text-orange-700 font-semibold
                                                     hover:bg-gray-100 rounded-xl px-6 sm:px-7 whitespace-nowrap">
                                            Get Free Access
                                        </Button>
                                    </motion.form>
                                ) : (
                                    <motion.div
                                        key="success"
                                        initial={{ opacity: 0, scale: 0.9 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        className="flex items-center justify-center gap-3
                                                 bg-green-500/15 border border-green-400/40
                                                 rounded-xl px-5 sm:px-6 py-4 max-w-md mx-auto"
                                    >
                                        <CheckCircle className="w-5 h-5 text-green-300 flex-shrink-0" />
                                        <span className="text-green-100 font-medium text-sm">
                                            You're on the list! We'll be in touch soon.
                                        </span>
                                    </motion.div>
                                )}
                            </AnimatePresence>

                            <p className="text-orange-100/80 text-xs mt-4 sm:mt-5">
                                Free forever on the Starter plan. Upgrade anytime. 🔒
                            </p>
                        </div>
                    </motion.div>
                </div>
            </Section>

            {/* FOOTER */}
            <footer className={`relative z-10 border-t ${t.border} py-12 sm:py-16 px-4 sm:px-6`}>
                <div className="max-w-6xl mx-auto">
                    <div className="grid grid-cols-2 md:grid-cols-5 gap-8 sm:gap-10 mb-10 sm:mb-14">
                        <div className="col-span-2 space-y-4">
                            <Link to="/" className="flex items-center gap-2.5">
                                <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-orange-500 to-amber-500 flex items-center justify-center">
                                    <Upload className="w-4 h-4 text-white" />
                                </div>
                                <span className={`text-lg font-bold ${t.text}`}>VaultSend</span>
                            </Link>
                            <p className={`${t.textSubtle} text-sm leading-relaxed max-w-xs`}>
                                The securest way to share files and get paid. Built for
                                creators, freelancers, and businesses worldwide.
                            </p>
                            <div className="flex items-center gap-3">
                                {[
                                    { icon: <Twitter className="w-4 h-4" />, href: '#' },
                                    { icon: <Github className="w-4 h-4" />, href: '#' },
                                    { icon: <Linkedin className="w-4 h-4" />, href: '#' },
                                ].map((s, i) => (
                                    <a key={i} href={s.href}
                                        className={`w-9 h-9 rounded-xl ${t.bgRaised} border ${t.borderStrong}
                                                  flex items-center justify-center ${t.textMuted}
                                                  hover:${theme === 'dark' ? 'text-white' : 'text-gray-900'} ${t.bgRaisedHover} transition-all`}>
                                        {s.icon}
                                    </a>
                                ))}
                            </div>
                        </div>

                        {[
                            { title: 'Product', links: ['Features', 'Pricing', 'Changelog', 'Roadmap'] },
                            { title: 'Company', links: ['About', 'Blog', 'Careers', 'Press'] },
                            { title: 'Legal', links: ['Privacy Policy', 'Terms of Service', 'Cookie Policy', 'Compliance'] },
                        ].map(col => (
                            <div key={col.title} className="space-y-3 sm:space-y-4">
                                <h4 className={`${t.text} text-sm font-semibold`}>{col.title}</h4>
                                <ul className="space-y-2 sm:space-y-2.5">
                                    {col.links.map(l => (
                                        <li key={l}>
                                            <a href="#" className={`${t.textSubtle} text-sm hover:${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'} transition-colors`}>
                                                {l}
                                            </a>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        ))}
                    </div>

                    <Separator className={`${t.divider} mb-6 sm:mb-8`} />

                    <div className="flex flex-col md:flex-row items-center justify-between gap-4">
                        <p className={`${t.textFaint} text-xs sm:text-sm text-center md:text-left`}>
                            © 2026 VaultSend, Inc. All rights reserved.
                        </p>
                        <div className="flex flex-wrap justify-center md:justify-end items-center gap-2 sm:gap-3">
                            {['🔒 AES-256 Encrypted', '💳 PCI-DSS Compliant', '🌐 GDPR Ready'].map(b => (
                                <span key={b}
                                    className={`text-[10px] sm:text-xs ${t.textFaint} ${t.bgRaised} border ${t.border} rounded-full px-2.5 sm:px-3 py-1`}>
                                    {b}
                                </span>
                            ))}
                        </div>
                    </div>
                </div>
            </footer>
        </div>
    );
};

//  EXPORT — wrapped in ThemeProvider

const LandingPage = () => (
    <ThemeProvider>
        <LandingPageInner />
    </ThemeProvider>
);

export default LandingPage;
