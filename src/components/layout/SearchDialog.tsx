"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { Search, FileText, Bookmark, CornerDownLeft } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Note, Bookmark as BookmarkType } from "@/types";

interface SearchDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

interface SearchResults {
  notes: Note[];
  bookmarks: BookmarkType[];
}

function getEmptyResults(): SearchResults {
  return { notes: [], bookmarks: [] };
}

export function SearchDialog({ open, onOpenChange }: SearchDialogProps) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResults>(getEmptyResults());
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const handleSearch = useCallback(async (searchQuery: string) => {
    if (!searchQuery.trim()) {
      setResults({ notes: [], bookmarks: [] });
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch(`/api/search?q=${encodeURIComponent(searchQuery)}`);
      if (response.ok) {
        const data = await response.json();
        setResults(data);
      }
    } catch (error) {
      console.error("Search failed:", error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      handleSearch(query);
    }, 300);

    return () => clearTimeout(timer);
  }, [query, handleSearch]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        onOpenChange(true);
      }
      if (e.key === "Escape" && open) {
        onOpenChange(false);
        setQuery("");
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, onOpenChange]);

  const handleSelect = (type: "notes" | "bookmarks") => {
    router.push(`/${type === "notes" ? "notes" : "bookmarks"}`);
    onOpenChange(false);
    setQuery("");
  };

  const totalResults = results.notes.length + results.bookmarks.length;

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-24">
      <div className="fixed inset-0 bg-background/80 backdrop-blur-sm" onClick={() => { onOpenChange(false); setQuery(""); }} />
      <div className="relative w-full max-w-xl mx-4 bg-card border rounded-lg shadow-lg overflow-hidden">
        <div className="flex items-center gap-2 p-4 border-b">
          <Search className="h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="搜索笔记和书签..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="border-0 focus-visible:ring-0 bg-transparent text-lg"
            autoFocus
          />
          {isLoading && <div className="h-4 w-4 border-2 border-primary border-t-transparent rounded-full animate-spin" />}
        </div>

        {query && totalResults === 0 && !isLoading && (
          <div className="p-8 text-center text-muted-foreground">
            没有找到匹配的结果
          </div>
        )}

        {totalResults > 0 && (
          <div className="max-h-[400px] overflow-y-auto">
            {results.notes.length > 0 && (
              <div className="p-2">
                <div className="text-xs text-muted-foreground px-2 py-1">笔记</div>
                {results.notes.slice(0, 5).map((note) => (
                  <button
                    key={note.id}
                    className="w-full flex items-center gap-2 px-2 py-2 rounded hover:bg-accent text-left"
                    onClick={() => handleSelect("notes")}
                  >
                    <FileText className="h-4 w-4 text-muted-foreground" />
                    <span className="flex-1 truncate">{note.title || "无标题"}</span>
                    <CornerDownLeft className="h-3 w-3 text-muted-foreground" />
                  </button>
                ))}
              </div>
            )}

            {results.bookmarks.length > 0 && (
              <div className="p-2 border-t">
                <div className="text-xs text-muted-foreground px-2 py-1">书签</div>
                {results.bookmarks.slice(0, 5).map((bookmark) => (
                  <button
                    key={bookmark.id}
                    className="w-full flex items-center gap-2 px-2 py-2 rounded hover:bg-accent text-left"
                    onClick={() => handleSelect("bookmarks")}
                  >
                    <Bookmark className="h-4 w-4 text-muted-foreground" />
                    <span className="flex-1 truncate">{bookmark.title}</span>
                    <CornerDownLeft className="h-3 w-3 text-muted-foreground" />
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        <div className="p-2 border-t text-xs text-muted-foreground flex justify-between px-4">
          <div className="flex gap-4">
            <span><kbd className="px-1.5 py-0.5 bg-muted rounded text-[10px]">↵</kbd> 跳转</span>
            <span><kbd className="px-1.5 py-0.5 bg-muted rounded text-[10px]">esc</kbd> 关闭</span>
          </div>
          <span>
            <kbd className="px-1.5 py-0.5 bg-muted rounded text-[10px]">⌘</kbd> + <kbd className="px-1.5 py-0.5 bg-muted rounded text-[10px]">K</kbd> 打开搜索
          </span>
        </div>
      </div>
    </div>
  );
}