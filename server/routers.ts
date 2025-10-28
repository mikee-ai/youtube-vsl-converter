import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { z } from "zod";
import { YoutubeTranscript } from "youtube-transcript";
import { invokeOpenRouterLLM } from "./openrouter-llm";
import { createProject, updateProjectTranscript, updateProjectStatus, getProjectById, getUserProjects, createSlides, getProjectSlides, updateProjectSlideCount } from "./db";
import { generatePPTX } from "./exportService";

export const appRouter = router({
  system: systemRouter,

  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  converter: router({
    // Convert YouTube URL to VSL slides
    convertVideo: protectedProcedure
      .input(z.object({
        youtubeUrl: z.string().url(),
      }))
      .mutation(async ({ ctx, input }) => {
        try {
          // Extract video ID from URL
          const videoId = extractVideoId(input.youtubeUrl);
          if (!videoId) {
            throw new Error("Invalid YouTube URL");
          }

          // Create project
          const projectId = await createProject({
            userId: ctx.user.id,
            youtubeUrl: input.youtubeUrl,
            status: "processing",
          });

          // Fetch transcript
          const transcriptData = await YoutubeTranscript.fetchTranscript(videoId);
          const transcript = transcriptData.map(item => item.text).join(" ");

          // Update project with transcript
          await updateProjectTranscript(projectId, transcript);

          // Convert to VSL slides using AI
          const vslSlides = await convertToVSLSlides(transcript);

          // Save slides to database
          const slidesData = vslSlides.map((slide: { content: string; emoji: string }, index: number) => ({
            projectId,
            slideNumber: index + 1,
            content: slide.content,
            emoji: slide.emoji || null,
            colorScheme: "neon-green",
          }));

          await createSlides(slidesData);
          await updateProjectSlideCount(projectId, vslSlides.length);
          await updateProjectStatus(projectId, "completed");

          return {
            projectId,
            slideCount: vslSlides.length,
            slides: vslSlides,
          };
        } catch (error) {
          console.error("Conversion error:", error);
          throw new Error(`Failed to convert video: ${error instanceof Error ? error.message : 'Unknown error'}`);
        }
      }),

    // Get user's projects
    getProjects: protectedProcedure.query(async ({ ctx }) => {
      return getUserProjects(ctx.user.id);
    }),

    // Get project with slides
    getProject: protectedProcedure
      .input(z.object({ projectId: z.number() }))
      .query(async ({ ctx, input }) => {
        const project = await getProjectById(input.projectId);
        if (!project || project.userId !== ctx.user.id) {
          throw new Error("Project not found");
        }

        const slides = await getProjectSlides(input.projectId);
        return { project, slides };
      }),

    // Export project as PPTX
    exportPPTX: protectedProcedure
      .input(z.object({ projectId: z.number() }))
      .mutation(async ({ ctx, input }) => {
        const project = await getProjectById(input.projectId);
        if (!project || project.userId !== ctx.user.id) {
          throw new Error("Project not found");
        }

        const slides = await getProjectSlides(input.projectId);
        const buffer = await generatePPTX(slides, project.videoTitle || "VSL Slides");
        
        // Convert buffer to base64 for transmission
        const base64 = buffer.toString('base64');
        return { 
          data: base64,
          filename: `${project.videoTitle || 'vsl-slides'}.pptx`,
        };
      }),
  }),
});

export type AppRouter = typeof appRouter;

// Helper function to extract video ID from YouTube URL
function extractVideoId(url: string): string | null {
  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&\n?#]+)/,
    /youtube\.com\/embed\/([^&\n?#]+)/,
    /youtube\.com\/v\/([^&\n?#]+)/,
  ];

  for (const pattern of patterns) {
    const match = url.match(pattern);
    if (match && match[1]) {
      return match[1];
    }
  }

  return null;
}

// Convert transcript to VSL-style slides using AI
async function convertToVSLSlides(transcript: string) {
  const prompt = `You are a VSL (Video Sales Letter) expert. Convert this YouTube transcript into punchy, high-energy slides.

RULES:
- Maximum 6 words per slide
- Use emojis where appropriate
- Make it punchy and meme-worthy
- Fast-paced energy
- Each slide should be a complete thought
- Use ALL CAPS for emphasis words
- Target 30-50 slides for a typical video

Transcript:
${transcript.slice(0, 8000)}

Return a JSON array of slides in this format:
[
  { "content": "Stop coding NOW", "emoji": "🚀" },
  { "content": "AI builds EVERYTHING", "emoji": "🤖" }
]`;

  const response = await invokeOpenRouterLLM({
    messages: [
      { role: "system", content: "You are a VSL expert who creates punchy, meme-worthy slides. Always respond with valid JSON." },
      { role: "user", content: prompt },
    ],
    response_format: {
      type: "json_object",
    },
  });

  const content = response.choices[0].message.content;
  const result = JSON.parse(typeof content === 'string' ? content : '');
  return result.slides;
}

