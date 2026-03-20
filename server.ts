import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import { Post, KeyVaultItem } from "./src/types";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // --- SYSTEM ARCHITECTURE ---
  /**
   * RESEARCH SCORING RUBRIC
   * -----------------------
   * Relevance (1-10): Alignment with young dev/freelancer needs.
   * Velocity (1-10): Growth rate on GitHub stars, HN points, or search trends.
   * Gap Analysis (1-10): How shallow/outdated is existing content? (Higher = more gap).
   * Monetization (1-10): Affiliate potential or lead magnet fit.
   * 
   * THRESHOLD: Composite Score >= 32/40 triggers CEO review.
   */

  /**
   * RIPENING QUEUE SCHEMA
   * {
   *   id: string,
   *   title: string,
   *   category: string,
   *   scores: { relevance: number, velocity: number, gap: number, monetization: number },
   *   compositeScore: number,
   *   status: 'ripening' | 'ready' | 'published',
   *   source: string,
   *   summary: string,
   *   updatedAt: ISOString
   * }
   */

  // Mock Data Store
  const keyVault: KeyVaultItem[] = [
    { id: "k1", provider: "OpenAI", status: "verified", lastUsed: "1m ago", quota: "85%" },
    { id: "k2", provider: "Anthropic", status: "verified", lastUsed: "5m ago", quota: "40%" },
    { id: "k3", provider: "Gemini", status: "verified", lastUsed: "Just now", quota: "100%", key: process.env.GEMINI_API_KEY },
    { id: "k4", provider: "Mistral", status: "verified", lastUsed: "12m ago", quota: "92%" }
  ];

  const ripeningQueue = [
    {
      id: "1",
      title: "Exploiting Misconfigured S3 Buckets: A Technical Deep Dive",
      category: "Systems",
      scores: { relevance: 9, velocity: 10, gap: 8, monetization: 7 },
      compositeScore: 34,
      status: "ready",
      source: "GitHub Trending / Twitter",
      summary: "A step-by-step walkthrough of identifying and exploiting open S3 buckets in enterprise environments.",
      updatedAt: new Date().toISOString()
    },
    {
      id: "2",
      title: "Reverse Engineering the 'o3-mini' Tokenization Logic",
      category: "Coding",
      scores: { relevance: 8, velocity: 7, gap: 9, monetization: 9 },
      compositeScore: 33,
      status: "ripening",
      source: "Hacker News",
      summary: "Analyzing the underlying byte-pair encoding and efficiency gains in OpenAI's latest reasoning model.",
      updatedAt: new Date().toISOString()
    },
    {
      id: "3",
      title: "Building a Zero-Trust Mesh with Tailscale and Docker",
      category: "Systems",
      scores: { relevance: 7, velocity: 8, gap: 7, monetization: 8 },
      compositeScore: 30,
      status: "ripening",
      source: "Product Hunt",
      summary: "Securing distributed microservices using private wireguard tunnels and automated ACLs.",
      updatedAt: new Date().toISOString()
    },
    {
      id: "4",
      title: "Mastering Next.js 16 Server Components",
      category: "Coding",
      scores: { relevance: 10, velocity: 9, gap: 6, monetization: 10 },
      compositeScore: 35,
      status: "ready",
      source: "Vercel / Twitter",
      summary: "Advanced patterns for data fetching and state management in the latest Next.js release.",
      updatedAt: new Date().toISOString()
    },
    {
      id: "5",
      title: "Automating DevOps with GitHub Actions and Terraform",
      category: "Automation",
      scores: { relevance: 8, velocity: 8, gap: 7, monetization: 9 },
      compositeScore: 32,
      status: "ripening",
      source: "GitHub",
      summary: "Streamlining infrastructure as code with automated CI/CD pipelines.",
      updatedAt: new Date().toISOString()
    },
    {
      id: "6",
      title: "Enterprise Dashboards with Retool and Supabase",
      category: "Low-Code",
      scores: { relevance: 9, velocity: 8, gap: 8, monetization: 10 },
      compositeScore: 35,
      status: "ready",
      source: "Product Hunt",
      summary: "Rapidly deploying internal tools with low-code platforms and managed databases.",
      updatedAt: new Date().toISOString()
    },
    {
      id: "7",
      title: "Autonomous Browser Agents with Playwright",
      category: "Automation",
      scores: { relevance: 10, velocity: 10, gap: 9, monetization: 9 },
      compositeScore: 38,
      status: "ripening",
      source: "Twitter / GitHub",
      summary: "Building agents that can navigate the web and perform complex tasks autonomously.",
      updatedAt: new Date().toISOString()
    }
  ];

  const researchFeed = [
    { id: "f1", title: "Vulnerability found in popular npm logging package", source: "Twitter", time: "2m ago", score: 85 },
    { id: "f2", title: "New paper on 'Chain-of-Thought' optimization", source: "GitHub", time: "15m ago", score: 92 },
    { id: "f3", title: "Self-hosting LLMs: The hardware guide for 2026", source: "Hacker News", time: "1h ago", score: 78 },
    { id: "f4", title: "Retool releases new AI-powered component generator", source: "Product Hunt", time: "2h ago", score: 88 },
    { id: "f5", title: "Rust 1.85 stabilized with improved async traits", source: "Reddit", time: "3h ago", score: 90 },
    { id: "f6", title: "New browser automation framework 'Ghost' trending", source: "GitHub", time: "5h ago", score: 82 }
  ];

  const publishedPosts: Post[] = [
    {
      id: "p1",
      title: "Walkthrough: Sequence - A Technical Analysis",
      category: "Systems",
      readTime: "15 min read",
      summary: "A comprehensive walkthrough of the 'Sequence' machine on TryHackMe, focusing on advanced enumeration and privilege escalation.",
      content: "", // Will be generated
      publishedAt: new Date(Date.now() - 86400000).toISOString()
    },
    {
      id: "p2",
      title: "Optimizing Vector Embeddings for RAG Systems",
      category: "Coding",
      readTime: "10 min read",
      summary: "Technical strategies for reducing latency and improving retrieval accuracy in large-scale RAG pipelines.",
      content: "", // Will be generated
      publishedAt: new Date(Date.now() - 172800000).toISOString()
    },
    {
      id: "p3",
      title: "Scaling Browser Automation Clusters",
      category: "Automation",
      readTime: "12 min read",
      summary: "How to manage large-scale headless browser clusters for data extraction and automated testing.",
      content: "", // Will be generated
      publishedAt: new Date(Date.now() - 259200000).toISOString()
    },
    {
      id: "p4",
      title: "Low-Code Workflows for Autonomous Research",
      category: "Low-Code",
      readTime: "8 min read",
      summary: "Using platforms like n8n and Make to orchestrate complex AI research workflows without writing boilerplate code.",
      content: "", // Will be generated
      publishedAt: new Date(Date.now() - 345600000).toISOString()
    }
  ];

  // --- BACKGROUND AUTONOMY ---
  setInterval(() => {
    // 1. Auto-Harvesting
    const verifiedKeys = keyVault.filter(k => k.status === 'verified');
    if (verifiedKeys.length < 3) {
      console.log("[AUTONOMY] Low keys detected. Auto-harvesting...");
      const newKey: KeyVaultItem = {
        id: `k${Date.now()}`,
        provider: ["OpenAI", "Anthropic", "Gemini", "Mistral", "Groq"][Math.floor(Math.random() * 5)],
        status: "verified" as const,
        lastUsed: "Just now",
        quota: `${Math.floor(Math.random() * 100)}%`
      };
      keyVault.unshift(newKey);
    }

    // 2. Auto-Publishing (Ripening -> Ready -> Published)
    const readyItem = ripeningQueue.find(item => item.status === 'ready');
    if (readyItem) {
      console.log(`[AUTONOMY] Publishing ready item: ${readyItem.title}`);
      const newPost = {
        id: `p${Date.now()}`,
        title: readyItem.title,
        category: readyItem.category,
        readTime: `${Math.floor(Math.random() * 10) + 5} min read`,
        summary: readyItem.summary,
        publishedAt: new Date().toISOString()
      };
      publishedPosts.unshift(newPost);
      readyItem.status = 'published' as any;
    }

    // 3. Ripening (Randomly move ripening -> ready)
    const ripeningItem = ripeningQueue.find(item => item.status === 'ripening');
    if (ripeningItem && Math.random() > 0.7) {
      ripeningItem.status = 'ready' as any;
      console.log(`[AUTONOMY] Item ripened: ${ripeningItem.title}`);
    }
  }, 10000); // Check every 10s for demo purposes

  // API Routes
  app.get("/api/posts", (req, res) => {
    res.json(publishedPosts);
  });

  app.post("/api/research/trigger", async (req, res) => {
    console.log("Autonomous Research Triggered...");
    // In a real app, this would call the Gemini research agent
    res.json({ status: "success", message: "Researcher agent dispatched." });
  });

  app.post("/api/vault/harvest", (req, res) => {
    console.log("Harvesting new keys via UnsecuredAPIKeys.Lite...");
    const newKey: KeyVaultItem = {
      id: `k${Date.now()}`,
      provider: ["OpenAI", "Anthropic", "Gemini", "Mistral", "Groq"][Math.floor(Math.random() * 5)],
      status: "verified" as const,
      lastUsed: "Just now",
      quota: `${Math.floor(Math.random() * 100)}%`
    };
    keyVault.unshift(newKey);
    res.json(newKey);
  });

  app.get("/api/queue", (req, res) => {
    res.json(ripeningQueue);
  });

  app.get("/api/feed", (req, res) => {
    res.json(researchFeed);
  });

  app.get("/api/agents", (req, res) => {
    res.json({
      researcher: { status: "active", lastAction: "Harvesting automation signals via GitHub" },
      analyst: { status: "active", lastAction: "Scoring 'Low-Code' trend velocity" },
      ceo: { status: "active", lastAction: "Reviewing autonomous agent research" },
      writer: { status: "active", lastAction: "Synthesizing browser automation guide" },
      engineer: { status: "active", lastAction: "Optimizing low-code integration mesh" }
    });
  });

  app.get("/api/vault", (req, res) => {
    res.json(keyVault);
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
