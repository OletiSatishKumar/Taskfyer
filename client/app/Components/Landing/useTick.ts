import { useEffect, useState } from "react";

// counts 0..length-1 over and over
export default function useTick(length: number, ms: number) {
  const [tick, setTick] = useState(0);
  useEffect(() => {
    const timer = setInterval(() => setTick((n) => (n + 1) % length), ms);
    return () => clearInterval(timer);
  }, [length, ms]);
  return tick;
}
