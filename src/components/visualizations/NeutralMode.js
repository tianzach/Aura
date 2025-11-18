export const setupNeutralMode = (p5) => {
  const particles = [];
  
  for (let i = 0; i < 300; i++) {
    particles.push({
      x: p5.random(p5.width),
      y: p5.random(p5.height),
      size: p5.random(2, 6),
      offset: p5.random(1000)
    });
  }
  
  return {
    particles: particles,
    time: 0,
    noiseOffset: 0
  };
};

export const drawNeutralMode = (p5, data) => {
  p5.background(200, 60, 15, 50);
  
  data.time += 0.01;
  data.noiseOffset += 0.005;
  
  data.particles.forEach((part, index) => {
    const noiseVal = p5.noise(
      part.x * 0.003,
      part.y * 0.003,
      data.noiseOffset + index * 0.01
    );
    
    part.x += p5.map(noiseVal, 0, 1, -1.5, 1.5);
    part.y += p5.sin(data.time * 0.5 + part.offset) * 0.8;
    
    if (part.x < -20) part.x = p5.width + 20;
    if (part.x > p5.width + 20) part.x = -20;
    if (part.y < -20) part.y = p5.height + 20;
    if (part.y > p5.height + 20) part.y = -20;
    
    const depth = p5.sin(part.offset + data.time) * 0.5 + 0.5;
    const size = part.size * (0.5 + depth * 1.5);
    
    const hue = 190 + p5.sin(data.time * 0.3 + part.offset) * 20;
    const saturation = 50 + depth * 40;
    const brightness = 40 + depth * 50;
    const alpha = 30 + depth * 50;
    
    p5.noStroke();
    
    p5.fill(hue, saturation * 0.6, brightness * 0.8, alpha * 0.3);
    p5.circle(part.x, part.y, size * 3);
    
    p5.fill(hue, saturation * 0.8, brightness * 0.9, alpha * 0.6);
    p5.circle(part.x, part.y, size * 1.5);
    
    p5.fill(hue, saturation, brightness, alpha);
    p5.circle(part.x, part.y, size);
  });
  
  p5.stroke(200, 70, 60, 20);
  p5.strokeWeight(2);
  p5.noFill();
  
  for (let i = 0; i < 5; i++) {
    p5.beginShape();
    for (let x = 0; x <= p5.width; x += 20) {
      const y = p5.height * (0.3 + i * 0.15) + 
                p5.sin(x * 0.01 + data.time * 0.5 + i) * 30 +
                p5.sin(x * 0.005 + data.time * 0.3) * 20;
      p5.curveVertex(x, y);
    }
    p5.endShape();
  }
};
