
"use client";

import { useState, useEffect } from "react";
import { supabaseClient } from "@/supabase";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/components/ui/toast";
import { useRouter } from "next/navigation";
import Link from "next/link";

import {
  ImagePlus,
  X,
  ArrowLeft,
  Home as HomeIcon,
  Search,
  PlusSquare,
  UserRound,
  Smile,
  MapPin,
} from "lucide-react";

import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/components/ui/avatar";

const supabase = supabaseClient;

export default function Home() {
  const [file, setFile] = useState(null);
  const [caption, setCaption] = useState("");
  const [isDragging, setIsDragging] = useState(false);
  const [loading, setLoading] = useState(false);

  const [currentUserId, setCurrentUserId] = useState(null);
  const [currentProfile, setCurrentProfile] = useState(null);

  const [previewUrl, setPreviewUrl] = useState(null);

  const router = useRouter();

  // GET CURRENT USER AND PROFILE
  useEffect(() => {
    const getCurrentUser = async () => {
      const { data, error } = await supabase.auth.getUser();

      if (error) {
        console.log(error);
        return;
      }

      const id = data.user?.id;

      setCurrentUserId(id || null);

      if (id) {
        const { data: profile, error: profileError } =
          await supabase
            .from("profile")
            .select("*")
            .eq("id", id)
            .single();

        if (profileError) {
          console.log(profileError);
          return;
        }

        setCurrentProfile(profile);
      }
    };

    getCurrentUser();
  }, []);

  // IMAGE PREVIEW
  useEffect(() => {
    if (!file) {
      setPreviewUrl(null);
      return;
    }

    const url = URL.createObjectURL(file);
    setPreviewUrl(url);

    return () => {
      URL.revokeObjectURL(url);
    };
  }, [file]);

  // SELECT IMAGE
  const handleFile = (e) => {
    const selectedFile = e.target.files?.[0];

    if (!selectedFile) return;

    if (!selectedFile.type.startsWith("image/")) {
      toast.add({
        type: "error",
        description: "Please select an image.",
      });
      return;
    }

    setFile(selectedFile);
  };

  // DRAG OVER
  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  // DRAG LEAVE
  const handleDragLeave = (e) => {
    e.preventDefault();
    e.stopPropagation();

    if (!e.currentTarget.contains(e.relatedTarget)) {
      setIsDragging(false);
    }
  };

  // DROP IMAGE
  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();

    setIsDragging(false);

    const droppedFile = e.dataTransfer.files?.[0];

    if (!droppedFile) return;

    if (!droppedFile.type.startsWith("image/")) {
      toast.add({
        type: "error",
        description: "Please drop an image file.",
      });
      return;
    }

    setFile(droppedFile);
  };

  // REMOVE IMAGE
  const removeImage = () => {
    setFile(null);
  };

  // CREATE POST
  const handlePost = async () => {
    if (!file) {
      toast.add({
        type: "error",
        description: "Please select an image first.",
      });
      return;
    }

    setLoading(true);

    try {
      // UPLOAD IMAGE TO SUPABASE
      const filePath = `images/${Date.now()}-${file.name}`;

      const { error: uploadError } = await supabase.storage
        .from("POST_IMAGES")
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      // GET PUBLIC URL
      const { data } = supabase.storage
        .from("POST_IMAGES")
        .getPublicUrl(filePath);

      // INSERT POST INTO DATABASE
      const { error: insertError } = await supabase
        .from("posts")
        .insert({
          imageUrl: data.publicUrl,
          caption: caption,
        });

      if (insertError) throw insertError;

      toast.add({
        type: "success",
        description: "Post created successfully!",
      });

      router.push("/home");

    } catch (error) {
      console.error("Post error:", error);

      toast.add({
        type: "error",
        description: error.message || "Something went wrong.",
      });

    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-white text-zinc-900 pb-20">

      {/* TOP HEADER */}
      <header className="sticky top-0 z-40 bg-white border-b border-gray-200">

        <div className="max-w-md mx-auto h-14 px-4 flex items-center justify-between">

          <button
            onClick={() => router.back()}
            className="p-1"
            type="button"
          >
            <ArrowLeft size={24} />
          </button>

          <h1 className="font-semibold text-base">
            Create new post
          </h1>

          <button
            onClick={handlePost}
            disabled={!file || loading}
            className="text-sm font-semibold text-[#0095f6] disabled:opacity-40"
            type="button"
          >
            {loading ? "Sharing..." : "Share"}
          </button>

        </div>

      </header>

      <main className="max-w-md mx-auto">

        {/* PAGE TITLE */}
        <section className="px-4 pt-5 pb-4">

          <h2 className="text-xl font-bold">
            Create a post
          </h2>

          <p className="text-sm text-gray-500 mt-1">
            Share a moment with your friends.
          </p>

        </section>

        {/* IMAGE UPLOAD */}
        <section
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={`mx-4 rounded-2xl overflow-hidden border transition-all duration-200 ${
            isDragging
              ? "border-2 border-dashed border-[#0095f6] bg-blue-50"
              : "border-gray-200 bg-[#fafafa]"
          }`}
        >

          {file ? (

            /* IMAGE PREVIEW */
            <div className="relative w-full aspect-square bg-black">

              <img
                src={previewUrl}
                alt="Post preview"
                className="w-full h-full object-contain"
              />

              {/* REMOVE IMAGE */}
              <button
                onClick={removeImage}
                type="button"
                className="absolute top-3 right-3 bg-black/60 text-white p-2 rounded-full hover:bg-black/80 transition"
              >
                <X size={19} />
              </button>

              {/* CHANGE IMAGE */}
              <label className="absolute bottom-3 right-3 bg-black/60 text-white text-xs font-semibold px-3 py-2 rounded-full cursor-pointer">

                Change photo

                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFile}
                  className="hidden"
                />

              </label>

            </div>

          ) : (

            /* EMPTY UPLOAD AREA */
            <div className="min-h-[320px] flex flex-col items-center justify-center text-center px-6 py-10">

              <div className="w-20 h-20 rounded-full bg-gradient-to-tr from-purple-500 via-pink-500 to-orange-400 flex items-center justify-center mb-5">

                <ImagePlus
                  size={38}
                  className="text-white"
                />

              </div>

              <h2 className="text-lg font-semibold text-gray-800 mb-2">
                {isDragging
                  ? "Drop your photo here!"
                  : "Share your photos"}
              </h2>

              <p className="text-sm text-gray-400 mb-6">
                Choose a photo to share with everyone.
              </p>

              <label className="bg-[#0095f6] hover:bg-blue-600 text-white text-sm font-semibold px-6 py-3 rounded-lg cursor-pointer transition">

                Select from device

                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFile}
                  className="hidden"
                />

              </label>

              <p className="text-xs text-gray-400 mt-4">
                You can also drag and drop a photo here.
              </p>

            </div>

          )}

        </section>

        {/* CAPTION SECTION */}
        <section className="px-4 pt-6">

          {/* PROFILE */}
          <div className="flex items-center gap-3 mb-5">

            <Avatar className="w-10 h-10">

              <AvatarImage
                src={currentProfile?.profileImage}
              />

              <AvatarFallback className="bg-gray-100 text-gray-700 font-semibold">
                {currentProfile?.username?.slice(0, 2)?.toUpperCase() || "U"}
              </AvatarFallback>

            </Avatar>

            <div className="flex flex-col">

              <span className="text-sm font-semibold">
                {currentProfile?.username || "username"}
              </span>

              <span className="text-xs text-gray-400">
                Creating a post
              </span>

            </div>

          </div>

          {/* CAPTION */}
          <div className="border border-gray-200 rounded-xl p-3">

            <Textarea
              placeholder="Write a caption..."
              maxLength={100}
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              className="resize-none border-0 shadow-none focus-visible:ring-0 p-0 text-sm min-h-[130px] placeholder:text-gray-400"
            />

            <div className="flex justify-between items-center pt-3 border-t border-gray-100">

              <div className="flex items-center gap-3 text-gray-400">
                <Smile size={19} />
                <ImagePlus size={19} />
              </div>

              <span className="text-xs text-gray-400">
                {caption.length}/100
              </span>

            </div>

          </div>

          

          {/* SHARE BUTTON */}
          <button
            onClick={handlePost}
            disabled={!file || loading}
            type="button"
            className="w-full mt-6 bg-[#0095f6] hover:bg-[#1877f2] disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold text-sm py-3 rounded-xl transition-all"
          >
            {loading ? "Sharing..." : "Share post"}
          </button>

        </section>

      </main>

      

    </div>
  );
}
