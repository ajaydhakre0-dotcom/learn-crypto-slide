
import { createScene } from './scene.js';
import { playIntro } from './animations.js';
import gsap from 'gsap';

createScene();

const slides = [...document.querySelectorAll('.slide')];
let currentSlide = 0;

function showSlide(index) {
  if (index < 0 || index >= slides.length) return;

  slides.forEach((slide, i) => {
    slide.classList.toggle('active', i === index);
  });

  currentSlide = index;

  document.getElementById('counter').textContent =
    `0${index + 1} / 0${slides.length}`;

  const active = slides[index];

  gsap.fromTo(
    active.querySelectorAll('.eyebrow, h1, h2, p, .visual-label'),
    { opacity: 0, y: 35 },
    {
      opacity: 1,
      y: 0,
      duration: 1,
      stagger: 0.15,
      ease: 'power3.out'
    }
  );
}

document.getElementById('next').onclick = () => {
  showSlide(currentSlide + 1);
};

document.getElementById('prev').onclick = () => {
  showSlide(currentSlide - 1);
};

document.getElementById('replay').onclick = () => {
  showSlide(currentSlide);
};

window.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowRight') showSlide(currentSlide + 1);
  if (e.key === 'ArrowLeft') showSlide(currentSlide - 1);
});

showSlide(0);
