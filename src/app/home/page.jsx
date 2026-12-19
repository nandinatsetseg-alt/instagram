
"use client";

import { supabaseClient } from "@/supabase";
import { useEffect, useState } from "react";
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/components/ui/avatar";
import { formatDistanceToNow } from "date-fns";
import { useRouter } from "next/navigation";
import Link from "next/link";

import {
  MessageCircle,
  Heart,
  Send,
  MoreHorizontal,
  Home as HomeIcon,
  Search,
  PlusSquare,
  UserRound,
} from "lucide-react";

import { toast } from "@/components/ui/toast";

const supabase = supabaseClient;

export default function Home() {
  const [posts, setPosts] = useState([]);
  const [currentUserId, setCurrentUserId] = useState(null);

  const router = useRouter();

  // GET POSTS
  const getPosts = async () => {
    const response = await supabase
      .from("posts")
      .select(`
        *,
        profile (
          username,
          profileimage,
          id
        ),
        comments(count),
        like(userId)
      `)
      .order("created_at", { ascending: false });

    if (response.error) {
      console.log("Error fetching posts:", response.error);
      return;
    }

    setPosts(response.data || []);
  };

  // GET CURRENT USER
  const getCurrentUser = async () => {
    const response = await supabase.auth.getUser();

    if (response.error) {
      console.log(response.error);
      return;
    }

    setCurrentUserId(response.data.user?.id || null);
  };

  // LOAD DATA
  useEffect(() => {
    getPosts();
    getCurrentUser();
  }, []);

  // OPEN COMMENT PAGE
  const redirectCommentPage = (postId) => {
    router.push(`/comment/${postId}`);
  };

  // OPEN PROFILE PAGE
  const redirectProfilePage = (profileId) => {
    if (!profileId) return;
    router.push(`/profile/${profileId}`);
  };

  // LIKE / UNLIKE POST
  const toggleLike = async (postId, likedUsers = []) => {
    if (!currentUserId) {
      toast.add({
        type: "error",
        description: "Please sign in first",
      });
      return;
    }

    const userIds = likedUsers.map((like) => like.userId);
    const isLiked = userIds.includes(currentUserId);

    if (isLiked) {
      const response = await supabase
        .from("like")
        .delete()
        .eq("postId", postId)
        .eq("userId", currentUserId);

      if (response.error) {
        toast.add({
          type: "error",
          description: "Please try again",
        });
        return;
      }

      toast.add({
        type: "success",
        description: "Like removed",
      });
    } else {
      const response = await supabase
        .from("like")
        .insert({
          postId: postId,
          userId: currentUserId,
        });

      if (response.error) {
        toast.add({
          type: "error",
          description: "Please try again",
        });
        return;
      }

      toast.add({
        type: "success",
        description: "Liked",
      });
    }

    await getPosts();
  };

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-900 pb-16">

      <div className="max-w-md mx-auto bg-white min-h-screen shadow-sm border-x border-zinc-200/80">

        {/* HEADER */}
        <div className="sticky top-0 z-40 flex items-center justify-between px-4 py-3 bg-white border-b border-zinc-200/70">

          <span className="text-xl font-bold tracking-tight italic">
            Instagram
          </span>

          <div className="flex items-center gap-4">

            <Heart
              size={22}
              className="cursor-pointer hover:text-zinc-500 transition-colors"
            />

            <Send
              size={22}
              className="cursor-pointer hover:text-zinc-500 transition-colors"
            />

          </div>

        </div>

        {/* STORIES */}
        <div className="flex items-center gap-3.5 px-4 py-3.5 overflow-x-auto border-b border-zinc-200/70">

          {["Your story", "Explore", "Friends", "Moments"].map((story) => (

            <div
              key={story}
              className="flex flex-col items-center gap-1 shrink-0 cursor-pointer"
            >

              <div className="p-[2px] rounded-full bg-gradient-to-tr from-amber-400 via-rose-500 to-fuchsia-600">

                <div className="w-14 h-14 rounded-full bg-zinc-100 border-2 border-white flex items-center justify-center text-sm font-semibold text-zinc-700">

                  {story === "Your story" ? "+" : story[0]}

                </div>

              </div>

              <span className="text-[11px] text-zinc-600">
                {story}
              </span>

            </div>

          ))}

        </div>

        {/* FEED */}
        {posts.length === 0 ? (

          <div className="flex flex-col items-center justify-center py-24 px-6 text-center">

            <div className="w-14 h-14 rounded-full border border-zinc-300 flex items-center justify-center mb-3">
              <Heart size={24} className="text-zinc-700" />
            </div>

            <h2 className="text-base font-semibold">
              No posts yet
            </h2>

            <p className="text-xs text-zinc-500 mt-1">
              When people share photos, you'll see them here.
            </p>

          </div>

        ) : (

          <div className="divide-y divide-zinc-200/70">

            {posts.map((post) => {

              const likes = post.like || [];
              const comments = post.comments || [];

              const isLiked = likes.some(
                (like) => like.userId === currentUserId
              );

              const commentCount = comments[0]?.count || 0;

              return (

                <div key={post.id} className="bg-white">

                  {/* AUTHOR ROW */}
                  <div className="flex items-center justify-between px-3.5 py-2.5">

                    <div className="flex items-center gap-2.5">

                      <Avatar
                        className="w-8 h-8 cursor-pointer ring-1 ring-zinc-200"
                        onClick={() =>
                          redirectProfilePage(post.profile?.id)
                        }
                      >

                        <AvatarImage
                          src={post.profile?.profileimage}
                        />

                        <AvatarFallback className="bg-zinc-900 text-white text-xs font-medium">
                          {post.profile?.username?.slice(0, 2) || "U"}
                        </AvatarFallback>

                      </Avatar>

                      <div className="leading-tight">

                        <p
                          onClick={() =>
                            redirectProfilePage(post.profile?.id)
                          }
                          className="text-xs font-semibold cursor-pointer hover:text-zinc-600"
                        >
                          {post.profile?.username || "Unknown"}
                        </p>

                        {post.created_at && (

                          <p className="text-[11px] text-zinc-400">
                            {formatDistanceToNow(
                              new Date(post.created_at),
                              { addSuffix: true }
                            )}
                          </p>

                        )}

                      </div>

                    </div>

                    <MoreHorizontal
                      size={18}
                      className="text-zinc-600 cursor-pointer"
                    />

                  </div>

                  {/* POST IMAGE */}
                  <div className="w-full bg-zinc-100">

                    <img
                      src={post.imageUrl}
                      alt={post.caption || "Post image"}
                      className="w-full max-h-[520px] object-cover"
                    />

                  </div>

                  {/* ACTIONS AND META */}
                  <div className="px-3.5 py-2.5 space-y-1.5">

                    <div className="flex items-center justify-between">

                      <div className="flex items-center gap-3.5">

                        {/* LIKE */}
                        <div className="flex items-center gap-1">

                          <Heart
                            size={22}
                            onClick={() =>
                              toggleLike(post.id, likes)
                            }
                            className="cursor-pointer hover:text-zinc-500 transition-colors"
                            fill={isLiked ? "red" : "white"}
                            color={isLiked ? "red" : "currentColor"}
                          />

                          <span className="text-xs font-medium text-zinc-700">
                            {likes.length}{" "}
                            {likes.length === 1 ? "like" : "likes"}
                          </span>

                        </div>

                        {/* COMMENTS */}
                        <div className="flex items-center gap-1">

                          <MessageCircle
                            size={22}
                            onClick={() =>
                              redirectCommentPage(post.id)
                            }
                            className="cursor-pointer hover:text-zinc-500 transition-colors"
                          />

                          <span className="text-xs font-medium text-zinc-700">
                            {commentCount}{" "}
                            {commentCount === 1 ? "comment" : "comments"}
                          </span>

                        </div>

                      </div>

                    </div>

                    {/* CAPTION */}
                    <p className="text-xs text-zinc-800 leading-normal break-words">

                      <span className="font-semibold mr-1.5">
                        {post.profile?.username || "Unknown"}
                      </span>

                      {post.caption}

                    </p>

                    {/* VIEW COMMENTS */}
                    <button
                      type="button"
                      onClick={() =>
                        redirectCommentPage(post.id)
                      }
                      className="text-xs text-zinc-400 hover:text-zinc-600 transition-colors"
                    >
                      View comments
                    </button>

                  </div>

                </div>

              );

            })}

          </div>

        )}

      </div>

      

    </div>
  );
}
