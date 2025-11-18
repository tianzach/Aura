export const setupNegativeMode = (p5) => {
  return {
    particles: [],
    frameCount: 0,
    time: 0
  };
};

export const drawNegativeMode = (p5, data) => {
  p5.background(0, 0, 0, 60);
  
  data.time += 0.01;
  data.frameCount++;
  
  if (data.frameCount % 2 === 0 && data.particles.length < 300) {
    const numParticles = p5.floor(p5.random(3, 8));
    
    for (let i = 0; i < numParticles; i++) {
      data.particles.push({
        x: p5.random(p5.width),
        y: p5.random(-50, -10),
        vx: p5.random(-1, 1),
        vy: p5.random(1, 4),
        size: p5.random(2, 12),
        hue: p5.random([0, 200, 220, 240]),
        sat: p5.random(0, 15),
        brightness: p5.random(60, 95),
        alpha: p5.random(50, 90),
        life: 1.0,
        rotation: p5.random(p5.TWO_PI),
        rotationSpeed: p5.random(-0.05, 0.05),
        type: p5.random() < 0.7 ? 'circle' : 'streak',
        history: []
      });
    }
  }
  
  p5.colorMode(p5.HSB, 360, 100, 100, 100);
  
  for (let i = data.particles.length - 1; i >= 0; i--) {
    const p = data.particles[i];
    
    p.vy += 0.02;
    p.vx += p5.sin(data.time * 2 + p.y * 0.01) * 0.05;
    
    p.x += p.vx;
    p.y += p.vy;
    p.rotation += p.rotationSpeed;
    p.life -= 0.003;
    
    if (p.type === 'streak') {
      p.history.push({ x: p.x, y: p.y });
      if (p.history.length > 8) {
        p.history.shift();
      }
    }
    
    if (p.y < p5.height + 20 && p.life > 0) {
      const alpha = p.alpha * p.life;
      
      if (p.type === 'circle') {
        p5.noStroke();
        const glowHeight = p.size * 2 + Math.abs(p.vy) * 3;
        const glowWidth = p.size * 1.5;
        p5.fill(p.hue, p.sat * 0.2, 100, alpha * 0.25);
        p5.ellipse(p.x, p.y, glowWidth, glowHeight);
        
        p5.fill(p.hue, p.sat, p.brightness, alpha * 0.9);
        p5.circle(p.x, p.y, p.size);
        
        if (p.size > 5) {
          p5.fill(0, 0, 100, alpha);
          const offsetX = p5.cos(p.rotation) * p.size * 0.15;
          const offsetY = p5.sin(p.rotation) * p.size * 0.15;
          p5.circle(p.x + offsetX, p.y + offsetY, p.size * 0.3);
        }
        
      } else {
        if (p.history.length > 1) {
          for (let k = 0; k < p.history.length - 1; k++) {
            const trailAlpha = alpha * (k / p.history.length) * 0.8;
            const pos1 = p.history[k];
            const pos2 = p.history[k + 1];
            const trailThickness = p.size * (0.3 + k / p.history.length * 0.7);
            
            p5.stroke(p.hue, p.sat * 0.5, p.brightness, trailAlpha);
            p5.strokeWeight(trailThickness);
            p5.line(pos1.x, pos1.y, pos2.x, pos2.y);
          }
        }
        
        p5.stroke(p.hue, p.sat, p.brightness, alpha);
        p5.strokeWeight(p.size * 1.2);
        p5.point(p.x, p.y);
        
        const glowLength = Math.sqrt(p.vx * p.vx + p.vy * p.vy) * 4;
        p5.stroke(0, 0, 100, alpha * 0.3);
        p5.strokeWeight(p.size * 2);
        p5.line(p.x - p.vx * 2, p.y - p.vy * 2, p.x, p.y);
      }
      
    } else {
      data.particles.splice(i, 1);
    }
  }
  
  p5.stroke(0, 0, 70, 20);
  p5.strokeWeight(2);
  for (let i = 0; i < 3; i++) {
    const y = p5.height * (0.2 + i * 0.3);
    const offset = p5.sin(data.time + i) * 50;
    p5.line(0, y + offset, p5.width, y + offset);
  }
};
