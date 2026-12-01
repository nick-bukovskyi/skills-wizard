import {
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from "motion/react";
import { useEffect } from "react";

import { countUp } from "../../theme/motion";

interface CountUpProps {
  value: number;
}

export function CountUp({ value }: CountUpProps) {
  const shouldReduceMotion = useReducedMotion();

  const count = useMotionValue(shouldReduceMotion ? value : 0);
  const rounded = useTransform(count, (latest) => Math.round(latest));

  useEffect(() => {
    const controls = animate(
      count,
      value,
      shouldReduceMotion ? { duration: 0 } : countUp,
    );

    return () => controls.stop();
  }, [count, value, shouldReduceMotion]);

  return <motion.b>{rounded}</motion.b>;
}
