import { useState, useRef } from "react";
import { useMenu } from "../hooks/useMenu";
import { useCart } from "../context/CartContext";
import { MenuItem } from "../types";
import { ShoppingBag } from "lucide-react";
import MealCustomizerSheet from "../components/MealCustomizerSheet";

interface MenuPageProps {
  onCheckout: () => void;
}

const MAIN_DISH_MIN_PRICE = 10;
const GREEN = "hsl(138, 42%, 26%)";
const GOLD = "hsl(42, 85%, 58%)";
const LAVENDER = "hsl(270, 35%, 78%)";
const LAVENDER_TEXT = "hsl(270, 40%, 30%)";

export default function MenuPage({ onCheckout }: MenuPageProps) {
  const { categories, restaurantName, loading, error } = useMenu();
  const { cart, addToCart, updateQuantity, totalItems, totalPrice } = useCart();
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [customizingDish, setCustomizingDish] = useState<MenuItem | null>(null);
  const categoryRefs = useRef<Record<string, HTMLDivElement | null>>({});

  const getCartQuantity = (itemId: string | number) => {
    const found = cart.find((c) => c.item.id === itemId);
    return found ? found.quantity : 0;
  };

  const scrollToCategory = (name: string) => {
    setActiveCategory(name);
    categoryRefs.current[name]?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const bebidas = categories.find((c) => c.name === "Bebidas")?.items ?? [];
  const visibleCategories = categories.filter((c) => c.name !== "Bebidas");
  const postres = categories
    .filter((c) => c.name !== "Bebidas")
    .flatMap((c) => c.items)
    .filter((item) => Number(item.price) < MAIN_DISH_MIN_PRICE);

  const handleItemAdd = (item: MenuItem) => {
    if (Number(item.price) >= MAIN_DISH_MIN_PRICE) {
      setCustomizingDish(item);
    } else {
      addToCart(item);
    }
  };

  const handleItemIncrement = (item: MenuItem) => {
    const qty = getCartQuantity(item.id);
    if (Number(item.price) >= MAIN_DISH_MIN_PRICE) {
      setCustomizingDish(item);
    } else {
      updateQuantity(item.id, qty + 1);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: GREEN }}>
        <div className="text-center space-y-4">
          <div className="w-16 h-16 rounded-full border-4 border-white border-t-transparent animate-spin mx-auto" />
          <p className="text-white text-lg font-medium">Cargando menú...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background px-6">
        <div className="text-center space-y-3">
          <p className="text-2xl">😕</p>
          <p className="text-foreground font-semibold">No se pudo cargar el menú</p>
          <p className="text-muted-foreground text-sm">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="mt-4 px-6 py-2 rounded-full text-sm font-medium text-white"
            style={{ backgroundColor: GREEN }}
          >
            Reintentar
          </button>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="min-h-screen bg-background pb-32">

        {/* Green hero banner */}
        <div
          className="relative px-6 pt-10 pb-8 text-center"
          style={{ backgroundColor: GREEN }}
        >
          <h1
            className="text-5xl font-black text-white tracking-tight leading-none"
            style={{ fontFamily: "Georgia, serif", textShadow: "0 2px 8px rgba(0,0,0,0.18)" }}
          >
            {restaurantName}
          </h1>
          <p className="mt-2 text-base font-medium tracking-wide" style={{ color: GOLD }}>
            Cocina criolla con sazón de hogar
          </p>

          {/* Rounded tab that merges into the list */}
          <div
            className="absolute bottom-0 left-0 right-0 h-6 rounded-t-3xl"
            style={{ backgroundColor: "hsl(40, 25%, 96%)" }}
          />
        </div>

        {/* Category pills */}
        {visibleCategories.length > 0 && (
          <div className="sticky top-0 z-20 bg-background/95 backdrop-blur-sm border-b border-border">
            <div className="flex overflow-x-auto gap-2 px-4 py-3 scrollbar-hide">
              {visibleCategories.map((cat) => (
                <button
                  key={cat.name}
                  onClick={() => scrollToCategory(cat.name)}
                  className="flex-shrink-0 px-4 py-1.5 rounded-full text-sm font-semibold transition-all"
                  style={
                    activeCategory === cat.name
                      ? { backgroundColor: GREEN, color: "white" }
                      : { backgroundColor: "hsl(40, 25%, 90%)", color: GREEN }
                  }
                >
                  {cat.name}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* "Nuestro menú" header */}
        <div className="max-w-lg mx-auto px-4 pt-5 pb-2">
          <div
            className="rounded-2xl py-3 text-center font-bold text-lg shadow-xs"
            style={{ backgroundColor: "hsl(40, 30%, 98%)", color: GREEN, border: `1.5px solid hsl(40, 20%, 84%)` }}
          >
            Nuestro menú
          </div>
        </div>

        {/* Menu content */}
        <div className="max-w-lg mx-auto px-4 py-4 space-y-8">
          {visibleCategories.map((cat) => (
            <div
              key={cat.name}
              ref={(el) => { categoryRefs.current[cat.name] = el; }}
            >
              <h2
                className="text-lg font-bold mb-3 pb-2 border-b border-border"
                style={{ color: GREEN, fontFamily: "Georgia, serif" }}
              >
                {cat.name}
              </h2>
              <div className="space-y-3">
                {cat.items.map((item) => {
                  const qty = getCartQuantity(item.id);
                  const isMainDish = Number(item.price) >= MAIN_DISH_MIN_PRICE;
                  return (
                    <MenuItemCard
                      key={item.id}
                      item={item}
                      quantity={qty}
                      isMainDish={isMainDish}
                      onAdd={() => handleItemAdd(item)}
                      onIncrement={() => handleItemIncrement(item)}
                      onDecrement={() => updateQuantity(item.id, qty - 1)}
                      green={GREEN}
                      lavender={LAVENDER}
                      lavenderText={LAVENDER_TEXT}
                    />
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        {/* Cart FAB */}
        {totalItems > 0 && (
          <div className="fixed bottom-6 left-0 right-0 px-4 z-30">
            <div className="max-w-lg mx-auto">
              <button
                onClick={onCheckout}
                className="w-full flex items-center justify-between px-5 py-4 rounded-2xl shadow-lg transition-transform active:scale-98"
                style={{ backgroundColor: GREEN }}
              >
                <div className="flex items-center gap-3">
                  <div className="relative">
                    <ShoppingBag className="w-5 h-5 text-white" />
                    <span
                      className="absolute -top-2 -right-2 text-xs font-black rounded-full w-5 h-5 flex items-center justify-center leading-none"
                      style={{ backgroundColor: GOLD, color: GREEN }}
                    >
                      {totalItems}
                    </span>
                  </div>
                  <span className="text-white font-semibold text-base">Ver pedido</span>
                </div>
                <span className="text-white font-bold text-base">${totalPrice.toFixed(2)}</span>
              </button>
            </div>
          </div>
        )}
      </div>

      <MealCustomizerSheet
        mainDish={customizingDish}
        postres={postres}
        bebidas={bebidas}
        onClose={() => setCustomizingDish(null)}
      />
    </>
  );
}

interface MenuItemCardProps {
  item: MenuItem;
  quantity: number;
  isMainDish: boolean;
  onAdd: () => void;
  onIncrement: () => void;
  onDecrement: () => void;
  green: string;
  lavender: string;
  lavenderText: string;
}

function MenuItemCard({
  item, quantity, isMainDish,
  onAdd, onIncrement, onDecrement,
  green, lavender, lavenderText,
}: MenuItemCardProps) {
  const priceColor = "hsl(15, 65%, 48%)";

  return (
    <div className="bg-card border border-border rounded-2xl overflow-hidden shadow-xs flex">
      {/* Photo */}
      {item.image && (
        <div className="w-28 h-28 flex-shrink-0">
          <img
            src={item.image}
            alt={item.name}
            className="w-full h-full object-cover"
            onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }}
          />
        </div>
      )}

      {/* Content */}
      <div className="flex-1 min-w-0 px-3 py-3 flex flex-col justify-between">
        <div>
          <h3 className="font-bold text-foreground text-sm leading-snug">{item.name}</h3>
          {item.description && (
            <p className="text-muted-foreground text-xs mt-0.5 line-clamp-2">{item.description}</p>
          )}
          {isMainDish && (
            <p className="text-xs font-medium mt-0.5" style={{ color: green }}>
              Incluye bebida gratis
            </p>
          )}
        </div>

        <div className="flex items-center justify-between mt-2">
          <span className="font-bold text-base" style={{ color: priceColor }}>
            ${Number(item.price).toFixed(0)}
          </span>

          {quantity === 0 ? (
            <button
              onClick={onAdd}
              className="px-4 py-1.5 rounded-full text-sm font-bold transition-transform active:scale-95"
              style={{ backgroundColor: lavender, color: lavenderText }}
            >
              Agregar
            </button>
          ) : (
            <div className="flex items-center gap-1.5">
              <button
                onClick={onDecrement}
                className="w-7 h-7 rounded-full border-2 flex items-center justify-center text-lg leading-none font-bold transition-colors"
                style={{ borderColor: green, color: green }}
              >
                −
              </button>
              <span className="font-bold text-foreground w-6 text-center text-sm">{quantity}</span>
              <button
                onClick={onIncrement}
                className="w-7 h-7 rounded-full flex items-center justify-center text-lg leading-none font-black text-white transition-transform active:scale-90"
                style={{ backgroundColor: green }}
              >
                +
              </button>
            </div>
          )}
        </div>

        {quantity > 0 && (
          <p className="text-xs font-semibold mt-1" style={{ color: lavenderText }}>
            {quantity} en el pedido
          </p>
        )}
      </div>
    </div>
  );
}
