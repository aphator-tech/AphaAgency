export interface Topic {
  id: string;
  title: string;
  category: string;
  scores: {
    relevance: number;
    velocity: number;
    gap: number;
    monetization: number;
  };
  compositeScore: number;
  status: 'ripening' | 'ready' | 'published';
  source: string;
  summary: string;
  updatedAt: string;
}

export interface AgentStatus {
  status: 'active' | 'idle' | 'error';
  lastAction: string;
}

export interface ResearchItem {
  id: string;
  title: string;
  source: string;
  time: string;
  score: number;
}

export interface KeyVaultItem {
  id: string;
  provider: string;
  status: 'verified' | 'expired' | 'revoked';
  lastUsed: string;
  quota: string;
  key?: string;
}

export interface Post {
  id: string;
  title: string;
  category: string;
  readTime: string;
  summary: string;
  content?: string;
  publishedAt: string;
}
