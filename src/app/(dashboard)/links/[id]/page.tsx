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

interface LinkData {
  id: string;
  title: string;
  url: string;
  description: string | null;
  categoryId: string | null;
}

export default function EditLinkPage() {
  const router = useRouter();
  const params = useParams();
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [categories, setCategories] = useState<Category[]>([]);
  const [link, setLink] = useState<LinkData | null>(null);

  useEffect(() => {
    Promise.all([
      fetch(`/api/links/${params.id}`).then((r) => r.json()),
      fetch("/api/categories").then((r) => r.json()),
    ])
      .then(([linkData, cats]) => {
        setLink(linkData);
        setCategories(cats);
      })
      .catch(() => toast.error("加载链接失败"))
      .finally(() => setFetching(false));
  }, [params.id]);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);

    const formData = new FormData(e.currentTarget);
    const body = {
      title: formData.get("title") as string,
      url: formData.get("url") as string,
      description: (formData.get("description") as string) || undefined,
      categoryId:
        formData.get("categoryId") === "none"
          ? null
          : (formData.get("categoryId") as string) || null,
    };

    const res = await fetch(`/api/links/${params.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    setLoading(false);

    if (res.ok) {
      toast.success("链接已更新！");
      router.push("/links");
    } else {
      const data = await res.json();
      toast.error(data.error || "更新失败");
    }
  }

  if (fetching) {
    return <div className="text-center py-10 text-zinc-500">加载中...</div>;
  }

  if (!link) {
    return <div className="text-center py-10 text-red-500">链接不存在</div>;
  }

  return (
    <div className="max-w-2xl">
      <Card>
        <CardHeader>
          <CardTitle>编辑链接</CardTitle>
        </CardHeader>
        <form onSubmit={onSubmit}>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="title">标题</Label>
              <Input id="title" name="title" defaultValue={link.title} required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="url">网址</Label>
              <Input
                id="url"
                name="url"
                type="url"
                defaultValue={link.url}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="description">描述</Label>
              <Textarea
                id="description"
                name="description"
                rows={3}
                defaultValue={link.description || ""}
              />
            </div>
            <div className="space-y-2">
              <Label>分类</Label>
              <Select name="categoryId" defaultValue={link.categoryId || "none"}>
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
          </CardContent>
          <CardFooter className="gap-2">
            <Button type="submit" disabled={loading}>
              {loading ? "保存中..." : "保存修改"}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => router.back()}
            >
              取消
            </Button>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}
