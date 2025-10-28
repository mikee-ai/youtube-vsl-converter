import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Loader2, ArrowLeft, Download, FileText } from "lucide-react";
import { useRoute, useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";

export default function Project() {
  const { user, loading: authLoading } = useAuth();
  const [, params] = useRoute("/project/:id");
  const [, setLocation] = useLocation();
  const projectId = params?.id ? parseInt(params.id) : 0;

  // ALL HOOKS MUST BE CALLED BEFORE ANY CONDITIONAL RETURNS
  const { data, isLoading } = trpc.converter.getProject.useQuery(
    { projectId },
    { enabled: !!user && projectId > 0 }
  );

  const exportPPTXMutation = trpc.converter.exportPPTX.useMutation({
    onSuccess: (result) => {
      // Convert base64 to blob and download
      const byteCharacters = atob(result.data);
      const byteNumbers = new Array(byteCharacters.length);
      for (let i = 0; i < byteCharacters.length; i++) {
        byteNumbers[i] = byteCharacters.charCodeAt(i);
      }
      const byteArray = new Uint8Array(byteNumbers);
      const blob = new Blob([byteArray], { type: 'application/vnd.openxmlformats-officedocument.presentationml.presentation' });
      
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = result.filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      
      toast.success("PPTX downloaded!");
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  // Handler functions
  const handleExportPPTX = () => {
    exportPPTXMutation.mutate({ projectId });
  };

  const handleExportHTML = () => {
    if (!data) return;
    
    const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${data.project.videoTitle || 'VSL Slides'}</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; background: #000; color: #fff; }
    .container { max-width: 1200px; margin: 0 auto; padding: 40px 20px; }
    .header { text-align: center; margin-bottom: 60px; padding-bottom: 30px; border-bottom: 2px solid #333; }
    .header h1 { font-size: 3rem; background: linear-gradient(to right, #00d9ff, #a855f7, #ec4899); -webkit-background-clip: text; -webkit-text-fill-color: transparent; margin-bottom: 10px; }
    .slide { background: #111; border: 2px solid #222; border-radius: 12px; padding: 40px; margin-bottom: 30px; }
    .slide:hover { border-color: #00d9ff; }
    .slide-header { display: flex; align-items: center; gap: 20px; }
    .slide-emoji { font-size: 3rem; background: rgba(0, 217, 255, 0.1); width: 80px; height: 80px; display: flex; align-items: center; justify-content: center; border-radius: 50%; }
    .slide-number { color: #666; font-size: 0.9rem; margin-bottom: 10px; }
    .slide-text { font-size: 2rem; font-weight: 700; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>${data.project.videoTitle || 'VSL Slides'}</h1>
      <p>${data.slides.length} VSL Slides</p>
    </div>
    ${data.slides.map(slide => `
    <div class="slide">
      <div class="slide-header">
        <div class="slide-emoji">${slide.emoji || '💡'}</div>
        <div>
          <div class="slide-number">Slide #${slide.slideNumber}</div>
          <div class="slide-text">${slide.content}</div>
        </div>
      </div>
    </div>
    `).join('')}
  </div>
</body>
</html>`;
    
    const blob = new Blob([html], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${data.project.videoTitle || 'vsl-slides'}.html`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    
    toast.success("HTML downloaded!");
  };

  // NOW conditional returns are safe (after all hooks)
  if (authLoading || isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-black">
        <Loader2 className="w-8 h-8 animate-spin text-cyan-400" />
      </div>
    );
  }

  if (!data) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-black text-white">
        <div className="text-center">
          <p className="text-xl mb-4">Project not found</p>
          <Button onClick={() => setLocation("/")}>Go Home</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-white">
      {/* Header */}
      <header className="border-b border-gray-800 bg-black/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <Button
            variant="ghost"
            onClick={() => setLocation("/")}
            className="text-gray-400 hover:text-white"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Button>
          <div className="flex gap-2">
            <Button 
              onClick={handleExportPPTX} 
              disabled={exportPPTXMutation.isPending}
              className="bg-cyan-500 hover:bg-cyan-600"
            >
              {exportPPTXMutation.isPending ? (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              ) : (
                <Download className="w-4 h-4 mr-2" />
              )}
              Export PPTX
            </Button>
            <Button 
              onClick={handleExportHTML}
              variant="outline"
              className="border-cyan-500 text-cyan-500 hover:bg-cyan-500/10"
            >
              <FileText className="w-4 h-4 mr-2" />
              Export HTML
            </Button>
          </div>
        </div>
      </header>

      {/* Project Info */}
      <section className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          <div className="mb-8">
            <h1 className="text-3xl font-bold mb-2">
              {data.project.videoTitle || "YouTube Video"}
            </h1>
            <p className="text-gray-400">
              {data.slides.length} slides • Created {new Date(data.project.createdAt).toLocaleDateString()}
            </p>
          </div>

          {/* Slides Grid */}
          <div className="grid gap-6">
            {data.slides.map((slide) => (
              <Card
                key={slide.id}
                className="p-8 bg-gray-900 border-gray-800 hover:border-cyan-500/50 transition-colors"
              >
                <div className="flex items-center gap-4">
                  <div className="flex-shrink-0 w-12 h-12 bg-cyan-500/10 rounded-full flex items-center justify-center text-2xl">
                    {slide.emoji || "💡"}
                  </div>
                  <div className="flex-1">
                    <p className="text-2xl font-bold leading-tight">
                      {slide.content}
                    </p>
                  </div>
                  <div className="flex-shrink-0 text-gray-500 text-sm">
                    #{slide.slideNumber}
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

