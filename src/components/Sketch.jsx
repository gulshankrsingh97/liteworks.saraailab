import React from 'react';
import { ReactP5Wrapper } from '@p5-wrapper/react';

function Sketch({ isPlaying }) {
  const sketch = (p5) => {
    let mic;
    let fft;
    let circles = [];
    let prevSpectrum;
    let particles = [];
    let trails = [];
    let energyFields = [];
    let beatDetector;
    let mysticalEntities = [];
    let audioHistory = [];
    let spectralHistory = [];
    let mysticalMode = false;
    let beatDots = [];

    p5.setup = () => {
      p5.createCanvas(p5.windowWidth, p5.windowHeight);
      p5.angleMode(p5.DEGREES);
      p5.colorMode(p5.HSB, 360, 100, 100);
      p5.frameRate(60);
      
      // Initialize audio components
      try {
        mic = new p5.AudioIn();
        mic.setInput();
        fft = new p5.FFT(0.8, 1024);
        fft.setInput(mic);
        
        // Initialize beat detector
        beatDetector = new BeatDetector();
        
        // Initialize visual elements
        for (let i = 0; i < 3; i++) {
          mysticalEntities.push(new MysticalEntity(
            i * p5.width / 3 + p5.width / 6, 
            p5.height / 2, 
            i
          ));
        }
        
        initializeParticleSystems();
        initializeEnergyFields();
        initializeBeatDots();
        
        console.log('Audio system initialized. Click to start microphone.');
        
      } catch (error) {
        console.error('Audio initialization failed:', error);
      }
    };

    p5.mousePressed = () => {
      // Start audio context on user interaction (required by modern browsers)
      if (mic && !mic.enabled) {
        try {
          mic.start();
          console.log('Microphone started successfully');
        } catch (error) {
          console.error('Failed to start microphone:', error);
          drawMysticalMessage('Microphone permission denied. Please allow microphone access and refresh the page.');
        }
      }
    };

    p5.touchStarted = () => {
      // Also handle touch for mobile devices
      if (mic && !mic.enabled) {
        try {
          mic.start();
          console.log('Microphone started via touch');
        } catch (error) {
          console.error('Failed to start microphone:', error);
          drawMysticalMessage('Microphone permission denied. Please allow microphone access and refresh the page.');
        }
      }
    };

    p5.draw = () => {
      // Create dynamic background
      createMysticalBackground();

      // Always process audio if microphone is available and enabled
      if (mic && mic.enabled) {
        let audioLevel = mic.getLevel();
        
        if (audioLevel > 0.001) {
          // Enhanced audio analysis
          let waveform = fft.waveform();
          let spectrum = fft.analyze();
          let spectralFlux = calculateSpectralFlux(spectrum, prevSpectrum);
          
          // Beat detection
          let beat = beatDetector.detectBeat(spectrum);
          
          // Update audio history for smooth transitions
          updateAudioHistory(waveform, spectrum);
          
          // Analyze frequency bands
          let frequencyBands = analyzeFrequencyBands(spectrum);
          
          // Update mystical entities with audio data
          mysticalEntities.forEach((entity, i) => {
            entity.update(spectralFlux, frequencyBands[i], beat, audioLevel);
            entity.display();
          });
          
          // Update and display beat-responsive RGB dots
          updateBeatDots(spectrum, beat, audioLevel);
          
          // Update and display particle systems
          updateParticleSystems(frequencyBands, beat);
          
          // Update and display energy fields
          updateEnergyFields(spectrum, beat);
          
          // Draw waveform visualization
          drawMysticalWaveform(waveform, frequencyBands);
          
          prevSpectrum = spectrum;

          // Toggle mystical mode based on audio intensity
          if (audioLevel > 0.3) {
            mysticalMode = true;
          } else if (audioLevel < 0.05) {
            mysticalMode = false;
          }
          
        } else {
          // Low audio level - show subtle animation
          mysticalEntities.forEach((entity, i) => {
            entity.update(
              20 + p5.sin(p5.frameCount * 0.01 + i) * 10,
              [0.1, 0.2, 0.1],
              false,
              0.05
            );
            entity.display();
          });
          
          updateBeatDots([], false, 0.05);
        }
        
      } else if (mic && !mic.enabled) {
        // Show message to click for microphone permission
        drawMysticalMessage('Click anywhere to enable microphone and start live audio visualization');
      } else {
        // No microphone available - show idle state
        drawMysticalIdleState();
      }
    };

    p5.windowResized = () => {
      p5.resizeCanvas(p5.windowWidth, p5.windowHeight);
    };

    // Enhanced audio analysis functions
    function calculateSpectralFlux(currentSpectrum, previousSpectrum) {
      let sum = 0;
      if (!previousSpectrum) previousSpectrum = new Array(currentSpectrum.length).fill(0);
      for (let i = 0; i < currentSpectrum.length; i++) {
        let diff = currentSpectrum[i] - previousSpectrum[i];
        sum += diff > 0 ? diff : 0;
      }
      return sum;
    }

    function analyzeFrequencyBands(spectrum) {
      let bands = [];
      let bandSize = Math.floor(spectrum.length / 3);
      
      for (let i = 0; i < 3; i++) {
        let start = i * bandSize;
        let end = Math.min((i + 1) * bandSize, spectrum.length);
        let sum = 0;
        for (let j = start; j < end; j++) {
          sum += spectrum[j];
        }
        bands.push(sum / (end - start) / 255);
      }
      return bands;
    }

    function updateAudioHistory(waveform, spectrum) {
      audioHistory.push(waveform.slice());
      spectralHistory.push(spectrum.slice());
      
      if (audioHistory.length > 10) audioHistory.shift();
      if (spectralHistory.length > 10) spectralHistory.shift();
    }

    // Beat Detection Class
    class BeatDetector {
      constructor() {
        this.energyHistory = [];
        this.beatThreshold = 1.3;
        this.beatDecayRate = 0.98;
        this.beatMin = 0.15;
      }

      detectBeat(spectrum) {
        // Calculate energy in different frequency bands
        let energy = this.calculateEnergy(spectrum);
        this.energyHistory.push(energy);
        
        if (this.energyHistory.length > 43) {
          this.energyHistory.shift();
        }

        if (this.energyHistory.length < 43) return false;

        let averageEnergy = this.energyHistory.slice(0, -1).reduce((a, b) => a + b, 0) / (this.energyHistory.length - 1);
        let variance = this.calculateVariance(this.energyHistory.slice(0, -1), averageEnergy);
        let c = (-0.0025714 * variance) + 1.5142857;
        
        return energy > (c * averageEnergy) && energy > this.beatMin;
      }

      calculateEnergy(spectrum) {
        let sum = 0;
        for (let i = 0; i < spectrum.length; i++) {
          sum += spectrum[i] * spectrum[i];
        }
        return sum / spectrum.length;
      }

      calculateVariance(history, average) {
        let sum = 0;
        for (let i = 0; i < history.length; i++) {
          sum += Math.pow(history[i] - average, 2);
        }
        return sum / history.length;
      }
    }

    // Mystical Entity Class (Enhanced 3 dots)
    class MysticalEntity {
      constructor(x, y, index) {
        this.x = x;
        this.y = y;
        this.index = index;
        this.baseX = x;
        this.baseY = y;
        this.color = p5.color((index * 120 + p5.random(60)) % 360, 100, 100);
        this.hueIncrement = p5.random(0.5, 2.0);
        this.radius = 30;
        this.minRadius = 5;
        this.maxRadius = 200;
        this.aura = 0;
        this.energy = 0;
        this.trails = [];
        this.particles = [];
        this.pulsePhase = 0;
        this.rotation = 0;
        this.mysticalSymbols = ['◉', '◈', '◊', '◈', '◉'];
      }

      update(spectralFlux, frequencyBand, beat, audioLevel) {
        // Enhanced audio responsiveness
        this.energy = p5.map(spectralFlux, 0, 1000, 0, 1);
        this.aura = p5.map(frequencyBand, 0, 1, 0, 200);
        
        // Dynamic radius based on audio intensity
        let targetRadius = p5.map(audioLevel, 0, 1, this.minRadius, this.maxRadius);
        this.radius = p5.lerp(this.radius, targetRadius, 0.15);
        
        // Enhanced movement based on audio
        let movementIntensity = audioLevel * 100;
        this.x = this.baseX + p5.sin(p5.frameCount * 0.02 + this.index * 120) * movementIntensity;
        this.y = this.baseY + p5.cos(p5.frameCount * 0.015 + this.index * 90) * movementIntensity * 0.7;
        
        // Rotation speed based on audio level
        this.rotation += (this.energy + audioLevel) * 3;
        
        // Color changes based on frequency and volume
        let hueShift = frequencyBand * 60 + audioLevel * 30;
        this.color = p5.color(
          (p5.hue(this.color) + this.hueIncrement + hueShift) % 360, 
          70 + this.energy * 30, 
          50 + this.energy * 50
        );
        
        // Create particles on beat with intensity based on audio level
        if (beat) {
          this.createBeatParticles(audioLevel);
        }
        
        // Update trails with audio responsiveness
        this.updateTrails(audioLevel);
        
        // Update existing particles
        this.updateParticles();
      }

      createBeatParticles(audioLevel = 0.5) {
        let particleCount = Math.floor(8 + audioLevel * 12); // More particles with higher audio
        for (let i = 0; i < particleCount; i++) {
          let angle = (360 / particleCount) * i;
          let speed = 2 + audioLevel * 4; // Faster particles with higher audio
          let particle = new MysticalParticle(
            this.x, this.y, 
            p5.cos(angle) * speed, 
            p5.sin(angle) * speed,
            this.color
          );
          this.particles.push(particle);
        }
      }

      updateTrails(audioLevel = 0.1) {
        // Trail frequency based on audio level
        let trailFrequency = audioLevel > 0.1 ? 1 : 3; // More frequent trails with audio
        if (p5.frameCount % trailFrequency === 0) {
          this.trails.push({x: this.x, y: this.y, alpha: 1.0});
        }
        
        // Trail length based on audio level
        let maxTrails = Math.floor(15 + audioLevel * 10);
        if (this.trails.length > maxTrails) {
          this.trails.shift();
        }
        
        // Fade trails based on audio intensity
        let fadeRate = audioLevel > 0.2 ? 0.88 : 0.92; // Faster fade with audio
        this.trails.forEach(trail => {
          trail.alpha *= fadeRate;
        });
      }

      updateParticles() {
        this.particles = this.particles.filter(particle => {
          particle.update();
          return particle.life > 0;
        });
      }

      display() {
        // Draw aura
        if (this.aura > 0) {
          p5.push();
          p5.noFill();
          p5.stroke(this.color);
          p5.strokeWeight(2);
          for (let i = 0; i < 3; i++) {
            let auraRadius = this.aura + i * 20;
            let alpha = p5.map(i, 0, 2, 100, 20);
            p5.stroke(this.color._getAlpha(alpha));
            p5.ellipse(this.x, this.y, auraRadius * 2, auraRadius * 2);
          }
          p5.pop();
        }
        
        // Draw trails
        this.trails.forEach((trail, i) => {
          if (i > 0) {
            p5.stroke(this.color._getAlpha(trail.alpha * 255));
            p5.strokeWeight(3);
            p5.line(trail.x, trail.y, this.trails[i-1].x, this.trails[i-1].y);
          }
        });
        
        // Draw main entity
        p5.push();
        p5.translate(this.x, this.y);
        p5.rotate(this.rotation);
        
        // Inner glow
        p5.noStroke();
        p5.fill(this.color._getAlpha(100));
        p5.ellipse(0, 0, this.radius * 1.5, this.radius * 1.5);
        
        // Main body
        p5.fill(this.color);
        p5.ellipse(0, 0, this.radius * 2, this.radius * 2);
        
        // Mystical symbol
        p5.fill(255);
        p5.textAlign(p5.CENTER, p5.CENTER);
        p5.textSize(this.radius * 0.8);
        p5.text(this.mysticalSymbols[this.index], 0, 0);
        
        // Energy rings
        if (this.energy > 0.3) {
          p5.noFill();
          p5.stroke(255);
          p5.strokeWeight(1);
          for (let i = 0; i < 3; i++) {
            let ringRadius = this.radius + i * 10;
            let alpha = p5.map(i, 0, 2, 200, 50);
            p5.stroke(255, alpha);
            p5.ellipse(0, 0, ringRadius * 2, ringRadius * 2);
          }
        }
        
        p5.pop();
        
        // Draw particles
        this.particles.forEach(particle => particle.display());
      }
    }

    // Mystical Particle Class
    class MysticalParticle {
      constructor(x, y, vx, vy, color) {
        this.x = x;
        this.y = y;
        this.vx = vx;
        this.vy = vy;
        this.color = color;
        this.life = 1.0;
        this.decay = 0.02;
        this.size = p5.random(2, 6);
      }

      update() {
        this.x += this.vx;
        this.y += this.vy;
        this.vx *= 0.98;
        this.vy *= 0.98;
        this.life -= this.decay;
        this.size *= 0.99;
      }

      display() {
        p5.push();
        p5.fill(this.color._getAlpha(this.life * 255));
        p5.noStroke();
        p5.ellipse(this.x, this.y, this.size * 2, this.size * 2);
        p5.pop();
      }
    }

    // Mystical Background and Effects Functions
    function createMysticalBackground() {
      // Optimized background with fewer iterations
      let time = p5.frameCount * 0.01;
      
      // Create dynamic gradient background with reduced iterations
      for (let y = 0; y < p5.height; y += 4) { // Reduced from 2 to 4 for performance
        let inter = p5.map(y, 0, p5.height, 0, 1);
        let c1 = p5.color(240, 20, 10); // Deep purple
        let c2 = p5.color(280, 30, 5);  // Dark blue
        let c3 = p5.color(200, 40, 8);  // Dark teal
        
        let color;
        if (inter < 0.5) {
          color = p5.lerpColor(c1, c2, inter * 2);
        } else {
          color = p5.lerpColor(c2, c3, (inter - 0.5) * 2);
        }
        
        p5.stroke(color);
        p5.strokeWeight(4); // Match the step size
        p5.line(0, y, p5.width, y);
      }
      
      // Optimized particle generation
      if (p5.frameCount % 5 === 0 && particles.length < 30) { // Limit particles and reduce frequency
        particles.push(new FloatingParticle());
      }
      
      // Update and display floating particles with performance optimization
      particles = particles.filter(particle => {
        particle.update();
        if (particle.life > 0.1) { // Only display if visible enough
          particle.display();
        }
        return particle.life > 0;
      });
    }

    class FloatingParticle {
      constructor() {
        this.x = p5.random(p5.width);
        this.y = p5.height + 10;
        this.vx = p5.random(-0.5, 0.5);
        this.vy = p5.random(-1, -0.5);
        this.life = 1.0;
        this.decay = p5.random(0.005, 0.015);
        this.color = p5.color(p5.random(200, 300), 60, 80);
        this.size = p5.random(1, 3);
      }

      update() {
        this.x += this.vx;
        this.y += this.vy;
        this.life -= this.decay;
      }

      display() {
        p5.fill(this.color._getAlpha(this.life * 255));
        p5.noStroke();
        p5.ellipse(this.x, this.y, this.size * 2, this.size * 2);
      }
    }

    function initializeParticleSystems() {
      particles = [];
      // Reduced initial particle count for better performance
      for (let i = 0; i < 20; i++) {
        particles.push(new FloatingParticle());
      }
    }

    function initializeEnergyFields() {
      energyFields = [];
      for (let i = 0; i < 3; i++) {
        energyFields.push(new EnergyField(i));
      }
    }

    class EnergyField {
      constructor(index) {
        this.index = index;
        this.energy = 0;
        this.color = p5.color((index * 120) % 360, 80, 80);
        this.points = [];
        this.generatePoints();
      }

      generatePoints() {
        this.points = [];
        let centerX = (this.index + 1) * p5.width / 4;
        let centerY = p5.height / 2;
        
        for (let i = 0; i < 20; i++) {
          let angle = (360 / 20) * i;
          let radius = p5.random(50, 100);
          this.points.push({
            x: centerX + p5.cos(angle) * radius,
            y: centerY + p5.sin(angle) * radius,
            baseRadius: radius
          });
        }
      }

      update(spectrum, beat) {
        this.energy = p5.map(spectrum[this.index * 100], 0, 255, 0, 1);
        
        this.points.forEach((point, i) => {
          let wave = p5.sin(p5.frameCount * 0.02 + i * 0.5) * this.energy * 30;
          point.currentRadius = point.baseRadius + wave;
          
          if (beat) {
            point.currentRadius += 50;
          }
        });
      }

      display() {
        if (this.energy < 0.1) return;
        
        p5.push();
        p5.noFill();
        p5.stroke(this.color._getAlpha(this.energy * 200));
        p5.strokeWeight(2);
        
        p5.beginShape();
        this.points.forEach(point => {
          p5.vertex(point.x, point.y);
        });
        p5.endShape(p5.CLOSE);
        
        // Draw energy lines
        p5.stroke(this.color._getAlpha(this.energy * 150));
        p5.strokeWeight(1);
        for (let i = 0; i < this.points.length; i++) {
          let next = (i + 1) % this.points.length;
          p5.line(this.points[i].x, this.points[i].y, this.points[next].x, this.points[next].y);
        }
        
        p5.pop();
      }
    }

    function updateParticleSystems(frequencyBands, beat) {
      // Update floating particles based on audio
      particles.forEach(particle => {
        if (beat) {
          particle.vy *= 1.5;
        }
        particle.vx += (frequencyBands[0] - 0.5) * 0.1;
      });
    }

    function updateEnergyFields(spectrum, beat) {
      energyFields.forEach(field => {
        field.update(spectrum, beat);
        field.display();
      });
    }

    function drawMysticalWaveform(waveform, frequencyBands) {
      p5.push();
      p5.noFill();
      
      // Dynamic stroke weight based on audio intensity
      let strokeWeight = 1 + (frequencyBands.reduce((a, b) => a + b, 0) / frequencyBands.length) * 3;
      p5.strokeWeight(strokeWeight);
      
      // Draw multiple waveform layers for depth
      for (let layer = 0; layer < 3; layer++) {
        let alpha = p5.map(layer, 0, 2, 255, 100);
        let offset = layer * 2;
        
        for (let i = 0; i < waveform.length - 1; i++) {
          let x1 = p5.map(i, 0, waveform.length, 0, p5.width);
          let y1 = p5.map(waveform[i], -1, 1, p5.height * 0.8, p5.height * 0.2) + offset;
          let x2 = p5.map(i + 1, 0, waveform.length, 0, p5.width);
          let y2 = p5.map(waveform[i + 1], -1, 1, p5.height * 0.8, p5.height * 0.2) + offset;
          
          // Dynamic color based on frequency bands
          let hue = p5.map(i, 0, waveform.length, 200, 300) + layer * 20;
          let brightness = p5.map(Math.abs(waveform[i]), 0, 1, 40, 100);
          p5.stroke(hue % 360, 80, brightness, alpha);
          
          p5.line(x1, y1, x2, y2);
        }
      }
      
      p5.pop();
    }

    function drawMysticalMessage(message) {
      p5.push();
      p5.fill(255, 100);
      p5.noStroke();
      p5.textAlign(p5.CENTER, p5.CENTER);
      p5.textSize(20);
      
      // Add mystical glow effect
      p5.fill(0, 0, 0, 100);
      p5.rect(p5.width/2 - 200, p5.height - 80, 400, 40);
      
      p5.fill(300, 80, 90);
      p5.text(message, p5.width / 2, p5.height - 60);
      p5.pop();
    }

    function drawMysticalIdleState() {
      p5.push();
      p5.fill(300, 60, 80);
      p5.noStroke();
      p5.textAlign(p5.CENTER, p5.CENTER);
      p5.textSize(28);
      p5.text('Awaken the Mystical Realm', p5.width / 2, p5.height / 2 - 20);
      
      p5.textSize(16);
      p5.fill(300, 40, 60);
      p5.text('Press "Start Visualization" to begin your journey', p5.width / 2, p5.height / 2 + 20);
      
      // Draw mystical symbols
      let symbols = ['◉', '◈', '◊', '◈', '◉'];
      for (let i = 0; i < 5; i++) {
        let x = p5.width/2 + (i - 2) * 60;
        let y = p5.height/2 + 60;
        p5.textSize(24);
        p5.fill(300, 80, 90, 150);
        p5.text(symbols[i], x, y);
      }
      p5.pop();
    }

    // Beat-Responsive RGB Dots
    function initializeBeatDots() {
      beatDots = [];
      for (let i = 0; i < 2; i++) {
        beatDots.push(new BeatDot(
          p5.width * (0.25 + i * 0.5), // Position dots at 25% and 75% of screen width
          p5.height * 0.2, // Position at 20% from top
          i
        ));
      }
    }

    class BeatDot {
      constructor(x, y, index) {
        this.x = x;
        this.y = y;
        this.index = index;
        this.radius = 30;
        this.minRadius = 20;
        this.maxRadius = 120;
        this.color = p5.color(0, 100, 100); // Start with red
        this.hue = 0;
        this.hueSpeed = 2;
        this.beatIntensity = 0;
        this.pulsePhase = 0;
        this.glowRadius = 0;
        this.maxGlowRadius = 80;
      }

      update(spectrum, beat, audioLevel) {
        // Update hue for RGB color cycling
        this.hue = (this.hue + this.hueSpeed) % 360;
        
        if (spectrum && spectrum.length > 0) {
          // Calculate beat intensity from different frequency ranges
          let lowFreq = spectrum.slice(0, spectrum.length / 3).reduce((a, b) => a + b, 0);
          let midFreq = spectrum.slice(spectrum.length / 3, 2 * spectrum.length / 3).reduce((a, b) => a + b, 0);
          let highFreq = spectrum.slice(2 * spectrum.length / 3).reduce((a, b) => a + b, 0);
          
          // Use different frequency ranges for each dot
          let frequencyValue = this.index === 0 ? lowFreq : highFreq;
          this.beatIntensity = p5.map(frequencyValue, 0, 255 * (spectrum.length / 3), 0, 1);
        } else {
          // Fallback animation when no audio
          this.beatIntensity = 0.3 + 0.2 * p5.sin(p5.frameCount * 0.02 + this.index * 120);
        }
        
        // Update radius based on beat intensity and audio level
        let targetRadius = p5.map(this.beatIntensity, 0, 1, this.minRadius, this.maxRadius);
        this.radius = p5.lerp(this.radius, targetRadius, 0.2);
        
        // Beat response
        if (beat) {
          this.radius *= 1.5;
          this.glowRadius = this.maxGlowRadius;
          this.hueSpeed = 5; // Speed up color change on beat
        } else {
          this.glowRadius *= 0.9; // Fade glow
          this.hueSpeed = p5.lerp(this.hueSpeed, 2, 0.1); // Return to normal speed
        }
        
        // Update color
        let saturation = 60 + this.beatIntensity * 40;
        let brightness = 70 + this.beatIntensity * 30;
        this.color = p5.color(this.hue, saturation, brightness);
        
        // Update pulse phase
        this.pulsePhase += 0.1;
      }

      display() {
        p5.push();
        
        // Draw glow effect
        if (this.glowRadius > 5) {
          p5.noStroke();
          p5.fill(this.color._getAlpha(50));
          p5.ellipse(this.x, this.y, this.glowRadius * 2, this.glowRadius * 2);
        }
        
        // Draw outer ring
        p5.noFill();
        p5.stroke(this.color);
        p5.strokeWeight(3);
        p5.ellipse(this.x, this.y, this.radius * 2.2, this.radius * 2.2);
        
        // Draw main dot
        p5.noStroke();
        p5.fill(this.color);
        p5.ellipse(this.x, this.y, this.radius * 2, this.radius * 2);
        
        // Draw inner highlight
        p5.fill(255, 100);
        p5.ellipse(this.x - this.radius * 0.3, this.y - this.radius * 0.3, this.radius * 0.4, this.radius * 0.4);
        
        // Draw beat indicator
        if (this.beatIntensity > 0.7) {
          p5.fill(255, 255, 255);
          p5.textAlign(p5.CENTER, p5.CENTER);
          p5.textSize(this.radius * 0.3);
          p5.text('♪', this.x, this.y);
        }
        
        p5.pop();
      }
    }

    function updateBeatDots(spectrum, beat, audioLevel) {
      beatDots.forEach(dot => {
        dot.update(spectrum, beat, audioLevel);
        dot.display();
      });
    }
  };

  return React.createElement(ReactP5Wrapper, { sketch: sketch });
}

export default Sketch;
