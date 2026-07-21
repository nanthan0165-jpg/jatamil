import React, { useEffect, useState } from "react";

interface Petal {
  id: number;
  left: number;
  delay: number;
  duration: number;
  size: number;
}

export function SakuraPetals() {
  const [petals, setPetals] = useState<Petal[]>([]);

  useEffect(() => {
    // Generate 30 petals with randomized properties
    const newPetals = Array.from({ length: 30 }).map((_, i) => ({
      id: i,
      left: Math.random() * 100, // percentage across screen width
      delay: Math.random() * -20, // negative delay so they start already scattered on-screen
      duration: 12 + Math.random() * 16, // seconds to complete fall
      size: 8 + Math.random() * 10, // px diameter
    }));
    setPetals(newPetals);
  }, []);

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
      {petals.map((petal) => (
        <div
          key={petal.id}
          className="absolute bg-gradient-to-tr from-pink-300/40 via-pink-400/50 to-rose-200/40 shadow-sm animate-fall"
          style={{
            left: `${petal.left}%`,
            width: `${petal.size}px`,
            height: `${petal.size * 0.75}px`,
            borderRadius: "50% 0 50% 50%",
            animationDelay: `${petal.delay}s`,
            animationDuration: `${petal.duration}s`,
            transform: "rotate(45deg)",
          }}
        />
      ))}
    </div>
  );
}
