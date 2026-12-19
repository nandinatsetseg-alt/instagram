
"use client";

import { supabaseClient } from "@/supabase";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Link from "next/link";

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
  UserPlus,
  Link as LinkIcon,
  Camera,
  MoreHorizontal,
  Home as HomeIcon,
  Search,
  PlusSquare,
  UserRound,
} from "lucide-react";
import { EditProfileDialog } from "./_components/EditProfileDialog";

const supabase = supabaseClient;

export default function ProfilePage() {
  const params = useParams();
  const router = useRouter()
  const [followers, setFollowers] = useState([]);
  const [following, setFollowing] = useState([]);
  const [posts, setPosts] = useState([]);
  const [user, setUser] = useState(null);
  const [currentUserId, setCurrentUserId] = useState(null);
  const [isOpen, setIsOpen] = useState(false)
  const userId = params.profileId;

  // GET PROFILE
  const getUser = async () => {
    const response = await supabase
      .from("profile")
      .select("*")
      .eq("id", userId)
      .single();

    if (response.error) {
      console.error("Error fetching user:", response.error);
      return;
    }

    setUser(response.data);
  };

  // GET CURRENT USER
  const getCurrentUser = async () => {
    const response = await supabase.auth.getUser();

    if (response.error) {
      console.log(response.error);
      return;
    }

    setCurrentUserId(response.data.user?.id ?? null);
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
    const response = await supabase
      .from("posts")
      .select("*")
      .eq("userid", userId);

    if (response.error) {
      console.log(response.error);
      return;
    }

    setPosts(response.data || []);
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
    setIsOpen((prev) => !prev)
  }
  
  return (
    <div className="min-h-screen bg-white text-black pb-20">

      <div className="max-w-md mx-auto min-h-screen bg-white">

        {/* TOP NAVBAR */}
        <header className="sticky top-0 z-40 bg-white border-b border-gray-100">

          <div className="h-14 px-4 flex items-center justify-between">

            <h1 className="text-xl font-bold">
              {user?.username || "Loading..."}
            </h1>

            <div className="flex items-center gap-5">

              {isMe && (
                <Settings
                  size={24}
                  className="cursor-pointer"
                />
              )}

              <MoreHorizontal
                size={25}
                className="cursor-pointer"
              />

            </div>

          </div>

        </header>

        {/* PROFILE */}
        <main className="w-full">

          {/* PROFILE HEADER */}
          <section className="px-4 pt-5">

            <div className="flex items-center gap-5">

              {/* PROFILE IMAGE */}
              <Avatar className="w-[86px] h-[86px] shrink-0">

                <AvatarImage
                  src={user?.profileImage}
                  className="object-cover"
                />

                <AvatarFallback className="text-2xl bg-gray-100">
                  {user?.username?.slice(0, 2)?.toUpperCase() || "U"}
                </AvatarFallback>

              </Avatar>

              {/* STATISTICS */}
              <div className="flex flex-1 justify-around text-center">

                <div>
                  <p className="text-lg font-bold">
                    {posts.length}
                  </p>

                  <p className="text-xs text-gray-600">
                    posts
                  </p>
                </div>

                <div>
                  <p className="text-lg font-bold">
                    {followers.length}
                  </p>

                  <p className="text-xs text-gray-600">
                    followers
                  </p>
                </div>

                <div>
                  <p className="text-lg font-bold">
                    {following.length}
                  </p>

                  <p className="text-xs text-gray-600">
                    following
                  </p>
                </div>

              </div>

            </div>

            {/* NAME AND BIO */}
            <div className="mt-4 text-sm">

              <p className="font-semibold">
                {user?.fullname || user?.username || ""}
              </p>

              <p className="mt-1 whitespace-pre-line leading-5">
                {user?.bio || ""}
              </p>

              {user?.website && (
                <a
                  href={user.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1 mt-2 font-semibold text-blue-900"
                >
                  <LinkIcon size={14} />
                  {user.website}
                </a>
              )}

              <p className="font-semibold mt-1">
                @{user?.username || ""}
              </p>

            </div>

            {/* PROFILE BUTTONS */}
            <div className="flex gap-2 mt-4">

              {!isMe && (
                <button
                  onClick={toggleFollow}
                  className={`flex-1 py-2 rounded-lg text-sm font-semibold transition ${
                    amIFollowing
                      ? "bg-gray-100 text-black hover:bg-gray-200"
                      : "bg-[#405DE6] text-white hover:bg-[#354cc5]"
                  }`}
                >
                  {amIFollowing ? "Following" : "Follow"}
                </button>
              )}

              

            </div>

            {/* EDIT PROFILE */}
            {isMe && (
              <div onClick={handleDialog} className="w-full mt-2 py-2 rounded-lg bg-gray-100 text-sm font-semibold hover:bg-gray-200">
                Edit profile
              </div>
            )}

          </section>

          {/* STORY HIGHLIGHTS */}
          <section className="px-4 py-6">

            <div className="flex gap-5 overflow-x-auto scrollbar-hide">

              <div className="flex flex-col items-center gap-2 shrink-0 cursor-pointer">

                <div className="w-[68px] h-[68px] rounded-full border border-gray-300 p-1">

                  <div className="w-full h-full rounded-full bg-gray-50 flex items-center justify-center">

                    <span className="text-3xl font-light text-gray-500">
                      +
                    </span>

                  </div>

                </div>

                <span className="text-xs">
                  New
                </span>

              </div>

            </div>

          </section>

          {/* PROFILE TABS */}
          <section className="border-t border-gray-200 flex items-center">

            <button className="flex-1 flex justify-center py-3.5 border-b-[1.5px] border-black">
              <Grid3X3 size={23} />
            </button>

            <button className="flex-1 flex justify-center py-3.5 text-gray-400">
              <Clapperboard size={23} />
            </button>

            <button className="flex-1 flex justify-center py-3.5 text-gray-400">
              <Repeat2 size={23} />
            </button>

            <button className="flex-1 flex justify-center py-3.5 text-gray-400">
              <ContactRound size={23} />
            </button>

          </section>

          {/* POSTS GRID */}
          {posts.length > 0 ? (

            <section className="grid grid-cols-3 gap-[2px]">

              {posts.map((post) => (

                <div
                key={post.id}
                className="aspect-square overflow-hidden bg-gray-100"
                >

                  <img
                    src={post.imageUrl}
                    alt="Post"
                    className="w-full h-full object-cover"
                    />

                </div>

              ))}

            </section>

          ) : (

            /* EMPTY PROFILE */
            <section className="flex flex-col items-center justify-center py-16 text-center">

              <div className="w-[72px] h-[72px] rounded-full border-2 border-black flex items-center justify-center mb-4">
                <Camera size={32} strokeWidth={1.5} />
              </div>

              <h2 className="text-xl font-bold">
                No Posts Yet
              </h2>

              <p className="text-sm text-gray-500 mt-2 px-8">
                When you share photos, they will appear here.
              </p>

            </section>

          )}

        </main>
      </div>
         
      
{ user && <EditProfileDialog isOpen={isOpen} handleDialog={handleDialog} currentUserId={currentUserId} username={user.username} bio={user.bio}/>
}
    </div>
  );
}
