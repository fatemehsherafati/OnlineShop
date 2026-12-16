import { createRoot } from "react-dom/client";
import "./index.css";
import HomePage from "./pages/Home/index.tsx";
import ProductsPage from "./pages/Products/index.tsx";
import ProductDetailPage from "./pages/ProductDetail/index.tsx";
import ProductCreatePage from "./pages/ProductCreate/index.tsx";
import StoreLayout from "./layouts/StoreLayout";
import AccountPage from "./pages/Account/BackendPage";
import { Link } from "react-router-dom";
import { BrowserRouter, Routes, Route } from "react-router-dom";
createRoot(document.getElementById("root")!).render(
  <BrowserRouter>
    <Routes>
        <Route element={<StoreLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/products" element={<ProductsPage />} />
          <Route path="/products/new" element={<ProductCreatePage />} />
          <Route path="/products/:id" element={<ProductDetailPage />} />
          <Route path="/account" element={<AccountPage />} />
          <Route path="/cart" element={<main dir="rtl" className="mx-auto min-h-[70vh] max-w-3xl px-4 py-10"><h1 className="text-2xl font-bold">سبد خرید</h1><p className="mt-3 text-stone-600">سبد خرید در بخش بعدی پروژه تکمیل می‌شود.</p><Link to="/products" className="mt-5 inline-block text-rose-900 underline">دیدن محصولات</Link></main>} />
        </Route>
    </Routes>
  </BrowserRouter>
);
