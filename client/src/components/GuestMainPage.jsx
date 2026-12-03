import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  Zap,
  Users,
  ThumbsUp,
  ThumbsDown,
  MessageCircle,
  Share2,
  Search,
  Bell,
  Newspaper,
  ShieldCheck,
  ArrowRight,
  Compass,
  Send,
  Mic,
  UserPlus,
  Sparkles,
  ArrowUpRight,
} from "lucide-react";
import { newsApi } from "../api/newsApi";

const HERO_HIGHLIGHTS = [
  "Real-Time Feed",
  "Live World News",
  "Instant Reactions",
  "Zero Algorithms",
];

const WORKFLOW_STEPS = [
  {
    step: "01",
    title: "Create Your Space",
    badge: "Instant Onboarding",
    color: "bg-[#C3F0CA]",
    icon: UserPlus,
    summary:
      "Sign up in seconds with your name, handle, and email. You are logged in right away with secure cookie-based sessions.",
    bullets: [
      "Customize your bio and profile picture anytime from your profile",
      "Protected routes keep your personal feed and activity safe",
      "Automatic session refresh keeps you signed in smoothly",
    ],
  },
  {
    step: "02",
    title: "Post, React & Discuss",
    badge: "Express Yourself",
    color: "bg-[#FD7EAF]",
    icon: MessageCircle,
    summary:
      "Publish thoughts up to 2,000 characters, toggle Likes or Dislikes, reply with nested comments, and share post links in one click.",
    bullets: [
      "One-click toggle between Like, Dislike, or neutral reaction",
      "Live comment threads with instant author attribution",
      "Copy-link sharing that updates each post's share counter",
    ],
  },
  {
    step: "03",
    title: "Follow & Search Fast",
    badge: "Build Your Crew",
    color: "bg-[#FFDD88]",
    icon: Search,
    summary:
      "Follow creators you care about, switch between 'All Posts' and 'Following' feeds, and find anyone with live or voice search.",
    bullets: [
      "Live navbar search dropdown across people and posts",
      "Hands-free voice search powered by the microphone button",
      "Browse any user's posts, comments, likes, and network lists",
    ],
  },
  {
    step: "04",
    title: "Stay in the Loop",
    badge: "Live Updates",
    color: "bg-[#89D3F0]",
    icon: Bell,
    summary:
      "Never miss an interaction. Real-time notifications alert you on likes, comments, and new followers alongside an hourly news feed.",
    bullets: [
      "Unread notification badges with one-click 'Mark all read'",
      "Recent activity sidebar highlights the newest community posts",
      "Infinite-scroll world news widget synced automatically",
    ],
  },
];

const FEATURE_CARDS = [
  {
    title: "Dual Feed Modes",
    desc: "Switch cleanly between the full community stream and a focused Following-only feed.",
    color: "bg-[#A8E6CF]",
    icon: Zap,
  },
  {
    title: "Search + Voice Input",
    desc: "Search users, posts, and news articles from the top bar—or tap the mic to search by voice.",
    color: "bg-[#89D3F0]",
    icon: Mic,
  },
  {
    title: "Live Notifications",
    desc: "Get notified whenever someone likes, dislikes, comments on your post, or follows you.",
    color: "bg-[#FFAA8C]",
    icon: Bell,
  },
  {
    title: "Custom Profiles",
    desc: "Edit your name, bio, and avatar URL, and explore every user's Posts, Comments, Likes & Dislikes.",
    color: "bg-[#F3E8FF]",
    icon: Users,
  },
  {
    title: "Hourly News Sync",
    desc: "Fresh headlines are fetched automatically so your sidebar and Explore hub stay up to date.",
    color: "bg-[#F0FF9D]",
    icon: Newspaper,
  },
  {
    title: "Cookie-Secured Auth",
    desc: "HTTP-only JWT access & refresh cookies with automatic token rotation protect every session.",
    color: "bg-[#FFDD88]",
    icon: ShieldCheck,
  },
];

export function GuestMainPage() {
  const [highlightIndex, setHighlightIndex] = useState(0);
  const [activeStep, setActiveStep] = useState(0);

  // Interactive demo card state so guests can test reactions/comments/feed mode
  const [demoMode, setDemoMode] = useState("all");
  const [demoReaction, setDemoReaction] = useState("like");
  const [demoLikes, setDemoLikes] = useState(24);
  const [demoShares, setDemoShares] = useState(5);
  const [demoCopied, setDemoCopied] = useState(false);
  const [demoComments, setDemoComments] = useState([
    { id: 1, user: "ridhima", text: "Love how clean and fast this feed feels!" },
    { id: 2, user: "somnath", text: "No clutter, just real conversations." },
  ]);
  const [draftComment, setDraftComment] = useState("");

  // Live public news preview
  const [liveNews, setLiveNews] = useState([]);
  const [loadingNews, setLoadingNews] = useState(true);

  useEffect(() => {
    const interval = setInterval(() => {
      setHighlightIndex((prev) => (prev + 1) % HERO_HIGHLIGHTS.length);
    }, 2400);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    let active = true;
    newsApi
      .fetchLatestNews()
      .then((res) => {
        if (active) {
          setLiveNews((res?.data || []).slice(0, 3));
        }
      })
      .catch(() => {
        if (active) setLiveNews([]);
      })
      .finally(() => {
        if (active) setLoadingNews(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleDemoReaction = (type) => {
    if (demoReaction === type) {
      setDemoReaction(null);
      if (type === "like") setDemoLikes((n) => Math.max(0, n - 1));
    } else {
      if (type === "like") setDemoLikes((n) => n + 1);
      if (demoReaction === "like" && type === "dislike") {
        setDemoLikes((n) => Math.max(0, n - 1));
      }
      setDemoReaction(type);
    }
  };

  const handleDemoShare = () => {
    setDemoShares((n) => n + 1);
    setDemoCopied(true);
    setTimeout(() => setDemoCopied(false), 1400);
  };

  const handleDemoCommentSubmit = (e) => {
    e.preventDefault();
    const trimmed = draftComment.trim();
    if (!trimmed) return;
    setDemoComments((prev) => [
      { id: Date.now(), user: "guest_you", text: trimmed },
      ...prev,
    ]);
    setDraftComment("");
  };

  const currentStep = WORKFLOW_STEPS[activeStep];
  const CurrentStepIcon = currentStep.icon;

  return (
    <div className="flex flex-col w-full h-screen overflow-y-auto bg-[#FDF6E3] font-display text-black">
      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-30 bg-[#FDF6E3]/95 backdrop-blur-sm px-4 md:px-8 pt-4 pb-2">
        <div className="max-w-7xl mx-auto border-[5px] border-black bg-[#89D3F0] rounded-[25px] px-5 py-3 shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="font-black text-2xl md:text-3xl tracking-tight">
              makeitsocial
            </span>
            <span className="hidden sm:inline-flex items-center gap-1.5 bg-[#F0FF9D] border-[3px] border-black rounded-full px-3 py-0.5 text-xs font-black uppercase">
              <Sparkles className="w-3.5 h-3.5" /> Live Network
            </span>
          </div>

          <nav className="hidden lg:flex items-center gap-6 font-bold text-lg">
            <a href="#how-it-works" className="hover:underline">
              How It Works
            </a>
            <a href="#features" className="hover:underline">
              Features
            </a>
            <a href="#live-news" className="hover:underline">
              Live News
            </a>
          </nav>

          <div className="flex items-center gap-3">
            <Link
              to="/explore"
              className="hidden sm:inline-flex items-center gap-1.5 bg-white border-[3px] border-black px-4 py-2 rounded-full font-bold text-sm md:text-base shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] hover:bg-[#F0FF9D] transition-colors"
            >
              <Compass className="w-4 h-4" /> Explore
            </Link>
            <Link
              to="/login"
              className="bg-white border-[3px] border-black px-4 py-2 rounded-full font-bold text-sm md:text-base shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] transition-all"
            >
              Log In
            </Link>
            <Link
              to="/signup"
              className="bg-[#C3F0CA] border-[3px] border-black px-4 py-2 rounded-full font-black text-sm md:text-base shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] transition-all"
            >
              Sign Up Free
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 md:px-8 py-8 flex flex-col gap-16">
        {/* Hero + Interactive Playground */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center pt-2">
          <div className="lg:col-span-7 relative">
            <div className="relative bg-white border-[5px] border-black rounded-[35px] p-8 md:p-10 shadow-[10px_10px_0px_0px_rgba(0,0,0,1)]">
              <div className="inline-flex items-center gap-2 bg-[#FFDD88] border-[3px] border-black rounded-full px-4 py-1.5 font-black text-sm uppercase mb-6 shadow-[3px_3px_0px_0px_rgba(0,0,0,1)]">
                <Zap className="w-4 h-4" />
                <span>Built For: {HERO_HIGHLIGHTS[highlightIndex]}</span>
              </div>

              <h1 className="text-5xl md:text-7xl font-black uppercase tracking-tight leading-[0.95] mb-6">
                Make-It-
                <span className="bg-[#89D3F0] px-3 py-0.5 border-[4px] border-black inline-block mt-2 transform -rotate-2 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
                  Social
                </span>
              </h1>

              <p className="text-lg md:text-2xl font-bold text-gray-800 leading-snug mb-8 border-b-4 border-black pb-6">
                No murky algorithms. Share posts, react in real time, follow
                people you actually care about, and track breaking world news—all
                inside one bold, fast interface.
              </p>

              <div className="flex flex-wrap gap-4">
                <Link
                  to="/signup"
                  className="inline-flex items-center gap-2 px-7 py-4 bg-[#A8E6CF] text-black font-black text-lg uppercase tracking-wider border-4 border-black rounded-2xl shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[3px] hover:translate-y-[3px] hover:shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] active:translate-x-[6px] active:translate-y-[6px] active:shadow-none transition-all"
                >
                  Start Posting <ArrowRight className="w-5 h-5" strokeWidth={3} />
                </Link>
                <Link
                  to="/login"
                  className="inline-flex items-center gap-2 px-7 py-4 bg-white text-black font-black text-lg uppercase tracking-wider border-4 border-black rounded-2xl shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[3px] hover:translate-y-[3px] hover:shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] active:translate-x-[6px] active:translate-y-[6px] active:shadow-none transition-all"
                >
                  Log In
                </Link>
                <Link
                  to="/news"
                  className="inline-flex items-center gap-2 px-6 py-4 bg-[#F0FF9D] text-black font-black text-lg uppercase tracking-wider border-4 border-black rounded-2xl shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[3px] hover:translate-y-[3px] hover:shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] transition-all"
                >
                  Browse News
                </Link>
              </div>
            </div>
          </div>

          {/* Interactive Live Demo Card */}
          <div className="lg:col-span-5">
            <div className="bg-[#C7E9B0] border-[5px] border-black rounded-[35px] p-5 shadow-[10px_10px_0px_0px_rgba(0,0,0,1)]">
              <div className="flex items-center justify-between mb-3">
                <span className="bg-black text-white text-xs font-black uppercase px-3 py-1 rounded-full">
                  Try Interactive Preview
                </span>
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    onClick={() => setDemoMode("all")}
                    className={`border-2 border-black px-3 py-0.5 rounded-full text-xs font-black transition-colors ${
                      demoMode === "all" ? "bg-[#F0FF9D]" : "bg-white"
                    }`}
                  >
                    All Posts
                  </button>
                  <button
                    type="button"
                    onClick={() => setDemoMode("following")}
                    className={`border-2 border-black px-3 py-0.5 rounded-full text-xs font-black transition-colors ${
                      demoMode === "following" ? "bg-[#F0FF9D]" : "bg-white"
                    }`}
                  >
                    Following
                  </button>
                </div>
              </div>

              <div className="bg-white border-[4px] border-black rounded-[25px] p-4 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
                <div className="flex items-center justify-between pb-2 border-b-[3px] border-black">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-full bg-[#FD7EAF] border-[3px] border-black flex items-center justify-center font-black">
                      A
                    </div>
                    <div>
                      <p className="font-black text-lg leading-none">@aditya</p>
                      <p className="text-xs font-bold text-gray-600">
                        {demoMode === "all" ? "Global Feed" : "Following Feed"} • Just now
                      </p>
                    </div>
                  </div>
                  <span className="text-xs font-black bg-[#89D3F0] border-2 border-black px-2 py-0.5 rounded-full">
                    Sample Post
                  </span>
                </div>

                <p className="font-bold text-lg my-3 leading-snug">
                  {demoMode === "all"
                    ? "Click Like, Dislike, Share, or drop a reply below to test how Make-It-Social interactions feel!"
                    : "Switching to Following filters your stream to creators you follow—zero algorithmic noise."}
                </p>

                <div className="flex flex-wrap gap-2.5">
                  <div className="border-[3px] border-black bg-[#D9D9D9] rounded-full px-3 py-1 flex items-center gap-2.5 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
                    <button
                      type="button"
                      onClick={() => handleDemoReaction("like")}
                      className={`flex items-center gap-1 font-black text-sm cursor-pointer ${
                        demoReaction === "like" ? "text-blue-600" : ""
                      }`}
                    >
                      <ThumbsUp
                        className="w-4 h-4"
                        fill={demoReaction === "like" ? "currentColor" : "none"}
                      />
                      <span>{demoLikes}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDemoReaction("dislike")}
                      className={`cursor-pointer ${
                        demoReaction === "dislike" ? "text-red-600" : ""
                      }`}
                    >
                      <ThumbsDown
                        className="w-4 h-4"
                        fill={demoReaction === "dislike" ? "currentColor" : "none"}
                      />
                    </button>
                  </div>

                  <div className="border-[3px] border-black bg-[#D9D9D9] rounded-full px-3 py-1 flex items-center gap-1.5 font-black text-sm shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
                    <MessageCircle className="w-4 h-4" />
                    <span>{demoComments.length}</span>
                  </div>

                  <button
                    type="button"
                    onClick={handleDemoShare}
                    className="border-[3px] border-black bg-[#D9D9D9] hover:bg-[#F0FF9D] rounded-full px-3 py-1 flex items-center gap-1.5 font-black text-sm shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] transition-colors"
                  >
                    <Share2 className="w-4 h-4" />
                    <span>{demoCopied ? "Copied!" : demoShares}</span>
                  </button>
                </div>

                {/* Live Mini Comment Box */}
                <form onSubmit={handleDemoCommentSubmit} className="mt-4 flex gap-2">
                  <input
                    value={draftComment}
                    onChange={(e) => setDraftComment(e.target.value)}
                    placeholder="Try typing a reply..."
                    className="flex-1 border-[3px] border-black rounded-xl px-3 py-1.5 text-sm font-bold focus:outline-none bg-[#FDF6E3]"
                  />
                  <button
                    type="submit"
                    aria-label="Send demo comment"
                    className="bg-black text-white px-3 rounded-xl border-[3px] border-black hover:opacity-85"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </form>

                <div className="mt-3 space-y-1.5 max-h-28 overflow-y-auto pr-1">
                  {demoComments.map((c) => (
                    <div
                      key={c.id}
                      className="bg-[#FDF6E3] border-2 border-black rounded-xl px-3 py-1.5 text-xs font-bold"
                    >
                      <span className="font-black">@{c.user}:</span> {c.text}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* How It Works - Interactive 4-Step Walkthrough */}
        <section id="how-it-works" className="scroll-mt-28">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-6 gap-4">
            <div>
              <span className="inline-block bg-[#FD7EAF] border-[3px] border-black px-4 py-1 rounded-full font-black text-sm uppercase mb-2 shadow-[3px_3px_0px_0px_rgba(0,0,0,1)]">
                How It Works
              </span>
              <h2 className="text-4xl md:text-5xl font-black uppercase tracking-tight">
                From Sign-Up to Real-Time Feed
              </h2>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-5 flex flex-col gap-3">
              {WORKFLOW_STEPS.map((item, idx) => {
                const isSelected = idx === activeStep;
                return (
                  <button
                    key={item.step}
                    type="button"
                    onClick={() => setActiveStep(idx)}
                    className={`text-left border-4 border-black rounded-[22px] p-4 flex items-center justify-between transition-all cursor-pointer ${
                      isSelected
                        ? `${item.color} shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] -translate-y-0.5`
                        : "bg-white hover:bg-gray-50 shadow-[3px_3px_0px_0px_rgba(0,0,0,1)]"
                    }`}
                  >
                    <div className="flex items-center gap-4">
                      <span className="bg-black text-white font-black text-lg w-10 h-10 rounded-xl flex items-center justify-center shrink-0">
                        {item.step}
                      </span>
                      <div>
                        <p className="font-black text-xl leading-tight">
                          {item.title}
                        </p>
                        <p className="font-bold text-xs uppercase text-gray-700">
                          {item.badge}
                        </p>
                      </div>
                    </div>
                    <ArrowRight
                      className={`w-5 h-5 shrink-0 transition-transform ${
                        isSelected ? "translate-x-1" : "opacity-40"
                      }`}
                    />
                  </button>
                );
              })}
            </div>

            <div className="lg:col-span-7">
              <div
                className={`${currentStep.color} border-[5px] border-black rounded-[30px] p-7 md:p-9 h-full shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] flex flex-col justify-between`}
              >
                <div>
                  <div className="flex items-center justify-between gap-4 mb-5">
                    <div className="bg-white border-4 border-black w-14 h-14 rounded-2xl flex items-center justify-center shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
                      <CurrentStepIcon className="w-7 h-7" strokeWidth={2.5} />
                    </div>
                    <span className="bg-black text-white font-black text-sm px-4 py-1.5 rounded-full uppercase">
                      Step {currentStep.step} • {currentStep.badge}
                    </span>
                  </div>

                  <h3 className="text-3xl md:text-4xl font-black uppercase mb-3">
                    {currentStep.title}
                  </h3>
                  <p className="text-lg md:text-xl font-bold text-gray-900 mb-6 leading-snug">
                    {currentStep.summary}
                  </p>

                  <div className="space-y-3">
                    {currentStep.bullets.map((bullet) => (
                      <div
                        key={bullet}
                        className="bg-white border-[3px] border-black rounded-2xl px-4 py-3 font-bold text-base flex items-center gap-3 shadow-[3px_3px_0px_0px_rgba(0,0,0,1)]"
                      >
                        <span className="w-3 h-3 rounded-full bg-black shrink-0" />
                        <span>{bullet}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-7 pt-4 border-t-4 border-black flex flex-wrap items-center justify-between gap-3">
                  <span className="font-black text-sm uppercase">
                    Ready to try Step {currentStep.step}?
                  </span>
                  <Link
                    to="/signup"
                    className="inline-flex items-center gap-2 bg-black text-white px-5 py-2.5 rounded-full font-black text-sm uppercase hover:opacity-85"
                  >
                    Create Free Account <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Feature Grid */}
        <section id="features" className="scroll-mt-28">
          <div className="mb-6">
            <span className="inline-block bg-[#F0FF9D] border-[3px] border-black px-4 py-1 rounded-full font-black text-sm uppercase mb-2 shadow-[3px_3px_0px_0px_rgba(0,0,0,1)]">
              Inside The App
            </span>
            <h2 className="text-4xl md:text-5xl font-black uppercase tracking-tight">
              Everything You Need, Nothing You Don&apos;t
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {FEATURE_CARDS.map((card) => {
              const Icon = card.icon;
              return (
                <div
                  key={card.title}
                  className={`group ${card.color} p-7 border-4 border-black rounded-[28px] shadow-[7px_7px_0px_0px_rgba(0,0,0,1)] transition-all hover:-translate-y-1.5 hover:shadow-[12px_12px_0px_0px_rgba(0,0,0,1)]`}
                >
                  <div className="bg-white border-4 border-black w-14 h-14 rounded-2xl flex items-center justify-center mb-5 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] group-hover:rotate-3 transition-transform">
                    <Icon className="w-7 h-7" strokeWidth={2.5} />
                  </div>
                  <h3 className="text-2xl font-black uppercase mb-2">{card.title}</h3>
                  <p className="font-bold text-gray-800 leading-snug">{card.desc}</p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Live Public News Section */}
        <section id="live-news" className="scroll-mt-28">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
            <div>
              <span className="inline-block bg-[#89D3F0] border-[3px] border-black px-4 py-1 rounded-full font-black text-sm uppercase mb-2 shadow-[3px_3px_0px_0px_rgba(0,0,0,1)]">
                Live From The Feed
              </span>
              <h2 className="text-4xl md:text-5xl font-black uppercase tracking-tight">
                Latest Headlines Right Now
              </h2>
            </div>
            <Link
              to="/explore"
              className="inline-flex items-center gap-1.5 bg-white border-[3px] border-black px-5 py-2.5 rounded-full font-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:bg-[#F0FF9D]"
            >
              Open Full Explore <ArrowUpRight className="w-4 h-4" />
            </Link>
          </div>

          {loadingNews ? (
            <div className="bg-white border-4 border-black rounded-[25px] p-6 font-bold text-center">
              Loading live headlines...
            </div>
          ) : liveNews.length === 0 ? (
            <div className="bg-white border-4 border-black rounded-[25px] p-6 font-bold flex flex-wrap items-center justify-between gap-4 shadow-[6px_6px_0px_0px_rgba(0,0,0,1)]">
              <p className="text-lg">
                Hourly news syncing runs in the background—visit Explore anytime to browse the latest stories.
              </p>
              <Link
                to="/explore"
                className="bg-[#FFDD88] border-[3px] border-black px-4 py-2 rounded-full font-black"
              >
                Go to Explore
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {liveNews.map((article, idx) => {
                const colors = ["bg-[#C3F0CA]", "bg-[#FFDD88]", "bg-[#89D3F0]"];
                return (
                  <a
                    key={article.article_id || article.id || idx}
                    href={article.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`${colors[idx % colors.length]} border-4 border-black rounded-[26px] p-5 flex flex-col justify-between shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] hover:-translate-y-1 transition-transform`}
                  >
                    <div>
                      <div className="flex justify-between items-center mb-3">
                        <span className="bg-black text-white px-3 py-0.5 rounded-full text-xs font-black uppercase">
                          Breaking
                        </span>
                        <ArrowUpRight className="w-5 h-5" />
                      </div>
                      <h3 className="text-xl font-black leading-tight line-clamp-2 mb-2">
                        {article.title}
                      </h3>
                      {article.description && (
                        <p className="font-bold text-sm text-gray-800 line-clamp-3">
                          {article.description}
                        </p>
                      )}
                    </div>
                    <p className="text-xs font-black uppercase mt-4 pt-3 border-t-2 border-black/30">
                      {new Date(article.published_at).toLocaleDateString()} • Read article
                    </p>
                  </a>
                );
              })}
            </div>
          )}
        </section>

        {/* Bottom CTA Banner */}
        <section className="pb-8">
          <div className="bg-[#FFAA8C] border-[5px] border-black rounded-[35px] p-8 md:p-12 shadow-[10px_10px_0px_0px_rgba(0,0,0,1)] flex flex-col md:flex-row items-center justify-between gap-6">
            <div>
              <h2 className="text-3xl md:text-5xl font-black uppercase leading-tight mb-2">
                Ready to Make It Social?
              </h2>
              <p className="text-lg md:text-xl font-bold text-gray-900 max-w-xl">
                Join the community, post your first thought, and connect with
                creators and breaking news in real time.
              </p>
            </div>
            <div className="flex flex-wrap gap-4 shrink-0">
              <Link
                to="/signup"
                className="px-7 py-4 bg-[#F0FF9D] border-4 border-black rounded-2xl font-black text-lg uppercase shadow-[5px_5px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] transition-all"
              >
                Create Account
              </Link>
              <Link
                to="/login"
                className="px-7 py-4 bg-white border-4 border-black rounded-2xl font-black text-lg uppercase shadow-[5px_5px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] transition-all"
              >
                Log In
              </Link>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
