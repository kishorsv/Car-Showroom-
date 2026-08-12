import React, { useState } from "react";
import { CommunityPost, UserProfile } from "../../types";
import { FutureRoadmap } from "./FutureRoadmap";
import { SocialBuildShare } from "./SocialBuildShare";

interface CommunityHubProps {
  userProfile?: UserProfile;
}

export const CommunityHub: React.FC<CommunityHubProps> = ({ userProfile }) => {
  const [hubTab, setHubTab] = useState<"discussions" | "roadmap" | "share">("discussions");
  const [activeClub, setActiveClub] = useState<string>("All");

  const [posts, setPosts] = useState<CommunityPost[]>([
    {
      id: "POST-101",
      author: "Julian Thorne",
      authorAvatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80",
      authorBadge: "Apex Track Club Member",
      title: "Completed Nürburgring Nordschleife Hot Lap in Aqenix Apex GT",
      content: "The active aerodynamic torque vectoring held unbelievable line precision through Pflanzgarten. Clocked 6:28.4 on street tires!",
      imageUrl: "https://images.unsplash.com/photo-1617814076367-b759c7d7e738?auto=format&fit=crop&w=1200&q=80",
      likes: 142,
      commentsCount: 28,
      createdAt: "2 hours ago",
      clubCategory: "Apex Track Club",
    },
    {
      id: "POST-102",
      author: "Elena Rostova",
      authorAvatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80",
      authorBadge: "EV Pioneer",
      title: "Cross-Alpine Coast Tour with Aqenix Stellar EV",
      content: "Covered 720 kilometers on a single charge through Stelvio Pass. The ultra-quiet cabin acoustics rendered the mountain scenery breathtaking.",
      imageUrl: "https://images.unsplash.com/photo-1555215695-3004980ad54e?auto=format&fit=crop&w=1200&q=80",
      likes: 98,
      commentsCount: 14,
      createdAt: "1 day ago",
      clubCategory: "EV Pioneers",
    },
  ]);

  const [newPostTitle, setNewPostTitle] = useState("");
  const [newPostContent, setNewPostContent] = useState("");

  const handleCreatePost = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPostTitle.trim()) return;

    const post: CommunityPost = {
      id: `POST-${Math.floor(1000 + Math.random() * 9000)}`,
      author: userProfile?.name || "Alexander Vance",
      authorAvatar: userProfile?.avatar || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80",
      authorBadge: userProfile?.membershipLevel || "Black Diamond Elite",
      title: newPostTitle,
      content: newPostContent,
      likes: 1,
      commentsCount: 0,
      createdAt: "Just now",
      clubCategory: "Apex Track Club",
    };

    setPosts([post, ...posts]);
    setNewPostTitle("");
    setNewPostContent("");
  };

  const handlePublishFromShareExporter = (shared: {
    title: string;
    content: string;
    imageUrl?: string;
  }) => {
    const newPost: CommunityPost = {
      id: `BUILD-POST-${Math.floor(1000 + Math.random() * 9000)}`,
      author: userProfile?.name || "Alexander Vance",
      authorAvatar: userProfile?.avatar || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80",
      authorBadge: "Bespoke Configurator Master",
      title: shared.title,
      content: shared.content,
      imageUrl: shared.imageUrl,
      likes: 1,
      commentsCount: 0,
      createdAt: "Just now",
      clubCategory: "Apex Track Club"
    };

    setPosts([newPost, ...posts]);
    setHubTab("discussions");
  };

  const toggleLike = (id: string) => {
    setPosts(
      posts.map((p) => (p.id === id ? { ...p, likes: p.likes + 1 } : p))
    );
  };

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Top Hub View Selector */}
      <div className="flex flex-col sm:flex-row gap-2 bg-black/40 backdrop-blur-2xl border border-white/10 p-2 rounded-3xl font-mono text-xs">
        <button
          onClick={() => setHubTab("discussions")}
          className={`flex-1 py-3 px-5 rounded-2xl font-bold transition flex items-center justify-center space-x-2 ${
            hubTab === "discussions"
              ? "bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-black shadow-lg shadow-blue-600/30"
              : "text-white/60 hover:text-white hover:bg-white/5"
          }`}
        >
          <span>💬 Community Stories & Rallies</span>
        </button>
        <button
          onClick={() => setHubTab("share")}
          className={`flex-1 py-3 px-5 rounded-2xl font-bold transition flex items-center justify-center space-x-2 ${
            hubTab === "share"
              ? "bg-gradient-to-r from-cyan-500 to-blue-600 text-slate-950 font-black shadow-lg shadow-cyan-500/30"
              : "text-white/60 hover:text-white hover:bg-white/5"
          }`}
        >
          <span>📲 Export Custom Spec to Social</span>
        </button>
        <button
          onClick={() => setHubTab("roadmap")}
          className={`flex-1 py-3 px-5 rounded-2xl font-bold transition flex items-center justify-center space-x-2 ${
            hubTab === "roadmap"
              ? "bg-gradient-to-r from-emerald-500 to-teal-600 text-slate-950 font-black shadow-lg shadow-emerald-500/30"
              : "text-white/60 hover:text-white hover:bg-white/5"
          }`}
        >
          <span>🔮 Future Roadmap & Feature Voting</span>
        </button>
      </div>

      {hubTab === "roadmap" && <FutureRoadmap />}

      {hubTab === "share" && (
        <SocialBuildShare
          userProfile={userProfile}
          onPublishToCommunityFeed={handlePublishFromShareExporter}
        />
      )}

      {hubTab === "discussions" && (
        <>
          {/* Community Clubs Header */}
          <div className="bg-white/5 backdrop-blur-2xl border border-white/10 rounded-3xl p-6 shadow-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <h2 className="text-2xl font-black text-white uppercase tracking-wider">Aqenix Owners Community</h2>
              <p className="text-xs text-white/60 mt-1">Connect with hypercar collectors, track drivers, and luxury EV enthusiasts worldwide.</p>
            </div>

            <div className="flex items-center space-x-3">
              <button
                onClick={() => setHubTab("share")}
                className="px-4 py-2.5 rounded-2xl bg-gradient-to-r from-cyan-500 to-blue-600 text-slate-950 font-black font-mono text-xs uppercase shadow-md shadow-cyan-500/20 hover:from-cyan-400 transition shrink-0"
              >
                📲 Share Custom Build to X / LinkedIn
              </button>

              <div className="flex space-x-1.5 bg-black/30 p-1 rounded-2xl border border-white/10 text-xs overflow-x-auto">
                {["All", "Apex Track Club", "EV Pioneers", "V12 Heritage"].map((c) => (
                  <button
                    key={c}
                    onClick={() => setActiveClub(c)}
                    className={`px-3 py-1.5 rounded-xl font-bold transition whitespace-nowrap ${
                      activeClub === c ? "bg-cyan-500 text-slate-950 font-extrabold shadow-md shadow-cyan-500/20" : "text-white/60 hover:text-white"
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>
          </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Post Stream */}
        <div className="lg:col-span-8 space-y-6">
          {/* Create Post Box */}
          <form onSubmit={handleCreatePost} className="bg-white/5 backdrop-blur-2xl border border-white/10 rounded-3xl p-6 space-y-3">
            <h3 className="text-xs font-bold uppercase text-cyan-400">Share Story or Track Telemetry</h3>
            <input
              type="text"
              placeholder="Title of your post or photo..."
              value={newPostTitle}
              onChange={(e) => setNewPostTitle(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl bg-black/30 border border-white/10 text-xs text-white placeholder-white/40 focus:outline-none focus:border-cyan-400"
            />
            <textarea
              rows={2}
              placeholder="Tell the community about your drive..."
              value={newPostContent}
              onChange={(e) => setNewPostContent(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl bg-black/30 border border-white/10 text-xs text-white placeholder-white/40 focus:outline-none focus:border-cyan-400"
            />
            <button type="submit" className="px-5 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-extrabold text-xs uppercase shadow-md shadow-cyan-500/20 transition">
              Publish Story
            </button>
          </form>

          {/* Posts Feed */}
          {posts
            .filter((p) => activeClub === "All" || p.clubCategory === activeClub)
            .map((post) => (
              <div key={post.id} className="bg-white/5 backdrop-blur-2xl border border-white/10 rounded-3xl p-6 space-y-4">
                <div className="flex justify-between items-center">
                  <div className="flex items-center space-x-3">
                    <img src={post.authorAvatar} alt={post.author} className="w-10 h-10 rounded-full object-cover border border-cyan-400" />
                    <div>
                      <h4 className="font-bold text-white text-sm">{post.author}</h4>
                      <span className="text-[10px] text-cyan-300 font-semibold">{post.authorBadge}</span>
                    </div>
                  </div>
                  <span className="text-white/40 text-xs font-mono">{post.createdAt}</span>
                </div>

                <h3 className="text-base font-bold text-white">{post.title}</h3>
                <p className="text-xs text-white/80 leading-relaxed">{post.content}</p>

                {post.imageUrl && (
                  <img src={post.imageUrl} alt="Post Attachment" className="w-full h-64 object-cover rounded-2xl border border-white/10" />
                )}

                <div className="flex items-center space-x-4 pt-2 border-t border-white/10 text-xs">
                  <button onClick={() => toggleLike(post.id)} className="flex items-center space-x-1.5 text-white/60 hover:text-cyan-400 transition">
                    <span>❤️</span>
                    <span className="font-bold text-white">{post.likes}</span>
                  </button>
                  <span className="text-white/50">💬 {post.commentsCount} Comments</span>
                </div>
              </div>
            ))}
        </div>

        {/* Right Column: Events & Rally Planner */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-white/5 backdrop-blur-2xl border border-white/10 rounded-3xl p-6 space-y-4">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider">Upcoming Luxury Rallies</h3>

            <div className="space-y-3 text-xs">
              <div className="p-3 bg-black/30 rounded-2xl border border-white/10 space-y-1">
                <span className="text-[10px] text-amber-300 font-bold uppercase">Sep 15 - 18, 2026</span>
                <h4 className="font-bold text-white">Monaco Supercar Tour</h4>
                <p className="text-white/60 text-[11px]">Monte Carlo to Amalfi Coast VIP Caravan</p>
              </div>

              <div className="p-3 bg-black/30 rounded-2xl border border-white/10 space-y-1">
                <span className="text-[10px] text-cyan-300 font-bold uppercase">Oct 02, 2026</span>
                <h4 className="font-bold text-white">Laguna Seca Private Track Day</h4>
                <p className="text-white/60 text-[11px]">Telemetry coaching by F1 engineers</p>
              </div>
            </div>
          </div>
        </div>
      </div>
        </>
      )}
    </div>
  );
};
