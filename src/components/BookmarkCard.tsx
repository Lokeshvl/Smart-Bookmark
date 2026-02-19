"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase";

interface Bookmark {
    id: string;
    title: string;
    url: string;
    created_at: string;
}

interface BookmarkCardProps {
    bookmark: Bookmark;
}

export default function BookmarkCard({ bookmark }: BookmarkCardProps) {
    const [deleting, setDeleting] = useState(false);
    const supabase = createClient();

    const handleDelete = async () => {
        setDeleting(true);
        await supabase.from("bookmarks").delete().eq("id", bookmark.id);
        // No need to update state — realtime subscription handles removal
    };

    const faviconUrl = (() => {
        try {
            const hostname = new URL(bookmark.url).hostname;
            return `https://www.google.com/s2/favicons?domain=${hostname}&sz=32`;
        } catch {
            return null;
        }
    })();

    const formattedDate = new Date(bookmark.created_at).toLocaleDateString(
        "en-US",
        {
            month: "short",
            day: "numeric",
            year: "numeric",
        }
    );

    return (
        <div
            className={`group relative rounded-xl border border-white/10 bg-white/[0.03] p-4 transition-all hover:border-indigo-500/30 hover:bg-white/[0.06] ${deleting ? "opacity-50 pointer-events-none" : ""
                }`}
        >
            <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3 min-w-0 flex-1">
                    {faviconUrl && (
                        <img
                            src={faviconUrl}
                            alt=""
                            className="mt-0.5 h-5 w-5 shrink-0 rounded"
                            referrerPolicy="no-referrer"
                        />
                    )}
                    <div className="min-w-0 flex-1">
                        <h3 className="truncate text-sm font-semibold text-white">
                            {bookmark.title}
                        </h3>
                        <a
                            href={bookmark.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="mt-1 block truncate text-xs text-indigo-400 hover:text-indigo-300 transition-colors"
                        >
                            {bookmark.url}
                        </a>
                        <p className="mt-2 text-xs text-gray-500">{formattedDate}</p>
                    </div>
                </div>

                <button
                    onClick={handleDelete}
                    disabled={deleting}
                    className="shrink-0 rounded-lg border border-white/10 bg-white/5 p-2 text-gray-500 opacity-0 transition-all hover:border-red-500/30 hover:bg-red-500/10 hover:text-red-400 group-hover:opacity-100"
                    title="Delete bookmark"
                >
                    <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="h-4 w-4"
                        viewBox="0 0 20 20"
                        fill="currentColor"
                    >
                        <path
                            fillRule="evenodd"
                            d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z"
                            clipRule="evenodd"
                        />
                    </svg>
                </button>
            </div>
        </div>
    );
}
