
"use client";

import { Input } from "@/components/ui/input";
import { useState, useEffect } from "react";
import { supabaseClient } from "@/supabase";
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/components/ui/avatar";
import { useRouter } from "next/navigation";
import Link from "next/link";

import {
  Search,
  Home as HomeIcon,
  PlusSquare,
  UserRound,
  X,
} from "lucide-react";

const supabase = supabaseClient;

export default function Page() {
  const [query, setQuery] = useState("");
  const [users, setUsers] = useState([]);
  const [currentUserId, setCurrentUserId] = useState(null);

  const router = useRouter();

  // GET CURRENT USER
  const getCurrentUser = async () => {
    const response = await supabase.auth.getUser();

    if (response.error) {
      console.log(response.error);
      return;
    }

    setCurrentUserId(response.data.user?.id || null);
  };

  useEffect(() => {
    getCurrentUser();
  }, []);

  // HANDLE SEARCH
  const handleQuery = (e) => {
    setQuery(e.target.value);
  };

  // SEARCH PROFILE
  const searchProfile = async () => {
    const response = await supabase
      .from("profile")
      .select("*")
      .ilike("username", `%${query}%`);

    console.log(response);

    if (response.error) {
      console.log("Search error:", response.error);
      return;
    }

    setUsers(response.data || []);
  };

  useEffect(() => {
    if (query.trim() === "") {
      setUsers([]);
      return;
    }

    searchProfile();
  }, [query]);

  // REDIRECT TO PROFILE
  const redirectProfilePage = (profileId) => {
    router.push(`/profile/${profileId}`);
  };

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-900 pb-16">

      <div className="max-w-md mx-auto bg-white min-h-screen shadow-sm border-x border-zinc-200/80">

        {/* HEADER */}
        <div className="sticky top-0 z-40 px-4 py-3 bg-white border-b border-zinc-200/70">

          <h1 className="text-xl font-bold tracking-tight italic mb-4">
            Search
          </h1>

          {/* SEARCH INPUT */}
          <div className="relative">

            <Search
              size={19}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500"
            />

            <Input
              value={query}
              onChange={handleQuery}
              placeholder="Search"
              className="h-10 pl-10 pr-10 rounded-lg bg-zinc-100 border-none focus-visible:ring-1 focus-visible:ring-zinc-300 text-sm"
            />

            {query && (
              <button
                onClick={() => setQuery("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500"
              >
                <X size={17} />
              </button>
            )}

          </div>
        </div>

        {/* SEARCH RESULTS */}
        <div className="px-3.5 py-4">

          {query.trim() === "" ? (

            <div className="flex flex-col items-center justify-center py-24 px-6 text-center">

              <div className="w-16 h-16 rounded-full border border-zinc-300 flex items-center justify-center mb-3">
                <Search size={28} className="text-zinc-700" />
              </div>

              <h2 className="text-base font-semibold">
                Search for people
              </h2>

              <p className="text-xs text-zinc-500 mt-1">
                Find people by their username.
              </p>

            </div>

          ) : users.length > 0 ? (

            <div>

              <p className="text-xs font-semibold text-zinc-500 mb-3">
                Accounts
              </p>

              <div className="space-y-1">

                {users.map((user) => (

                  <div
                    key={user.id}
                    onClick={() => redirectProfilePage(user.id)}
                    className="flex items-center gap-3 py-2.5 px-2 rounded-lg hover:bg-zinc-50 cursor-pointer transition-colors"
                  >

                    <Avatar className="w-11 h-11 ring-1 ring-zinc-200">

                      <AvatarImage
                        src={user.profileimage}
                        alt={user.username}
                      />

                      <AvatarFallback className="bg-zinc-900 text-white text-xs font-medium">
                        {user.username?.slice(0, 2).toUpperCase() || "U"}
                      </AvatarFallback>

                    </Avatar>

                    <div className="flex-1 min-w-0">

                      <p className="text-xs font-semibold truncate">
                        {user.username}
                      </p>

                      {user.fullname && (
                        <p className="text-xs text-zinc-500 truncate mt-0.5">
                          {user.fullname}
                        </p>
                      )}

                    </div>

                    <span className="text-[11px] font-semibold text-zinc-500">
                      View profile
                    </span>

                  </div>

                ))}

              </div>

            </div>

          ) : (

            <div className="flex flex-col items-center justify-center py-24 px-6 text-center">

              <div className="w-16 h-16 rounded-full border border-zinc-300 flex items-center justify-center mb-3">
                <Search size={26} className="text-zinc-400" />
              </div>

              <h2 className="text-base font-semibold">
                No users found
              </h2>

              <p className="text-xs text-zinc-500 mt-1">
                Try searching for another username.
              </p>

            </div>

          )}

        </div>

      </div>

    </div>
  );
}
