import PptxGenJS from "pptxgenjs";

interface Slide {
  slideNumber: number;
  content: string;
  emoji: string | null;
}

export async function generatePPTX(slides: Slide[], projectTitle: string): Promise<Buffer> {
  const pptx = new PptxGenJS();

  // Set presentation properties
  pptx.author = "YouTube VSL Converter";
  pptx.title = projectTitle;
  pptx.subject = "VSL Slides";

  // Title slide
  const titleSlide = pptx.addSlide();
  titleSlide.background = { color: "000000" };
  
  titleSlide.addText(projectTitle, {
    x: 0.5,
    y: 2.5,
    w: 9,
    h: 1.5,
    fontSize: 44,
    bold: true,
    color: "00D9FF",
    align: "center",
  });

  titleSlide.addText(`${slides.length} VSL Slides • Max 6 Words Per Slide`, {
    x: 0.5,
    y: 4.2,
    w: 9,
    h: 0.5,
    fontSize: 18,
    color: "888888",
    align: "center",
  });

  // Content slides
  slides.forEach((slide) => {
    const contentSlide = pptx.addSlide();
    contentSlide.background = { color: "000000" };

    // Slide number (top right)
    contentSlide.addText(`#${slide.slideNumber}`, {
      x: 8.5,
      y: 0.3,
      w: 1,
      h: 0.4,
      fontSize: 14,
      color: "666666",
      align: "right",
    });

    // Emoji (large, centered top)
    if (slide.emoji) {
      contentSlide.addText(slide.emoji, {
        x: 4.25,
        y: 1.5,
        w: 1.5,
        h: 1.5,
        fontSize: 72,
        align: "center",
      });
    }

    // Main content (centered, large text)
    contentSlide.addText(slide.content, {
      x: 1,
      y: 3.5,
      w: 8,
      h: 2,
      fontSize: 48,
      bold: true,
      color: "FFFFFF",
      align: "center",
      valign: "middle",
    });
  });

  // Generate buffer
  const buffer = await pptx.write({ outputType: "nodebuffer" }) as Buffer;
  return buffer;
}

export async function generatePDF(slides: Slide[], projectTitle: string): Promise<Buffer> {
  // For PDF, we'll use a simple HTML to PDF approach
  // Since we don't have a PDF library installed, we'll generate HTML and convert
  // For now, return a placeholder that tells user to use HTML export
  // In production, you'd use puppeteer or similar
  
  const html = generateHTMLForPDF(slides, projectTitle);
  
  // This is a placeholder - in production you'd use:
  // - puppeteer to render HTML to PDF
  // - or pdfkit/jspdf for direct PDF generation
  // For now, we'll return the HTML as a "PDF-ready" format
  
  throw new Error("PDF export requires additional setup. Please use PPTX or HTML export for now.");
}

function generateHTMLForPDF(slides: Slide[], projectTitle: string): string {
  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>${projectTitle}</title>
  <style>
    @page { 
      size: 16in 9in;
      margin: 0;
    }
    body {
      margin: 0;
      padding: 0;
      font-family: Arial, sans-serif;
      background: #000;
      color: #fff;
    }
    .slide {
      width: 16in;
      height: 9in;
      page-break-after: always;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      position: relative;
      background: #000;
    }
    .slide-number {
      position: absolute;
      top: 20px;
      right: 40px;
      color: #666;
      font-size: 18px;
    }
    .emoji {
      font-size: 120px;
      margin-bottom: 40px;
    }
    .content {
      font-size: 64px;
      font-weight: bold;
      text-align: center;
      max-width: 80%;
      line-height: 1.3;
    }
    .title-slide {
      background: linear-gradient(135deg, #000 0%, #1a1a1a 100%);
    }
    .title-slide .main-title {
      font-size: 80px;
      background: linear-gradient(to right, #00d9ff, #a855f7);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      margin-bottom: 30px;
    }
    .title-slide .subtitle {
      font-size: 28px;
      color: #888;
    }
  </style>
</head>
<body>
  <div class="slide title-slide">
    <div class="main-title">${projectTitle}</div>
    <div class="subtitle">${slides.length} VSL Slides • Max 6 Words Per Slide</div>
  </div>
  ${slides.map(slide => `
  <div class="slide">
    <div class="slide-number">#${slide.slideNumber}</div>
    ${slide.emoji ? `<div class="emoji">${slide.emoji}</div>` : ''}
    <div class="content">${slide.content}</div>
  </div>
  `).join('')}
</body>
</html>`;
}

