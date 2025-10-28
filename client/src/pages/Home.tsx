import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Loader2, Sparkles, Zap, TrendingUp } from "lucide-react";
import { APP_TITLE, getLoginUrl } from "@/const";
import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { useLocation } from "wouter";

export default function Home() {
  const { user, loading } = useAuth();
  const [, setLocation] = useLocation();
  const [youtubeUrl, setYoutubeUrl] = useState("");
  
  const convertMutation = trpc.converter.convertVideo.useMutation({
    onSuccess: (data) => {
      toast.success(`Created ${data.slideCount} slides!`);
      setLocation(`/project/${data.projectId}`);
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  const handleConvert = () => {
    if (!youtubeUrl.trim()) {
      toast.error("Please enter a YouTube URL");
      return;
    }
    convertMutation.mutate({ youtubeUrl });
  };

  if (loading) {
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
          <div className="flex items-center gap-2">
            <Sparkles className="w-6 h-6 text-cyan-400" />
            <h1 className="text-xl font-bold bg-gradient-to-r from-cyan-400 to-purple-500 bg-clip-text text-transparent">
              {APP_TITLE}
            </h1>
          </div>
          <div>
            {user ? (
              <Button variant="outline" onClick={() => setLocation("/dashboard")}>
                Dashboard
              </Button>
            ) : (
              <Button asChild variant="outline">
                <a href={getLoginUrl()}>Sign In</a>
              </Button>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="container mx-auto px-4 py-20 text-center">
        <div className="max-w-4xl mx-auto space-y-8">
          <div className="inline-block">
            <div className="flex items-center gap-2 bg-cyan-500/10 border border-cyan-500/20 rounded-full px-4 py-2 text-sm text-cyan-400">
              <Zap className="w-4 h-4" />
              <span>AI-Powered VSL Generator</span>
            </div>
          </div>
          
          <h2 className="text-5xl md:text-7xl font-black leading-tight">
            Turn YouTube Videos Into
            <span className="block bg-gradient-to-r from-cyan-400 via-purple-500 to-pink-500 bg-clip-text text-transparent">
              Punchy VSL Slides
            </span>
          </h2>
          
          <p className="text-xl text-gray-400 max-w-2xl mx-auto">
            Paste a YouTube URL. Get high-energy, meme-worthy slides in seconds. 
            Max 6 words per slide. Pure VSL magic.
          </p>

          {/* Converter Input */}
          <Card className="max-w-2xl mx-auto p-8 bg-gray-900 border-gray-800">
            <div className="space-y-4">
              <Input
                type="url"
                placeholder="https://youtube.com/watch?v=..."
                value={youtubeUrl}
                onChange={(e) => setYoutubeUrl(e.target.value)}
                className="h-14 text-lg bg-black border-gray-700 focus:border-cyan-500"
                disabled={convertMutation.isPending}
              />
              <Button
                onClick={handleConvert}
                disabled={convertMutation.isPending || !user}
                className="w-full h-14 text-lg bg-gradient-to-r from-cyan-500 to-purple-600 hover:from-cyan-600 hover:to-purple-700"
              >
                {convertMutation.isPending ? (
                  <>
                    <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                    Converting...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-5 h-5 mr-2" />
                    Convert to VSL Slides
                  </>
                )}
              </Button>
              {!user && (
                <p className="text-sm text-gray-500 text-center">
                  <a href={getLoginUrl()} className="text-cyan-400 hover:underline">
                    Sign in
                  </a>{" "}
                  to start converting
                </p>
              )}
            </div>
          </Card>
        </div>
      </section>

      {/* Features */}
      <section className="container mx-auto px-4 py-20">
        <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
          <Card className="p-6 bg-gray-900 border-gray-800 text-center">
            <div className="w-12 h-12 bg-cyan-500/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <Zap className="w-6 h-6 text-cyan-400" />
            </div>
            <h3 className="text-xl font-bold mb-2">Lightning Fast</h3>
            <p className="text-gray-400">
              AI converts your video transcript into slides in under 30 seconds
            </p>
          </Card>

          <Card className="p-6 bg-gray-900 border-gray-800 text-center">
            <div className="w-12 h-12 bg-purple-500/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <Sparkles className="w-6 h-6 text-purple-400" />
            </div>
            <h3 className="text-xl font-bold mb-2">VSL Optimized</h3>
            <p className="text-gray-400">
              Max 6 words per slide. Punchy. Meme-worthy. High-energy.
            </p>
          </Card>

          <Card className="p-6 bg-gray-900 border-gray-800 text-center">
            <div className="w-12 h-12 bg-pink-500/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <TrendingUp className="w-6 h-6 text-pink-400" />
            </div>
            <h3 className="text-xl font-bold mb-2">Instant Export</h3>
            <p className="text-gray-400">
              Download your slides and start selling immediately
            </p>
          </Card>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-800 py-8 text-center text-gray-500">
        <p>© 2025 {APP_TITLE}. Built with AI magic.</p>
      </footer>
    </div>
  );
}

