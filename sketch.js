/*
  Object Dancers – Week 9 Recitation
  Dancer: Xiao Long Bao, the Soup Dumpling Dancer
  (a steamed dumpling from Shanghai who dances when the steam rises)
*/

let dancer;

function setup() {
  let canvas = createCanvas(800, 500);
  canvas.parent(document.body);
  // the dancer is placed at the center of the canvas
  dancer = new XiaoLongBaoDancer(width / 2, height / 2);
}

function draw() {
  background(35, 38, 52);

  // the dancer is only ever driven by these two calls
  dancer.update();
  dancer.display();
}

// ---------------------------------------------------------------
// Everything the dancer needs lives inside this class.
// It stays inside a 200 x 200 box centered on (startX, startY).
// ---------------------------------------------------------------
class XiaoLongBaoDancer {
  constructor(startX, startY) {
    // position (center of the dance box)
    this.startX = startX;
    this.startY = startY;
    this.x = startX;
    this.y = startY;

    // randomness: every entrance looks a little different
    this.seed = random(1000);
    this.skin = color(random(240, 255), random(222, 238), random(185, 210));
    this.blush = color(255, random(120, 160), random(130, 160));
    this.tempo = random(0.045, 0.07);   // how fast the beat is
    this.numPleats = floor(random(7, 11));
    this.chopstickColor = color(random(150, 200), random(90, 130), 60);

    // state
    this.t = 0;          // dance clock
    this.excite = 0;     // 0 = calm, 1 = very excited (mouse nearby)
    this.eyeX = 0;       // eye look offset
    this.eyeY = 0;
    this.squash = 0;     // squash & stretch amount
    this.sway = 0;
    this.hop = 0;
  }

  update() {
    // the mouse makes the dumpling more excited when it is close
    let d = dist(mouseX, mouseY, this.startX, this.startY);
    let target = constrain(map(d, 250, 40, 0, 1), 0, 1);
    this.excite = lerp(this.excite, target, 0.08);

    // dance clock runs faster when excited
    this.t += this.tempo * (1 + this.excite * 1.2);

    // movement: sin() for the beat, noise() for natural wobble
    let wobble = noise(this.seed, this.t * 0.4) - 0.5;
    this.sway = sin(this.t * 0.5) * 12 + wobble * 6;
    this.hop = abs(sin(this.t)) * (6 + this.excite * 3);
    this.squash = sin(this.t * 2 + HALF_PI) * 0.07;

    this.x = this.startX + constrain(this.sway, -14, 14);
    this.y = this.startY - this.hop + 6;

    // eyes look toward the mouse (limited range)
    let ex = constrain((mouseX - this.startX) / 40, -1, 1) * 3;
    let ey = constrain((mouseY - this.startY) / 40, -1, 1) * 2;
    this.eyeX = lerp(this.eyeX, ex, 0.15);
    this.eyeY = lerp(this.eyeY, ey, 0.15);
  }

  display() {
    push();
    translate(this.x, this.y);

    this.drawSteam();
    this.drawFeet();
    this.drawArms();
    this.drawBody();
    this.drawFace();

    pop();
  }

  // ---------- body parts (all helper methods belong to the class) ----------

  drawSteam() {
    noFill();
    strokeCap(ROUND);
    for (let i = 0; i < 3; i++) {
      let baseX = (i - 1) * 14;
      let a = 120 + this.excite * 80;
      stroke(235, 240, 255, a);
      strokeWeight(3);
      beginShape();
      for (let s = 0; s <= 8; s++) {
        let k = s / 8;
        let rise = -52 - k * 32;
        let drift = (noise(this.seed + i * 10, k * 1.5, this.t * 0.5) - 0.5) * 22 * k
                    + sin(this.t * 1.5 + i + k * 4) * 4 * k;
        curveVertex(baseX + drift, rise);
      }
      endShape();
    }
  }

  drawFeet() {
    noStroke();
    fill(60, 45, 40);
    let kick = sin(this.t) * 6;
    ellipse(-17 + kick * 0.3, 42 + max(0, -kick) * 0.6, 20, 11);
    ellipse(17 + kick * 0.3, 42 + max(0, kick) * 0.6, 20, 11);
  }

  drawArms() {
    // two chopsticks used as arms, waving to the beat
    let wave = sin(this.t * 1.5) * (0.5 + this.excite * 0.5);
    stroke(this.chopstickColor);
    strokeWeight(5);
    strokeCap(ROUND);
    // left arm
    push();
    translate(-42, 2);
    rotate(-0.6 + wave);
    line(0, 0, -38, 0);
    pop();
    // right arm
    push();
    translate(42, 2);
    rotate(0.6 - wave);
    line(0, 0, 38, 0);
    pop();
  }

  drawBody() {
    push();
    scale(1 + this.squash, 1 - this.squash);

    // the bun
    stroke(215, 190, 150);
    strokeWeight(2);
    fill(this.skin);
    ellipse(0, 0, 100, 82);

    // pleats radiating from the top knot
    stroke(205, 175, 130);
    strokeWeight(1.5);
    for (let i = 0; i < this.numPleats; i++) {
      let a = map(i, 0, this.numPleats - 1, PI + 0.5, TWO_PI - 0.5);
      line(cos(a) * 6, -38 + sin(a) * 4 + 2, cos(a) * 36, sin(a) * 30 - 4);
    }
    // top knot
    noStroke();
    fill(this.skin);
    ellipse(0, -38, 14, 12);
    stroke(205, 175, 130);
    strokeWeight(1.5);
    noFill();
    arc(0, -38, 10, 8, PI, TWO_PI);
    pop();
  }

  drawFace() {
    // eyes
    noStroke();
    fill(255);
    ellipse(-14, 2, 15, 17);
    ellipse(14, 2, 15, 17);
    fill(40, 30, 30);
    ellipse(-14 + this.eyeX, 2 + this.eyeY, 8, 10);
    ellipse(14 + this.eyeX, 2 + this.eyeY, 8, 10);
    fill(255);
    ellipse(-15 + this.eyeX, 0 + this.eyeY, 3, 3);
    ellipse(13 + this.eyeX, 0 + this.eyeY, 3, 3);

    // blush grows when excited
    let b = this.blush;
    fill(red(b), green(b), blue(b), 70 + this.excite * 150);
    ellipse(-28, 14, 15, 9);
    ellipse(28, 14, 15, 9);

    // mouth: small smile -> open happy mouth
    let open = 3 + this.excite * 9 + (sin(this.t * 2) * 0.5 + 0.5) * 2;
    fill(150, 50, 60);
    noStroke();
    arc(0, 15, 14, open * 2, 0, PI, CHORD);
  }
}
