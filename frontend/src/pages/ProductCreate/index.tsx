import { useState, type FormEvent } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";
import { API_BASE } from "../../lib/api";

const ProductCreatePage = () => {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [category, setCategory] = useState("ring");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [images, setImages] = useState<File[]>([]);
  const [stock, setStock] = useState("1");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setSaving(true);

    const data = new FormData();
    data.append("name", name.trim());
    data.append("category", category);
    data.append("description", description.trim());
    data.append("price", price);
    data.append("stock", stock);
    images.forEach((image) => data.append("images", image));

    try {
      const response = await axios.post(`${API_BASE}/api/products/`, data, {
        withCredentials: true,
        withXSRFToken: true,
      });
      navigate(`/products/${response.data.id}`);
    } catch {
      setError("ثبت محصول انجام نشد. اطلاعات واردشده را بررسی کنید.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <main dir="rtl" className="min-h-screen bg-stone-50 px-4 py-8 text-stone-900">
      <div className="mx-auto max-w-2xl">
        <Link to="/" className="text-sm font-semibold text-rose-900 hover:underline">بازگشت به فروشگاه</Link>
        <form onSubmit={handleSubmit} className="mt-6 space-y-5 rounded-2xl border border-stone-200 bg-white p-6 shadow-sm sm:p-8">
          <div>
            <p className="text-sm font-semibold text-rose-800">مدیریت فروشگاه</p>
            <h1 className="mt-1 text-2xl font-bold">ثبت محصول جدید</h1>
          </div>

          <label className="block space-y-2 text-sm font-medium">
            <span>نام محصول</span>
            <input required maxLength={100} value={name} onChange={(event) => setName(event.target.value)} className="w-full rounded-lg border border-stone-300 px-3 py-2.5" />
          </label>

          <label className="block space-y-2 text-sm font-medium">
            <span>دسته‌بندی</span>
            <select value={category} onChange={(event) => setCategory(event.target.value)} className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2.5">
              <option value="ring">انگشتر</option>
              <option value="earring">گوشواره</option>
              <option value="necklace">گردنبند</option>
              <option value="bracelet">دستبند</option>
              <option value="other">سایر</option>
            </select>
          </label>

          <label className="block space-y-2 text-sm font-medium">
            <span>توضیحات</span>
            <textarea required rows={5} value={description} onChange={(event) => setDescription(event.target.value)} className="w-full rounded-lg border border-stone-300 px-3 py-2.5" />
          </label>

          <label className="block space-y-2 text-sm font-medium">
            <span>قیمت (تومان)</span>
            <input required type="number" min="0.01" step="0.01" value={price} onChange={(event) => setPrice(event.target.value)} className="w-full rounded-lg border border-stone-300 px-3 py-2.5" />
          </label>

          <label className="block space-y-2 text-sm font-medium">
            <span>تعداد موجودی</span>
            <input required type="number" min="0" step="1" value={stock} onChange={(event) => setStock(event.target.value)} className="w-full rounded-lg border border-stone-300 px-3 py-2.5" />
          </label>

          <label className="block space-y-2 text-sm font-medium">
            <span>تصاویر محصول (حداقل یک تصویر)</span>
            <input required multiple type="file" accept="image/*" onChange={(event) => setImages(Array.from(event.target.files ?? []))} className="w-full rounded-lg border border-stone-300 px-3 py-2.5 file:ml-3" />
            {images.length > 0 && <span className="block text-xs text-stone-500">{images.length} تصویر انتخاب شده</span>}
          </label>

          {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
          <button disabled={saving} type="submit" className="w-full rounded-lg bg-rose-900 px-4 py-3 font-semibold text-white transition hover:bg-rose-800 disabled:cursor-not-allowed disabled:opacity-60">
            {saving ? "در حال ثبت..." : "ثبت محصول"}
          </button>
        </form>
      </div>
    </main>
  );
};

export default ProductCreatePage;
