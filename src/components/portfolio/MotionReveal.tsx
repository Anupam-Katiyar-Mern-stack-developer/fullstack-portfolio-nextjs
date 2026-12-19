"use client";

import { motion } from "framer-motion";

interface MotionRevealProps {
    children: React.ReactNode;
    delay?: number;
    y?: number;
    className?: string;
}

export default function MotionReveal({
    children,
    delay = 0,
    y = 20,
    className = "",
}: MotionRevealProps) {
    return (
        <motion.div
            initial={{ opacity: 0, y }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.55, delay, ease: [0.22, 1, 0.36, 1] }}
            className={className}
        >
            {children}
        </motion.div>
    );
}