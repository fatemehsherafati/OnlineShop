import { Link } from "react-router-dom";
import { categories } from "../../data/categories";

const HomePage = () => (
  <main>
    <section className="bg-rose-950 text-white">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:py-16">
        <p className="mb-3 text-sm font-semibold text-rose-200">زیبایی در جزئیات است</p>
        <h1 className="max-w-2xl text-3xl font-bold leading-relaxed sm:text-5xl">زیورآلاتی برای لحظه‌های خاص شما</h1>
        <p className="mt-4 max-w-xl leading-8 text-rose-100">دسته‌بندی دلخواهتان را انتخاب کنید و مجموعهٔ محصولات را ببینید.</p>
        <Link to="/products" className="mt-6 inline-flex rounded-lg bg-white px-5 py-3 font-semibold text-rose-950 transition hover:bg-rose-100">همهٔ محصولات</Link>
      </div>
    </section>

    <section className="mx-auto max-w-6xl px-4 py-10 sm:py-14">
      <div className="mb-6 text-center">
        <p className="text-sm font-semibold text-rose-800">مجموعهٔ ما</p>
        <h2 className="mt-1 text-2xl font-bold sm:text-3xl">دسته‌بندی محصولات</h2>
      </div>
      <div className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-5">
        {categories.map((item) => <Link key={item.value} to={`/products?category=${item.value}`} className="group relative aspect-square overflow-hidden rounded-3xl bg-rose-100 shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
          <img src={item.image} alt={item.label} onError={(event) => { event.currentTarget.style.display = "none"; }} className="absolute inset-0 h-full w-full object-cover transition duration-300 group-hover:scale-105" />
          <div className="absolute inset-0 bg-linear-to-t from-rose-950/75 via-transparent to-transparent" />
          <span className="absolute inset-x-3 bottom-3 rounded-full border-4 border-white bg-rose-200 px-2 py-2 text-center text-sm font-bold text-slate-950 sm:inset-x-5 sm:bottom-4 sm:text-base">{item.label}</span>
        </Link>)}
      </div>
      
    </section>
  </main>
);

export default HomePage;
