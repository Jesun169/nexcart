import { motion, useScroll, useSpring } from 'framer-motion';

export const ScrollProgress = () => {
    const { scrollYProgress } = useScroll();
    const scaleX = useSpring(scrollYProgress, {
        stiffness: 120,
        damping: 30,
        restDelta: 0.001,
    });

    return (
        <motion.div
            style={{
                scaleX,
                transformOrigin: '0%',
                position: 'fixed',
                top: 0,
                left: 0,
                right: 0,
                height: '3px',
                background: 'linear-gradient(90deg, #06b6d4 0%, #3b82f6 50%, #6366f1 100%)',
                zIndex: 100,
                boxShadow: '0 0 12px rgba(6, 182, 212, 0.6)',
            }}
        />
    );
};