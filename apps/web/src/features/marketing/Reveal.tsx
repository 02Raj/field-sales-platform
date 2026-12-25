"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import styles from "@/components/marketing/site.module.css";

export function Reveal({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [phase, setPhase] = useState<"static" | "wait" | "in">("static");

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const rect = node.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.92) {
      setPhase("in");
      return;
    }
    setPhase("wait");
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setPhase("in");
          observer.disconnect();
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const motionClass = phase === "wait" ? styles.revealWait : phase === "in" ? styles.revealIn : "";
  return (
    <div ref={ref} className={`${styles.reveal} ${motionClass} ${className ?? ""}`}>
      {children}
    </div>
  );
}
