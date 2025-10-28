import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Loader2, ArrowLeft, ExternalLink } from "lucide-react";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { APP_TITLE } from "@/const";

export default function Dashboard() {
  const { user, loading: authLoading } = useAuth();
  const [, setLocation] = useLocation();

  const { data: projects, isLoading } = trpc.converter.getProjects.useQuery(
    undefined,
    { enabled: !!user }
  );

  if (authLoading || isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-black">
        <Loader2 className="w-8 h-8 animate-spin text-cyan-400" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-white">
      {/* Header */}
      <header className="border-b border-gray-800 bg-black/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold">{APP_TITLE}</h1>
            <p className="text-sm text-gray-400">Your Projects</p>
          </div>
          <Button
            variant="ghost"
            onClick={() => setLocation("/")}
            className="text-gray-400 hover:text-white"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Home
          </Button>
        </div>
      </header>

      {/* Projects List */}
      <section className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          {!projects || projects.length === 0 ? (
            <Card className="p-12 bg-gray-900 border-gray-800 text-center">
              <p className="text-gray-400 mb-4">No projects yet</p>
              <Button onClick={() => setLocation("/")} className="bg-cyan-500 hover:bg-cyan-600">
                Create Your First Project
              </Button>
            </Card>
          ) : (
            <div className="grid gap-4">
              {projects.map((project) => (
                <Card
                  key={project.id}
                  className="p-6 bg-gray-900 border-gray-800 hover:border-cyan-500/50 transition-colors cursor-pointer"
                  onClick={() => setLocation(`/project/${project.id}`)}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <h3 className="text-lg font-semibold mb-1">
                        {project.videoTitle || "YouTube Video"}
                      </h3>
                      <p className="text-sm text-gray-400 mb-2">
                        {project.slideCount} slides • {new Date(project.createdAt).toLocaleDateString()}
                      </p>
                      <div className="flex items-center gap-2">
                        <span
                          className={`text-xs px-2 py-1 rounded-full ${
                            project.status === "completed"
                              ? "bg-green-500/10 text-green-400"
                              : project.status === "processing"
                              ? "bg-yellow-500/10 text-yellow-400"
                              : "bg-red-500/10 text-red-400"
                          }`}
                        >
                          {project.status}
                        </span>
                        <a
                          href={project.youtubeUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs text-cyan-400 hover:underline flex items-center gap-1"
                          onClick={(e) => e.stopPropagation()}
                        >
                          View Original <ExternalLink className="w-3 h-3" />
                        </a>
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      className="text-cyan-400 hover:text-cyan-300"
                      onClick={(e) => {
                        e.stopPropagation();
                        setLocation(`/project/${project.id}`);
                      }}
                    >
                      View Slides →
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

