"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  FiArrowRight, FiBookmark, FiChevronLeft, FiChevronRight, FiEdit3,
  FiEye, FiFilm, FiHeart, FiImage, FiMessageCircle, FiMoreHorizontal,
  FiPlay, FiPlus, FiShare2, FiVideo, FiX,
} from "react-icons/fi";
import Tilt3D from "./Tilt3D";
import Reveal3D from "./Reveal3D";

const SOCIAL_FEATURES: { icon: typeof FiVideo; title: string; desc: string }[] = [
  { icon: FiVideo, title: "24-Hour Stories", desc: "See the real day of professionals and recruiters — moments that never make it onto a resume." },
  { icon: FiFilm, title: "Career Reels", desc: "Short videos that reveal work culture, skills, and personality faster than any document." },
  { icon: FiEdit3, title: "Thought Posts", desc: "Follow how people think, grow, and move — behaviour and attitude, out in the open." },
];

const STORY_VIEWS: { name: string; role: string; img: string; caption: string; gradient: string }[] = [
  { name: "Priya Mehta", role: "UI/UX Designer", img: "https://i.pravatar.cc/100?img=47", caption: "Behind the scenes of today's design review — small wins add up every single day.", gradient: "from-purple-500 via-fuchsia-500 to-pink-500" },
  { name: "Rahul Verma", role: "Full Stack Developer", img: "https://i.pravatar.cc/100?img=12", caption: "Shipping my first feature of the month. Growth shows up when you show up daily.", gradient: "from-blue-500 via-cyan-500 to-teal-500" },
  { name: "Sneha Iyer", role: "HR Executive", img: "https://i.pravatar.cc/100?img=32", caption: "Interviewing candidates who found us through the network — attitude told us everything.", gradient: "from-orange-500 via-red-500 to-rose-500" },
  { name: "Arjun Nair", role: "Data Analyst", img: "https://i.pravatar.cc/100?img=68", caption: "Learning never stops — 30 minutes of skill-building every morning keeps me ready.", gradient: "from-emerald-500 via-green-500 to-lime-500" },
];

const STORY_TILES: { key: string; name: string; isYours?: boolean; img?: string }[] = [
  { key: "yours", name: "Your Story", isYours: true },
  ...STORY_VIEWS.map((s, i) => ({ key: `s${i}`, name: s.name.split(" ")[0], img: s.img })),
];

const FEED_POST = {
  name: "Kavya Rao",
  role: "Marketing Lead",
  time: "2h ago",
  img: "https://i.pravatar.cc/100?img=5",
  content: "After three months of practice and honest interviews, I finally closed my dream offer today. Sharing the full journey soon — for everyone still searching.",
  likes: 128,
  comments: 24,
  shares: 9,
};

const REELS = [
  { user: "Sarah Johnson", initials: "SJ", gradient: "from-purple-400 to-pink-500", title: "Day in the life of a Software Engineer", views: "12K", likes: "1.2K" },
  { user: "Mike Chen", initials: "MC", gradient: "from-blue-400 to-cyan-500", title: "Interview tips for tech jobs", views: "25K", likes: "2.5K" },
];

export default function StoryReelsPostSection() {
  const router = useRouter();
  const [storyIndex, setStoryIndex] = useState<number | null>(null);
  const [liked, setLiked] = useState(false);
  const [saved, setSaved] = useState(false);
  const [likeCount, setLikeCount] = useState(FEED_POST.likes);

  useEffect(() => {
    if (storyIndex === null) return;
    const t = setTimeout(() => {
      setStoryIndex((i) => (i === null ? null : (i + 1) % STORY_VIEWS.length));
    }, 4000);
    return () => clearTimeout(t);
  }, [storyIndex]);

  const openStory = (idx: number) => setStoryIndex(idx);

  const prevStory = () =>
    setStoryIndex((i) => (i === null ? null : (i - 1 + STORY_VIEWS.length) % STORY_VIEWS.length));

  const nextStory = () =>
    setStoryIndex((i) => (i === null ? null : (i + 1) % STORY_VIEWS.length));

  const toggleLike = () => {
    setLiked((prev) => {
      const next = !prev;
      setLikeCount((c) => c + (next ? 1 : -1));
      return next;
    });
  };

  return (
    <section id="stories-reels-posts" className="relative w-full overflow-hidden bg-gradient-to-br from-[#f8f6ff] to-white py-16 md:py-24 min-h-screen flex flex-col justify-center">
      {/* Ambient glows */}
      <div className="absolute top-0 right-0 w-[600px] h-[600px] rounded-full blur-[200px]" style={{ background: "rgba(196, 181, 253, 0.35)" }} />
      <div className="absolute bottom-0 left-0 w-[500px] h-[500px] rounded-full blur-[180px]" style={{ background: "rgba(216, 180, 254, 0.35)" }} />
      {/* Grid overlay */}
      <div className="absolute inset-0 opacity-[0.04]" style={{ backgroundImage: "linear-gradient(rgba(79, 70, 229, 0.2) 1px, transparent 1px), linear-gradient(90deg, rgba(79, 70, 229, 0.2) 1px, transparent 1px)", backgroundSize: "60px 60px" }} />

      <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-14 lg:gap-16 items-center">
          {/* LEFT — Copy */}
          <Reveal3D className="text-center lg:text-left">
            <span className="inline-flex items-center gap-2 rounded-full border border-purple-200 bg-purple-50 px-4 py-1.5 mb-6">
              <FiVideo className="text-purple-600" size={14} />
              <span className="text-xs font-semibold uppercase tracking-widest text-purple-600">Stories · Reels · Posts</span>
            </span>

            <h2 className="text-[28px] sm:text-4xl md:text-[44px] font-bold tracking-tight leading-[1.05] text-[#18192B]">
              Hiring is a journey,{" "}
              <span className="bg-gradient-to-r from-purple-700 via-fuchsia-600 to-purple-600 bg-clip-text text-transparent">
                not a one-day job
              </span>
            </h2>

            <p className="mt-4 text-base text-gray-500 max-w-md mx-auto lg:mx-0 leading-relaxed">
              The right job — and the right candidate — is never found in a day. Observe real journeys of growth and read people through their behaviour, attitude, and surroundings.
            </p>

            <ul className="mt-8 space-y-5 text-left max-w-md mx-auto lg:mx-0">
              {SOCIAL_FEATURES.map((f) => {
                const Icon = f.icon;
                return (
                  <li key={f.title} className="flex items-start gap-3.5">
                    <span className="w-10 h-10 rounded-xl bg-purple-50 border border-purple-100 flex items-center justify-center shrink-0">
                      <Icon className="w-4 h-4 text-purple-600" />
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-gray-900">{f.title}</p>
                      <p className="text-[13px] text-gray-500 mt-0.5">{f.desc}</p>
                    </div>
                  </li>
                );
              })}
            </ul>

            <div className="mt-9 flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4">
              <button
                onClick={() => router.push("/signup")}
                className="group w-full sm:w-auto px-8 py-3.5 rounded-full font-semibold text-sm text-white bg-gradient-to-r from-purple-700 to-fuchsia-600 hover:from-purple-800 hover:to-fuchsia-700 shadow-lg shadow-purple-500/30 hover:shadow-xl transition-all duration-300 flex items-center justify-center gap-2"
              >
                Join & Explore the Feed
                <FiArrowRight className="group-hover:translate-x-0.5 transition-transform" />
              </button>
            </div>
          </Reveal3D>

          {/* RIGHT — Inside feed mock */}
          <Reveal3D from="right" delay={0.15}>
            <Tilt3D className="w-full">
              <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                {/* Left stack: Stories + Post */}
                <div className="md:col-span-3 flex flex-col gap-4">
                  {/* Stories strip */}
                  <div className="rounded-3xl border border-gray-100 bg-white shadow-[0_0_50px_-20px_rgba(139,92,246,0.4)] p-4">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <FiVideo className="text-purple-600" size={14} />
                        <span className="text-sm font-bold text-gray-900">Stories</span>
                      </div>
                      <button className="text-xs font-semibold text-purple-600 hover:text-purple-800 transition-colors">
                        View all
                      </button>
                    </div>
                    <div className="flex gap-3 overflow-x-auto scrollbar-hide pb-1">
                      {STORY_TILES.map((s, i) => (
                        <button
                          key={s.key}
                          type="button"
                          onClick={() => !s.isYours && openStory(i - 1)}
                          className="flex flex-col items-center gap-1.5 shrink-0 w-16 group cursor-pointer"
                          aria-label={s.isYours ? "Your story" : `View ${s.name}'s story`}
                        >
                          <div className="relative">
                            <div className="w-14 h-14 rounded-full bg-gradient-to-tr from-[#7c3aed] via-[#9333ea] to-[#c084fc] p-[2.5px] transition-all duration-300 group-hover:p-[3.5px] group-active:scale-95">
                              <div className="w-full h-full rounded-full bg-white p-[2px]">
                                {s.img ? (
                                  <Image src={s.img} alt={s.name} width={48} height={48} className="w-full h-full rounded-full object-cover" />
                                ) : (
                                  <div className="w-full h-full rounded-full bg-purple-100 flex items-center justify-center">
                                    <FiPlus className="text-purple-600" size={18} />
                                  </div>
                                )}
                              </div>
                            </div>
                            {s.isYours && (
                              <span className="absolute bottom-0 right-0 w-5 h-5 rounded-full bg-white shadow-md border border-gray-100 flex items-center justify-center transition-transform group-hover:scale-110">
                                <div className="w-3.5 h-3.5 rounded-full bg-gradient-to-r from-purple-700 to-fuchsia-600 flex items-center justify-center">
                                  <FiPlus size={9} className="text-white" />
                                </div>
                              </span>
                            )}
                          </div>
                          <span className="text-[10px] font-medium text-gray-600 truncate w-full text-center">{s.name}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Post card */}
                  <div className="rounded-3xl border border-gray-100 bg-white p-4">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-3">
                        <div className="relative shrink-0">
                          <Image src={FEED_POST.img} alt={FEED_POST.name} width={44} height={44} className="w-11 h-11 rounded-full object-cover border border-gray-100" />
                          <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-green-400 border-2 border-white" />
                        </div>
                        <div>
                          <h4 className="text-sm font-bold text-gray-900 leading-tight">{FEED_POST.name}</h4>
                          <p className="text-xs text-gray-500">{FEED_POST.role}</p>
                          <p className="text-[10px] text-gray-400">{FEED_POST.time}</p>
                        </div>
                      </div>
                      <button className="p-1.5 rounded-full hover:bg-gray-100 text-gray-500 transition-colors" aria-label="More options">
                        <FiMoreHorizontal size={16} />
                      </button>
                    </div>

                    <p className="text-sm text-gray-700 mt-3 leading-relaxed">{FEED_POST.content}</p>

                    <div className="mt-3 rounded-xl bg-gradient-to-br from-purple-500 via-fuchsia-500 to-pink-500 p-4 flex items-center justify-between">
                      <div>
                        <p className="text-[9px] font-bold uppercase tracking-widest text-white/70">Milestone</p>
                        <p className="text-sm font-bold text-white mt-0.5">Journey: 3 months → Offer</p>
                      </div>
                      <div className="w-9 h-9 rounded-full bg-white/20 border border-white/30 flex items-center justify-center">
                        <FiHeart className="text-white" size={16} />
                      </div>
                    </div>

                    <div className="flex items-center justify-between mt-3 border-t border-gray-100 pt-3">
                      <span className="text-xs text-gray-500">{likeCount} likes</span>
                      <div className="flex items-center gap-3 text-xs text-gray-500">
                        <span>{FEED_POST.comments} comments</span>
                        <span>{FEED_POST.shares} shares</span>
                      </div>
                    </div>

                    <div className="grid grid-cols-4 mt-3 pt-3 border-t border-gray-100 gap-1">
                      <button
                        type="button"
                        onClick={toggleLike}
                        className={`flex items-center justify-center gap-1.5 px-2 py-1.5 rounded-lg text-xs font-semibold transition-all ${liked ? "text-rose-500 bg-rose-50" : "text-gray-500 hover:bg-gray-100"}`}
                      >
                        <FiHeart size={16} className={liked ? "fill-current" : ""} />
                        Like
                      </button>
                      <button
                        type="button"
                        className="flex items-center justify-center gap-1.5 px-2 py-1.5 rounded-lg text-xs font-semibold text-gray-500 hover:bg-gray-100 transition-all"
                      >
                        <FiMessageCircle size={16} />
                        Comment
                      </button>
                      <button
                        type="button"
                        className="flex items-center justify-center gap-1.5 px-2 py-1.5 rounded-lg text-xs font-semibold text-gray-500 hover:bg-gray-100 transition-all"
                      >
                        <FiShare2 size={16} />
                        Share
                      </button>
                      <button
                        type="button"
                        onClick={() => setSaved((v) => !v)}
                        className={`flex items-center justify-center gap-1.5 px-2 py-1.5 rounded-lg text-xs font-semibold transition-all ${saved ? "text-purple-600 bg-purple-50" : "text-gray-500 hover:bg-gray-100"}`}
                      >
                        <FiBookmark size={16} className={saved ? "fill-current" : ""} />
                        Save
                      </button>
                    </div>
                  </div>
                </div>

                {/* Right stack: Create post + Reels */}
                <div className="md:col-span-2 flex flex-col gap-4">
                  {/* Create post widget */}
                  <div className="rounded-3xl border border-gray-100 bg-white p-4">
                    <div className="flex items-center gap-3">
                      <Image src={FEED_POST.img} alt="You" width={36} height={36} className="w-9 h-9 rounded-full object-cover border border-gray-100" />
                      <div className="flex-1 h-10 rounded-full border border-gray-200 bg-white flex items-center px-4 text-sm text-gray-400 cursor-pointer hover:bg-gray-50 transition-colors">
                        Start a post
                      </div>
                    </div>
                    <div className="grid grid-cols-3 gap-2 mt-3 pt-3 border-t border-gray-100">
                      <button className="flex items-center justify-center gap-1.5 p-2 rounded-lg text-xs font-semibold text-gray-600 hover:bg-gray-100 transition-colors">
                        <FiImage className="text-gray-500" size={15} />
                        Post
                      </button>
                      <button className="flex items-center justify-center gap-1.5 p-2 rounded-lg text-xs font-semibold text-gray-600 hover:bg-gray-100 transition-colors">
                        <FiFilm className="text-purple-500" size={15} />
                        Reel
                      </button>
                      <button className="flex items-center justify-center gap-1.5 p-2 rounded-lg text-xs font-semibold text-gray-600 hover:bg-gray-100 transition-colors">
                        <FiVideo className="text-fuchsia-500" size={15} />
                        Story
                      </button>
                    </div>
                  </div>

                  {/* Reels */}
                  <div className="rounded-3xl border border-gray-100 bg-white p-4">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <FiFilm className="text-purple-600" size={14} />
                        <span className="text-sm font-bold text-gray-900">Reels</span>
                      </div>
                      <button className="text-xs font-semibold text-purple-600 hover:text-purple-800 transition-colors">
                        View all
                      </button>
                    </div>
                    <div className="grid grid-cols-2 gap-2.5">
                      {REELS.map((reel) => (
                        <div
                          key={reel.user}
                          className={`group relative aspect-[3/4] rounded-xl overflow-hidden bg-gradient-to-br ${reel.gradient} cursor-pointer`}
                        >
                          <div className="absolute inset-0 bg-black/20 group-hover:bg-black/35 transition-colors flex items-center justify-center">
                            <div className="w-9 h-9 rounded-full bg-white/90 flex items-center justify-center group-hover:scale-110 transition-transform">
                              <FiPlay className="text-purple-700 ml-0.5" size={14} />
                            </div>
                          </div>
                          <div className="absolute top-2 left-2 w-6 h-6 rounded-full bg-white/90 flex items-center justify-center text-[9px] font-bold text-purple-700">
                            {reel.initials}
                          </div>
                          <div className="absolute bottom-2 left-2 right-2">
                            <p className="text-[10px] text-white font-semibold leading-tight line-clamp-2">{reel.title}</p>
                            <div className="flex items-center gap-2 text-[9px] text-white/90 mt-1">
                              <span className="flex items-center gap-1">
                                <FiPlay size={9} />
                                {reel.views}
                              </span>
                              <span className="flex items-center gap-1">
                                <FiHeart size={9} />
                                {reel.likes}
                              </span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </Tilt3D>
          </Reveal3D>
        </div>
      </div>

      {/* Story viewer overlay */}
      {storyIndex !== null && (
        <div className="fixed inset-0 z-[120] bg-black/95 backdrop-blur-sm flex items-center justify-center p-4">
          <button
            onClick={() => setStoryIndex(null)}
            className="absolute top-5 right-5 z-30 text-white/70 hover:text-white transition-colors p-2"
            aria-label="Close story"
          >
            <FiX size={28} />
          </button>
          <button
            onClick={prevStory}
            className="absolute left-3 md:left-10 z-30 w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors"
            aria-label="Previous story"
          >
            <FiChevronLeft size={20} />
          </button>
          <button
            onClick={nextStory}
            className="absolute right-3 md:right-10 z-30 w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors"
            aria-label="Next story"
          >
            <FiChevronRight size={20} />
          </button>

          <motion.div
            key={storyIndex}
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.35, ease: "easeOut" }}
            className={`relative w-full max-w-[400px] aspect-[9/16] rounded-2xl overflow-hidden shadow-2xl bg-gradient-to-br ${STORY_VIEWS[storyIndex].gradient}`}
          >
            <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-black/30" />

            {/* Progress bars */}
            <div className="absolute top-3 left-3 right-3 z-20 flex gap-1">
              {STORY_VIEWS.map((_, i) => (
                <div key={i} className="h-0.5 flex-1 rounded-full bg-white/30 overflow-hidden">
                  {i === storyIndex && (
                    <motion.div
                      key={storyIndex}
                      initial={{ width: "0%" }}
                      animate={{ width: "100%" }}
                      transition={{ duration: 4, ease: "linear" }}
                      className="h-full bg-white rounded-full"
                    />
                  )}
                  {i < storyIndex && <div className="h-full bg-white rounded-full" />}
                </div>
              ))}
            </div>

            {/* Header */}
            <div className="absolute top-7 left-4 right-4 z-20 flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-full border-2 border-white/80 overflow-hidden shrink-0">
                <Image src={STORY_VIEWS[storyIndex].img} alt={STORY_VIEWS[storyIndex].name} width={36} height={36} className="w-full h-full object-cover" />
              </div>
              <div className="text-white min-w-0">
                <p className="text-sm font-bold leading-none truncate">{STORY_VIEWS[storyIndex].name}</p>
                <p className="text-[10px] text-white/80 mt-0.5">{STORY_VIEWS[storyIndex].role}</p>
              </div>
            </div>

            {/* Content */}
            <div className="absolute inset-0 z-10 flex flex-col items-center justify-center px-6 text-center">
              <div className="w-20 h-20 rounded-2xl bg-white/15 backdrop-blur-sm flex items-center justify-center border border-white/20">
                <FiVideo className="text-white" size={30} />
              </div>
              <p className="text-white text-sm mt-5 leading-relaxed">{STORY_VIEWS[storyIndex].caption}</p>
            </div>

            {/* Bottom meta */}
            <div className="absolute bottom-4 left-4 right-4 z-20 flex items-center justify-between text-white/80 text-[10px]">
              <span className="flex items-center gap-1">
                <FiEye size={12} /> 1.2K
              </span>
              <span className="font-medium">Follow the journey</span>
              <span className="flex items-center gap-1">
                <FiHeart size={12} /> 240
              </span>
            </div>
          </motion.div>
        </div>
      )}
    </section>
  );
}
