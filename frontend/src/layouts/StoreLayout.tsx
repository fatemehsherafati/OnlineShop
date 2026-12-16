import { useEffect, useState } from "react";
import axios from "axios";
import { Link, Outlet, useNavigate } from "react-router-dom";
import { Menu, ShoppingCart, UserRound } from "lucide-react";
import { categories } from "../data/categories";
import { API_BASE } from "../lib/api";

const StoreLayout = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    axios.get<{ is_admin: boolean }>(`${API_BASE}/api/admin-status/`, { withCredentials: true })
      .then((response) => setIsAdmin(response.data.is_admin))
      .catch(() => setIsAdmin(false));
  }, []);

  const goToCategory = (category: string) => {
    setMenuOpen(false);
    navigate(category ? `/products?category=${category}` : "/products");
  };

  return (
    <div dir="rtl" className="min-h-screen bg-stone-50 text-stone-900">
      <header className="sticky top-0 z-30 border-b border-stone-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
          <div className="flex items-center gap-3">
            <button type="button" aria-label="باز کردن منوی دسته‌بندی" aria-expanded={menuOpen} aria-controls="category-sidebar" onClick={() => setMenuOpen((open) => !open)} className="rounded-lg p-2 text-stone-800 hover:bg-stone-100">
              <Menu aria-hidden="true" />
            </button>
            <Link to="/" className="text-2xl font-black tracking-tight text-rose-900">OnlineShop</Link>
          </div>
          <nav aria-label="حساب و سبد خرید" className="flex items-center gap-3 text-stone-700">
            {isAdmin && <Link aria-label="ثبت محصول" title="ثبت محصول" to="/products/new" className="rounded-lg p-2 hover:bg-stone-100">＋</Link>}
            <Link to="/account" aria-label="ورود و ثبت‌نام" title="ورود و ثبت‌نام" className="rounded-lg p-2 hover:bg-stone-100"><UserRound aria-hidden="true" /></Link>
            <Link to="/cart" aria-label="سبد خرید" title="سبد خرید" className="rounded-lg p-2 hover:bg-stone-100"><ShoppingCart aria-hidden="true" /></Link>
          </nav>
        </div>
      </header>

      {menuOpen && <>
        <button type="button" aria-label="بستن منوی دسته‌بندی" onClick={() => setMenuOpen(false)} className="fixed inset-0 z-40 cursor-default bg-black/30" />
        <aside id="category-sidebar" className="fixed inset-y-0 right-0 z-50 w-72 max-w-[85vw] border-l border-stone-200 bg-white p-5 shadow-xl">
          <div className="mb-6 flex items-center justify-between">
            <h2 className="text-lg font-bold">دسته‌بندی محصولات</h2>
            <button type="button" onClick={() => setMenuOpen(false)} aria-label="بستن" className="rounded-md px-2 py-1 text-xl hover:bg-stone-100">×</button>
          </div>
          <nav aria-label="فیلتر دسته‌بندی" className="space-y-1">
            <button type="button" onClick={() => goToCategory("")} className="block w-full rounded-lg px-3 py-3 text-right hover:bg-stone-100">همهٔ محصولات</button>
            {categories.map((item) => <button key={item.value} type="button" onClick={() => goToCategory(item.value)} className="block w-full rounded-lg px-3 py-3 text-right hover:bg-stone-100">{item.label}</button>)}
          </nav>
        </aside>
      </>}

      <Outlet />
      <footer className="mt-12 border-t border-stone-200 bg-white py-6 text-center text-sm text-stone-500">OnlineShop — انتخابی برای سلیقهٔ شما</footer>
    </div>
  );
};

export default StoreLayout;
