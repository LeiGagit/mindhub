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

interface NoteData {
  id: string;
  title: string;
  content: string;
  categoryId: string | null;
}

export default function EditNotePage() {
  const router = useRouter();
  const params = useParams();
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [categories, setCategories] = useState<Category[]>([]);
  const [note, setNote] = useState<NoteData | null>(null);

  useEffect(() => {
    Promise.all([
      fetch(`/api/notes/${params.id}`).then((r) => r.json()),
      fetch("/api/categories").then((r) => r.json()),
    ])
      .then(([noteData, cats]) => {
        setNote(noteData);
        setCategories(cats);
      })
      .catch(() => toast.error("加载笔记失败"))
      .finally(() => setFetching(false));
  }, [params.id]);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);

    const formData = new FormData(e.currentTarget);
    const body = {
      title: formData.get("title") as string,
      content: formData.get("content") as string,
      categoryId:
        formData.get("categoryId") === "none"
          ? null
          : (formData.get("categoryId") as string) || null,
    };

    const res = await fetch(`/api/notes/${params.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    setLoading(false);

    if (res.ok) {
      toast.success("笔记已更新！");
      router.push("/notes");
    } else {
      toast.error("更新失败");
    }
  }

  if (fetching) {
    return <div className="text-center py-10 text-zinc-500">加载中...</div>;
  }

  if (!note) {
    return <div className="text-center py-10 text-red-500">笔记不存在</div>;
  }

  return (
    <div className="max-w-2xl">
      <Card>
        <CardHeader>
          <CardTitle>编辑笔记</CardTitle>
        </CardHeader>
        <form onSubmit={onSubmit}>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="title">标题</Label>
              <Input
                id="title"
                name="title"
                defaultValue={note.title}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="content">内容</Label>
              <Textarea
                id="content"
                name="content"
                rows={10}
                defaultValue={note.content}
                required
              />
            </div>
            <div className="space-y-2">
              <Label>分类</Label>
              <Select name="categoryId" defaultValue={note.categoryId || "none"}>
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
            <Button type="button" variant="outline" onClick={() => router.back()}>
              取消
            </Button>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}
