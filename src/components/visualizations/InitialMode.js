export const setupInitialMode = (p5) => {
  const particles = [];
  for (let i = 0; i < 150; i++) {
    particles.push({
      x: p5.random(p5.width),
      y: p5.random(p5.height),
      vx: p5.random(-0.8, 0.8),
      vy: p5.random(-0.8, 0.8),
      size: p5.random(2, 5),
      offset: p5.random(1000)
    });
  }
  return { particles, time: 0 };
};

export const drawInitialMode = (p5, data) => {
  p5.background(220, 20, 10, 100);
  
  data.time += 0.01;
  
  data.particles.forEach((part) => {
    const noiseVal = p5.noise(part.x * 0.005, part.y * 0.005, data.time);
    part.x += p5.map(noiseVal, 0, 1, -1, 1) + part.vx * 0.3;
    part.y += p5.sin(data.time + part.offset) * 0.5 + part.vy * 0.3;
    
    if (part.x < -20) part.x = p5.width + 20;
    if (part.x > p5.width + 20) part.x = -20;
    if (part.y < -20) part.y = p5.height + 20;
    if (part.y > p5.height + 20) part.y = -20;
    
    const alpha = 30 + p5.sin(data.time + part.offset) * 20;
    p5.noStroke();
    p5.fill(220, 30, 60, alpha);
    p5.circle(part.x, part.y, part.size);
  });
};
