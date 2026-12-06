
const { chromium } = require("playwright");
const pptxgen = require("pptxgenjs");

async function exportPresentation() {
  const browser = await chromium.launch({ headless: true });

  const page = await browser.newPage({
    viewport: { width: 1920, height: 1080 },
    deviceScaleFactor: 1
  });

  const pptx = new pptxgen();
  pptx.layout = "LAYOUT_WIDE";
  pptx.author = "Learn Crypto Academy";
  pptx.subject = "Blockchain Masterclass";
  pptx.title = "Blockchain Masterclass";
  pptx.company = "Learn Crypto Academy";

  const slides = [
    "index.html",
    "slide-02.html",
    "slide-03.html"
  ];

  for (let i = 0; i < slides.length; i++) {
    const url = `http://localhost:5177/${slides[i]}`;

    console.log(`Exporting Slide ${i + 1}: ${slides[i]}`);

    await page.goto(url, { waitUntil: "networkidle" });
    await page.evaluate(() => document.fonts.ready);

    // CSS animations ko screenshot ke dauran rokna
    await page.addStyleTag({
      content: `
        *, *::before, *::after {
          animation-play-state: paused !important;
          transition: none !important;
          caret-color: transparent !important;
        }
      `
    });

    await page.waitForTimeout(1000);

    const screenshot = await page.screenshot({
      type: "png",
      fullPage: false
    });

    const slide = pptx.addSlide();
    slide.addImage({
      data: `data:image/png;base64,${screenshot.toString("base64")}`,
      x: 0,
      y: 0,
      w: 13.333,
      h: 7.5
    });
  }

  await pptx.writeFile({
    fileName: "Blockchain_Masterclass_3_Slides.pptx"
  });

  await browser.close();

  console.log("SUCCESS: PowerPoint exported!");
}

exportPresentation().catch(console.error);
