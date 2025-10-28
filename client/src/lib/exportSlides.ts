interface Slide {
  id: number;
  slideNumber: number;
  content: string;
  emoji: string | null;
}

// Export slides as JSON
export function exportAsJSON(slides: Slide[], projectTitle: string) {
  const data = {
    title: projectTitle,
    slideCount: slides.length,
    slides: slides.map(s => ({
      number: s.slideNumber,
      content: s.content,
      emoji: s.emoji,
    })),
    exportedAt: new Date().toISOString(),
  };

  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  downloadFile(blob, `${sanitizeFilename(projectTitle)}-slides.json`);
}

// Export slides as Markdown
export function exportAsMarkdown(slides: Slide[], projectTitle: string) {
  let markdown = `# ${projectTitle}\n\n`;
  markdown += `**Total Slides:** ${slides.length}\n\n`;
  markdown += `---\n\n`;

  slides.forEach(slide => {
    markdown += `## Slide ${slide.slideNumber}\n\n`;
    markdown += `${slide.emoji || '💡'} **${slide.content}**\n\n`;
    markdown += `---\n\n`;
  });

  markdown += `\n*Exported on ${new Date().toLocaleString()}*\n`;

  const blob = new Blob([markdown], { type: 'text/markdown' });
  downloadFile(blob, `${sanitizeFilename(projectTitle)}-slides.md`);
}

// Export slides as HTML (VSL styled)
export function exportAsHTML(slides: Slide[], projectTitle: string) {
  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${projectTitle} - VSL Slides</title>
  <style>
    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }
    
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
      background: #000;
      color: #fff;
      line-height: 1.6;
    }
    
    .container {
      max-width: 1200px;
      margin: 0 auto;
      padding: 40px 20px;
    }
    
    .header {
      text-align: center;
      margin-bottom: 60px;
      padding-bottom: 30px;
      border-bottom: 2px solid #333;
    }
    
    .header h1 {
      font-size: 3rem;
      background: linear-gradient(to right, #00d9ff, #a855f7, #ec4899);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
      margin-bottom: 10px;
    }
    
    .header p {
      color: #888;
      font-size: 1.1rem;
    }
    
    .slide {
      background: #111;
      border: 2px solid #222;
      border-radius: 12px;
      padding: 40px;
      margin-bottom: 30px;
      transition: all 0.3s ease;
    }
    
    .slide:hover {
      border-color: #00d9ff;
      transform: translateY(-2px);
    }
    
    .slide-header {
      display: flex;
      align-items: center;
      gap: 20px;
      margin-bottom: 20px;
    }
    
    .slide-emoji {
      font-size: 3rem;
      background: rgba(0, 217, 255, 0.1);
      width: 80px;
      height: 80px;
      display: flex;
      align-items: center;
      justify-content: center;
      border-radius: 50%;
    }
    
    .slide-content {
      flex: 1;
    }
    
    .slide-number {
      color: #666;
      font-size: 0.9rem;
      margin-bottom: 10px;
    }
    
    .slide-text {
      font-size: 2rem;
      font-weight: 700;
      color: #fff;
      line-height: 1.3;
    }
    
    .footer {
      text-align: center;
      margin-top: 60px;
      padding-top: 30px;
      border-top: 2px solid #333;
      color: #666;
    }
    
    @media print {
      .slide {
        page-break-inside: avoid;
        margin-bottom: 40px;
      }
    }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>${projectTitle}</h1>
      <p>${slides.length} VSL Slides • Max 6 Words Per Slide</p>
    </div>
    
    ${slides.map(slide => `
    <div class="slide">
      <div class="slide-header">
        <div class="slide-emoji">${slide.emoji || '💡'}</div>
        <div class="slide-content">
          <div class="slide-number">Slide #${slide.slideNumber}</div>
          <div class="slide-text">${slide.content}</div>
        </div>
      </div>
    </div>
    `).join('')}
    
    <div class="footer">
      <p>Exported on ${new Date().toLocaleString()}</p>
      <p>Created with YouTube to VSL Slides Converter</p>
    </div>
  </div>
</body>
</html>`;

  const blob = new Blob([html], { type: 'text/html' });
  downloadFile(blob, `${sanitizeFilename(projectTitle)}-slides.html`);
}

// Export slides as plain text
export function exportAsText(slides: Slide[], projectTitle: string) {
  let text = `${projectTitle}\n`;
  text += `${'='.repeat(projectTitle.length)}\n\n`;
  text += `Total Slides: ${slides.length}\n\n`;

  slides.forEach(slide => {
    text += `[Slide ${slide.slideNumber}]\n`;
    text += `${slide.emoji || '💡'} ${slide.content}\n\n`;
  });

  text += `\nExported on ${new Date().toLocaleString()}\n`;

  const blob = new Blob([text], { type: 'text/plain' });
  downloadFile(blob, `${sanitizeFilename(projectTitle)}-slides.txt`);
}

// Helper function to download file
function downloadFile(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

// Helper function to sanitize filename
function sanitizeFilename(name: string): string {
  return name
    .replace(/[^a-z0-9]/gi, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .toLowerCase()
    .slice(0, 50) || 'slides';
}

