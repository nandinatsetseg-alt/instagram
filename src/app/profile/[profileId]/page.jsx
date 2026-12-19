
"use client";

import { supabaseClient } from "@/supabase";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";

import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/components/ui/avatar";

import {
  Settings,
  Grid3X3,
  Clapperboard,
  Repeat2,
  ContactRound,
  Link as LinkIcon,
  Camera,
  MoreHorizontal,
  Plus,
} from "lucide-react";

import { EditProfileDialog } from "./_components/EditProfileDialog";

const supabase = supabaseClient;

export default function ProfilePage() {
  const params = useParams();

  const [followers, setFollowers] = useState([]);
  const [following, setFollowing] = useState([]);
  const [posts, setPosts] = useState([]);
  const [user, setUser] = useState(null);
  const [currentUserId, setCurrentUserId] = useState(null);
  const [isOpen, setIsOpen] = useState(false);

  const userId = params.profileId;

  // GET PROFILE
  const getUser = async () => {
    const { data, error } = await supabase
      .from("profile")
      .select("*")
      .eq("id", userId)
      .single();

    if (error) {
      console.error("Error fetching user:", error);
      return;
    }

    setUser(data);
  };

  // GET CURRENT USER
  const getCurrentUser = async () => {
    const { data, error } = await supabase.auth.getUser();

    if (error) {
      console.log(error);
      return;
    }

    setCurrentUserId(data.user?.id ?? null);
  };

  // GET FOLLOWERS AND FOLLOWING
  const getFollows = async () => {
    const { data, error } = await supabase
      .from("follow")
      .select("followingUserId, followedUserId")
      .or(
        `followingUserId.eq.${userId},followedUserId.eq.${userId}`
      );

    if (error) {
      console.log(error);
      return;
    }

    const followData = data || [];

    setFollowers(
      followData.filter(
        (f) => f.followedUserId === userId
      )
    );

    setFollowing(
      followData.filter(
        (f) => f.followingUserId === userId
      )
    );
  };

  // GET POSTS
  const getPosts = async () => {
    const { data, error } = await supabase
      .from("posts")
      .select("*")
      .eq("userid", userId);

    if (error) {
      console.log(error);
      return;
    }

    setPosts(data || []);
  };

  // LOAD DATA
  useEffect(() => {
    if (!userId) return;

    getCurrentUser();
    getFollows();
    getUser();
    getPosts();
  }, [userId]);

  // CHECK PROFILE OWNER
  const isMe = currentUserId === userId;

  // CHECK FOLLOW STATUS
  const amIFollowing = followers.some(
    (f) => f.followingUserId === currentUserId
  );

  // FOLLOW / UNFOLLOW
  const toggleFollow = async () => {
    if (!currentUserId) return;

    if (amIFollowing) {
      const { error } = await supabase
        .from("follow")
        .delete()
        .eq("followingUserId", currentUserId)
        .eq("followedUserId", userId);

      if (error) {
        console.log(error);
        return;
      }
    } else {
      const { error } = await supabase
        .from("follow")
        .insert({
          followingUserId: currentUserId,
          followedUserId: userId,
        });

      if (error) {
        console.log(error);
        return;
      }
    }

    await getFollows();
  };

  const handleDialog = () => {
    setIsOpen((prev) => !prev);
  };

  return (
    <div className="min-h-screen bg-white text-black pb-24">

      <div className="mx-auto min-h-screen w-full max-w-[480px] bg-white">

        {/* TOP NAVBAR */}
        <header className="sticky top-0 z-40 flex h-14 items-center justify-between border-b border-gray-100 bg-white/95 px-4 backdrop-blur-md">

          <h1 className="text-xl font-bold tracking-tight">
            {user?.username || "Loading..."}
          </h1>

          <div className="flex items-center gap-5">
            {isMe && (
              <button
                type="button"
                aria-label="Settings"
                className="transition hover:opacity-60"
              >
                <Settings size={23} strokeWidth={1.8} />
              </button>
            )}

            <button
              type="button"
              aria-label="More options"
              className="transition hover:opacity-60"
            >
              <MoreHorizontal size={25} />
            </button>
          </div>
        </header>

        <main>

          {/* PROFILE HEADER */}
          <section className="px-4 pt-5">

            {/* AVATAR AND STATISTICS */}
            <div className="flex items-center gap-5">

              <Avatar className="h-[88px] w-[88px] shrink-0 border border-gray-100">
                <AvatarImage
                  src={user?.profileImage}
                  className="object-cover"
                />

                <AvatarFallback className="bg-gray-100 text-2xl font-semibold">
                  {user?.username?.slice(0, 2)?.toUpperCase() || "U"}
                </AvatarFallback>
              </Avatar>

              <div className="grid flex-1 grid-cols-3 text-center">

                <div>
                  <p className="text-base font-bold">
                    {posts.length}
                  </p>
                  <p className="text-xs text-gray-500">
                    posts
                  </p>
                </div>

                <div>
                  <p className="text-base font-bold">
                    {followers.length}
                  </p>
                  <p className="text-xs text-gray-500">
                    followers
                  </p>
                </div>

                <div>
                  <p className="text-base font-bold">
                    {following.length}
                  </p>
                  <p className="text-xs text-gray-500">
                    following
                  </p>
                </div>

              </div>
            </div>

            {/* NAME AND BIO */}
            <div className="mt-4 text-[13px] leading-5">

              <p className="font-semibold text-sm">
                {user?.fullname || user?.username || ""}
              </p>

              {user?.bio && (
                <p className="mt-1 whitespace-pre-line">
                  {user.bio}
                </p>
              )}

              {user?.website && (
                <a
                  href={
                    user.website.startsWith("http")
                      ? user.website
                      : `https://${user.website}`
                  }
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-1 flex items-center gap-1 font-semibold text-blue-900"
                >
                  <LinkIcon size={14} />
                  <span className="truncate">
                    {user.website}
                  </span>
                </a>
              )}

            </div>

            {/* PROFILE ACTIONS */}
            <div className="mt-4 flex gap-2">

              {!isMe && (
                <button
                  onClick={toggleFollow}
                  className={`flex-1 rounded-lg py-2 text-sm font-semibold transition ${
                    amIFollowing
                      ? "bg-gray-100 text-black hover:bg-gray-200"
                      : "bg-[#3797EF] text-white hover:bg-[#2585dc]"
                  }`}
                >
                  {amIFollowing ? "Following" : "Follow"}
                </button>
              )}

              {isMe && (
                <button
                  onClick={handleDialog}
                  className="flex-1 rounded-lg bg-gray-100 py-2 text-sm font-semibold transition hover:bg-gray-200"
                >
                  Edit profile
                </button>
              )}

              {!isMe && (
                <button
                  className="flex-1 rounded-lg bg-gray-100 py-2 text-sm font-semibold transition hover:bg-gray-200"
                >
                  Message
                </button>
              )}

              <button
                className="rounded-lg bg-gray-100 px-4 py-2 transition hover:bg-gray-200"
                aria-label="More profile actions"
              >
                <ContactRound size={17} />
              </button>

            </div>
          </section>

          {/* STORY HIGHLIGHTS */}
          <section className="px-4 py-6">

            <div className="flex gap-5 overflow-x-auto scrollbar-hide">

              <button className="flex shrink-0 flex-col items-center gap-2">

                <div className="flex h-[68px] w-[68px] items-center justify-center rounded-full border border-gray-200 p-1">
                  <div className="flex h-full w-full items-center justify-center rounded-full bg-gray-50">
                    <Plus size={27} strokeWidth={1.4} />
                  </div>
                </div>

                <span className="text-xs">
                  New
                </span>

              </button>

            </div>
          </section>

          {/* PROFILE TABS */}
          <section className="flex items-center border-t border-gray-200">

            <button
              className="flex flex-1 justify-center border-b-[1.5px] border-black py-3.5"
              aria-label="Posts"
            >
              <Grid3X3 size={23} />
            </button>

            <button
              className="flex flex-1 justify-center py-3.5 text-gray-400"
              aria-label="Reels"
            >
              <Clapperboard size={23} />
            </button>

            <button
              className="flex flex-1 justify-center py-3.5 text-gray-400"
              aria-label="Reposts"
            >
              <Repeat2 size={23} />
            </button>

            <button
              className="flex flex-1 justify-center py-3.5 text-gray-400"
              aria-label="Tagged posts"
            >
              <ContactRound size={23} />
            </button>

          </section>

          {/* POSTS GRID */}
          {posts.length > 0 ? (

            <section className="grid grid-cols-3 gap-[2px]">

              {posts.map((post) => (
                <div
                  key={post.id}
                  className="relative aspect-square overflow-hidden bg-gray-100"
                >
                  <img
                    src={post.imageUrl}
                    alt="Post"
                    loading="lazy"
                    className="h-full w-full object-cover transition duration-300 hover:scale-105"
                  />
                </div>
              ))}

            </section>

          ) : (

            /* EMPTY PROFILE */
            <section className="flex flex-col items-center justify-center px-6 py-16 text-center">

              <div className="mb-4 flex h-[75px] w-[75px] items-center justify-center rounded-full border-2 border-black">
                <Camera size={34} strokeWidth={1.4} />
              </div>

              <h2 className="text-xl font-bold">
                No Posts Yet
              </h2>

              <p className="mt-2 max-w-[240px] text-sm leading-5 text-gray-500">
                When you share photos, they will appear here.
              </p>

            </section>

          )}

        </main>
      </div>

      {/* EDIT PROFILE DIALOG */}
      {user && (
        <EditProfileDialog
          isOpen={isOpen}
          handleDialog={handleDialog}
          currentUserId={currentUserId}
          username={user.username}
          bio={user.bio}
        />
      )}

    </div>
  );
}
