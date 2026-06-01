"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";

interface NoteItem {
  id: string;
  title: string;
  content: string;
  category: { id: string; name: string } | null;
  updatedAt: string;
}

export default function NotesPage() {
  const searchParams = useSearchParams();
  const query = searchParams.get("q")?.toLowerCase() || "";
  const [notes, setNotes] = useState<NoteItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/notes")
      .then((r) => r.json())
      .then(setNotes)
      .catch(() => toast.error("加载笔记失败"))
      .finally(() => setLoading(false));
  }, []);

  async function handleDelete(id: string) {
    if (!confirm("确定删除这条笔记？")) return;
    const res = await fetch(`/api/notes/${id}`, { method: "DELETE" });
    if (res.ok) {
      setNotes((prev) => prev.filter((n) => n.id !== id));
      toast.success("笔记已删除");
    }
  }

  function formatDate(dateStr: string) {
    return new Date(dateStr).toLocaleDateString("zh-CN", {
      month: "long",
      day: "numeric",
      year: "numeric",
    });
  }

  const filtered = query
    ? notes.filter(
        (n) =>
          n.title.toLowerCase().includes(query) ||
          n.content.toLowerCase().includes(query)
      )
    : notes;

  if (loading) {
    return <div className="text-center py-10 text-zinc-500">加载中...</div>;
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold">笔记</h1>
          <p className="text-sm text-zinc-500 mt-1">
            共 {filtered.length} 条笔记
            {query && ` · 搜索 "${query}"`}
          </p>
        </div>
        <Link href="/notes/new">
          <Button>+ 添加笔记</Button>
        </Link>
      </div>

      {filtered.length === 0 ? (
        <div className="text-center py-20 text-zinc-500">
          {query ? "没有匹配的笔记" : "还没有笔记，写第一条吧！"}
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((note) => (
            <Card key={note.id}>
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <CardTitle className="text-base line-clamp-1">
                    {note.title}
                  </CardTitle>
                  {note.category && (
                    <Badge variant="secondary">{note.category.name}</Badge>
                  )}
                </div>
                <p className="text-xs text-zinc-400">
                  更新于 {formatDate(note.updatedAt)}
                </p>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-zinc-500 mb-3 line-clamp-4 whitespace-pre-wrap">
                  {note.content}
                </p>
                <div className="flex gap-2">
                  <Link href={`/notes/${note.id}`}>
                    <Button variant="outline" size="sm">
                      编辑
                    </Button>
                  </Link>
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => handleDelete(note.id)}
                  >
                    删除
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
