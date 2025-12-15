import React, { useEffect, useState, useMemo } from "react";
import styles from "./HomePage.module.css";
import ProductList from "../../components/Product/ProductList/ProductList";
import FilterSidebar from "../../components/FilterSidebar/FilterSidebar";
import Loader from "../../components/UI/Loader/Loader";
import { useDispatch, useSelector } from "react-redux";
import { fetchProducts } from "../../redux/reducers/productsReducer";

function HomePage() {
  const [query, setQuery] = useState("");
  const [priceRange, setPriceRange] = useState(75000);
  const [categories, setCategories] = useState({
    mensFashion: false,
    electronics: false,
    jewelery: false,
    womensClothing: false,
  });

  const dispatch = useDispatch();
  const { items: products, loading } = useSelector((state) => state.products);

  // Fetch products on app mount
  useEffect(() => {
    dispatch(fetchProducts());
  }, [dispatch]);

  // Filter products based on search + price + categories
  const filteredProducts = useMemo(() => {
    if (!products?.length) return [];

    const hasAnyCategory =
      categories.mensFashion ||
      categories.electronics ||
      categories.jewelery ||
      categories.womensClothing;

    return products
      .filter((p) => p.price <= priceRange)
      .filter((p) => {
        const q = query.trim().toLowerCase();
        if (!q) return true;
        return p.title.toLowerCase().includes(q);
      })
      .filter((p) => {
        if (!hasAnyCategory) return true;

        if (categories.mensFashion && p.category === "men's clothing")
          return true;
        if (categories.womensClothing && p.category === "women's clothing")
          return true;
        if (categories.electronics && p.category === "electronics") return true;
        if (categories.jewelery && p.category === "jewelery") return true;

        return false;
      });
  }, [products, priceRange, query, categories]);

  if (loading) return <Loader />;

  return (
    <div className={styles.homePageContainer}>
      <FilterSidebar
        setPriceRange={setPriceRange}
        setCategories={setCategories}
        priceRange={priceRange}
      />
      <form className={styles.form}>
        <input
          type="search"
          placeholder="Search By Name"
          className={styles.searchInput}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </form>

      {filteredProducts.length ? (
        // adjust ProductList to accept `products` prop OR use Redux inside it
        <ProductList products={filteredProducts} />
      ) : null}
    </div>
  );
}

export default HomePage;
