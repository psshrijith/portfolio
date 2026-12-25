import { useEffect, useRef, useState, type MutableRefObject } from 'react';
import Hero from './components/Hero';
import AboutMe from "./components/AboutMe";
import Skills from './components/Skills';
import Activity from './components/Activity';
import ContactDetails from './components/ContactDetails';
import Headers from './components/Headers';
import Projects from './components/Projects';
import Footer from './components/Footer';
import { MotionConfig } from 'framer-motion';

type ThemeMode = 'light' | 'dark';

const THEME_STORAGE_KEY = 'portfolio-theme';

const playThemeSwitchSound = async (nextTheme: ThemeMode, audioContextRef: MutableRefObject<AudioContext | null>) => {
    if (typeof window === 'undefined') {
        return;
    }

    const AudioContextClass =
        window.AudioContext ??
        (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextClass) {
        return;
    }

    const audioContext = audioContextRef.current ?? new AudioContextClass();
    audioContextRef.current = audioContext;

    if (audioContext.state === 'suspended') {
        await audioContext.resume().catch(() => undefined);
    }

    const now = audioContext.currentTime;
    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();

    oscillator.type = 'sine';
    oscillator.frequency.setValueAtTime(nextTheme === 'dark' ? 392 : 523.25, now);
    oscillator.frequency.exponentialRampToValueAtTime(nextTheme === 'dark' ? 196 : 659.25, now + 0.14);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.06, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.2);

    oscillator.connect(gain);
    gain.connect(audioContext.destination);

    oscillator.start(now);
    oscillator.stop(now + 0.22);
};

const getInitialTheme = (): ThemeMode => {
    if (typeof window === 'undefined') {
        return 'light';
    }

    const storedTheme = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (storedTheme === 'light' || storedTheme === 'dark') {
        return storedTheme;
    }

    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
};

function App() {
    const [theme, setTheme] = useState<ThemeMode>(() => getInitialTheme());
    const audioContextRef = useRef<AudioContext | null>(null);

    useEffect(() => {
        document.documentElement.dataset.theme = theme;
        document.documentElement.style.colorScheme = theme;
        try {
            window.localStorage.setItem(THEME_STORAGE_KEY, theme);
        } catch {
            // Ignore storage failures and keep the theme in memory.
        }
    }, [theme]);

    const toggleTheme = () => {
        const nextTheme = theme === 'light' ? 'dark' : 'light';
        setTheme(nextTheme);
        void playThemeSwitchSound(nextTheme, audioContextRef);
    };

    return (
        <MotionConfig reducedMotion="user">
            <Headers theme={theme} onToggleTheme={toggleTheme} />
            <main>
                <Hero />
                <Projects />
                <Skills />
                <Activity />
                <AboutMe />
                <ContactDetails />
            </main>
            <Footer />
        </MotionConfig>
    );
}
export default App;
