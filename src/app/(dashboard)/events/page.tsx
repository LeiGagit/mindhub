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

interface EventItem {
  id: string;
  title: string;
  description: string | null;
  address: string | null;
  date: string | null;
  notify: boolean;
  category: { id: string; name: string } | null;
}

export default function EventsPage() {
  const searchParams = useSearchParams();
  const query = searchParams.get("q")?.toLowerCase() || "";
  const [events, setEvents] = useState<EventItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/events")
      .then((r) => r.json())
      .then(setEvents)
      .catch(() => toast.error("加载日程失败"))
      .finally(() => setLoading(false));
  }, []);

  async function handleDelete(id: string) {
    if (!confirm("确定删除这个日程？")) return;
    const res = await fetch(`/api/events/${id}`, { method: "DELETE" });
    if (res.ok) {
      setEvents((prev) => prev.filter((e) => e.id !== id));
      toast.success("日程已删除");
    }
  }

  function formatDate(dateStr: string | null) {
    if (!dateStr) return "未设置日期";
    return new Date(dateStr).toLocaleDateString("zh-CN", {
      weekday: "short",
      month: "long",
      day: "numeric",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  const filtered = query
    ? events.filter(
        (e) =>
          e.title.toLowerCase().includes(query) ||
          e.description?.toLowerCase().includes(query) ||
          e.address?.toLowerCase().includes(query)
      )
    : events;

  if (loading) {
    return <div className="text-center py-10 text-zinc-500">加载中...</div>;
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold">日程</h1>
          <p className="text-sm text-zinc-500 mt-1">
            共 {filtered.length} 个日程
            {query && ` · 搜索 "${query}"`}
          </p>
        </div>
        <Link href="/events/new">
          <Button>+ 添加日程</Button>
        </Link>
      </div>

      {filtered.length === 0 ? (
        <div className="text-center py-20 text-zinc-500">
          {query ? "没有匹配的日程" : "还没有日程，创建第一个吧！"}
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((event) => (
            <Card key={event.id}>
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <CardTitle className="text-base">{event.title}</CardTitle>
                  <div className="flex gap-1">
                    {event.notify && <Badge variant="outline">提醒</Badge>}
                    {event.category && (
                      <Badge variant="secondary">{event.category.name}</Badge>
                    )}
                  </div>
                </div>
                <p className="text-sm text-zinc-500">{formatDate(event.date)}</p>
              </CardHeader>
              <CardContent>
                {event.description && (
                  <p className="text-sm text-zinc-500 mb-2 line-clamp-2">
                    {event.description}
                  </p>
                )}
                {event.address && (
                  <p className="text-sm text-zinc-400 mb-3">{event.address}</p>
                )}
                <div className="flex gap-2">
                  <Link href={`/events/${event.id}`}>
                    <Button variant="outline" size="sm">
                      编辑
                    </Button>
                  </Link>
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => handleDelete(event.id)}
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
