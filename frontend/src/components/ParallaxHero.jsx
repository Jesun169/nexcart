import { motion, useScroll, useTransform } from 'framer-motion';
import { useRef } from 'react';

/**
 * Wrap a hero section. Pass `background` as a JSX element (the blur blobs,
 * gradients, images). It will scroll slower than the children.
 */
export const ParallaxHero = ({ children, background, className = '' }) => {
    const ref = useRef(null);
    const { scrollYProgress } = useScroll({
        target: ref,
        offset: ['start start', 'end start'],
    });

    const y = useTransform(scrollYProgress, [0, 1], ['0%', '35%']);
    const opacity = useTransform(scrollYProgress, [0, 0.8, 1], [1, 0.6, 0]);

    return (
        <div ref={ref} className={`relative overflow-hidden ${className}`}>
            {background && (
                <motion.div
                    style={{ y, opacity }}
                    className="absolute inset-0 pointer-events-none"
                >
                    {background}
                </motion.div>
            )}
            <div className="relative z-10">{children}</div>
        </div>
    );
};