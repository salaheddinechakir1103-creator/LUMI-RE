import React, { useState, useMemo, useEffect } from 'react';
import { useStore } from '../context/StoreContext';
import { ProductCard } from '../components/shop/ProductCard';
import { Search, ArrowUpDown, X, Heart } from 'lucide-react';

export const ShopPage: React.FC = () => {
  const {
    products,
    wishlist,
    activeCollectionCategory,
    shopSearchQuery,
    setShopSearchQuery,
    shopOnlyWishlist,
    setShopOnlyWishlist,
  } = useStore();

  const [searchQuery, setSearchQuery] = useState(shopSearchQuery);
  const [selectedCategory, setSelectedCategory] = useState<string>(activeCollectionCategory || 'all');
  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc' | 'rating' | 'newest'>('featured');
  const [maxPrice, setMaxPrice] = useState<number>(10000);
  const [onlyInStock, setOnlyInStock] = useState<boolean>(false);
  const [onlyWishlist, setOnlyWishlist] = useState<boolean>(shopOnlyWishlist);
  const [gridCols, setGridCols] = useState<3 | 4>(4);

  useEffect(() => {
    setSelectedCategory(activeCollectionCategory || 'all');
  }, [activeCollectionCategory]);

  useEffect(() => {
    setSearchQuery(shopSearchQuery);
  }, [shopSearchQuery]);

  useEffect(() => {
    setOnlyWishlist(shopOnlyWishlist);
  }, [shopOnlyWishlist]);

  const categories: { id: string; label: string }[] = [
    { id: 'all', label: 'Tous les Bijoux' },
    { id: 'colliers', label: 'Colliers & Torques' },
    { id: 'boucles', label: "Boucles & Bijoux d'Oreille" },
    { id: 'bracelets', label: 'Manchettes & Bracelets' },
    { id: 'bagues', label: 'Bagues Sculptées' },
    { id: 'parures', label: "Parures d'Apparat" },
  ];

  const filteredProducts = useMemo(() => {
    return products
      .filter((product) => {
        if (searchQuery.trim()) {
          const query = searchQuery.toLowerCase();
          const matchesName = product.name.toLowerCase().includes(query);
          const matchesSub = product.subtitle.toLowerCase().includes(query);
          const matchesDesc = product.description.toLowerCase().includes(query);
          const matchesTags = product.tags.some(t => t.toLowerCase().includes(query));
          if (!matchesName && !matchesSub && !matchesDesc && !matchesTags) return false;
        }

        if (selectedCategory !== 'all' && product.category !== selectedCategory) {
          return false;
        }

        if (product.priceMAD > maxPrice) {
          return false;
        }

        if (onlyInStock && !product.inStock) {
          return false;
        }

        if (onlyWishlist && !wishlist.includes(product.id)) {
          return false;
        }

        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'price-asc') return a.priceMAD - b.priceMAD;
        if (sortBy === 'price-desc') return b.priceMAD - a.priceMAD;
        if (sortBy === 'rating') return b.rating - a.rating;
        if (sortBy === 'newest') return (b.isNew ? 1 : 0) - (a.isNew ? 1 : 0);
        return (b.isFeatured ? 1 : 0) - (a.isFeatured ? 1 : 0);
      });
  }, [products, searchQuery, selectedCategory, sortBy, maxPrice, onlyInStock, onlyWishlist, wishlist]);

  const resetFilters = () => {
    setSearchQuery('');
    setShopSearchQuery('');
    setSelectedCategory('all');
    setSortBy('featured');
    setMaxPrice(10000);
    setOnlyInStock(false);
    setOnlyWishlist(false);
    setShopOnlyWishlist(false);
  };

  return (
    <div className="w-full bg-[#0D0D11] min-h-screen py-8 sm:py-12 px-4 sm:px-6">
      <div className="max-w-7xl mx-auto">
        {/* Header Breadcrumb & Title */}
        <div className="mb-8 sm:mb-10 border-b border-white/10 pb-6 sm:pb-8">
          <div className="text-[10px] sm:text-[11px] uppercase tracking-[0.2em] sm:tracking-[0.3em] font-mono text-[#D4AF37] mb-2">
            Maison Lumière · Catalogue Haute Joaillerie
          </div>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <h1 className="text-2xl sm:text-3xl md:text-5xl font-editorial text-white">
                Bijoux &amp; Sculptures d&apos;Or
              </h1>
              <p className="text-xs text-zinc-400 mt-1.5 sm:mt-2 font-mono">
                {filteredProducts.length} créations façonnées à la main selon nos standards d&apos;orfèvrerie
              </p>
            </div>

            <div className="w-full md:w-80 relative">
              <input
                type="text"
                placeholder="Rechercher un bijou, cauri, or..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-white/5 border border-white/10 px-4 py-2 text-xs text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#D4AF37]"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-2.5 text-zinc-400 hover:text-white"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Filter Controls Bar */}
        <div className="mb-8 space-y-4">
          <div className="flex items-center gap-1 overflow-x-auto pb-2 border-b border-white/5">
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-4 py-2 text-xs font-mono tracking-wider uppercase whitespace-nowrap transition-colors cursor-pointer ${
                  selectedCategory === cat.id
                    ? 'bg-[#D4AF37] text-black font-semibold'
                    : 'text-zinc-400 hover:text-white bg-white/5 hover:bg-white/10'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center justify-between gap-3 sm:gap-4 p-3 sm:p-4 bg-[#121218] border border-white/10 text-xs font-mono">
            <div className="flex items-center gap-2 w-full sm:w-auto">
              <ArrowUpDown className="w-3.5 h-3.5 text-[#D4AF37] shrink-0" />
              <span className="text-zinc-400 uppercase shrink-0">Trier :</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="flex-1 sm:flex-initial min-w-0 bg-black/40 text-white border border-white/10 px-3 py-1.5 focus:outline-none focus:border-[#D4AF37] cursor-pointer"
              >
                <option value="featured">Sélection Signature</option>
                <option value="price-asc">Prix : Croissant</option>
                <option value="price-desc">Prix : Décroissant</option>
                <option value="rating">Mieux Notés</option>
                <option value="newest">Nouveautés</option>
              </select>
            </div>

            <div className="flex items-center gap-4 flex-wrap">
              <label className="flex items-center gap-2 text-zinc-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={onlyInStock}
                  onChange={(e) => setOnlyInStock(e.target.checked)}
                  className="accent-[#D4AF37]"
                />
                <span>En stock uniquement</span>
              </label>

              <label className="flex items-center gap-2 text-zinc-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={onlyWishlist}
                  onChange={(e) => setOnlyWishlist(e.target.checked)}
                  className="accent-[#D4AF37]"
                />
                <span className="flex items-center gap-1">
                  <Heart className="w-3 h-3 text-[#D4AF37] fill-current" />
                  <span>Favoris ({wishlist.length})</span>
                </span>
              </label>

              {(searchQuery || selectedCategory !== 'all' || onlyInStock || onlyWishlist || maxPrice < 10000) && (
                <button
                  onClick={resetFilters}
                  className="text-amber-400 hover:text-amber-300 underline cursor-pointer"
                >
                  Réinitialiser
                </button>
              )}
            </div>

            <div className="hidden lg:flex items-center gap-1">
              <button
                onClick={() => setGridCols(3)}
                className={`px-2 py-1 transition-colors cursor-pointer ${
                  gridCols === 3 ? 'bg-[#D4AF37] text-black font-bold' : 'text-zinc-400 hover:text-white'
                }`}
                title="3 Colonnes"
              >
                3
              </button>
              <button
                onClick={() => setGridCols(4)}
                className={`px-2 py-1 transition-colors cursor-pointer ${
                  gridCols === 4 ? 'bg-[#D4AF37] text-black font-bold' : 'text-zinc-400 hover:text-white'
                }`}
                title="4 Colonnes"
              >
                4
              </button>
            </div>
          </div>
        </div>

        {/* Products Grid */}
        {filteredProducts.length === 0 ? (
          <div className="text-center py-24 bg-[#121218] border border-white/10 p-8">
            <Search className="w-10 h-10 text-zinc-600 mx-auto mb-3" />
            <h3 className="text-xl font-editorial text-white mb-2">
              Aucun bijou ne correspond à vos critères
            </h3>
            <p className="text-xs text-zinc-400 mb-6">
              Veuillez ajuster vos filtres ou réinitialiser votre recherche.
            </p>
            <button
              onClick={resetFilters}
              className="px-6 py-2.5 bg-[#D4AF37] text-black text-xs font-semibold uppercase tracking-wider hover:bg-[#AA820A] transition-colors cursor-pointer"
            >
              Afficher Tout le Catalogue
            </button>
          </div>
        ) : (
          <div
            className={`grid grid-cols-2 ${
              gridCols === 3 ? 'lg:grid-cols-3' : 'lg:grid-cols-4'
            } gap-3 sm:gap-6`}
          >
            {filteredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
