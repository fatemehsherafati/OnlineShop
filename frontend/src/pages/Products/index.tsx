import { useEffect, useState } from "react";
import axios from "axios";
import { Link, useSearchParams } from "react-router-dom";
import { categories } from "../../data/categories";
import { API_BASE } from "../../lib/api";

interface Product {
  id: number;
  name: string;
  category: string;
  description: string;
  price: string;
  image: string | null;
  images: { id: number; image: string }[];
  stock: number;
  created_at: string;
}

const ProductsPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const category = searchParams.get("category") ?? "";
  const [search, setSearch] = useState("");
  const [ordering, setOrdering] = useState("-created_at");
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    setLoading(true);
    setError("");
    axios.get<Product[]>(`${API_BASE}/api/products/`, {
      params: { search, category, ordering },
    })
      .then((response) => setProducts(response.data))
      .catch(() => setError("دریافت محصولات با خطا مواجه شد. اتصال سرور را بررسی کنید."))
      .finally(() => setLoading(false));
  }, [search, category, ordering]);

  const selectedCategory = categories.find((item) => item.value === category);

  return (
    <main className="mx-auto min-h-[70vh] max-w-6xl px-4 py-10">
      <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm font-semibold text-rose-800">{selectedCategory ? "دسته‌بندی انتخاب‌شده" : "مجموعهٔ فروشگاه"}</p>
          <h1 className="mt-1 text-2xl font-bold">{selectedCategory?.label ?? "همهٔ محصولات"}</h1>
        </div>
        <span className="text-sm text-stone-500">{products.length} محصول</span>
      </div>
      <div className="mb-7 flex flex-col gap-3 sm:flex-row">
        <input type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="جست‌وجوی نام محصول..." aria-label="جست‌وجوی نام محصول" className="w-full rounded-lg border border-stone-300 bg-white px-4 py-3 sm:flex-1" />
        <label className="flex items-center gap-2 text-sm text-stone-700">
          <span className="shrink-0">نمایش بر اساس</span>
          <select value={ordering} onChange={(event) => setOrdering(event.target.value)} aria-label="نمایش بر اساس" className="w-full rounded-lg border border-stone-300 bg-white px-4 py-3 sm:min-w-48">
            <option value="-created_at">جدیدترین</option><option value="price">ارزان‌ترین</option><option value="-price">گران‌ترین</option>
          </select>
        </label>
        {category && <button type="button" onClick={() => setSearchParams({})} className="rounded-lg border border-stone-300 px-4 py-3 text-sm hover:bg-white">نمایش همهٔ محصولات</button>}
      </div>
      {loading && <p role="status">در حال دریافت محصولات...</p>}
      {error && <p role="alert" className="text-red-700">{error}</p>}
      {!loading && !error && products.length === 0 && <p>محصولی در این دسته پیدا نشد.</p>}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {products.map((product) => <Link key={product.id} to={`/products/${product.id}`} className="block overflow-hidden rounded-xl border border-stone-200 bg-white p-4 text-stone-900 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
          <div className="mb-4 flex aspect-[4/3] w-full items-center justify-center overflow-hidden rounded-lg bg-stone-100">
            {(product.images?.[0]?.image || product.image) ? <img src={`${API_BASE}${product.images?.[0]?.image ?? product.image}`} alt={product.name} className="h-full w-full object-cover" /> : <span className="text-sm text-stone-400">بدون تصویر</span>}
          </div>
          <h2 className="text-xl font-semibold">{product.name}</h2>
          {product.stock > 0
            ? <p className="mt-2 font-medium">قیمت: {Number(product.price).toLocaleString("fa-IR", { maximumFractionDigits: 0 })} تومان</p>
            : <p className="mt-2 font-semibold text-red-700">ناموجود</p>}
        </Link>)}
      </div>
    </main>
  );
};

export default ProductsPage;
