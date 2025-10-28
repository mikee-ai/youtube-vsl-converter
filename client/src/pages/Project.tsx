import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Loader2, ArrowLeft, Download } from "lucide-react";
import { useRoute, useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";

export default function Project() {
  const { user, loading: authLoading } = useAuth();
  const [, params] = useRoute("/project/:id");
  const [, setLocation] = useLocation();
  const projectId = params?.id ? parseInt(params.id) : 0;

  const { data, isLoading } = trpc.converter.getProject.useQuery(
    { projectId },
    { enabled: !!user && projectId > 0 }
  );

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

  const handleExport = () => {
    toast.info("Export feature coming soon!");
  };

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
          <Button onClick={handleExport} className="bg-cyan-500 hover:bg-cyan-600">
            <Download className="w-4 h-4 mr-2" />
            Export Slides
          </Button>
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

