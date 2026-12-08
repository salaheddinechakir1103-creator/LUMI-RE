import React, { useState, useEffect, useRef } from 'react';
import { Product, ProductCategory, Order, OrderStatus } from '../../types';
import { JEWELRY_IMAGES } from '../../data/products';
import { X, CheckCircle2, Clock, MapPin, Phone, Mail, MessageSquare, Printer, Upload, ImagePlus, Link2 } from 'lucide-react';

interface ProductEditorModalProps {
  isOpen: boolean;
  editingProduct: Product | null;
  onClose: () => void;
  onSaveNew: (product: Product) => void;
  onSaveEdit: (product: Product) => void;
}

const CATEGORY_LABELS: Record<ProductCategory, string> = {
  colliers: 'Colliers & Torques',
  boucles: "Boucles & Bijoux d'Oreille",
  bracelets: 'Manchettes & Bracelets',
  bagues: 'Bagues Sculptées',
  parures: "Parures d'Apparat",
};

const CATEGORY_DEFAULT_IMAGES: Record<ProductCategory, string> = {
  colliers: JEWELRY_IMAGES.torqueSovereign,
  boucles: JEWELRY_IMAGES.earringCurve,
  bracelets: JEWELRY_IMAGES.cuffOcean,
  bagues: JEWELRY_IMAGES.earringTigereye,
  parures: JEWELRY_IMAGES.torqueInfinity,
};

const readAndOptimizeImageFile = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Impossible de lire ce fichier image.'));
    reader.onload = () => {
      const rawDataUrl = reader.result as string;
      const img = new Image();
      img.onerror = () => resolve(rawDataUrl);
      img.onload = () => {
        const maxDim = 960;
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          const ratio = Math.min(maxDim / width, maxDim / height);
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(rawDataUrl);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.84));
      };
      img.src = rawDataUrl;
    };
    reader.readAsDataURL(file);
  });
};

export const ProductEditorModal: React.FC<ProductEditorModalProps> = ({
  isOpen,
  editingProduct,
  onClose,
  onSaveNew,
  onSaveEdit,
}) => {
  const [name, setName] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [category, setCategory] = useState<ProductCategory>('colliers');
  const [priceMAD, setPriceMAD] = useState<number>(1450);
  const [originalPriceMAD, setOriginalPriceMAD] = useState<string>('');
  const [stockCount, setStockCount] = useState<number>(15);
  const [origin, setOrigin] = useState('Marrakech & Dakar');
  const [description, setDescription] = useState('');
  const [isFeatured, setIsFeatured] = useState(false);
  const [isNew, setIsNew] = useState(true);
  const [images, setImages] = useState<string[]>([]);
  const [imageUrlInput, setImageUrlInput] = useState('');
  const [imageError, setImageError] = useState<string | null>(null);
  const [isProcessingImages, setIsProcessingImages] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setImageError(null);
    setImageUrlInput('');
    if (editingProduct) {
      setName(editingProduct.name);
      setSubtitle(editingProduct.subtitle);
      setCategory(editingProduct.category);
      setPriceMAD(editingProduct.priceMAD);
      setOriginalPriceMAD(editingProduct.originalPriceMAD ? String(editingProduct.originalPriceMAD) : '');
      setStockCount(editingProduct.stockCount);
      setOrigin(editingProduct.details.origin || 'Marrakech & Paris');
      setDescription(editingProduct.description);
      setIsFeatured(Boolean(editingProduct.isFeatured));
      setIsNew(Boolean(editingProduct.isNew));
      const initialImgs =
        editingProduct.galleryImages && editingProduct.galleryImages.length > 0
          ? editingProduct.galleryImages
          : editingProduct.image
          ? [editingProduct.image]
          : [];
      setImages(initialImgs);
    } else {
      setName('');
      setSubtitle('');
      setCategory('colliers');
      setPriceMAD(1450);
      setOriginalPriceMAD('');
      setStockCount(15);
      setOrigin('Marrakech & Dakar');
      setDescription('');
      setIsFeatured(false);
      setIsNew(true);
      setImages([]);
    }
  }, [editingProduct, isOpen]);

  if (!isOpen) return null;

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileList = e.target.files;
    if (!fileList || fileList.length === 0) return;

    setImageError(null);
    setIsProcessingImages(true);
    try {
      const files = Array.from(fileList);
      const validFiles = files.filter((f) => f.type.startsWith('image/'));
      if (validFiles.length === 0) {
        setImageError('Veuillez sélectionner uniquement des fichiers image (JPG, PNG, WEBP).');
        return;
      }
      const encoded = await Promise.all(validFiles.map(readAndOptimizeImageFile));
      setImages((prev) => [...prev, ...encoded]);
    } catch {
      setImageError("Erreur lors du chargement d'une image.");
    } finally {
      setIsProcessingImages(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleAddImageUrl = () => {
    const trimmed = imageUrlInput.trim();
    if (!trimmed) return;
    if (!trimmed.startsWith('http://') && !trimmed.startsWith('https://') && !trimmed.startsWith('/') && !trimmed.startsWith('data:image/')) {
      setImageError("Veuillez saisir une URL d'image valide (https://... ou /assets/...).");
      return;
    }
    setImageError(null);
    setImages((prev) => (prev.includes(trimmed) ? prev : [...prev, trimmed]));
    setImageUrlInput('');
  };

  const handleSetPrimaryImage = (idx: number) => {
    if (idx === 0) return;
    setImages((prev) => {
      const next = [...prev];
      const [chosen] = next.splice(idx, 1);
      return [chosen, ...next];
    });
  };

  const handleRemoveImage = (idx: number) => {
    setImages((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const parsedOriginal = originalPriceMAD.trim() ? Number(originalPriceMAD) : undefined;
    const safeStock = Math.max(0, Number(stockCount));
    const safePrice = Math.max(0, Number(priceMAD));
    const defaultImg = CATEGORY_DEFAULT_IMAGES[category];
    const finalImages = images.length > 0 ? images : [defaultImg];

    if (editingProduct) {
      onSaveEdit({
        ...editingProduct,
        name: name.trim(),
        subtitle: subtitle.trim() || 'Création d’Atelier',
        category,
        categoryLabel: CATEGORY_LABELS[category],
        priceMAD: safePrice,
        originalPriceMAD: parsedOriginal,
        stockCount: safeStock,
        inStock: safeStock > 0,
        image: finalImages[0],
        galleryImages: finalImages,
        description: description.trim() || editingProduct.description,
        isFeatured,
        isNew,
        details: {
          ...editingProduct.details,
          origin: origin.trim() || 'Marrakech & Paris',
        },
      });
    } else {
      const newProduct: Product = {
        id: `lum-custom-${Date.now()}`,
        slug: name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
        name: name.trim(),
        subtitle: subtitle.trim() || 'Création d’Atelier',
        category,
        categoryLabel: CATEGORY_LABELS[category],
        priceMAD: safePrice,
        originalPriceMAD: parsedOriginal,
        rating: 5.0,
        reviewsCount: 1,
        image: finalImages[0],
        galleryImages: finalImages,
        description: description.trim() || 'Création façonnée sur mesure dans nos ateliers.',
        details: {
          origin: origin.trim() || 'Marrakech & Paris',
        },
        variants: [
          { id: 'v-std', name: 'Édition Standard', type: 'volume', value: 'Standard', priceModifierMAD: 0 },
        ],
        inStock: safeStock > 0,
        stockCount: safeStock,
        isFeatured,
        isNew,
        tags: ['Atelier', isNew ? 'Nouveauté' : 'Signature'],
      };
      onSaveNew(newProduct);
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start sm:items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-xs overflow-y-auto">
      <div className="relative w-full max-w-xl bg-[#121218] border border-white/15 p-4 sm:p-6 space-y-5 shadow-2xl my-4 sm:my-8">
        <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-3">
          <div>
            <span className="text-[10px] font-mono uppercase tracking-widest text-[#D4AF37] block">
              {editingProduct ? `Réf. ${editingProduct.id.toUpperCase()}` : 'Catalogue Maison'}
            </span>
            <h3 className="text-2xl font-editorial text-white">
              {editingProduct ? 'Modifier la Création' : 'Nouvelle Pièce au Catalogue'}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-zinc-400 hover:text-white cursor-pointer"
            aria-label="Fermer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 text-xs font-mono">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-zinc-400 block mb-1">Nom de la Création *</label>
              <input
                type="text"
                required
                placeholder="ex: Torque Souveraine"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-black/50 border border-white/15 px-3 py-2 text-white focus:outline-none focus:border-[#D4AF37]"
              />
            </div>

            <div>
              <label className="text-zinc-400 block mb-1">Sous-titre / Alliage</label>
              <input
                type="text"
                placeholder="ex: Laiton Doré 24k & Cauri"
                value={subtitle}
                onChange={(e) => setSubtitle(e.target.value)}
                className="w-full bg-black/50 border border-white/15 px-3 py-2 text-white focus:outline-none focus:border-[#D4AF37]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="text-zinc-400 block mb-1">Catégorie *</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as ProductCategory)}
                className="w-full bg-black/50 border border-white/15 px-3 py-2 text-white focus:outline-none focus:border-[#D4AF37] cursor-pointer"
              >
                <option value="colliers">Colliers & Torques</option>
                <option value="boucles">Boucles d'Oreille</option>
                <option value="bracelets">Manchettes & Bracelets</option>
                <option value="bagues">Bagues Sculptées</option>
                <option value="parures">Parures d'Apparat</option>
              </select>
            </div>

            <div>
              <label className="text-zinc-400 block mb-1">Prix (MAD) *</label>
              <input
                type="number"
                min={0}
                required
                value={priceMAD}
                onChange={(e) => setPriceMAD(Number(e.target.value))}
                className="w-full bg-black/50 border border-white/15 px-3 py-2 text-white tabular-nums focus:outline-none focus:border-[#D4AF37]"
              />
            </div>

            <div>
              <label className="text-zinc-400 block mb-1">Ancien Prix (Optionnel)</label>
              <input
                type="number"
                min={0}
                placeholder="ex: 2800"
                value={originalPriceMAD}
                onChange={(e) => setOriginalPriceMAD(e.target.value)}
                className="w-full bg-black/50 border border-white/15 px-3 py-2 text-white tabular-nums focus:outline-none focus:border-[#D4AF37]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-zinc-400 block mb-1">Stock Disponible *</label>
              <input
                type="number"
                min={0}
                required
                value={stockCount}
                onChange={(e) => setStockCount(Number(e.target.value))}
                className="w-full bg-black/50 border border-white/15 px-3 py-2 text-white tabular-nums focus:outline-none focus:border-[#D4AF37]"
              />
            </div>

            <div>
              <label className="text-zinc-400 block mb-1">Origine / Atelier</label>
              <input
                type="text"
                value={origin}
                onChange={(e) => setOrigin(e.target.value)}
                className="w-full bg-black/50 border border-white/15 px-3 py-2 text-white focus:outline-none focus:border-[#D4AF37]"
              />
            </div>
          </div>

          <div>
            <label className="text-zinc-400 block mb-1">Description Éditoriale</label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Décrivez les alliages, le martelage, les pierres fines ou les cauris..."
              className="w-full bg-black/50 border border-white/15 px-3 py-2 text-white font-sans focus:outline-none focus:border-[#D4AF37]"
            />
          </div>

          {/* Images Upload & URL Input */}
          <div className="space-y-2.5 p-3.5 bg-black/40 border border-white/10">
            <div className="flex items-center justify-between gap-2">
              <label className="text-zinc-300 flex items-center gap-1.5 font-semibold">
                <ImagePlus className="w-3.5 h-3.5 text-[#D4AF37]" />
                <span>Images de la Pièce ({images.length})</span>
              </label>
              <span className="text-[10px] text-zinc-500">
                {images.length > 0 ? 'Cliquez pour définir en principale' : 'Image catégorie par défaut si vide'}
              </span>
            </div>

            <div className="flex flex-col sm:flex-row gap-2">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                multiple
                onChange={handleFileChange}
                className="hidden"
                id="admin-product-image-upload"
              />
              <label
                htmlFor="admin-product-image-upload"
                className="flex items-center justify-center gap-2 px-3.5 py-2 bg-[#D4AF37]/15 hover:bg-[#D4AF37]/25 border border-[#D4AF37]/40 text-[#D4AF37] cursor-pointer transition-colors shrink-0"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>{isProcessingImages ? 'Chargement...' : 'Importer photo(s)'}</span>
              </label>

              <div className="flex flex-1 min-w-0 gap-1.5">
                <div className="relative flex-1 min-w-0">
                  <Link2 className="w-3.5 h-3.5 text-zinc-500 absolute left-2.5 top-2.5" />
                  <input
                    type="text"
                    placeholder="Ou coller une URL d'image..."
                    value={imageUrlInput}
                    onChange={(e) => setImageUrlInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddImageUrl();
                      }
                    }}
                    className="w-full bg-black/60 border border-white/15 pl-8 pr-2.5 py-2 text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#D4AF37]"
                  />
                </div>
                <button
                  type="button"
                  onClick={handleAddImageUrl}
                  className="px-3 py-2 bg-white/10 hover:bg-white/20 text-white border border-white/15 cursor-pointer shrink-0"
                >
                  Ajouter
                </button>
              </div>
            </div>

            {imageError && (
              <p className="text-[11px] text-red-400">{imageError}</p>
            )}

            {images.length > 0 && (
              <div className="flex items-center gap-2.5 overflow-x-auto pt-1 pb-1">
                {images.map((imgSrc, idx) => (
                  <div
                    key={idx}
                    className={`relative w-16 h-20 shrink-0 border overflow-hidden group ${
                      idx === 0 ? 'border-[#D4AF37] ring-1 ring-[#D4AF37]' : 'border-white/15'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => handleSetPrimaryImage(idx)}
                      className="w-full h-full block cursor-pointer"
                      title={idx === 0 ? 'Image principale' : 'Définir comme image principale'}
                    >
                      <img src={imgSrc} alt={`Aperçu ${idx + 1}`} className="w-full h-full object-cover" />
                    </button>
                    {idx === 0 && (
                      <span className="absolute bottom-0 inset-x-0 bg-[#D4AF37] text-black text-[9px] font-bold uppercase text-center py-0.5">
                        Principale
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => handleRemoveImage(idx)}
                      className="absolute top-0.5 right-0.5 w-5 h-5 bg-black/80 hover:bg-red-600 text-white flex items-center justify-center cursor-pointer"
                      aria-label="Retirer cette image"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-4 sm:gap-6 pt-1">
            <label className="flex items-center gap-2 text-zinc-300 cursor-pointer">
              <input
                type="checkbox"
                checked={isFeatured}
                onChange={(e) => setIsFeatured(e.target.checked)}
                className="accent-[#D4AF37]"
              />
              <span>Mettre en avant (Accueil)</span>
            </label>
            <label className="flex items-center gap-2 text-zinc-300 cursor-pointer">
              <input
                type="checkbox"
                checked={isNew}
                onChange={(e) => setIsNew(e.target.checked)}
                className="accent-[#D4AF37]"
              />
              <span>Badge Nouveauté</span>
            </label>
          </div>

          <div className="flex flex-col-reverse sm:flex-row justify-end gap-2.5 sm:gap-3 pt-4 border-t border-white/10">
            <button
              type="button"
              onClick={onClose}
              className="w-full sm:w-auto px-4 py-2.5 sm:py-2 bg-white/10 hover:bg-white/15 text-white cursor-pointer"
            >
              Annuler
            </button>
            <button
              type="submit"
              className="w-full sm:w-auto px-6 py-2.5 sm:py-2 bg-[#D4AF37] hover:bg-[#AA820A] text-black font-semibold uppercase tracking-wider cursor-pointer"
            >
              {editingProduct ? 'Enregistrer les Modifications' : 'Créer la Référence'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

interface OrderInspectorModalProps {
  order: Order | null;
  onClose: () => void;
  onUpdateStatus: (orderId: string, status: OrderStatus) => void;
}

export const OrderInspectorModal: React.FC<OrderInspectorModalProps> = ({
  order,
  onClose,
  onUpdateStatus,
}) => {
  if (!order) return null;

  const waMessage = encodeURIComponent(
    `Bonjour ${order.customer.fullName},\nConciergerie Maison Lumière concernant votre commande ${order.trackingNumber} (${order.totalMAD.toLocaleString('fr-FR')} MAD) à destination de ${order.customer.city}.`
  );

  const cleanPhone = order.customer.phone.replace(/[^0-9]/g, '');

  return (
    <div className="fixed inset-0 z-50 flex items-start sm:items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-xs overflow-y-auto">
      <div className="relative w-full max-w-2xl bg-[#121218] border border-white/15 p-4 sm:p-6 md:p-8 space-y-5 sm:space-y-6 shadow-2xl my-4 sm:my-8">
        {/* Header */}
        <div className="flex items-start justify-between gap-2 border-b border-white/10 pb-4">
          <div className="min-w-0">
            <span className="text-[10px] font-mono uppercase tracking-widest text-[#D4AF37]">
              Dossier Commande · Cash on Delivery
            </span>
            <h3 className="text-xl sm:text-2xl font-editorial text-white mt-0.5 flex flex-wrap items-center gap-2 sm:gap-3">
              <span className="font-mono">{order.trackingNumber}</span>
              <span className="text-zinc-500 hidden sm:inline">·</span>
              <span className="truncate">{order.customer.fullName}</span>
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-zinc-400 hover:text-white cursor-pointer shrink-0"
            aria-label="Fermer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Status Selector + Quick Contact */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 p-3.5 sm:p-4 bg-black/40 border border-white/10">
          <div className="flex items-center gap-2 sm:gap-3">
            <span className="text-xs font-mono text-zinc-400 shrink-0">Statut :</span>
            <select
              value={order.status}
              onChange={(e) => onUpdateStatus(order.id, e.target.value as OrderStatus)}
              className="flex-1 sm:flex-initial min-w-0 bg-zinc-900 border border-[#D4AF37]/40 text-xs font-mono text-[#D4AF37] px-3 py-1.5 focus:outline-none cursor-pointer"
            >
              <option value="validee">Validée (En attente)</option>
              <option value="atelier">En Atelier (Préparation)</option>
              <option value="expediee">Expédiée (Coursier)</option>
              <option value="en_livraison">En Cours de Livraison</option>
              <option value="livree">Livrée &amp; Réglée</option>
              <option value="annulee">Annulée</option>
            </select>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <a
              href={`https://wa.me/${cleanPhone || '212600000000'}?text=${waMessage}`}
              target="_blank"
              rel="noreferrer"
              className="flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-3 py-2 sm:py-1.5 bg-emerald-950/50 hover:bg-emerald-900/60 text-emerald-200 border border-emerald-500/30 text-[11px] font-mono uppercase"
            >
              <MessageSquare className="w-3.5 h-3.5" />
              <span>WhatsApp Client</span>
            </a>
            <button
              onClick={() => window.print()}
              className="flex items-center justify-center gap-1.5 px-3 py-2 sm:py-1.5 bg-white/5 hover:bg-white/10 text-zinc-200 border border-white/10 text-[11px] font-mono uppercase cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Bon</span>
            </button>
          </div>
        </div>

        {/* Client & Delivery Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-mono">
          <div className="p-4 bg-white/[0.02] border border-white/10 space-y-1.5">
            <span className="text-[10px] uppercase tracking-widest text-zinc-500 block">Client</span>
            <div className="text-white font-sans text-sm font-medium">{order.customer.fullName}</div>
            <div className="text-zinc-400 flex items-center gap-1.5">
              <Phone className="w-3 h-3 text-[#D4AF37]" />
              <span>{order.customer.phone}</span>
            </div>
            <div className="text-zinc-400 flex items-center gap-1.5">
              <Mail className="w-3 h-3 text-[#D4AF37]" />
              <span className="truncate">{order.customer.email}</span>
            </div>
          </div>

          <div className="p-4 bg-white/[0.02] border border-white/10 space-y-1.5">
            <span className="text-[10px] uppercase tracking-widest text-zinc-500 block">Destination</span>
            <div className="text-white font-sans text-sm font-medium flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-[#D4AF37]" />
              <span>{order.customer.city}</span>
            </div>
            <div className="text-zinc-400 font-sans leading-relaxed">{order.customer.address}</div>
            {order.customer.notes && (
              <div className="text-amber-200/80 text-[11px] pt-1">Note : {order.customer.notes}</div>
            )}
          </div>
        </div>

        {/* Items */}
        <div className="space-y-2">
          <span className="text-[10px] font-mono uppercase tracking-widest text-zinc-400 block">
            Pièces Commandées ({order.items.length})
          </span>
          <div className="divide-y divide-white/5 border border-white/10 bg-black/30">
            {order.items.map((item, idx) => {
              const unit = item.product.priceMAD + (item.selectedVariant.priceModifierMAD || 0);
              return (
                <div key={idx} className="flex items-center justify-between p-3 text-xs font-mono">
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={item.product.image}
                      alt={item.product.name}
                      className="w-10 h-12 object-cover border border-white/10 shrink-0"
                    />
                    <div className="min-w-0">
                      <div className="text-white font-serif text-sm truncate">{item.product.name}</div>
                      <div className="text-zinc-400 text-[11px]">
                        {item.selectedVariant.name} · Qté : {item.quantity}
                      </div>
                    </div>
                  </div>
                  <div className="text-[#D4AF37] font-semibold tabular-nums shrink-0 ml-3">
                    {(unit * item.quantity).toLocaleString('fr-FR')} MAD
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Financial Summary */}
        <div className="p-4 bg-black/50 border border-white/10 space-y-1.5 text-xs font-mono">
          <div className="flex justify-between text-zinc-400">
            <span>Sous-total</span>
            <span className="text-white tabular-nums">{order.subtotalMAD.toLocaleString('fr-FR')} MAD</span>
          </div>
          {order.discountMAD > 0 && (
            <div className="flex justify-between text-[#D4AF37]">
              <span>Remise ({order.discountCode || 'Privilège'})</span>
              <span className="tabular-nums">-{order.discountMAD.toLocaleString('fr-FR')} MAD</span>
            </div>
          )}
          <div className="flex justify-between text-zinc-400">
            <span>Frais de livraison</span>
            <span className="text-white tabular-nums">
              {order.shippingFeeMAD === 0 ? 'Offert' : `${order.shippingFeeMAD.toLocaleString('fr-FR')} MAD`}
            </span>
          </div>
          <div className="flex justify-between text-sm font-bold text-white pt-2 border-t border-white/10">
            <span>Total à encaisser (COD)</span>
            <span className="text-[#D4AF37] tabular-nums">{order.totalMAD.toLocaleString('fr-FR')} MAD</span>
          </div>
        </div>

        {/* Timeline */}
        <div className="space-y-2">
          <span className="text-[10px] font-mono uppercase tracking-widest text-zinc-400 block">
            Étapes d'Acheminement
          </span>
          <div className="grid grid-cols-1 sm:grid-cols-5 gap-2">
            {order.timeline.map((step, i) => (
              <div
                key={i}
                className={`p-2.5 border text-[11px] font-mono ${
                  step.completed
                    ? 'bg-[#D4AF37]/10 border-[#D4AF37]/40 text-white'
                    : 'bg-white/[0.02] border-white/10 text-zinc-500'
                }`}
              >
                <div className="flex items-center gap-1.5 mb-1">
                  {step.completed ? (
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#D4AF37] shrink-0" />
                  ) : (
                    <Clock className="w-3.5 h-3.5 text-zinc-600 shrink-0" />
                  )}
                  <span className="truncate font-semibold">{step.title}</span>
                </div>
                <div className="text-[10px] opacity-80 truncate">{step.timestamp}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
