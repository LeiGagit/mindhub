"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";

interface LinkItem {
  id: string;
  title: string;
  url: string;
  description: string | null;
  aiSummary: string | null;
  categoryId: string | null;
  category: { id: string; name: string } | null;
  createdAt: string;
}

interface Category {
  id: string;
  name: string;
}

export default function LinksPage() {
  const searchParams = useSearchParams();
  const query = searchParams.get("q")?.toLowerCase() || "";
  const [links, setLinks] = useState<LinkItem[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch("/api/links").then((r) => r.json()),
      fetch("/api/categories").then((r) => r.json()),
    ])
      .then(([linksData, cats]) => {
        setLinks(linksData);
        setCategories(cats);
      })
      .catch(() => toast.error("加载数据失败"))
      .finally(() => setLoading(false));
  }, []);

  async function handleDelete(id: string) {
    if (!confirm("确定删除这个链接？")) return;

    const res = await fetch(`/api/links/${id}`, { method: "DELETE" });
    if (res.ok) {
      setLinks((prev) => prev.filter((l) => l.id !== id));
      toast.success("链接已删除");
    } else {
      toast.error("删除失败");
    }
  }

  async function handleSummarize(linkId: string) {
    toast.loading("正在生成 AI 摘要...");
    const res = await fetch("/api/ai/summary", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ linkId }),
    });

    toast.dismiss();

    if (res.ok) {
      const { summary } = await res.json();
      setLinks((prev) =>
        prev.map((l) => (l.id === linkId ? { ...l, aiSummary: summary } : l))
      );
      toast.success("摘要生成成功！");
    } else {
      toast.error("生成摘要失败");
    }
  }

  const filtered = query
    ? links.filter(
        (l) =>
          l.title.toLowerCase().includes(query) ||
          l.url.toLowerCase().includes(query) ||
          l.description?.toLowerCase().includes(query)
      )
    : links;

  if (loading) {
    return <div className="text-center py-10 text-zinc-500">加载中...</div>;
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold">链接</h1>
          <p className="text-sm text-zinc-500 mt-1">
            共 {filtered.length} 个链接
            {query && ` · 搜索 "${query}"`}
          </p>
        </div>
        <Link href="/links/new">
          <Button>+ 添加链接</Button>
        </Link>
      </div>

      {/* 统计 */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="rounded-lg border p-4">
          <p className="text-2xl font-bold">{links.length}</p>
          <p className="text-sm text-zinc-500">总链接数</p>
        </div>
        <div className="rounded-lg border p-4">
          <p className="text-2xl font-bold">{links.filter((l) => l.aiSummary).length}</p>
          <p className="text-sm text-zinc-500">AI 摘要</p>
        </div>
        <div className="rounded-lg border p-4">
          <p className="text-2xl font-bold">{categories.length}</p>
          <p className="text-sm text-zinc-500">分类数</p>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="text-center py-20 text-zinc-500">
          {query ? "没有匹配的链接" : "还没有链接，添加第一个吧！"}
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((link) => (
            <Card key={link.id}>
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <CardTitle className="text-base line-clamp-1">
                    {link.title}
                  </CardTitle>
                  {link.category && (
                    <Badge variant="secondary">{link.category.name}</Badge>
                  )}
                </div>
                <CardDescription className="line-clamp-1">
                  <a
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:underline"
                  >
                    {link.url}
                  </a>
                </CardDescription>
              </CardHeader>
              <CardContent>
                {link.description && (
                  <p className="text-sm text-zinc-500 mb-3 line-clamp-2">
                    {link.description}
                  </p>
                )}
                {link.aiSummary && (
                  <div className="rounded-md bg-zinc-50 p-3 text-sm dark:bg-zinc-900 mb-3">
                    <p className="font-medium mb-1">AI 摘要</p>
                    <p className="text-zinc-600 dark:text-zinc-400 line-clamp-3">
                      {link.aiSummary}
                    </p>
                  </div>
                )}
                <div className="flex gap-2">
                  <Link href={`/links/${link.id}`}>
                    <Button variant="outline" size="sm">
                      编辑
                    </Button>
                  </Link>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleSummarize(link.id)}
                  >
                    AI 摘要
                  </Button>
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => handleDelete(link.id)}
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
