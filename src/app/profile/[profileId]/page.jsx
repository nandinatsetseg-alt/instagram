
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
  Heart,
  Clapperboard,
  Repeat2,
  ContactRound,
  UserPlus,
  Link as LinkIcon,
  Camera,
  MoreHorizontal,
} from "lucide-react";

const supabase = supabaseClient;

export default function Home() {
  const params = useParams();
  const [followers, setFollowers] = useState(0);
  const [posts, setPosts] = useState([]);
  const userId = params.profileId;
  const [user, setUser] = useState(null);
  const [currentUserId, setCurrentUserId] = useState(null)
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
  const getCurrentUser = async () => {
    const response = await supabase.auth.getUser();
    setCurrentUserId(response.data.user.id)
  }
  useEffect(() => {
    getCurrentUser()
  })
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

  useEffect(() => {
    if (!userId) return;

    getPosts();
    getUser();
  }, [userId]);
  const toggleFollow = async () => {
    const response = await supabase.from("follow").insert({
      followedUserId: params.profileId
    })
    console.log(params.profileId, "aaa")
    console.log(response)
  }
  return (
    <div className="min-h-screen bg-white text-black">

      <div className="max-w-[935px] mx-auto">

        {/* TOP NAVBAR */}
        <div className="flex items-center justify-between px-4 py-3 sm:py-5">

          <h1 className="text-xl font-bold">
            {user?.username || "Loading..."}
          </h1>

          <div className="flex items-center gap-5">
            <button>
              <MoreHorizontal size={25} />
            </button>

            <button>
              <Settings size={24} />
            </button>
          </div>

        </div>

        {/* PROFILE HEADER */}
        <div className="px-4 pt-3">

          <div className="flex items-center gap-5 sm:gap-16">

            {/* PROFILE IMAGE */}
            <div className="shrink-0">

              <Avatar className="w-20 h-20 sm:w-36 sm:h-36">
                <AvatarImage
                  src={user?.profileImage}
                  className="object-cover"
                />

                <AvatarFallback className="text-2xl bg-gray-100">
                  {user?.username?.slice(0, 2)?.toUpperCase() || "U"}
                </AvatarFallback>
              </Avatar>

            </div>

            {/* PROFILE STATISTICS */}
            <div className="flex flex-1 justify-around text-center">

              <div>
                <p className="font-semibold text-base sm:text-xl">
                  {posts.length}
                </p>

                <p className="text-xs sm:text-sm">
                  posts
                </p>
              </div>

              <div>
                <p className="font-semibold text-base sm:text-xl">
                  {followers}
                </p>

                <p className="text-xs sm:text-sm">
                  followers
                </p>
              </div>

              <div>
                <p className="font-semibold text-base sm:text-xl">
                  0
                </p>

                <p className="text-xs sm:text-sm">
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

            <p className="whitespace-pre-line mt-1">
              {user?.bio || ""}
            </p>

            {user?.website && (
              <a
                href={user.website}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1 mt-2 font-semibold text-blue-900"
              >
                <LinkIcon size={15} />
                {user.website}
              </a>
            )}

            <p className="font-semibold mt-2 flex items-center gap-1">
              <span>@</span>
              {user?.username || ""}
            </p>

          </div>

          {/* PROFILE BUTTONS */}
          <div className="flex gap-2 mt-4">

            <button onClick={() => toggleFollow()} className="flex-1 bg-[#405DE6] hover:bg-[#354cc5] text-white rounded-lg py-2 text-sm font-semibold transition">
              Follow
            </button>

            <button className="flex-1 bg-gray-100 hover:bg-gray-200 rounded-lg py-2 text-sm font-semibold transition">
              Message
            </button>

            

            <button className="bg-gray-100 hover:bg-gray-200 rounded-lg px-3 transition">
              <UserPlus size={20} />
            </button>

          </div>

        </div>

        {/* STORY HIGHLIGHTS */}
        <div className="flex gap-5 overflow-x-auto px-4 py-7 scrollbar-hide">

          {/* NEW HIGHLIGHT */}
          <div className="flex flex-col items-center gap-2 shrink-0 cursor-pointer">

            <div className="w-[68px] h-[68px] rounded-full border-2 border-gray-300 p-1">

              <div className="w-full h-full rounded-full bg-gray-100 flex items-center justify-center">

                <span className="text-3xl font-light">
                  +
                </span>

              </div>

            </div>

            <span className="text-xs">
              New
            </span>

          </div>

          

        </div>

        {/* PROFILE TABS */}
        <div className="border-t border-gray-200 flex items-center">

          <button className="flex-1 flex justify-center py-4 border-b-2 border-black">
            <Grid3X3 size={23} />
          </button>

          <button className="flex-1 flex justify-center py-4 text-gray-400">
            <Clapperboard size={23} />
          </button>

          <button className="flex-1 flex justify-center py-4 text-gray-400">
            <Repeat2 size={23} />
          </button>

          <button className="flex-1 flex justify-center py-4 text-gray-400">
            <ContactRound size={23} />
          </button>

        </div>

        {/* POSTS GRID */}
        {posts.length > 0 ? (

          <div className="grid grid-cols-3 gap-[2px]">

            {posts.map((post) => (

              <div
                key={post.id}
                className="relative aspect-square overflow-hidden bg-gray-100 cursor-pointer group"
              >

                <img
                  src={post.imageUrl}
                  alt="Post"
                  className="w-full h-full object-cover transition duration-300 group-hover:brightness-75"
                />

                {/* POST HOVER ICONS */}
                <div className="absolute inset-0 hidden sm:flex items-center justify-center gap-5 text-white opacity-0 group-hover:opacity-100 transition">

                  <div className="flex items-center gap-1">
                    <Heart fill="white" size={20} />
                  </div>

                </div>

              </div>

            ))}

          </div>

        ) : (

          /* EMPTY PROFILE */
          <div className="flex flex-col items-center justify-center py-16 text-center">

            <div className="w-16 h-16 rounded-full border-2 border-black flex items-center justify-center mb-4">

              <Camera size={30} />

            </div>

            <h2 className="text-xl font-bold">
              No Posts Yet
            </h2>

            <p className="text-sm text-gray-500 mt-2">
              When you share photos, they will appear here.
            </p>

          </div>

        )}

      </div>
    </div>
  );
}
