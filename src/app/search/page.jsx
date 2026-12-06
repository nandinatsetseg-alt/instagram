"use client";
import { Input } from "@/components/ui/input";
import { useState, useEffect } from "react";
import { supabaseClient } from "@/supabase";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useRouter } from "next/navigation";

const supabase = supabaseClient;
const Page = () => {
    const [query, setQuery] = useState("");
    const [ users, setUsers] = useState([]);
    const router = useRouter();
    const handleQuery = (e) => {
        setQuery(e.target.value);
    }
    const searchProfile = async () => {
        const response = await supabase.from("profile").select("*").ilike("username", `%${query}%`);
        console.log(response);
        setUsers(response.data);
    }
    useEffect(() => {
        if (query === "") return;
        searchProfile();
    }, [query])
    const redirectProfilePage = (profileId) => {
    router.push(`/profile/${profileId}`)
}
    return (
    <div>
      <h1>Search Profile</h1>
      <Input value={query} onChange={(e) => handleQuery(e)} />
      {users.map((user) => (
        <div key={user.id}>
            <Avatar
                      className="w-8 h-8 cursor-pointer ring-1 ring-zinc-200"
                      onClick={() => redirectProfilePage(user.id)}
                    >
                      <AvatarImage src={user.profileimage} />
                      <AvatarFallback className="bg-zinc-900 text-white text-xs font-medium">
                        {user.username?.slice(0, 2) || "U"}
                      </AvatarFallback>
                    </Avatar>
          <p>{user.username}</p>
        </div>
      ))}
    </div>
  );
};

export default Page;