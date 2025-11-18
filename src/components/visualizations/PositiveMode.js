export const setupPositiveMode = (p5) => {
  return {
    fireworks: [],
    frameCount: 0
  };
};

export const drawPositiveMode = (p5, data) => {
  p5.background(0, 0, 0, 20);
  
  data.frameCount++;
  
  if (data.frameCount % 8 === 0 && data.fireworks.length < 25) {
    data.fireworks.push({
      x: p5.random(p5.width * 0.05, p5.width * 0.95),
      y: p5.random(p5.height * 0.05, p5.height * 0.85),
      particles: [],
      born: data.frameCount,
      baseHue: p5.random([0, 10, 20, 30, 40, 50, 60, 80, 100, 120, 150, 180, 200, 220, 240, 260, 280, 300, 320, 340])
    });
  }

  for (let i = data.fireworks.length - 1; i >= 0; i--) {
    const fw = data.fireworks[i];
    const age = data.frameCount - fw.born;

    if (age === 1) {
      const numParticles = 200;
      for (let j = 0; j < numParticles; j++) {
        const angle = (p5.TWO_PI / numParticles) * j;
        const speed = p5.random(3.6, 10.8);
        
        fw.particles.push({
          x: fw.x,
          y: fw.y,
          vx: p5.cos(angle) * speed,
          vy: p5.sin(angle) * speed,
          life: 1.0,
          hue: fw.baseHue + p5.random(-30, 30),
          thickness: p5.random(2.5, 5),
          history: []
        });
      }
    }

    p5.colorMode(p5.HSB, 360, 100, 100, 100);
    
    for (let j = fw.particles.length - 1; j >= 0; j--) {
      const part = fw.particles[j];
      
      part.x += part.vx;
      part.y += part.vy;
      part.vy += 0.25;
      part.vx *= 0.98;
      part.vy *= 0.98;
      part.life -= 0.005;
      
      part.history.push({ x: part.x, y: part.y });
      if (part.history.length > 8) {
        part.history.shift();
      }

      if (part.life > 0) {
        const alpha = part.life * 100;
        
        if (part.history.length > 1) {
          for (let k = 0; k < part.history.length - 1; k++) {
            const trailAlpha = alpha * (k / part.history.length) * 0.7;
            const pos1 = part.history[k];
            const pos2 = part.history[k + 1];
            const trailThickness = part.thickness * (0.3 + k / part.history.length * 0.7);
            
            p5.stroke(part.hue, 95, 100, trailAlpha);
            p5.strokeWeight(trailThickness);
            p5.line(pos1.x, pos1.y, pos2.x, pos2.y);
          }
        }
        
        p5.stroke(part.hue, 85, 100, alpha);
        p5.strokeWeight(part.thickness * 2);
        p5.point(part.x, part.y);
        
        p5.stroke(0, 0, 100, alpha);
        p5.strokeWeight(part.thickness);
        p5.point(part.x, part.y);
      } else {
        fw.particles.splice(j, 1);
      }
    }

    if (age > 350 || (age > 10 && fw.particles.length === 0)) {
      data.fireworks.splice(i, 1);
    }
  }
};
