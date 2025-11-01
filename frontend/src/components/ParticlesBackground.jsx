import React, { useCallback, useContext } from "react";
import Particles from "react-particles";
import { loadFull } from "tsparticles";
import { ThemeContext } from "../context/ThemeContext";

const ParticlesBackground = ({ variant = 'default' }) => {
  const { darkMode } = useContext(ThemeContext);

  const particlesInit = useCallback(async engine => {
    await loadFull(engine);
  }, []);

  // Choose colors based on theme and variant
  const color = variant === 'features' 
    ? (darkMode ? "#5ad1ff" : "#4263eb") 
    : (darkMode ? "#5a74ed" : "#4263eb");

  return (
    <Particles
      id="tsparticles"
      init={particlesInit}
      options={{
        fpsLimit: 60,
        particles: {
          number: { value: variant === 'features' ? 40 : 50, density: { enable: true, value_area: 800 } },
          color: { value: color },
          shape: { type: ["circle", "triangle"] },
          opacity: { value: 0.25, random: true },
          size: { value: 3, random: true },
          links: { enable: true, distance: 140, color, opacity: 0.18, width: 1 },
          move: { enable: true, speed: 1, outModes: { default: "out" } }
        },
        interactivity: {
          detectsOn: "window",
          events: { onHover: { enable: true, mode: "grab" }, onClick: { enable: true, mode: "push" }, resize: true },
          modes: { grab: { distance: 140, links: { opacity: 0.5 } }, push: { quantity: 4 } }
        },
        detectRetina: true,
        background: { color: { value: "transparent" }, opacity: 0 }
      }}
      style={{ position: "absolute", top: 0, left: 0, width: "100%", height: "100%", zIndex: 0 }}
    />
  );
};

export default ParticlesBackground;