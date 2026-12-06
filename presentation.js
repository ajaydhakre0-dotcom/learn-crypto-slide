
/*
====================================================
 LEARN CRYPTO ACADEMY
 BLOCKCHAIN MASTERCLASS PRESENTATION SYSTEM
====================================================

 FEATURES:
 1. Automatic HTML slide detection
 2. Numeric slide sorting
 3. Next / Previous navigation
 4. First / Last slide
 5. Keyboard navigation
 6. Fullscreen
 7. Touch swipe navigation
 8. Progress bar
 9. Slide counter
 10. Automatic title display

====================================================
*/


// ================================================
// 1. AUTOMATIC SLIDE DISCOVERY
// ================================================

// Finds all HTML files in the same folder as this JS.

const slideFiles = import.meta.glob(
  './*.html',
  {
    eager: true,
    query: '?url',
    import: 'default'
  }
);


// ================================================
// 2. FILTER AND SORT SLIDES
// ================================================

const slides = Object.entries(slideFiles)

  .filter(([path]) => {

    const filename = path.split('/').pop();

    // Accept files such as:
    // 01-blockchain-introduction.html
    // 02-what-is-blockchain.html
    // 40-future-of-digital-gold.html

    return /^\d+-.*\.html$/i.test(filename);

  })

  .map(([path,url]) => {

    const filename = path.split('/').pop();

    const number = parseInt(filename.match(/^\d+/)[0],10);

    const title = filename
      .replace(/^\d+-/,'')
      .replace(/\.html$/i,'')
      .replace(/-/g,' ');

    return {
      number,
      filename,
      title,
      url
    };

  })

  .sort((a,b) => {

    return a.number-b.number;

  });


// ================================================
// 3. ELEMENT REFERENCES
// ================================================

const frame = document.getElementById('slideFrame');

const counter = document.getElementById('counter');

const progress = document.getElementById('progress');

const prevBtn = document.getElementById('prevBtn');

const nextBtn = document.getElementById('nextBtn');

const firstBtn = document.getElementById('firstBtn');

const lastBtn = document.getElementById('lastBtn');

const fullscreenBtn = document.getElementById('fullscreenBtn');

const slideTitle = document.getElementById('slideTitle');

const loading = document.getElementById('loading');


// ================================================
// 4. PRESENTATION STATE
// ================================================

let currentSlide = 0;

let loadingTimer = null;

let touchStartX = 0;

let touchEndX = 0;


// ================================================
// 5. INITIALIZE
// ================================================

function initializePresentation(){

  console.log('================================');

  console.log('BLOCKCHAIN MASTERCLASS');

  console.log('Total slides:',slides.length);

  console.table(slides);

  console.log('================================');


  if(slides.length === 0){

    counter.textContent = '0 / 0';

    slideTitle.textContent = 'NO SLIDES FOUND';

    loading.style.display = 'flex';

    loading.textContent =
      'NO NUMBERED HTML SLIDES FOUND';

    console.error(
      'No numbered HTML slide files found.'
    );

    return;

  }

  showSlide(0);

}


// ================================================
// 6. SHOW SLIDE
// ================================================

function showSlide(index){

  if(slides.length === 0) return;

  if(index < 0 || index >= slides.length) return;

  currentSlide = index;

  const slide = slides[currentSlide];


  // Loading indicator

  loading.style.display = 'flex';

  loading.textContent =
    'LOADING SLIDE ' + slide.number;


  clearTimeout(loadingTimer);

  loadingTimer = setTimeout(()=>{

    loading.style.display = 'none';

  },8000);


  // Load selected HTML

  frame.src = slide.url;


  // Counter

  counter.textContent =
    `${currentSlide+1} / ${slides.length}`;


  // Slide title

  slideTitle.textContent =
    `${slide.number} / ${slide.title.toUpperCase()}`;


  // Progress bar

  const percentage =
    ((currentSlide+1)/slides.length)*100;

  progress.style.width = percentage + '%';


  // Button state

  prevBtn.disabled = currentSlide === 0;

  firstBtn.disabled = currentSlide === 0;

  nextBtn.disabled =
    currentSlide === slides.length-1;

  lastBtn.disabled =
    currentSlide === slides.length-1;


  // Update browser title

  document.title =
    `${slide.number} - ${slide.title} | Learn Crypto Academy`;

}


// ================================================
// 7. FRAME LOADED
// ================================================

frame.addEventListener('load',()=>{

  clearTimeout(loadingTimer);

  loading.style.display = 'none';

  console.log(
    'Loaded slide:',
    slides[currentSlide]?.filename
  );

});


// ================================================
// 8. NEXT SLIDE
// ================================================

function nextSlide(){

  if(currentSlide < slides.length-1){

    showSlide(currentSlide+1);

  }

}


// ================================================
// 9. PREVIOUS SLIDE
// ================================================

function previousSlide(){

  if(currentSlide > 0){

    showSlide(currentSlide-1);

  }

}


// ================================================
// 10. FIRST SLIDE
// ================================================

function firstSlide(){

  showSlide(0);

}


// ================================================
// 11. LAST SLIDE
// ================================================

function lastSlide(){

  showSlide(slides.length-1);

}


// ================================================
// 12. GO TO SPECIFIC SLIDE
// ================================================

function goToSlide(number){

  const index = Number(number)-1;

  if(Number.isInteger(index)){

    showSlide(index);

  }

}


// ================================================
// 13. FULLSCREEN
// ================================================

async function toggleFullscreen(){

  try{

    if(!document.fullscreenElement){

      await document.documentElement.requestFullscreen();

    }else{

      await document.exitFullscreen();

    }

  }catch(error){

    console.error(
      'Fullscreen unavailable:',
      error
    );

  }

}


// ================================================
// 14. FULLSCREEN BUTTON LABEL
// ================================================

document.addEventListener(
  'fullscreenchange',
  ()=>{

    fullscreenBtn.textContent =
      document.fullscreenElement
        ? '✕ Exit Fullscreen'
        : '⛶ Fullscreen';

  }
);


// ================================================
// 15. KEYBOARD NAVIGATION
// ================================================

function handleKeys(event){

  const tag = event.target?.tagName;

  if(
    tag === 'INPUT' ||
    tag === 'TEXTAREA' ||
    tag === 'SELECT'
  ){

    return;

  }


  if(
    event.key === 'ArrowRight' ||
    event.key === 'PageDown' ||
    event.key === ' '
  ){

    event.preventDefault();

    nextSlide();

  }

  else if(
    event.key === 'ArrowLeft' ||
    event.key === 'PageUp'
  ){

    event.preventDefault();

    previousSlide();

  }

  else if(event.key === 'Home'){

    event.preventDefault();

    firstSlide();

  }

  else if(event.key === 'End'){

    event.preventDefault();

    lastSlide();

  }

  else if(
    event.key.toLowerCase() === 'f'
  ){

    event.preventDefault();

    toggleFullscreen();

  }

}


// ================================================
// 16. KEYBOARD EVENTS
// ================================================

// Main presentation window

document.addEventListener(
  'keydown',
  handleKeys
);


// Slide iframe window

frame.addEventListener('load',()=>{

  try{

    frame.contentWindow.addEventListener(
      'keydown',
      handleKeys
    );

  }catch(error){

    console.warn(
      'Iframe keyboard navigation error:',
      error
    );

  }

});


// ================================================
// 17. BUTTON EVENTS
// ================================================

prevBtn.addEventListener(
  'click',
  previousSlide
);

nextBtn.addEventListener(
  'click',
  nextSlide
);

firstBtn.addEventListener(
  'click',
  firstSlide
);

lastBtn.addEventListener(
  'click',
  lastSlide
);

fullscreenBtn.addEventListener(
  'click',
  toggleFullscreen
);


// ================================================
// 18. TOUCH SWIPE NAVIGATION
// ================================================

document.addEventListener('touchstart',(event)=>{

  touchStartX =
    event.changedTouches[0].screenX;

},{passive:true});


document.addEventListener('touchend',(event)=>{

  touchEndX =
    event.changedTouches[0].screenX;

  const distance = touchEndX-touchStartX;

  if(Math.abs(distance)>90){

    if(distance<0){

      nextSlide();

    }else{

      previousSlide();

    }

  }

},{passive:true});


// ================================================
// 19. EXTERNAL PRESENTATION API
// ================================================

// Can be used from browser console.

window.presentation = {

  get slides(){

    return slides;

  },

  get total(){

    return slides.length;

  },

  get current(){

    return currentSlide+1;

  },

  next:nextSlide,

  previous:previousSlide,

  first:firstSlide,

  last:lastSlide,

  goTo:goToSlide,

  fullscreen:toggleFullscreen

};


// ================================================
// 20. START
// ================================================

initializePresentation();
