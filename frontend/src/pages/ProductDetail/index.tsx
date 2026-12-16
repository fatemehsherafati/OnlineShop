import { useEffect, useState } from "react";
import axios from "axios";
import { Link, useParams } from "react-router-dom";
import { API_BASE } from "../../lib/api";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface Product {
  id: number;
  name: string;
  category: string;
  description: string;
  price: string;
  image: string | null;
  stock: number;
  images: { id: number; image: string }[];
  created_at: string;
}

const categoryNames: Record<string, string> = {
  ring: "انگشتر",
  earring: "گوشواره",
  necklace: "گردنبند",
  bracelet: "دستبند",
  other: "سایر",
};

const ProductDetailPage = () => {
  const { id } = useParams<{ id: string }>();
  const [product, setProduct] = useState<Product | null>(null);
  const [similarProducts, setSimilarProducts] = useState<Product[]>([]);
  const [error, setError] = useState("");
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [zoomed, setZoomed] = useState(false);
  const [imageIndex, setImageIndex] = useState(0);

  useEffect(() => {
    if (!id) return;

    let cancelled = false;
    setProduct(null);
    setSimilarProducts([]);
    setError("");

    axios.get<Product>(`${API_BASE}/api/products/${id}/`)
      .then(async (response) => {
        if (cancelled) return;
        const currentProduct = response.data;
        setProduct(currentProduct);
        setSelectedImage(currentProduct.images?.[0]?.image ?? currentProduct.image);
        setImageIndex(0);
        const similarResponse = await axios.get<Product[]>(`${API_BASE}/api/products/`, {
          params: { category: currentProduct.category },
        });
        if (!cancelled) {
          setSimilarProducts(similarResponse.data.filter((item) => item.id !== currentProduct.id).slice(0, 5));
        }
      })
      .catch(() => {
        if (!cancelled) setError("محصول پیدا نشد یا دریافت آن با خطا مواجه شد.");
      });

    return () => { cancelled = true; };
  }, [id]);

  const gallery = product ? [
    ...product.images.map((item) => item.image),
    ...(product.image && !product.images.some((item) => item.image === product.image) ? [product.image] : []),
  ] : [];

  const showImage = (index: number) => {
    if (gallery.length === 0) return;
    const nextIndex = (index + gallery.length) % gallery.length;
    setImageIndex(nextIndex);
    setSelectedImage(gallery[nextIndex]);
  };

  return (
    <main dir="rtl" className="min-h-screen bg-stone-50 px-4 py-8 text-stone-900">
      <div className="mx-auto max-w-5xl">
        <Link to="/" className="text-sm font-semibold text-rose-900 hover:underline">بازگشت به فروشگاه</Link>
        {error && <p role="alert" className="mt-8 text-red-700">{error}</p>}
        {!product && !error && <p role="status" className="mt-8">در حال دریافت اطلاعات محصول...</p>}
        {product && (
          <article className="mt-6 grid overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm md:grid-cols-2">
            {selectedImage ? (
              <div className="p-4">
                <div className="relative flex aspect-4/3 w-full items-center justify-center overflow-hidden rounded-xl bg-stone-100">
                  <button type="button" onClick={() => setZoomed(true)} aria-label="بزرگ‌نمایی تصویر" className="h-full w-full cursor-zoom-in">
                    <img src={`${API_BASE}${selectedImage}`} alt={product.name} className="h-full w-full object-contain" />
                  </button>
                  {gallery.length > 1 && <>
                    <button type="button" onClick={() => showImage(imageIndex - 1)} aria-label="تصویر قبلی" className="absolute left-3 top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/95 text-stone-900 shadow-md"><ChevronLeft aria-hidden="true" /></button>
                    <button type="button" onClick={() => showImage(imageIndex + 1)} aria-label="تصویر بعدی" className="absolute right-3 top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/95 text-stone-900 shadow-md"><ChevronRight aria-hidden="true" /></button>
                    <span className="absolute bottom-2 left-2 rounded-full bg-black/60 px-3 py-1 text-xs text-white">{imageIndex + 1} از {gallery.length}</span>
                  </>}
                </div>
                {gallery.length > 1 && <div className="mt-3 flex gap-2 overflow-x-auto">
                  {gallery.map((image, index) => <button key={image} type="button" onClick={() => showImage(index)} aria-label={`نمایش تصویر ${index + 1}`} className={`shrink-0 rounded-lg border-2 p-0.5 ${index === imageIndex ? "border-rose-800" : "border-transparent"}`}><img src={`${API_BASE}${image}`} alt="" className="h-14 w-14 rounded-md object-cover" /></button>)}
                </div>}
              </div>
            ) : (
              <div className="flex min-h-72 items-center justify-center bg-stone-100 text-stone-400">تصویری برای این محصول ثبت نشده است</div>
            )}
            <div className="p-6 sm:p-10">
              <p className="text-sm font-semibold text-rose-800">{categoryNames[product.category] ?? "محصول"}</p>
              <h1 className="mt-3 text-3xl font-bold">{product.name}</h1>
              <p className="mt-6 leading-8 text-stone-600">{product.description}</p>
              <button type="button" disabled={product.stock <= 0} className="mt-8 w-full rounded-lg bg-rose-900 px-4 py-3 font-semibold text-white disabled:cursor-not-allowed disabled:bg-stone-400">
                {product.stock > 0 ? "افزودن به سبد خرید" : "ناموجود"}
              </button>
            </div>
          </article>
        )}
        {zoomed && selectedImage && <div role="dialog" aria-modal="true" aria-label="نمای بزرگ تصویر محصول" onClick={() => setZoomed(false)} className="fixed inset-0 z-50 flex cursor-zoom-out items-center justify-center bg-black/90 p-4">
          <button type="button" aria-label="بستن بزرگ‌نمایی" className="absolute left-5 top-4 text-4xl text-white">×</button>
          <img src={`${API_BASE}${selectedImage}`} alt={product?.name ?? "تصویر محصول"} onClick={(event) => event.stopPropagation()} className="max-h-[90vh] max-w-[95vw] object-contain" />
        </div>}
        {product && similarProducts.length > 0 && (
          <section className="mt-12" aria-label="محصولات مشابه">
            <h2 className="mb-5 text-2xl font-bold">محصولات مشابه</h2>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {similarProducts.map((similar) => (
                <Link key={similar.id} to={`/products/${similar.id}`} className="block overflow-hidden rounded-xl border border-stone-200 bg-white p-4 text-stone-900 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
                  <div className="mb-4 flex aspect-4/3 w-full items-center justify-center overflow-hidden rounded-lg bg-stone-100">
                    {(similar.images?.[0]?.image || similar.image) ? <img src={`${API_BASE}${similar.images?.[0]?.image ?? similar.image}`} alt={similar.name} className="h-full w-full object-cover" /> : <span className="text-sm text-stone-500">بدون تصویر</span>}
                  </div>
                  <h3 className="text-lg font-semibold">{similar.name}</h3>
                  {similar.stock > 0
                    ? <p className="mt-2 font-medium">قیمت: {Number(similar.price).toLocaleString("fa-IR", { maximumFractionDigits: 0 })} تومان</p>
                    : <p className="mt-2 font-semibold text-red-700">ناموجود</p>}
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </main>
  );
};

export default ProductDetailPage;
