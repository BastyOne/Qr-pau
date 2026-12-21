(function () {
  "use strict";

  const cfg = window.GIFT_CONFIG || {};
  const recipient = (cfg.recipientName || "Pau").trim();
  const occasion = (cfg.occasionLabel || "Especial Navidad 2026").trim();
  const voucherCode = (cfg.voucherCode || "NAIL-VIP-2026").trim();
  const whatsappNumber = String(cfg.whatsappNumber || "").replace(/\D/g, "");
  const redeemMessage = (
    cfg.redeemMessage ||
    `¡Hola! Quiero canjear mi Pase VIP de Navidad (${voucherCode}) para ir a hacerme las uñas 💅✨`
  ).trim();

  // Aplicar configuración
  document.getElementById("occasion-label").textContent = occasion;
  document.getElementById("envelope-name").textContent = recipient;
  document.getElementById("card-name").textContent = recipient;
  document.getElementById("modal-name").textContent = recipient;
  document.getElementById("voucher-code").textContent = voucherCode;
  document.getElementById("redeem-message-text").textContent = `"${redeemMessage}"`;

  const whatsappBtn = document.getElementById("whatsapp-btn");
  whatsappBtn.href = whatsappNumber
    ? `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(redeemMessage)}`
    : `https://wa.me/?text=${encodeURIComponent(redeemMessage)}`;

  // --------------------------------------------------------
  // 1. CONFETI PROPIO (sin CDN externo) con nuestra paleta
  // --------------------------------------------------------
  const confettiCanvas = document.getElementById("confetti-canvas");
  const cCtx = confettiCanvas.getContext("2d");
  const PALETTE = ["#6D1A36", "#B57C99", "#E6CDD9", "#E03A7E", "#D9A426", "#7EC8E3"];
  let confettiPieces = [];
  let confettiRaf = null;

  function resizeConfetti() {
    confettiCanvas.width = window.innerWidth;
    confettiCanvas.height = window.innerHeight;
  }

  function burstConfetti(count, originXRatio, originYRatio, spreadRad, baseAngle) {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ox = confettiCanvas.width * originXRatio;
    const oy = confettiCanvas.height * originYRatio;

    for (let i = 0; i < count; i++) {
      const angle = baseAngle + (Math.random() - 0.5) * spreadRad;
      const speed = 5 + Math.random() * 8.5;
      confettiPieces.push({
        x: ox,
        y: oy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1.5,
        w: 6 + Math.random() * 5,
        h: 4 + Math.random() * 4,
        color: PALETTE[i % PALETTE.length],
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.28,
        alpha: 1,
        gravity: 0.22 + Math.random() * 0.08,
        drag: 0.98,
      });
    }

    if (!confettiRaf) animateConfetti();
  }

  function animateConfetti() {
    cCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
    confettiPieces = confettiPieces.filter((p) => p.alpha > 0.02);

    for (const p of confettiPieces) {
      p.vx *= p.drag;
      p.vy = p.vy * p.drag + p.gravity;
      p.x += p.vx;
      p.y += p.vy;
      p.rot += p.vRot;
      p.alpha -= 0.011;

      cCtx.save();
      cCtx.translate(p.x, p.y);
      cCtx.rotate(p.rot);
      cCtx.globalAlpha = Math.max(0, p.alpha);
      cCtx.fillStyle = p.color;
      cCtx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      cCtx.restore();
    }

    if (confettiPieces.length > 0) {
      confettiRaf = requestAnimationFrame(animateConfetti);
    } else {
      confettiRaf = null;
      cCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
    }
  }

  function triggerOpenCelebration() {
    burstConfetti(65, 0.5, 0.6, Math.PI * 0.85, -Math.PI / 2);
    setTimeout(() => {
      burstConfetti(34, 0.05, 0.66, Math.PI * 0.55, -Math.PI / 3);
      burstConfetti(34, 0.95, 0.66, Math.PI * 0.55, (-2 * Math.PI) / 3);
    }, 200);
  }

  // --------------------------------------------------------
  // 2. TRANSICIÓN SOBRE ↔ TARJETA VIP 3D
  // --------------------------------------------------------
  const envelopeScreen = document.getElementById("envelope-screen");
  const cardScreen = document.getElementById("card-screen");
  const unlockTrigger = document.getElementById("unlock-trigger");
  const resetBtn = document.getElementById("reset-btn");

  function unlockGift() {
    if (navigator.vibrate) navigator.vibrate([35, 25, 55]);
    envelopeScreen.classList.remove("visible-screen");
    envelopeScreen.classList.add("hidden-screen");

    setTimeout(() => {
      cardScreen.classList.remove("hidden-screen");
      cardScreen.classList.add("visible-screen");
      triggerOpenCelebration();
    }, 240);
  }

  function resetCard() {
    cardScreen.classList.remove("visible-screen");
    cardScreen.classList.add("hidden-screen");

    setTimeout(() => {
      envelopeScreen.classList.remove("hidden-screen");
      envelopeScreen.classList.add("visible-screen");
    }, 240);
  }

  unlockTrigger.addEventListener("click", unlockGift);
  unlockTrigger.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      unlockGift();
    }
  });
  resetBtn.addEventListener("click", resetCard);

  // --------------------------------------------------------
  // 3. EFECTO 3D TILT + BRILLO HOLOGRÁFICO (MOUSE Y TOUCH)
  // --------------------------------------------------------
  const card = document.getElementById("vip-card");
  const holoLayer = document.getElementById("holo-layer");

  function handleCardMove(clientX, clientY) {
    const rect = card.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;

    holoLayer.style.setProperty("--mouse-x", `${(x / rect.width) * 100}%`);
    holoLayer.style.setProperty("--mouse-y", `${(y / rect.height) * 100}%`);

    const rotateY = (x / rect.width - 0.5) * 16;
    const rotateX = (y / rect.height - 0.5) * -16;
    card.style.transform = `rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.02, 1.02, 1.02)`;
  }

  function resetCardTilt() {
    card.style.transform = "rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)";
    holoLayer.style.setProperty("--mouse-x", "50%");
    holoLayer.style.setProperty("--mouse-y", "50%");
  }

  card.addEventListener("mousemove", (e) => handleCardMove(e.clientX, e.clientY));
  card.addEventListener("mouseleave", resetCardTilt);
  card.addEventListener(
    "touchmove",
    (e) => {
      if (e.touches.length > 0) handleCardMove(e.touches[0].clientX, e.touches[0].clientY);
    },
    { passive: true }
  );
  card.addEventListener("touchend", resetCardTilt);

  // --------------------------------------------------------
  // 4. MODAL DE CANJE Y COPIAR MENSAJE
  // --------------------------------------------------------
  const modal = document.getElementById("redeem-modal");
  const redeemBtn = document.getElementById("redeem-btn");
  const closeModalBtn = document.getElementById("close-modal-btn");
  const copyBtn = document.getElementById("copy-btn");
  const copyBtnText = document.getElementById("copy-btn-text");

  function openRedeemModal() {
    if (navigator.vibrate) navigator.vibrate(25);
    modal.classList.add("is-open");
    burstConfetti(30, 0.5, 0.7, Math.PI * 0.65, -Math.PI / 2);
  }

  function closeRedeemModal() {
    modal.classList.remove("is-open");
  }

  redeemBtn.addEventListener("click", openRedeemModal);
  closeModalBtn.addEventListener("click", closeRedeemModal);
  modal.addEventListener("click", (e) => {
    if (e.target === modal) closeRedeemModal();
  });

  copyBtn.addEventListener("click", async () => {
    let ok = false;
    try {
      await navigator.clipboard.writeText(redeemMessage);
      ok = true;
    } catch {
      const temp = document.createElement("textarea");
      temp.value = redeemMessage;
      temp.style.position = "fixed";
      temp.style.opacity = "0";
      document.body.appendChild(temp);
      temp.select();
      temp.setSelectionRange(0, 99999);
      ok = document.execCommand("copy");
      document.body.removeChild(temp);
    }

    if (ok) {
      copyBtnText.textContent = "¡Mensaje copiado! ✨";
      copyBtn.classList.add("copied");
      setTimeout(() => {
        copyBtnText.textContent = "Copiar mensaje";
        copyBtn.classList.remove("copied");
      }, 2400);
    }
  });

  // --------------------------------------------------------
  // 5. PARTÍCULAS AMBIENTALES (MOSTAZA Y CELESTE)
  // --------------------------------------------------------
  const particlesCanvas = document.getElementById("particles-canvas");
  const pCtx = particlesCanvas.getContext("2d");
  let sparkles = [];

  function resizeParticles() {
    particlesCanvas.width = window.innerWidth;
    particlesCanvas.height = window.innerHeight;
  }

  class Sparkle {
    constructor() {
      this.reset();
    }
    reset() {
      this.x = Math.random() * particlesCanvas.width;
      this.y = Math.random() * particlesCanvas.height;
      this.size = Math.random() * 2.2 + 0.6;
      this.speedY = -(Math.random() * 0.35 + 0.08);
      this.speedX = (Math.random() - 0.5) * 0.18;
      this.alpha = Math.random() * 0.55 + 0.2;
      this.alphaChange = Math.random() * 0.014 + 0.005;
      // Mostaza #D9A426 y Celeste #7EC8E3
      this.color = Math.random() > 0.36 ? "217, 164, 38" : "126, 200, 227";
    }
    update() {
      this.y += this.speedY;
      this.x += this.speedX;
      this.alpha += this.alphaChange;
      if (this.alpha >= 0.85 || this.alpha <= 0.15) this.alphaChange *= -1;
      if (this.y < -10) {
        this.y = particlesCanvas.height + 10;
        this.x = Math.random() * particlesCanvas.width;
      }
    }
    draw() {
      pCtx.beginPath();
      pCtx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      pCtx.fillStyle = `rgba(${this.color}, ${this.alpha})`;
      pCtx.shadowBlur = 8;
      pCtx.shadowColor = `rgba(${this.color}, 0.8)`;
      pCtx.fill();
    }
  }

  function initAmbient() {
    resizeParticles();
    resizeConfetti();
    sparkles = [];
    const count = Math.min(45, Math.floor((particlesCanvas.width * particlesCanvas.height) / 15000));
    for (let i = 0; i < count; i++) sparkles.push(new Sparkle());
  }

  function animateAmbient() {
    pCtx.clearRect(0, 0, particlesCanvas.width, particlesCanvas.height);
    for (const s of sparkles) {
      s.update();
      s.draw();
    }
    requestAnimationFrame(animateAmbient);
  }

  window.addEventListener("resize", () => {
    resizeParticles();
    resizeConfetti();
  });

  initAmbient();
  animateAmbient();
})();
