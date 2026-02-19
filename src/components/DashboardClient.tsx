"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase";
import { User } from "@supabase/supabase-js";
import Navbar from "@/components/Navbar";
import AddBookmarkForm from "@/components/AddBookmarkForm";
import BookmarkCard from "@/components/BookmarkCard";

interface Bookmark {
    id: string;
    title: string;
    url: string;
    user_id: string;
    created_at: string;
}

interface DashboardClientProps {
    initialUser: {
        id: string;
        email?: string;
        user_metadata: {
            full_name?: string;
            avatar_url?: string;
        };
    };
}

export default function DashboardClient({
    initialUser,
}: DashboardClientProps) {
    const [bookmarks, setBookmarks] = useState<Bookmark[]>([]);
    const [loading, setLoading] = useState(true);
    const supabase = createClient();

    const user = initialUser as unknown as User;

    useEffect(() => {
        const fetchBookmarks = async () => {
            const { data } = await supabase
                .from("bookmarks")
                .select("*")
                .eq("user_id", initialUser.id)
                .order("created_at", { ascending: false });

            setBookmarks(data || []);
            setLoading(false);
        };

        fetchBookmarks();
    }, []);

    // Real-time subscription
    useEffect(() => {
        const channel = supabase
            .channel("bookmarks-realtime")
            .on(
                "postgres_changes",
                {
                    event: "INSERT",
                    schema: "public",
                    table: "bookmarks",
                    filter: `user_id=eq.${initialUser.id}`,
                },
                (payload) => {
                    const newBookmark = payload.new as Bookmark;
                    setBookmarks((prev) => {
                        if (prev.some((b) => b.id === newBookmark.id)) return prev;
                        return [newBookmark, ...prev];
                    });
                }
            )
            .on(
                "postgres_changes",
                {
                    event: "DELETE",
                    schema: "public",
                    table: "bookmarks",
                },
                (payload) => {
                    const deletedId = payload.old.id;
                    setBookmarks((prev) => prev.filter((b) => b.id !== deletedId));
                }
            )
            .subscribe();

        return () => {
            supabase.removeChannel(channel);
        };
    }, []);

    return (
        <div className="min-h-screen bg-gray-950">
            {/* Background glow effects */}
            <div className="pointer-events-none fixed inset-0 overflow-hidden">
                <div className="absolute -top-40 -right-40 h-80 w-80 rounded-full bg-indigo-500/8 blur-3xl" />
                <div className="absolute -bottom-40 -left-40 h-80 w-80 rounded-full bg-purple-500/8 blur-3xl" />
            </div>

            <Navbar user={user} />

            <main className="relative mx-auto max-w-5xl px-4 pt-24 pb-12 sm:px-6">
                {/* Header */}
                <div className="mb-8">
                    <h1 className="text-2xl font-bold text-white sm:text-3xl">
                        Your Bookmarks
                    </h1>
                    <p className="mt-1 text-sm text-gray-400">
                        {bookmarks.length} bookmark{bookmarks.length !== 1 ? "s" : ""} saved
                    </p>
                </div>

                {/* Add Bookmark Form */}
                <div className="mb-8 rounded-2xl border border-white/10 bg-white/[0.03] p-6 backdrop-blur-sm">
                    <h2 className="mb-4 text-sm font-semibold uppercase tracking-wider text-gray-400">
                        Add New Bookmark
                    </h2>
                    <AddBookmarkForm userId={initialUser.id} />
                </div>

                {/* Bookmarks Grid */}
                {loading ? (
                    <div className="flex flex-col items-center justify-center py-16">
                        <div className="h-8 w-8 animate-spin rounded-full border-2 border-indigo-500 border-t-transparent" />
                        <p className="mt-3 text-sm text-gray-400">
                            Loading your bookmarks...
                        </p>
                    </div>
                ) : bookmarks.length === 0 ? (
                    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-white/10 py-16">
                        <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-white/5">
                            <svg
                                xmlns="http://www.w3.org/2000/svg"
                                className="h-8 w-8 text-gray-600"
                                viewBox="0 0 20 20"
                                fill="currentColor"
                            >
                                <path d="M5 4a2 2 0 012-2h6a2 2 0 012 2v14l-5-2.5L5 18V4z" />
                            </svg>
                        </div>
                        <p className="text-sm font-medium text-gray-400">
                            No bookmarks yet
                        </p>
                        <p className="mt-1 text-xs text-gray-500">
                            Add your first bookmark above to get started.
                        </p>
                    </div>
                ) : (
                    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                        {bookmarks.map((bookmark) => (
                            <BookmarkCard key={bookmark.id} bookmark={bookmark} />
                        ))}
                    </div>
                )}
            </main>
        </div>
    );
}
