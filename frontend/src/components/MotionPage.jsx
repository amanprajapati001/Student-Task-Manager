import { motion } from 'framer-motion';

export const MotionPage = ({ children }) => (
  <motion.div
    initial={{ opacity: 0, y: 14 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, y: -10 }}
    transition={{ duration: 0.26, ease: 'easeOut' }}
  >
    {children}
  </motion.div>
);

export const MotionReveal = ({ children, delay = 0, className = '' }) => (
  <motion.div
    className={className}
    initial={{ opacity: 0, y: 18 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, amount: 0.12 }}
    transition={{ duration: 0.32, delay, ease: 'easeOut' }}
  >
    {children}
  </motion.div>
);
