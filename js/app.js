import { projectData } from "./config.js";

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const boot = document.getElementById("boot");
const app = document.getElementById("app");
const startButton = document.getElementById("start-button");
const progress = document.getElementById("boot-progress");
const progressFill = document.getElementById("boot-progress-fill");

async function typeText(element, text, speed = 28) {
  element.textContent = "";

  for (const character of text) {
    element.textContent += character;
    if (!reducedMotion) await wait(speed);
  }
}

async function runBoot() {
  const elements = [
    document.getElementById("boot-line-1"),
    document.getElementById("boot-line-2"),
    document.getElementById("boot-line-3")
  ];

  for (let index = 0; index < elements.length; index++) {
    await typeText(elements[index], projectData.bootLines[index]);
    if (!reducedMotion) await wait(280);
  }

  progress.hidden = false;
  requestAnimationFrame(() => {
    progressFill.style.width = "100%";
  });

  if (!reducedMotion) await wait(1700);
  startButton.hidden = false;
}

function startApp() {
  boot.classList.add("is-leaving");

  window.setTimeout(() => {
    boot.hidden = true;
    app.hidden = false;
    renderScanner();
    observeSections();
  }, reducedMotion ? 0 : 800);
}

function renderContent() {
  document.getElementById("hero-title").textContent = projectData.hero.title;
  document.getElementById("hero-subtitle").textContent = projectData.hero.subtitle;
  document.getElementById("scan-result").textContent = projectData.scanResult;
  document.getElementById("quiz-question").textContent = projectData.quiz.question;
  document.getElementById("lily-message").textContent = projectData.lilyMessage;
  document.getElementById("final-message").textContent = projectData.finalMessage;

  const traitsList = document.getElementById("traits-list");
  projectData.traits.forEach((trait) => {
    const wrapper = document.createElement("div");
    wrapper.className = "trait";

    const header = document.createElement("div");
    header.className = "trait__header";

    const label = document.createElement("span");
    label.textContent = trait.label;

    const value = document.createElement("span");
    value.textContent = `${trait.value}%`;

    const bar = document.createElement("div");
    bar.className = "trait__bar";

    const fill = document.createElement("div");
    fill.className = trait.critical ? "trait__fill trait__fill--critical" : "trait__fill";
    fill.dataset.value = trait.value;

    header.append(label, value);
    bar.appendChild(fill);
    wrapper.append(header, bar);
    traitsList.appendChild(wrapper);
  });

  const achievementsGrid = document.getElementById("achievements-grid");
  projectData.achievements.forEach((item) => {
    const card = document.createElement("article");
    card.className = "achievement";
    card.innerHTML = `
      <span class="achievement__icon">${item.icon}</span>
      <h3></h3>
      <p></p>
    `;
    card.querySelector("h3").textContent = item.title;
    card.querySelector("p").textContent = item.text;
    achievementsGrid.appendChild(card);
  });

  const memoriesGrid = document.getElementById("memories-grid");
  projectData.memories.forEach((memory) => {
    const card = document.createElement("button");
    card.type = "button";
    card.className = "memory-card";

    const image = document.createElement("img");
    image.src = memory.image;
    image.alt = memory.title;

    const body = document.createElement("div");
    body.className = "memory-card__body";

    const title = document.createElement("h3");
    title.textContent = memory.title;

    const text = document.createElement("p");
    text.textContent = memory.text;

    body.append(title, text);
    card.append(image, body);
    card.addEventListener("click", () => openMemory(memory));
    memoriesGrid.appendChild(card);
  });

  const quizOptions = document.getElementById("quiz-options");
  projectData.quiz.options.forEach((option, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "quiz-option";
    button.textContent = option;
    button.addEventListener("click", () => answerQuiz(index));
    quizOptions.appendChild(button);
  });
}

let scannerPlayed = false;

function renderScanner() {
  if (scannerPlayed) return;
  const scanner = document.getElementById("scanner");

  const observer = new IntersectionObserver((entries) => {
    if (!entries.some((entry) => entry.isIntersecting)) return;
    scannerPlayed = true;

    document.querySelectorAll(".trait__fill").forEach((fill, index) => {
      window.setTimeout(() => {
        fill.style.width = `${fill.dataset.value}%`;
      }, index * 180);
    });

    observer.disconnect();
  }, { threshold: .4 });

  observer.observe(scanner);
}

function answerQuiz(index) {
  const feedback = document.getElementById("quiz-feedback");
  const correct = index === projectData.quiz.correctIndex;

  feedback.textContent = correct
    ? projectData.quiz.correctMessage
    : projectData.quiz.wrongMessage;
}

const modal = document.getElementById("memory-modal");
const modalImage = document.getElementById("modal-image");
const modalTitle = document.getElementById("modal-title");
const modalText = document.getElementById("modal-text");

function openMemory(memory) {
  modalImage.src = memory.image;
  modalImage.alt = memory.title;
  modalTitle.textContent = memory.title;
  modalText.textContent = memory.text;
  modal.hidden = false;
}

function closeMemory() {
  modal.hidden = true;
}

function setupLily() {
  const button = document.getElementById("lily-button");
  const scene = document.getElementById("lily-scene");
  const stem = document.getElementById("stem");
  const leaves = [
    document.getElementById("leaf-left"),
    document.getElementById("leaf-right")
  ];
  const flower = document.getElementById("flower");

  const length = stem.getTotalLength();
  stem.style.strokeDasharray = length;
  stem.style.strokeDashoffset = length;
  stem.style.transition = "stroke-dashoffset 1.8s ease";
  leaves.forEach((leaf) => {
    leaf.style.opacity = "0";
    leaf.style.transition = "opacity .9s ease";
  });

  button.addEventListener("click", async () => {
    button.hidden = true;
    scene.hidden = false;

    requestAnimationFrame(() => {
      stem.style.strokeDashoffset = "0";
    });

    if (!reducedMotion) await wait(1100);
    leaves.forEach((leaf) => { leaf.style.opacity = "1"; });

    if (!reducedMotion) await wait(650);
    flower.style.opacity = "1";
    flower.style.transform = "scale(1)";
  });
}

function observeSections() {
  const elements = document.querySelectorAll(".achievement, .memory-card, .scan-card, .quiz-card, .terminal--final");

  elements.forEach((element) => {
    element.style.opacity = "0";
    element.style.transform = "translateY(22px)";
  });

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.style.transition = "opacity .7s ease, transform .7s ease";
      entry.target.style.opacity = "1";
      entry.target.style.transform = "translateY(0)";
      observer.unobserve(entry.target);
    });
  }, { threshold: .15 });

  elements.forEach((element) => observer.observe(element));
}

function setupBackground() {
  const canvas = document.getElementById("matrix-bg");
  const context = canvas.getContext("2d");
  let width;
  let height;
  let particles = [];

  function resize() {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;

    particles = Array.from({ length: window.innerWidth < 700 ? 35 : 80 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      size: Math.random() * 1.8 + .5,
      speed: Math.random() * .25 + .08
    }));
  }

  function draw() {
    context.clearRect(0, 0, width, height);

    particles.forEach((particle) => {
      particle.y -= particle.speed;

      if (particle.y < -10) {
        particle.y = height + 10;
        particle.x = Math.random() * width;
      }

      context.beginPath();
      context.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
      context.fillStyle = "rgba(110,231,249,.32)";
      context.fill();
    });

    requestAnimationFrame(draw);
  }

  resize();
  draw();

  window.addEventListener("resize", resize);
}

function setupMusic() {
  const button = document.getElementById("sound-toggle");
  const music = document.getElementById("music");
  let playing = false;

  button.addEventListener("click", async () => {
    if (playing) {
      music.pause();
      playing = false;
    } else {
      try {
        await music.play();
        playing = true;
      } catch {
        alert("Agrega una canción llamada music.mp3 dentro de assets/audio.");
      }
    }

    button.setAttribute("aria-pressed", String(playing));
  });
}

document.querySelectorAll("[data-scroll]").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelector(button.dataset.scroll)?.scrollIntoView({ behavior: "smooth" });
  });
});

document.getElementById("modal-close").addEventListener("click", closeMemory);
modal.addEventListener("click", (event) => {
  if (event.target === modal) closeMemory();
});

document.getElementById("restart-button").addEventListener("click", () => {
  window.scrollTo({ top: 0, behavior: "smooth" });
});

startButton.addEventListener("click", startApp);

renderContent();
setupLily();
setupBackground();
setupMusic();
runBoot();
