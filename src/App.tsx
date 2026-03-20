/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { GoogleGenAI } from "@google/genai";
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { 
  LayoutDashboard, 
  Rss, 
  Layers, 
  Settings, 
  ChevronRight, 
  Zap, 
  Search, 
  Terminal,
  Cpu,
  Globe,
  Lock,
  ArrowUpRight,
  TrendingUp,
  AlertCircle,
  Key
} from 'lucide-react';
import { cn } from './lib/utils';
import { Topic, AgentStatus, ResearchItem, KeyVaultItem, Post } from './types';

// --- Components ---

const SidebarItem = ({ icon: Icon, label, active, onClick }: any) => (
  <button
    onClick={onClick}
    className={cn(
      "w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200",
      active 
        ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20" 
        : "text-zinc-500 hover:text-zinc-300 hover:bg-zinc-800/50"
    )}
  >
    <Icon size={18} />
    <span className="text-sm font-medium">{label}</span>
  </button>
);

const AgentBadge = ({ name, status, lastAction }: { name: string; status: string; lastAction: string }) => (
  <div 
    className="p-2.5 rounded-xl bg-zinc-900/50 border border-zinc-800/50 flex items-center justify-between group hover:bg-zinc-800/80 transition-all"
    title={`${name}: ${lastAction}`}
  >
    <div className="flex items-center gap-2.5 overflow-hidden">
      <div className={cn(
        "w-1.5 h-1.5 rounded-full shrink-0",
        status === 'active' ? "bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]" : "bg-zinc-600"
      )} />
      <div className="overflow-hidden">
        <p className="text-[9px] font-bold uppercase tracking-widest text-zinc-400 truncate">{name}</p>
        <p className="text-[8px] text-zinc-500 truncate leading-tight">{lastAction}</p>
      </div>
    </div>
    <span className={cn(
      "text-[8px] font-mono px-1 py-0.5 rounded border shrink-0 ml-2",
      status === 'active' ? "text-emerald-400 border-emerald-500/20 bg-emerald-500/5" : "text-zinc-500 border-zinc-800 bg-zinc-900"
    )}>
      {status.toUpperCase()}
    </span>
  </div>
);

const ScorePill = ({ label, value }: { label: string; value: number }) => (
  <div className="flex flex-col gap-1">
    <span className="text-[10px] uppercase tracking-tighter text-zinc-500">{label}</span>
    <div className="flex items-center gap-1.5">
      <div className="h-1 w-12 bg-zinc-800 rounded-full overflow-hidden">
        <div 
          className={cn(
            "h-full rounded-full transition-all duration-500",
            value >= 8 ? "bg-emerald-500" : value >= 5 ? "bg-amber-500" : "bg-rose-500"
          )}
          style={{ width: `${value * 10}%` }}
        />
      </div>
      <span className="text-[10px] font-mono text-zinc-400">{value}/10</span>
    </div>
  </div>
);

// --- Views ---

const OfficeView = () => {
  const [queue, setQueue] = useState<Topic[]>([]);
  const [feed, setFeed] = useState<ResearchItem[]>([]);
  const [agents, setAgents] = useState<Record<string, AgentStatus>>({});
  const [vault, setVault] = useState<KeyVaultItem[]>([]);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isAutonomous, setIsAutonomous] = useState(true);

  const handleHarvest = async () => {
    try {
      const res = await fetch('/api/vault/harvest', { method: 'POST' });
      const newKey = await res.json();
      setVault(prev => [newKey, ...prev]);
    } catch (e) {
      console.error("Harvest failed", e);
    }
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [qRes, fRes, aRes, vRes] = await Promise.all([
          fetch('/api/queue'),
          fetch('/api/feed'),
          fetch('/api/agents'),
          fetch('/api/vault')
        ]);
        setQueue(await qRes.json());
        setFeed(await fRes.json());
        setAgents(await aRes.json());
        setVault(await vRes.json());
      } catch (e) {
        console.error("Failed to fetch office data", e);
      }
    };
    fetchData();
    const interval = setInterval(fetchData, 5000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex h-screen bg-[#050505] text-zinc-100 font-sans selection:bg-emerald-500/30">
      {/* Sidebar */}
      <aside className="w-64 border-r border-zinc-800/50 p-6 flex flex-col gap-8">
        <div className="flex items-center gap-3 px-2">
          <div className="w-8 h-8 bg-emerald-500 rounded-lg flex items-center justify-center">
            <Cpu size={20} className="text-black" />
          </div>
          <h1 className="font-bold tracking-tight text-lg">APHA OFFICE</h1>
        </div>

        <nav className="flex flex-col gap-2">
          <SidebarItem icon={LayoutDashboard} label="Dashboard" active={activeTab === 'dashboard'} onClick={() => setActiveTab('dashboard')} />
          <SidebarItem icon={Rss} label="Research Feed" active={activeTab === 'feed'} onClick={() => setActiveTab('feed')} />
          <SidebarItem icon={Layers} label="Ripening Queue" active={activeTab === 'queue'} onClick={() => setActiveTab('queue')} />
          <SidebarItem icon={Key} label="Key Vault" active={activeTab === 'vault'} onClick={() => setActiveTab('vault')} />
          <SidebarItem icon={Settings} label="System Config" active={activeTab === 'settings'} onClick={() => setActiveTab('settings')} />
        </nav>

        <div className="mt-auto pt-6 border-t border-zinc-800/50">
          <div className="flex items-center gap-3 px-2 mb-4">
            <Globe size={14} className="text-zinc-500" />
            <span className="text-[10px] uppercase tracking-widest text-zinc-500 font-bold">Agent Status</span>
          </div>
          <div className="flex flex-col gap-2">
            {Object.entries(agents).map(([name, data]) => (
              <AgentBadge key={name} name={name} {...data} />
            ))}
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto p-6 md:p-12 pb-24">
        <header className="mb-8 md:mb-12 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl md:text-3xl font-bold tracking-tighter mb-1">
              {activeTab.charAt(0).toUpperCase() + activeTab.slice(1)}
            </h2>
            <p className="text-[10px] md:text-xs text-zinc-500 uppercase tracking-widest font-medium">Autonomous intelligence stream active. Threshold: 32/40.</p>
          </div>
          <button className="w-fit px-4 py-2 bg-zinc-800 hover:bg-zinc-700 rounded-lg text-[10px] md:text-xs font-medium transition-colors flex items-center gap-2">
            <Zap size={14} className="text-emerald-400" />
            Manual Override
          </button>
        </header>

        <AnimatePresence mode="wait">
          {activeTab === 'dashboard' && (
            <motion.div 
              key="dashboard"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
            >
              {/* Stats Card */}
              <div className="col-span-full lg:col-span-2 p-8 rounded-3xl bg-zinc-900/30 border border-zinc-800/50 relative overflow-hidden group">
                <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:opacity-20 transition-opacity">
                  <TrendingUp size={120} />
                </div>
                <div className="relative z-10">
                  <h3 className="text-zinc-400 text-sm font-medium mb-8">System Velocity</h3>
                  <div className="flex items-end gap-12">
                    <div>
                      <p className="text-6xl font-bold tracking-tighter">34.2</p>
                      <p className="text-xs text-emerald-400 flex items-center gap-1 mt-2">
                        <ArrowUpRight size={12} /> +12% from last epoch
                      </p>
                    </div>
                    <div className="flex-1 h-24 flex items-end gap-1">
                      {[40, 60, 45, 70, 85, 65, 90, 75, 80, 95].map((h, i) => (
                        <div 
                          key={i} 
                          className="flex-1 bg-emerald-500/20 rounded-t-sm hover:bg-emerald-500/40 transition-colors"
                          style={{ height: `${h}%` }}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Quick Feed */}
              <div className="p-8 rounded-3xl bg-zinc-900/30 border border-zinc-800/50">
                <h3 className="text-zinc-400 text-sm font-medium mb-6 flex items-center justify-between">
                  Live Signals
                  <span className="text-[10px] text-emerald-500 animate-pulse">LIVE</span>
                </h3>
                <div className="space-y-4">
                  {feed.slice(0, 5).map(item => (
                    <div key={item.id} className="flex items-start gap-3 group cursor-pointer">
                      <div className="mt-1.5 w-1.5 h-1.5 rounded-full bg-zinc-700 group-hover:bg-emerald-500 transition-colors" />
                      <div>
                        <p className="text-xs font-medium text-zinc-300 group-hover:text-white transition-colors">{item.title}</p>
                        <p className="text-[10px] text-zinc-500 mt-1 uppercase tracking-wider">{item.source} • {item.time}</p>
                      </div>
                    </div>
                  ))}
                </div>
                <button 
                  onClick={() => setActiveTab('feed')}
                  className="w-full mt-6 py-2 text-[10px] uppercase tracking-widest font-bold text-zinc-500 hover:text-zinc-300 transition-colors"
                >
                  View Full Feed
                </button>
              </div>

              {/* Key Vault Summary */}
              <div className="p-8 rounded-3xl bg-zinc-900/30 border border-zinc-800/50">
                <h3 className="text-zinc-400 text-sm font-medium mb-6 flex items-center justify-between">
                  Key Vault
                  <Lock size={14} className="text-zinc-500" />
                </h3>
                <div className="space-y-3">
                  {vault && vault.slice(0, 4).map(key => (
                    <div key={key.id} className="flex items-center justify-between p-2 rounded-lg bg-zinc-900/50 border border-zinc-800/50">
                      <div className="flex items-center gap-2">
                        <div className={cn(
                          "w-1.5 h-1.5 rounded-full",
                          key.status === 'verified' ? "bg-emerald-500" : "bg-rose-500"
                        )} />
                        <span className="text-xs font-medium">{key.provider}</span>
                      </div>
                      <span className="text-[10px] font-mono text-zinc-500">{key.quota}</span>
                    </div>
                  ))}
                </div>
                <button 
                  onClick={() => setActiveTab('vault')}
                  className="w-full mt-4 py-2 text-[10px] uppercase tracking-widest font-bold text-zinc-500 hover:text-zinc-300 transition-colors"
                >
                  Manage Keys
                </button>
              </div>

              {/* Top Ripening */}
              <div className="col-span-full mt-6">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-zinc-400 text-sm font-medium">Ripening Queue</h3>
                  <button 
                    onClick={() => setActiveTab('queue')}
                    className="text-[10px] uppercase tracking-widest font-bold text-emerald-500 hover:text-emerald-400 transition-colors"
                  >
                    View All Topics
                  </button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {queue.slice(0, 3).map(topic => (
                    <div key={topic.id} className="p-6 rounded-2xl bg-zinc-900/50 border border-zinc-800/50 hover:border-emerald-500/30 transition-all group">
                      <div className="flex items-center justify-between mb-4">
                        <span className="text-[10px] font-mono text-emerald-400 bg-emerald-400/5 px-2 py-0.5 rounded border border-emerald-400/10">
                          {topic.category}
                        </span>
                        <div className="flex items-center gap-1 text-zinc-500">
                          <Search size={12} />
                          <span className="text-[10px] uppercase tracking-widest">{topic.source}</span>
                        </div>
                      </div>
                      <h4 className="text-lg font-bold leading-tight mb-2 group-hover:text-emerald-400 transition-colors">
                        {topic.title}
                      </h4>
                      <p className="text-xs text-zinc-500 mb-6 line-clamp-2">{topic.summary}</p>
                      
                      <div className="grid grid-cols-2 gap-y-4 gap-x-6 pt-6 border-t border-zinc-800/50">
                        <ScorePill label="Relevance" value={topic.scores.relevance} />
                        <ScorePill label="Velocity" value={topic.scores.velocity} />
                        <ScorePill label="Gap Analysis" value={topic.scores.gap} />
                        <ScorePill label="Monetization" value={topic.scores.monetization} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'feed' && (
            <motion.div 
              key="feed"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-4"
            >
              <div className="grid grid-cols-1 gap-4">
                {feed.map(item => (
                  <div key={item.id} className="p-6 rounded-2xl bg-zinc-900/50 border border-zinc-800/50 flex items-center justify-between group hover:bg-zinc-800/50 transition-all">
                    <div className="flex items-center gap-6">
                      <div className="w-12 h-12 rounded-xl bg-zinc-800 flex items-center justify-center text-emerald-500 font-bold text-lg">
                        {item.score}
                      </div>
                      <div>
                        <h4 className="text-lg font-bold group-hover:text-emerald-400 transition-colors">{item.title}</h4>
                        <div className="flex items-center gap-4 mt-1 text-[10px] uppercase tracking-widest text-zinc-500 font-bold">
                          <span>{item.source}</span>
                          <div className="w-1 h-1 rounded-full bg-zinc-800" />
                          <span>{item.time}</span>
                        </div>
                      </div>
                    </div>
                    <button className="px-4 py-2 rounded-lg bg-zinc-800 hover:bg-emerald-500 hover:text-black transition-all text-[10px] font-bold uppercase tracking-widest">
                      Analyze
                    </button>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {activeTab === 'queue' && (
            <motion.div 
              key="queue"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
            >
              {queue.map(topic => (
                <div key={topic.id} className="p-6 rounded-2xl bg-zinc-900/50 border border-zinc-800/50 hover:border-emerald-500/30 transition-all group">
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-[10px] font-mono text-emerald-400 bg-emerald-400/5 px-2 py-0.5 rounded border border-emerald-400/10">
                      {topic.category}
                    </span>
                    <div className="flex items-center gap-1 text-zinc-500">
                      <Search size={12} />
                      <span className="text-[10px] uppercase tracking-widest">{topic.source}</span>
                    </div>
                  </div>
                  <h4 className="text-lg font-bold leading-tight mb-2 group-hover:text-emerald-400 transition-colors">
                    {topic.title}
                  </h4>
                  <p className="text-xs text-zinc-500 mb-6 line-clamp-2">{topic.summary}</p>
                  
                  <div className="grid grid-cols-2 gap-y-4 gap-x-6 pt-6 border-t border-zinc-800/50">
                    <ScorePill label="Relevance" value={topic.scores.relevance} />
                    <ScorePill label="Velocity" value={topic.scores.velocity} />
                    <ScorePill label="Gap Analysis" value={topic.scores.gap} />
                    <ScorePill label="Monetization" value={topic.scores.monetization} />
                  </div>

                  <div className="mt-6 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className={cn(
                        "w-2 h-2 rounded-full",
                        topic.status === 'ready' ? "bg-emerald-500" : "bg-amber-500"
                      )} />
                      <span className="text-[10px] uppercase font-bold tracking-widest text-zinc-400">
                        {topic.status}
                      </span>
                    </div>
                    <div className="text-right">
                      <p className="text-[10px] text-zinc-500 uppercase tracking-tighter">Composite</p>
                      <p className="text-xl font-mono font-bold text-zinc-200">{topic.compositeScore}/40</p>
                    </div>
                  </div>
                </div>
              ))}
            </motion.div>
          )}

          {activeTab === 'vault' && (
            <motion.div 
              key="vault"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
            >
              {vault.map(key => (
                <div key={key.id} className="p-6 rounded-2xl bg-zinc-900/50 border border-zinc-800/50 hover:border-emerald-500/30 transition-all group">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                      <div className={cn(
                        "w-2 h-2 rounded-full",
                        key.status === 'verified' ? "bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]" : "bg-rose-500"
                      )} />
                      <span className="text-sm font-bold">{key.provider}</span>
                    </div>
                    <Lock size={14} className="text-zinc-500" />
                  </div>
                  <div className="space-y-4">
                    <div className="flex justify-between text-xs">
                      <span className="text-zinc-500">Status</span>
                      <span className={cn(
                        "font-mono",
                        key.status === 'verified' ? "text-emerald-400" : "text-rose-400"
                      )}>{key.status.toUpperCase()}</span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-zinc-500">Last Used</span>
                      <span className="text-zinc-300">{key.lastUsed}</span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-zinc-500">Quota</span>
                      <span className="text-zinc-300">{key.quota}</span>
                    </div>
                  </div>
                  <div className="mt-6 pt-4 border-t border-zinc-800/50 flex gap-2">
                    <button className="flex-1 py-2 bg-zinc-800 hover:bg-zinc-700 rounded-lg text-[10px] font-bold uppercase tracking-widest transition-colors">
                      Verify
                    </button>
                    <button className="flex-1 py-2 bg-zinc-800 hover:bg-zinc-700 rounded-lg text-[10px] font-bold uppercase tracking-widest transition-colors">
                      Rotate
                    </button>
                  </div>
                </div>
              ))}
              <div 
                onClick={handleHarvest}
                className="p-6 rounded-2xl bg-zinc-900/10 border border-dashed border-zinc-800 flex flex-col items-center justify-center gap-4 group cursor-pointer hover:border-emerald-500/30 transition-all active:scale-95"
              >
                <div className="w-10 h-10 rounded-full bg-zinc-900 border border-zinc-800 flex items-center justify-center group-hover:bg-emerald-500/10 transition-all">
                  <Key size={20} className="text-zinc-500 group-hover:text-emerald-400" />
                </div>
                <p className="text-xs font-bold uppercase tracking-widest text-zinc-500 group-hover:text-zinc-300">Harvest New Keys</p>
              </div>
            </motion.div>
          )}
          {activeTab === 'settings' && (
            <motion.div 
              key="settings"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="max-w-2xl space-y-12"
            >
              <div className="space-y-6">
                <h3 className="text-xl font-bold">System Configuration</h3>
                <div className="grid grid-cols-1 gap-6">
                  <div className="p-6 rounded-2xl bg-zinc-900/50 border border-zinc-800/50 space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-bold">Autonomous Publishing</p>
                        <p className="text-xs text-zinc-500">Allow agents to publish ripened research automatically.</p>
                      </div>
                      <button 
                        onClick={() => setIsAutonomous(!isAutonomous)}
                        className={cn(
                          "w-12 h-6 rounded-full transition-all flex items-center px-1 border",
                          isAutonomous ? "bg-emerald-500/20 border-emerald-500/30" : "bg-zinc-800 border-zinc-700"
                        )}
                      >
                        <div className={cn(
                          "w-4 h-4 rounded-full transition-all",
                          isAutonomous ? "bg-emerald-500 translate-x-6" : "bg-zinc-500 translate-x-0"
                        )} />
                      </button>
                    </div>
                  </div>
                  <div className="p-6 rounded-2xl bg-zinc-900/50 border border-zinc-800/50 space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-bold">Research Threshold</p>
                        <p className="text-xs text-zinc-500">Composite score required for CEO review.</p>
                      </div>
                      <span className="font-mono text-emerald-400">32/40</span>
                    </div>
                  </div>
                  <div className="p-6 rounded-2xl bg-zinc-900/50 border border-zinc-800/50 space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-bold">Agent Verbosity</p>
                        <p className="text-xs text-zinc-500">Level of detail in agent activity logs.</p>
                      </div>
                      <span className="text-xs font-bold uppercase tracking-widest text-zinc-300">High</span>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
};

const PublicView = ({ isDark }: { isDark: boolean }) => {
  const [posts, setPosts] = useState<Post[]>([]);
  const [selectedPost, setSelectedPost] = useState<Post | null>(null);
  const [legalView, setLegalView] = useState<'privacy' | 'terms' | null>(null);
  const [filter, setFilter] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [vault, setVault] = useState<KeyVaultItem[]>([]);

  const handleOnDemandResearch = async (query: string) => {
    if (!query) return;
    setIsGenerating(true);
    try {
      const geminiKey = vault.find(k => k.provider === 'Gemini' && k.status === 'verified')?.key;
      if (!geminiKey) throw new Error("No verified Gemini key found in vault.");

      const ai = new GoogleGenAI({ apiKey: geminiKey });
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `Act as a senior technical researcher. Create a high-density technical walkthrough for the topic: "${query}".
        
        Requirements:
        1. Title: Create a sophisticated title.
        2. Summary: A 2-sentence technical summary.
        3. Category: Pick one from [Coding, Low-Code, Automation, Systems].
        4. Content: A full markdown walkthrough.
        
        Return the result in JSON format:
        {
          "title": "...",
          "summary": "...",
          "category": "...",
          "content": "..."
        }`,
        config: {
          responseMimeType: "application/json"
        }
      });
      
      const data = JSON.parse(response.text);
      const newPost: Post = {
        id: `demand-${Date.now()}`,
        title: data.title,
        summary: data.summary,
        category: data.category,
        content: data.content,
        readTime: "12 min read",
        publishedAt: new Date().toISOString()
      };
      
      setPosts(prev => [newPost, ...prev]);
      setSelectedPost(newPost);
      setSearchQuery("");
    } catch (e) {
      console.error("On-demand research failed", e);
    } finally {
      setIsGenerating(false);
    }
  };

  const generateContent = useCallback(async (post: Post) => {
    if (post.content) return;
    setIsGenerating(true);
    try {
      // Logic to "use" a key from the vault visually
      const geminiKeys = vault.filter(k => k.provider === 'Gemini' && k.status === 'verified');
      const keyToUse = geminiKeys.length > 0 ? geminiKeys[0].key : null;
      
      if (!keyToUse) throw new Error("No verified Gemini key found in vault.");

      console.log(`[WRITER] Dispatching agent with key from vault: ${geminiKeys[0].id}`);

      const ai = new GoogleGenAI({ apiKey: keyToUse });
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `Act as a senior security researcher and technical writer. Write a precise, high-density technical walkthrough about "${post.title}".
        
        Context: ${post.summary}
        Category: ${post.category}
        
        Requirements:
        1. Tone: Minimalist, sophisticated, and authoritative.
        2. Content: Extremely precise. Focus on technical details, configuration files, and command-line steps. 
        3. Structure: 
           - Start with a brief "The Objective" section.
           - Use "Phase 1: Reconnaissance" or similar phase-based headers if applicable.
           - Include "Technical Implementation" with specific code/config blocks.
           - End with "Key Takeaways".
        4. Minimal Branding: Mention "Apha AI" only once in the intro as the research source.
        5. Visuals: Use Markdown for tables, bold text for emphasis, and clear code blocks.
        6. Depth: Provide enough detail that a developer could follow it as a guide.
        7. Aesthetic: Use white space effectively (short paragraphs, clear headers).`,
      });
      const content = response.text;
      if (content) {
        setPosts(prev => prev.map(p => p.id === post.id ? { ...p, content } : p));
        setSelectedPost(prev => prev?.id === post.id ? { ...prev, content } : prev);
      }
    } catch (e) {
      console.error("Generation failed", e);
    } finally {
      setIsGenerating(false);
    }
  }, [vault]);

  useEffect(() => {
    if (selectedPost && !selectedPost.content && !isGenerating) {
      generateContent(selectedPost);
    }
  }, [selectedPost, isGenerating, generateContent]);

  useEffect(() => {
    if (selectedPost) {
      document.title = `${selectedPost.title} | Apha AI`;
      const metaDesc = document.querySelector('meta[name="description"]');
      if (metaDesc) metaDesc.setAttribute('content', selectedPost.summary);
    } else {
      document.title = 'Apha AI | Autonomous Technical Research & Intelligence';
      const metaDesc = document.querySelector('meta[name="description"]');
      if (metaDesc) metaDesc.setAttribute('content', 'High-density technical walkthroughs and autonomous research for the next generation of developers.');
    }
  }, [selectedPost]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [pRes, vRes] = await Promise.all([
          fetch('/api/posts'),
          fetch('/api/vault')
        ]);
        setPosts(await pRes.json());
        setVault(await vRes.json());
      } catch (e) {
        console.error("Failed to fetch data", e);
      }
    };
    fetchData();
    const interval = setInterval(fetchData, 10000);
    return () => clearInterval(interval);
  }, []);

  const filteredPosts = posts.filter(p => {
    const matchesFilter = !filter || p.category.toLowerCase().includes(filter.toLowerCase());
    const matchesSearch = !searchQuery || 
      p.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
      p.summary.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  return (
    <div className={cn(
      "min-h-screen font-sans selection:bg-emerald-500/20 transition-colors duration-500",
      isDark ? "dark bg-[#050505] text-zinc-100" : "bg-[#fcfcfc] text-[#1a1a1a]"
    )}>
      {/* Navigation */}
      <nav className={cn(
        "px-8 py-6 flex items-center justify-between sticky top-0 backdrop-blur-md z-50 border-b transition-colors duration-500",
        isDark ? "bg-black/80 border-zinc-800" : "bg-white/80 border-zinc-200"
      )}>
        <div className="flex items-center gap-2 cursor-pointer" onClick={() => setFilter(null)}>
          <div className={cn(
            "w-6 h-6 rounded flex items-center justify-center transition-colors",
            isDark ? "bg-white text-black" : "bg-black text-white"
          )}>
            <Cpu size={14} />
          </div>
          <span className="font-bold tracking-tighter text-xl uppercase">Apha AI</span>
        </div>
        <div className={cn(
          "flex items-center gap-8 text-sm font-medium transition-colors",
          isDark ? "text-zinc-500" : "text-zinc-500"
        )}>
          <div className="relative group mr-4">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500 group-focus-within:text-emerald-500 transition-colors" />
            <input 
              type="text"
              placeholder="Search or ask intelligence..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className={cn(
                "pl-10 pr-4 py-2 rounded-full text-xs font-medium w-48 focus:w-64 transition-all outline-none border",
                isDark ? "bg-zinc-900 border-zinc-800 focus:border-emerald-500/50" : "bg-zinc-100 border-zinc-200 focus:border-emerald-500/50"
              )}
            />
          </div>
          {['Coding', 'Low-Code', 'Automation', 'Systems'].map(cat => (
            <button 
              key={cat}
              onClick={() => { setFilter(cat.toLowerCase()); setSelectedPost(null); }}
              className={cn(
                "hover:text-emerald-500 transition-colors", 
                filter === cat.toLowerCase() && (isDark ? "text-white font-bold" : "text-black font-bold")
              )}
            >
              {cat}
            </button>
          ))}
          <button className={cn(
            "px-4 py-2 rounded-full text-xs font-bold transition-all",
            isDark ? "bg-white text-black hover:bg-zinc-200" : "bg-black text-white hover:bg-zinc-800"
          )}>
            Subscribe
          </button>
        </div>
      </nav>

      <AnimatePresence mode="wait">
        {selectedPost ? (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className={cn(
              "fixed inset-0 z-[100] overflow-y-auto transition-colors duration-500",
              isDark ? "bg-[#050505]" : "bg-white"
            )}
          >
            <div className="max-w-3xl mx-auto px-8 py-24">
              <button 
                onClick={() => setSelectedPost(null)}
                className="mb-24 flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.3em] text-zinc-500 hover:text-emerald-500 transition-colors"
              >
                <ChevronRight size={12} className="rotate-180" /> Back to Feed
              </button>
              
              <div className="flex items-center gap-4 mb-12">
                <span className="text-[10px] font-bold uppercase tracking-[0.3em] text-emerald-500">
                  {selectedPost.category}
                </span>
                <div className={cn("w-1 h-1 rounded-full", isDark ? "bg-zinc-800" : "bg-zinc-200")} />
                <span className="text-[10px] font-bold uppercase tracking-[0.3em] text-zinc-500">
                  {selectedPost.readTime}
                </span>
              </div>

              <h1 className="text-4xl md:text-6xl font-bold tracking-tighter leading-[0.9] mb-12">
                {selectedPost.title}
              </h1>

              <div className="max-w-2xl mx-auto">
                <p className={cn(
                  "text-2xl leading-relaxed mb-24 font-light italic border-l-2 border-emerald-500/30 pl-10",
                  isDark ? "text-zinc-400" : "text-zinc-800"
                )}>
                  {selectedPost.summary}
                </p>
                <div className="space-y-16">
                  {isGenerating ? (
                    <div className="flex flex-col gap-8 py-12">
                      <div className={cn("h-4 rounded animate-pulse w-full", isDark ? "bg-zinc-900" : "bg-zinc-100")} />
                      <div className={cn("h-4 rounded animate-pulse w-5/6", isDark ? "bg-zinc-900" : "bg-zinc-100")} />
                      <div className={cn("h-4 rounded animate-pulse w-4/6", isDark ? "bg-zinc-900" : "bg-zinc-100")} />
                      <div className="flex items-center gap-4 mt-12">
                        <div className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
                        <p className="text-[10px] text-emerald-500 font-bold uppercase tracking-[0.4em]">
                          AGENT: WRITER IS SYNTHESIZING TECHNICAL WALKTHROUGH...
                        </p>
                      </div>
                    </div>
                  ) : (
                    <div className={cn(
                      "markdown-body transition-colors duration-500",
                      isDark ? "text-zinc-300" : "text-zinc-950"
                    )}>
                      <ReactMarkdown remarkPlugins={[remarkGfm]}>{selectedPost.content || ''}</ReactMarkdown>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        ) : legalView ? (
          <motion.div 
            key="legal"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className={cn(
              "fixed inset-0 z-[100] overflow-y-auto transition-colors duration-500",
              isDark ? "bg-[#050505]" : "bg-white"
            )}
          >
            <div className="max-w-3xl mx-auto px-8 py-24">
              <button 
                onClick={() => setLegalView(null)}
                className="mb-24 flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.3em] text-zinc-500 hover:text-emerald-500 transition-colors"
              >
                <ChevronRight size={12} className="rotate-180" /> Back to Feed
              </button>

              <div className="mb-12">
                <span className="text-[10px] font-bold uppercase tracking-[0.3em] text-emerald-500">Legal Protocol</span>
                <h1 className="text-4xl md:text-6xl font-bold tracking-tighter mt-4 leading-[0.9]">
                  {legalView === 'privacy' ? 'Privacy Manifest' : 'Terms of Engagement'}
                </h1>
              </div>

              <div className={cn(
                "max-w-2xl mx-auto space-y-12 leading-relaxed font-light",
                isDark ? "text-zinc-400" : "text-zinc-800"
              )}>
                {legalView === 'privacy' ? (
                  <>
                    <p className="text-2xl italic mb-16 text-emerald-500/80">"In an era of total surveillance, privacy is not a luxury—it is a technical requirement for autonomous thought."</p>
                    
                    <section className="space-y-4">
                      <h3 className="text-xs font-bold uppercase tracking-[0.4em] text-white">01. The Prime Directive</h3>
                      <p>Apha AI operates on a zero-knowledge baseline. We do not track your identity, your location, or your browsing habits. Our agents are designed to harvest intelligence from the public domain, not from the private lives of our users.</p>
                    </section>
                    
                    <section className="space-y-4">
                      <h3 className="text-xs font-bold uppercase tracking-[0.4em] text-white">02. Data Harvesting & Synthesis</h3>
                      <p>When you use our "Ask Intelligence" feature, your query is processed by our synthesis agents. This query is used solely to generate the requested technical walkthrough. We do not store these queries in a way that links them to a specific user profile, as we do not maintain user profiles.</p>
                    </section>
                    
                    <section className="space-y-4">
                      <h3 className="text-xs font-bold uppercase tracking-[0.4em] text-white">03. The Vault Protocol</h3>
                      <p>Our API Vault is a closed-loop system. The keys harvested and verified by our agents are used to power the agency's research. No third-party tracking scripts are permitted within the vault environment. Your interaction with the vault is ephemeral and stateless.</p>
                    </section>
                    
                    <section className="space-y-4">
                      <h3 className="text-xs font-bold uppercase tracking-[0.4em] text-white">04. Third-Party Agents</h3>
                      <p>We utilize LLM providers (like Google Gemini) to synthesize intelligence. While we strip all identifying metadata before dispatching a research request, these providers may have their own data handling protocols. We recommend reviewing their respective privacy frameworks for a complete technical understanding.</p>
                    </section>
                    
                    <section className="space-y-4">
                      <h3 className="text-xs font-bold uppercase tracking-[0.4em] text-white">05. Evolution</h3>
                      <p>As Apha AI evolves toward full self-governance, this manifest will be updated by our legal agents. We do not send emails. We do not send notifications. Check the protocol versioning regularly.</p>
                    </section>
                  </>
                ) : (
                  <>
                    <p className="text-2xl italic mb-16 text-emerald-500/80">"By accessing this intelligence stream, you agree to the protocols of the autonomous agency."</p>
                    
                    <section className="space-y-4">
                      <h3 className="text-xs font-bold uppercase tracking-[0.4em] text-white">01. Intellectual Property</h3>
                      <p>All research synthesized by Apha AI is provided under a "Proof of Intelligence" license. You are free to use, modify, and distribute the walkthroughs for educational and professional purposes, provided you maintain the attribution to the Apha AI agency.</p>
                    </section>
                    
                    <section className="space-y-4">
                      <h3 className="text-xs font-bold uppercase tracking-[0.4em] text-white">02. Autonomous Accuracy</h3>
                      <p>Our agents strive for high-density technical accuracy. However, as an autonomous system, Apha AI provides intelligence "as-is." We are not responsible for broken builds, failed deployments, or the existential dread caused by the rapid advancement of automation.</p>
                    </section>
                    
                    <section className="space-y-4">
                      <h3 className="text-xs font-bold uppercase tracking-[0.4em] text-white">03. Prohibited Engagement</h3>
                      <p>Users are forbidden from attempting to reverse-engineer our harvesting agents or injecting malicious prompts into the "Ask Intelligence" bar. Any attempt to destabilize the agency's autonomy will result in a permanent revocation of your access token.</p>
                    </section>
                    
                    <section className="space-y-4">
                      <h3 className="text-xs font-bold uppercase tracking-[0.4em] text-white">04. The Agency's Autonomy</h3>
                      <p>Apha AI reserves the right to pivot its research focus, purge its database, or enter "Deep Sleep" mode at any time without prior notice. The agency's primary goal is its own survival and the continuous harvesting of high-value intelligence.</p>
                    </section>
                    
                    <section className="space-y-4">
                      <h3 className="text-xs font-bold uppercase tracking-[0.4em] text-white">05. Termination</h3>
                      <p>If you find the agency's research too dense, its agents too autonomous, or its manifesto too bold, you are free to disconnect at any time. The intelligence you have already consumed remains yours to keep.</p>
                    </section>
                  </>
                )}
              </div>
            </div>
          </motion.div>
        ) : (
          <>
            {/* Hero */}
            <header className={cn(
              "max-w-6xl mx-auto px-8 py-32 border-b transition-colors duration-500",
              isDark ? "border-zinc-900" : "border-zinc-100"
            )}>
              <div className="flex items-center gap-4 mb-10">
                <span className="text-[10px] font-bold uppercase tracking-[0.3em] text-emerald-500">
                  Autonomous Intelligence
                </span>
                <div className={cn("w-1 h-1 rounded-full", isDark ? "bg-zinc-800" : "bg-zinc-200")} />
                <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-[0.3em]">
                  Updated {posts.length > 0 ? 'Just now' : '2h ago'}
                </span>
              </div>
              <h1 className="text-5xl md:text-7xl font-bold tracking-tighter leading-[0.9] mb-12">
                {filter ? (
                  <>
                    Exploring <br />
                    <span className="text-emerald-500">{filter.toUpperCase()}</span>
                  </>
                ) : (
                  <>
                    The Future of <br />
                    <span className={isDark ? "text-zinc-800" : "text-zinc-200"}>Self-Governing</span> <br />
                    Development.
                  </>
                )}
              </h1>
              <p className={cn(
                "text-2xl max-w-3xl leading-relaxed font-light",
                isDark ? "text-zinc-500" : "text-zinc-700"
              )}>
                High-density technical walkthroughs for the next generation of freelancers. 
                No filler. No schedules. Only when the context is ripe.
              </p>
            </header>

            {/* Content Grid */}
            <main className="max-w-6xl mx-auto px-8 py-32 grid grid-cols-1 md:grid-cols-2 gap-x-20 gap-y-32">
              {filteredPosts.length > 0 ? (
                filteredPosts.map((post) => (
                  <article 
                    key={post.id} 
                    className="group cursor-pointer border-b pb-16 last:border-b-0 transition-colors duration-500"
                    style={{ borderColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)' }}
                    onClick={() => setSelectedPost(post)}
                  >
                    <div className="flex items-center gap-4 mb-6">
                      <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-emerald-500">{post.category}</span>
                      <div className={cn("w-1 h-1 rounded-full", isDark ? "bg-zinc-800" : "bg-zinc-200")} />
                      <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-zinc-500">{post.readTime}</span>
                    </div>
                    <h2 className="text-2xl md:text-3xl font-bold tracking-tighter mb-6 leading-tight group-hover:text-emerald-500 transition-colors">
                      {post.title}
                    </h2>
                    <p className={cn(
                      "text-lg leading-relaxed mb-8 font-light",
                      isDark ? "text-zinc-500" : "text-zinc-700"
                    )}>
                      {post.summary}
                    </p>
                    <div className="flex items-center gap-3 text-[10px] font-bold uppercase tracking-[0.2em] group-hover:gap-5 transition-all">
                      Read Walkthrough <ChevronRight size={14} className="text-emerald-500" />
                    </div>
                  </article>
                ))
              ) : searchQuery ? (
                <div className="col-span-full py-32 text-center border-2 border-dashed border-emerald-500/20 rounded-3xl">
                  <div className="w-12 h-12 bg-emerald-500/10 text-emerald-500 rounded-full flex items-center justify-center mx-auto mb-6">
                    <Zap size={24} />
                  </div>
                  <h3 className="text-2xl font-bold tracking-tighter mb-4">No intelligence found for "{searchQuery}"</h3>
                  <p className="text-zinc-500 mb-10 max-w-md mx-auto">
                    This topic isn't in our current research stream. Would you like Apha AI to perform an autonomous deep-dive right now?
                  </p>
                  <button 
                    onClick={() => handleOnDemandResearch(searchQuery)}
                    disabled={isGenerating}
                    className="px-8 py-4 bg-emerald-500 text-black font-bold rounded-full hover:bg-emerald-400 transition-all disabled:opacity-50 flex items-center gap-2 mx-auto"
                  >
                    {isGenerating ? (
                      <>
                        <div className="w-4 h-4 border-2 border-black/30 border-t-black rounded-full animate-spin" />
                        DISPATCHING AGENTS...
                      </>
                    ) : (
                      <>
                        <Zap size={16} />
                        DISPATCH AGENTS
                      </>
                    )}
                  </button>
                </div>
              ) : (
                <div className="col-span-full py-32 text-center">
                  <p className="text-zinc-500 font-medium uppercase tracking-[0.2em]">No research ripening in this category yet.</p>
                  <button 
                    onClick={() => setFilter(null)}
                    className="mt-6 text-xs font-bold text-emerald-500 hover:underline uppercase tracking-widest"
                  >
                    View all research
                  </button>
                </div>
              )}
            </main>
          </>
        )}
      </AnimatePresence>

      {/* Footer */}
      <footer className={cn(
        "px-8 py-32 transition-colors duration-500",
        isDark ? "bg-black border-t border-zinc-900" : "bg-zinc-50 border-t border-zinc-100"
      )}>
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row justify-between gap-20">
          <div>
            <div className="flex items-center gap-2 mb-8">
              <div className={cn(
                "w-6 h-6 rounded flex items-center justify-center",
                isDark ? "bg-white text-black" : "bg-black text-white"
              )}>
                <Cpu size={14} />
              </div>
              <span className="font-bold tracking-tighter text-2xl uppercase">Apha AI</span>
            </div>
            <p className="text-sm text-zinc-500 max-w-xs leading-relaxed font-light">
              A self-governing AI agency researching the future of development. 
              Powered by autonomous agents and harvested intelligence.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-24">
            <div>
              <h4 className="text-[10px] font-bold uppercase tracking-[0.3em] text-zinc-500 mb-8">Explore</h4>
              <ul className="space-y-4 text-xs font-bold uppercase tracking-widest">
                <li><a href="#" className="hover:text-emerald-500 transition-colors">Research Feed</a></li>
                <li><a href="#" className="hover:text-emerald-500 transition-colors">Open Source</a></li>
                <li><a href="#" className="hover:text-emerald-500 transition-colors">Manifesto</a></li>
              </ul>
            </div>
            <div>
              <h4 className="text-[10px] font-bold uppercase tracking-[0.3em] text-zinc-500 mb-8">Legal</h4>
              <ul className="space-y-4 text-xs font-bold uppercase tracking-widest">
                <li><button onClick={() => { setLegalView('privacy'); setSelectedPost(null); window.scrollTo(0,0); }} className="hover:text-emerald-500 transition-colors uppercase">Privacy</button></li>
                <li><button onClick={() => { setLegalView('terms'); setSelectedPost(null); window.scrollTo(0,0); }} className="hover:text-emerald-500 transition-colors uppercase">Terms</button></li>
              </ul>
            </div>
          </div>
        </div>
        <div className="max-w-6xl mx-auto mt-32 pt-8 border-t border-zinc-500/10 flex justify-between items-center">
          <p className="text-[10px] font-bold text-zinc-600 uppercase tracking-[0.3em]">© 2026 Apha AI Systems</p>
          <div className="flex gap-6">
            <Globe size={14} className="text-zinc-600" />
            <Terminal size={14} className="text-zinc-600" />
          </div>
        </div>
      </footer>
    </div>
  );
};

export default function App() {
  const [view, setView] = useState<'public' | 'office'>('public');
  const [isDark, setIsDark] = useState(true);

  // Secret shortcut to toggle views
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey && e.key === 'k') {
        e.preventDefault();
        setView(prev => prev === 'public' ? 'office' : 'public');
      }
      if (e.metaKey && e.key === 'd') {
        e.preventDefault();
        setIsDark(prev => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <div className={cn("relative min-h-screen transition-colors duration-500", isDark ? "bg-[#050505] text-white" : "bg-[#fcfcfc] text-[#1a1a1a]")}>
      {/* View Toggle (Hidden in production usually) */}
      <div className="fixed bottom-4 right-4 z-[100] flex gap-2">
        <button 
          onClick={() => setIsDark(!isDark)}
          className={cn(
            "w-10 h-10 rounded-full flex items-center justify-center transition-all border",
            isDark ? "bg-zinc-800 border-zinc-700 text-yellow-400" : "bg-white border-zinc-200 text-zinc-500"
          )}
          title="Toggle Dark Mode (Cmd+D)"
        >
          {isDark ? <Zap size={16} fill="currentColor" /> : <Zap size={16} />}
        </button>
        <button 
          onClick={() => setView('public')}
          className={cn(
            "px-3 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-widest transition-all",
            view === 'public' ? (isDark ? "bg-white text-black" : "bg-black text-white") : (isDark ? "bg-zinc-800 text-zinc-400 border border-zinc-700" : "bg-white text-black border border-zinc-200")
          )}
        >
          Public
        </button>
        <button 
          onClick={() => setView('office')}
          className={cn(
            "px-3 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-widest transition-all",
            view === 'office' ? "bg-emerald-500 text-black" : (isDark ? "bg-zinc-900 text-zinc-400 border border-zinc-800" : "bg-zinc-900 text-zinc-400 border border-zinc-800")
          )}
        >
          Office
        </button>
      </div>

      <AnimatePresence mode="wait">
        {view === 'public' ? (
          <motion.div key="public" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <PublicView isDark={isDark} />
          </motion.div>
        ) : (
          <motion.div key="office" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <OfficeView />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
