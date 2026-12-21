"use client";

import { useEffect, useMemo, useState } from "react";
import {
  ChevronDown,
  Edit3,
  Loader2,
  Plus,
  Search,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { AdminShell } from "@/components/AdminShell";
import { getSupabaseBrowser } from "@/lib/supabase";
import { Product } from "@/types/database";
import { formatBDT, slugify } from "@/lib/utils";

interface ProductFormState {
  id?: string;
  name: string;
  slug: string;
  category: string;
  price: number;
  compare_price: string;
  stock: number;
  short_description: string;
  description: string;
  imagesText: string;
  variantsText: string;
  is_featured: boolean;
  is_active: boolean;
}

const EMPTY_FORM: ProductFormState = {
  name: "",
  slug: "",
  category: "Gadgets",
  price: 990,
  compare_price: "",
  stock: 50,
  short_description: "",
  description: "",
  imagesText: "",
  variantsText: "",
  is_featured: true,
  is_active: true,
};

export default function AdminProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [visibleCount, setVisibleCount] = useState(30);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState<ProductFormState>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadProducts = async () => {
    setLoading(true);
    const supabase = getSupabaseBrowser();
    const { data } = await supabase
      .from("products")
      .select("*")
      .order("created_at", { ascending: false });
    setProducts((data || []) as Product[]);
    setLoading(false);
  };

  useEffect(() => {
    loadProducts();
  }, []);

  const openCreate = () => {
    setForm(EMPTY_FORM);
    setError(null);
    setModalOpen(true);
  };

  const openEdit = (p: Product) => {
    setForm({
      id: p.id,
      name: p.name,
      slug: p.slug,
      category: p.category,
      price: p.price,
      compare_price: p.compare_price ? String(p.compare_price) : "",
      stock: p.stock,
      short_description: p.short_description || "",
      description: p.description || "",
      imagesText: (p.images || []).join("\n"),
      variantsText: (p.variants || []).join(", "),
      is_featured: p.is_featured,
      is_active: p.is_active,
    });
    setError(null);
    setModalOpen(true);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError(null);
    try {
      const supabase = getSupabaseBrowser();
      const ext = file.name.split(".").pop() || "jpg";
      const fileName = `products/${Date.now()}-${Math.random()
        .toString(36)
        .slice(2, 7)}.${ext}`;
      const { error: uploadErr } = await supabase.storage
        .from("media")
        .upload(fileName, file);
      if (uploadErr) throw uploadErr;
      const { data } = supabase.storage.from("media").getPublicUrl(fileName);
      setForm((prev) => ({
        ...prev,
        imagesText: prev.imagesText
          ? `${prev.imagesText}\n${data.publicUrl}`
          : data.publicUrl,
      }));
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? `Upload failed: ${err.message}`
          : "ছবি আপলোড করা যায়নি"
      );
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);

    const payload = {
      name: form.name.trim(),
      slug: (form.slug.trim() || slugify(form.name)) || `product-${Date.now()}`,
      category: form.category.trim() || "General",
      price: Number(form.price) || 0,
      compare_price: form.compare_price ? Number(form.compare_price) : null,
      stock: Number(form.stock) || 0,
      short_description: form.short_description.trim(),
      description: form.description.trim(),
      images: form.imagesText
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean),
      variants: form.variantsText
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      is_featured: form.is_featured,
      is_active: form.is_active,
      updated_at: new Date().toISOString(),
    };

    try {
      const supabase = getSupabaseBrowser();
      if (form.id) {
        const { error: updErr } = await supabase
          .from("products")
          .update(payload)
          .eq("id", form.id);
        if (updErr) throw updErr;
      } else {
        const { error: insErr } = await supabase
          .from("products")
          .insert(payload);
        if (insErr) throw insErr;
      }
      setModalOpen(false);
      fetch("/api/revalidate", { method: "POST" }).catch(() => {});
      await loadProducts();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "সেভ করতে সমস্যা হয়েছে।");
    } finally {
      setSaving(false);
    }
  };

  const deleteProduct = async (id: string) => {
    if (!confirm("এই প্রোডাক্টটি কি ডিলিট করতে চাও?")) return;
    const supabase = getSupabaseBrowser();
    await supabase.from("products").delete().eq("id", id);
    fetch("/api/revalidate", { method: "POST" }).catch(() => {});
    setProducts((prev) => prev.filter((p) => p.id !== id));
  };

  const categories = useMemo(() => {
    const set = new Set<string>(["All"]);
    products.forEach((p) => {
      if (p.category) set.add(p.category);
    });
    return Array.from(set);
  }, [products]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products.filter((p) => {
      const matchCat =
        categoryFilter === "All" || p.category === categoryFilter;
      const matchQ =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.slug.toLowerCase().includes(q);
      return matchCat && matchQ;
    });
  }, [products, categoryFilter, searchQuery]);

  const visibleProducts = filteredProducts.slice(0, visibleCount);

  return (
    <AdminShell
      title="প্রোডাক্ট ম্যানেজমেন্ট"
      subtitle="নতুন প্রোডাক্ট যোগ, ছবি আপলোড, দাম ও স্টক আপডেট করো"
      action={
        <button
          onClick={openCreate}
          className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-extrabold text-white shadow-xs hover:bg-emerald-700 sm:text-sm"
        >
          <Plus className="h-4 w-4" />
          <span>নতুন প্রোডাক্ট</span>
        </button>
      }
    >
      {loading ? (
        <div className="rounded-2xl bg-white p-10 text-center text-sm text-slate-500">
          লোড হচ্ছে...
        </div>
      ) : products.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <p className="font-bold text-slate-700">কোনো প্রোডাক্ট নেই</p>
          <button
            onClick={openCreate}
            className="mt-4 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white"
          >
            প্রথম প্রোডাক্ট যোগ করুন
          </button>
        </div>
      ) : (
        <>
          <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap gap-2">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => {
                    setCategoryFilter(cat);
                    setVisibleCount(30);
                  }}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                    categoryFilter === cat
                      ? "bg-slate-900 text-white"
                      : "bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-100"
                  }`}
                >
                  {cat === "All" ? `সব (${products.length})` : cat}
                </button>
              ))}
            </div>

            <div className="relative w-full shrink-0 sm:w-72">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setVisibleCount(30);
                }}
                placeholder="প্রোডাক্ট খুঁজুন..."
                className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm outline-none focus:border-emerald-500"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {visibleProducts.map((p) => (
              <div
                key={p.id}
                className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs"
              >
                <div className="relative h-44 bg-slate-100">
                  {p.images?.[0] ? (
                    <img
                      src={p.images[0]}
                      alt={p.name}
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                  ) : null}
                  <span
                    className={`absolute left-3 top-3 rounded-full px-2.5 py-0.5 text-[11px] font-extrabold ${
                      p.is_active
                        ? "bg-emerald-600 text-white"
                        : "bg-slate-600 text-white"
                    }`}
                  >
                    {p.is_active ? "Active" : "Hidden"}
                  </span>
                </div>
                <div className="flex flex-1 flex-col p-4">
                  <p className="text-xs font-bold text-slate-400">
                    {p.category}
                  </p>
                  <h3 className="mt-0.5 font-extrabold text-slate-900 line-clamp-1">
                    {p.name}
                  </h3>
                  <div className="mt-2 flex items-baseline gap-2">
                    <span className="text-lg font-extrabold text-emerald-700">
                      {formatBDT(p.price)}
                    </span>
                    {p.compare_price ? (
                      <span className="text-xs text-slate-400 line-through">
                        {formatBDT(p.compare_price)}
                      </span>
                    ) : null}
                    <span className="ml-auto text-xs font-semibold text-slate-500">
                      স্টক: {p.stock}
                    </span>
                  </div>

                  <div className="mt-4 flex gap-2 border-t border-slate-100 pt-3">
                    <button
                      onClick={() => openEdit(p)}
                      className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-slate-100 py-2 text-xs font-bold text-slate-800 hover:bg-slate-200"
                    >
                      <Edit3 className="h-3.5 w-3.5" /> এডিট
                    </button>
                    <button
                      onClick={() => deleteProduct(p.id)}
                      className="rounded-xl bg-rose-50 px-3 py-2 text-rose-600 hover:bg-rose-100"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {visibleCount < filteredProducts.length ? (
            <div className="mt-8 text-center">
              <button
                type="button"
                onClick={() => setVisibleCount((c) => c + 30)}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-6 py-2.5 text-sm font-bold text-slate-800 hover:bg-slate-50"
              >
                <span>
                  আরও দেখুন ({visibleProducts.length} / {filteredProducts.length}
                  )
                </span>
                <ChevronDown className="h-4 w-4" />
              </button>
            </div>
          ) : null}
        </>
      )}

      {/* Create / Edit Modal */}
      {modalOpen ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <h2 className="text-lg font-extrabold text-slate-900">
                {form.id ? "প্রোডাক্ট এডিট করুন" : "নতুন প্রোডাক্ট যোগ করুন"}
              </h2>
              <button
                onClick={() => setModalOpen(false)}
                className="rounded-full p-1.5 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="mt-5 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700">
                    প্রোডাক্টের নাম *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        name: e.target.value,
                        slug: prev.id ? prev.slug : slugify(e.target.value),
                      }))
                    }
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700">
                    URL Slug *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.slug}
                    onChange={(e) =>
                      setForm({ ...form, slug: slugify(e.target.value) })
                    }
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 font-mono text-sm outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-4">
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700">
                    ক্যাটাগরি *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.category}
                    onChange={(e) =>
                      setForm({ ...form, category: e.target.value })
                    }
                    placeholder="Gadgets / Fashion"
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700">
                    বিক্রয় মূল্য (৳) *
                  </label>
                  <input
                    type="number"
                    required
                    value={form.price}
                    onChange={(e) =>
                      setForm({ ...form, price: Number(e.target.value) })
                    }
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700">
                    পূর্বের দাম (৳)
                  </label>
                  <input
                    type="number"
                    value={form.compare_price}
                    onChange={(e) =>
                      setForm({ ...form, compare_price: e.target.value })
                    }
                    placeholder="Optional"
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700">
                    স্টক
                  </label>
                  <input
                    type="number"
                    value={form.stock}
                    onChange={(e) =>
                      setForm({ ...form, stock: Number(e.target.value) })
                    }
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              <div>
                <div className="mb-1 flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-700">
                    ছবির লিংক (প্রতি লাইনে ১টি URL) অথবা আপলোড করুন
                  </label>
                  <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700 hover:bg-emerald-100">
                    {uploading ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Upload className="h-3.5 w-3.5" />
                    )}
                    <span>ছবি আপলোড</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      className="hidden"
                    />
                  </label>
                </div>
                <textarea
                  rows={3}
                  value={form.imagesText}
                  onChange={(e) =>
                    setForm({ ...form, imagesText: e.target.value })
                  }
                  placeholder="https://..."
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 font-mono text-xs outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">
                  ভ্যারিয়েন্ট / সাইজ (কমা দিয়ে আলাদা করুন, যেমন: M, L, XL)
                </label>
                <input
                  type="text"
                  value={form.variantsText}
                  onChange={(e) =>
                    setForm({ ...form, variantsText: e.target.value })
                  }
                  placeholder="Black, Silver, Gold"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">
                  সংক্ষিপ্ত বিবরণ
                </label>
                <input
                  type="text"
                  value={form.short_description}
                  onChange={(e) =>
                    setForm({ ...form, short_description: e.target.value })
                  }
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">
                  বিস্তারিত বিবরণ
                </label>
                <textarea
                  rows={4}
                  value={form.description}
                  onChange={(e) =>
                    setForm({ ...form, description: e.target.value })
                  }
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500"
                />
              </div>

              <div className="flex flex-wrap gap-5 pt-1 text-sm font-semibold text-slate-700">
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={form.is_active}
                    onChange={(e) =>
                      setForm({ ...form, is_active: e.target.checked })
                    }
                    className="h-4 w-4 accent-emerald-600"
                  />
                  <span>স্টোরে পাবলিশ রাখুন</span>
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={form.is_featured}
                    onChange={(e) =>
                      setForm({ ...form, is_featured: e.target.checked })
                    }
                    className="h-4 w-4 accent-emerald-600"
                  />
                  <span>Featured প্রোডাক্ট</span>
                </label>
              </div>

              {error ? (
                <div className="rounded-xl bg-rose-50 p-3 text-xs font-semibold text-rose-700">
                  {error}
                </div>
              ) : null}

              <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-bold text-slate-600"
                >
                  বাতিল
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-6 py-2.5 text-sm font-extrabold text-white hover:bg-emerald-700 disabled:opacity-60"
                >
                  {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                  <span>সেভ করুন</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </AdminShell>
  );
}
