'use client';

import { useEffect, useState } from "react";
import { FilterOutlined, SearchOutlined } from "@ant-design/icons";
import { apiClient } from "@/apiClient/apilClient";
import { apiEndpoints } from "@/utils/constants";
import "./catalog-toolbar.css";

const tabs = [
    { key: "all", label: "All" },
    { key: "recommended", label: "✦ Recommended for you" },
    { key: "top", label: "Top Rated" },
    { key: "sale", label: "On Sale" },
    { key: "last", label: "Last Pieces" },
    { key: "under300", label: "Under $300" },
];

const sorts = [
    { key: "featured", label: "Featured" },
    { key: "price-asc", label: "Price: low to high" },
    { key: "price-desc", label: "Price: high to low" },
    { key: "rating", label: "Top rated" },
];

const prices = [
    { label: "Any price", min: null, max: null },
    { label: "Under $300", min: null, max: 300 },
    { label: "$300 – $800", min: 300, max: 800 },
    { label: "$800 – $2,000", min: 800, max: 2000 },
    { label: "$2,000 and up", min: 2000, max: null },
];

const ratings = [
    { label: "Any rating", value: 0 },
    { label: "4★ & up", value: 4 },
    { label: "4.5★ & up", value: 4.5 },
];

const noFilters = { category: "", brand: "", price: 0, rating: 0, inStock: false };

type Props = {
    count: number;
    onChange: (query: { tab: string; params: Record<string, any> }) => void;
};

export default function CatalogToolbar({ count, onChange }: Props) {
    const [tab, setTab] = useState("all");
    const [searchText, setSearchText] = useState("");
    const [search, setSearch] = useState("");
    const [sort, setSort] = useState("featured");
    const [filters, setFilters] = useState(noFilters);
    const [panelOpen, setPanelOpen] = useState(false);
    const [categories, setCategories] = useState<any[]>([]);
    const [brands, setBrands] = useState<any[]>([]);

    useEffect(() => {
        apiClient.get(apiEndpoints.getCategories).then(res => setCategories(res.data));
        apiClient.get(apiEndpoints.getBrands).then(res => setBrands(res.data));
    }, []);

    // Wait until the customer stops typing before searching
    useEffect(() => {
        const timer = setTimeout(() => setSearch(searchText), 400);
        return () => clearTimeout(timer);
    }, [searchText]);

    // Turn the choices into API parameters and tell the page
    useEffect(() => {
        const params: Record<string, any> = { limit: 50 };

        if (tab === "top") { params.sort = "rating"; params.order = "desc"; }
        if (tab === "sale") params.onSale = true;
        if (tab === "last") params.maxStock = 2;
        if (tab === "under300") params.maxPrice = 300;

        if (search) params.search = search;
        if (filters.category) params.category = filters.category;
        if (filters.brand) params.brand = filters.brand;
        if (filters.rating) params.minRating = filters.rating;
        if (filters.inStock) params.inStock = true;

        const price = prices[filters.price];
        if (price.min !== null) params.minPrice = price.min;
        if (price.max !== null) params.maxPrice = price.max;

        if (sort === "price-asc") { params.sort = "price"; params.order = "asc"; }
        if (sort === "price-desc") { params.sort = "price"; params.order = "desc"; }
        if (sort === "rating") { params.sort = "rating"; params.order = "desc"; }

        onChange({ tab, params });
    }, [tab, search, sort, filters]);

    const activeFilters = [filters.category, filters.brand, filters.price, filters.rating, filters.inStock].filter(Boolean).length;
    const isRecommended = tab === "recommended";
    const pill = (active: boolean) => `category-pill ${active ? "active" : ""}`;

    // Picking the same option again clears it
    const pick = (field: "category" | "brand", value: string) =>
        setFilters({ ...filters, [field]: filters[field] === value ? "" : value });

    return (
        <>
            <section className="catalog-header-section">
                <div className="catalog-title-group">
                    <h2>Curated Catalog</h2>
                    <span className="catalog-count">{count} Items Available</span>
                </div>

                {!isRecommended && (
                    <div className="catalog-tools">
                        <div className="catalog-search-box">
                            <SearchOutlined />
                            <input
                                className="catalog-search"
                                type="search"
                                placeholder="Search the collection..."
                                value={searchText}
                                onChange={(e) => setSearchText(e.target.value)}
                            />
                        </div>
                        <select className="catalog-sort" value={sort} onChange={(e) => setSort(e.target.value)}>
                            {sorts.map(s => <option key={s.key} value={s.key}>{s.label}</option>)}
                        </select>
                    </div>
                )}
            </section>

            <div className="catalog-tabs">
                {tabs.map(t => (
                    <button key={t.key} type="button" className={pill(tab === t.key)} onClick={() => setTab(t.key)}>
                        {t.label}
                    </button>
                ))}
                <span className="tabs-spacer" />
                {!isRecommended && (
                    <button type="button" className={`${pill(panelOpen)} filter-toggle`} onClick={() => setPanelOpen(!panelOpen)}>
                        <FilterOutlined /> Filters {activeFilters > 0 && <span className="filter-count">{activeFilters}</span>}
                    </button>
                )}
            </div>

            {panelOpen && !isRecommended && (
                <div className="filter-panel">
                    <div>
                        <div className="filter-group-title">Category</div>
                        <div className="filter-options">
                            {categories.map(c => (
                                <button key={c.slug} type="button" className={pill(filters.category === c.slug)} onClick={() => pick("category", c.slug)}>
                                    {c.name}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div>
                        <div className="filter-group-title">Atelier</div>
                        <div className="filter-options">
                            {brands.map(b => (
                                <button key={b.brand} type="button" className={pill(filters.brand === b.brand)} onClick={() => pick("brand", b.brand)}>
                                    {b.brand}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div>
                        <div className="filter-group-title">Price</div>
                        <div className="filter-options">
                            {prices.map((p, index) => (
                                <button key={p.label} type="button" className={pill(filters.price === index)} onClick={() => setFilters({ ...filters, price: index })}>
                                    {p.label}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div>
                        <div className="filter-group-title">Rating</div>
                        <div className="filter-options">
                            {ratings.map(r => (
                                <button key={r.label} type="button" className={pill(filters.rating === r.value)} onClick={() => setFilters({ ...filters, rating: r.value })}>
                                    {r.label}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div>
                        <div className="filter-group-title">Availability</div>
                        <div className="filter-options">
                            <button type="button" className={pill(filters.inStock)} onClick={() => setFilters({ ...filters, inStock: !filters.inStock })}>
                                In stock only
                            </button>
                        </div>
                    </div>

                    <div className="filter-footer">
                        <span>{count} Items Available</span>
                        <button type="button" className="filter-reset" onClick={() => setFilters(noFilters)}>Reset filters</button>
                    </div>
                </div>
            )}
        </>
    );
}
