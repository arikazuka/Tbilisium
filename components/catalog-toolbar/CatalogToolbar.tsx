'use client';

import { useEffect, useState } from "react";
import { FilterOutlined, SearchOutlined } from "@ant-design/icons";
import { useLanguage } from "@/components/i18n/LanguageProvider";
import { apiClient } from "@/apiClient/apilClient";
import { apiEndpoints } from "@/utils/constants";
import "./catalog-toolbar.css";

const tabs = [
    { key: "all", label: "catalog.tabs.all" },
    { key: "recommended", label: "catalog.tabs.recommended" },
    { key: "top", label: "catalog.tabs.top" },
    { key: "sale", label: "catalog.tabs.sale" },
    { key: "last", label: "catalog.tabs.last" },
    { key: "under300", label: "catalog.tabs.under300" },
];

const sorts = [
    { key: "featured", label: "catalog.sorts.featured" },
    { key: "price-asc", label: "catalog.sorts.priceAsc" },
    { key: "price-desc", label: "catalog.sorts.priceDesc" },
    { key: "rating", label: "catalog.sorts.rating" },
];

const prices = [
    { label: "catalog.prices.any", min: null, max: null },
    { label: "catalog.prices.under", min: null, max: 300 },
    { label: "catalog.prices.range", min: 300, max: 800 },
    { label: "catalog.prices.range", min: 800, max: 2000 },
    { label: "catalog.prices.from", min: 2000, max: null },
];

const ratings = [
    { label: "catalog.ratings.any", value: 0 },
    { label: "catalog.ratings.r4", value: 4 },
    { label: "catalog.ratings.r45", value: 4.5 },
];

const noFilters = { category: "", brand: "", price: 0, rating: 0, inStock: false };

type Props = {
    count: number;
    onChange: (query: { tab: string; params: Record<string, any> }) => void;
};

export default function CatalogToolbar({ count, onChange }: Props) {
    const { t, tc, fp } = useLanguage();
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
                    <h2>{t("catalog.title")}</h2>
                    <span className="catalog-count">{t("catalog.count", { count })}</span>
                </div>

                {!isRecommended && (
                    <div className="catalog-tools">
                        <div className="catalog-search-box">
                            <SearchOutlined />
                            <input
                                className="catalog-search"
                                type="search"
                                placeholder={t("catalog.searchPlaceholder")}
                                value={searchText}
                                onChange={(e) => setSearchText(e.target.value)}
                            />
                        </div>
                        <select className="catalog-sort" value={sort} onChange={(e) => setSort(e.target.value)}>
                            {sorts.map(s => <option key={s.key} value={s.key}>{t(s.label)}</option>)}
                        </select>
                    </div>
                )}
            </section>

            <div className="catalog-tabs">
                {tabs.map(item => (
                    <button key={item.key} type="button" className={pill(tab === item.key)} onClick={() => setTab(item.key)}>
                        {t(item.label, { amount: fp(300) })}
                    </button>
                ))}
                <span className="tabs-spacer" />
                {!isRecommended && (
                    <button type="button" className={`${pill(panelOpen)} filter-toggle`} onClick={() => setPanelOpen(!panelOpen)}>
                        <FilterOutlined /> {t("catalog.filters")} {activeFilters > 0 && <span className="filter-count">{activeFilters}</span>}
                    </button>
                )}
            </div>

            {panelOpen && !isRecommended && (
                <div className="filter-panel">
                    <div>
                        <div className="filter-group-title">{t("catalog.groups.category")}</div>
                        <div className="filter-options">
                            {categories.map(c => (
                                <button key={c.slug} type="button" className={pill(filters.category === c.slug)} onClick={() => pick("category", c.slug)}>
                                    {tc(c)}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div>
                        <div className="filter-group-title">{t("catalog.groups.atelier")}</div>
                        <div className="filter-options">
                            {brands.map(b => (
                                <button key={b.brand} type="button" className={pill(filters.brand === b.brand)} onClick={() => pick("brand", b.brand)}>
                                    {b.brand}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div>
                        <div className="filter-group-title">{t("catalog.groups.price")}</div>
                        <div className="filter-options">
                            {prices.map((p, index) => (
                                <button key={p.label} type="button" className={pill(filters.price === index)} onClick={() => setFilters({ ...filters, price: index })}>
                                    {t(p.label, { min: fp(p.min), max: fp(p.max) })}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div>
                        <div className="filter-group-title">{t("catalog.groups.rating")}</div>
                        <div className="filter-options">
                            {ratings.map(r => (
                                <button key={r.label} type="button" className={pill(filters.rating === r.value)} onClick={() => setFilters({ ...filters, rating: r.value })}>
                                    {t(r.label)}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div>
                        <div className="filter-group-title">{t("catalog.groups.availability")}</div>
                        <div className="filter-options">
                            <button type="button" className={pill(filters.inStock)} onClick={() => setFilters({ ...filters, inStock: !filters.inStock })}>
                                {t("catalog.inStockOnly")}
                            </button>
                        </div>
                    </div>

                    <div className="filter-footer">
                        <span>{t("catalog.count", { count })}</span>
                        <button type="button" className="filter-reset" onClick={() => setFilters(noFilters)}>{t("catalog.reset")}</button>
                    </div>
                </div>
            )}
        </>
    );
}
