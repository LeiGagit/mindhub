"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";

interface Category {
  id: string;
  name: string;
}

interface EventData {
  id: string;
  title: string;
  description: string | null;
  address: string | null;
  date: string | null;
  notify: boolean;
  categoryId: string | null;
}

export default function EditEventPage() {
  const router = useRouter();
  const params = useParams();
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [categories, setCategories] = useState<Category[]>([]);
  const [event, setEvent] = useState<EventData | null>(null);

  useEffect(() => {
    Promise.all([
      fetch(`/api/events/${params.id}`).then((r) => r.json()),
      fetch("/api/categories").then((r) => r.json()),
    ])
      .then(([eventData, cats]) => {
        setEvent(eventData);
        setCategories(cats);
      })
      .catch(() => toast.error("加载日程失败"))
      .finally(() => setFetching(false));
  }, [params.id]);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);

    const formData = new FormData(e.currentTarget);
    const body = {
      title: formData.get("title") as string,
      description: (formData.get("description") as string) || undefined,
      address: (formData.get("address") as string) || undefined,
      date: (formData.get("date") as string) || null,
      notify: formData.get("notify") === "on",
      categoryId:
        formData.get("categoryId") === "none"
          ? null
          : (formData.get("categoryId") as string) || null,
    };

    const res = await fetch(`/api/events/${params.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    setLoading(false);

    if (res.ok) {
      toast.success("日程已更新！");
      router.push("/events");
    } else {
      toast.error("更新失败");
    }
  }

  function toLocalDatetime(dateStr: string | null) {
    if (!dateStr) return "";
    const d = new Date(dateStr);
    return d.toISOString().slice(0, 16);
  }

  if (fetching) {
    return <div className="text-center py-10 text-zinc-500">加载中...</div>;
  }

  if (!event) {
    return (
      <div className="text-center py-10 text-red-500">日程不存在</div>
    );
  }

  return (
    <div className="max-w-2xl">
      <Card>
        <CardHeader>
          <CardTitle>编辑日程</CardTitle>
        </CardHeader>
        <form onSubmit={onSubmit}>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="title">标题</Label>
              <Input
                id="title"
                name="title"
                defaultValue={event.title}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="date">日期和时间</Label>
              <Input
                id="date"
                name="date"
                type="datetime-local"
                defaultValue={toLocalDatetime(event.date)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="address">地点</Label>
              <Input id="address" name="address" defaultValue={event.address || ""} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="description">描述</Label>
              <Textarea
                id="description"
                name="description"
                rows={3}
                defaultValue={event.description || ""}
              />
            </div>
            <div className="space-y-2">
              <Label>分类</Label>
              <Select name="categoryId" defaultValue={event.categoryId || "none"}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">无分类</SelectItem>
                  {categories.map((cat) => (
                    <SelectItem key={cat.id} value={cat.id}>
                      {cat.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="notify"
                name="notify"
                defaultChecked={event.notify}
              />
              <Label htmlFor="notify">开启提醒</Label>
            </div>
          </CardContent>
          <CardFooter className="gap-2">
            <Button type="submit" disabled={loading}>
              {loading ? "保存中..." : "保存修改"}
            </Button>
            <Button type="button" variant="outline" onClick={() => router.back()}>
              取消
            </Button>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}
