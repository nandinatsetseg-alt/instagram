
"use client";

import { supabaseClient } from "@/supabase";
import { HomeIcon, PlusSquare, Search, UserRound } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

const supabase = supabaseClient;

const BottomNav = () => {
    const [currentUserId, setCurrentUserId] = useState(null);

    const getCurrentUser = async () => {
        const { data, error } = await supabase.auth.getUser();

        if (error) {
            console.log(error.message);
            return;
        }

        if (data.user) {
            setCurrentUserId(data.user.id);
        }
    };

    useEffect(() => {
        getCurrentUser();
    }, []);

    return (
        <div className="fixed bottom-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-md border-t border-gray-200">
            <div className="max-w-md mx-auto h-[65px] flex items-center justify-around px-5">

                {/* HOME */}
                <Link
                    href="/home"
                    className="flex items-center justify-center p-3 rounded-xl text-gray-800 hover:bg-gray-100 transition-all duration-200"
                >
                    <HomeIcon size={26} strokeWidth={2} />
                </Link>

                {/* SEARCH */}
                <Link
                    href="/search"
                    className="flex items-center justify-center p-3 rounded-xl text-gray-800 hover:bg-gray-100 transition-all duration-200"
                >
                    <Search size={26} strokeWidth={2} />
                </Link>

                {/* CREATE POST */}
                <Link
                    href="/create-post"
                    className="flex items-center justify-center p-3 rounded-xl text-gray-800 hover:bg-gray-100 transition-all duration-200"
                >
                    <PlusSquare size={27} strokeWidth={2} />
                </Link>

                {/* PROFILE */}
                <Link
                    href={currentUserId ? `/profile/${currentUserId}` : "/sign-up"}
                    className="flex items-center justify-center p-3 rounded-xl text-gray-800 hover:bg-gray-100 transition-all duration-200"
                >
                    <UserRound size={26} strokeWidth={2} />
                </Link>

            </div>
        </div>
    );
};

export default BottomNav;
