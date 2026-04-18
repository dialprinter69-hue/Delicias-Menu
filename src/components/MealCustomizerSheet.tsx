import { useState, useEffect } from "react";
import { MenuItem } from "../types";
import { useCart } from "../context/CartContext";
import { X, Plus, Minus } from "lucide-react";

interface MealCustomizerSheetProps {
  mainDish: MenuItem | null;
  postres: MenuItem[];
  bebidas: MenuItem[];
  onClose: () => void;
}

export default function MealCustomizerSheet({
  mainDish,
  postres,
  bebidas,
  onClose,
}: MealCustomizerSheetProps) {
  const { addBulkItems } = useCart();
  const [postreQty, setPostreQty] = useState<Record<string, number>>({});
  const [bebidaQty, setBebidaQty] = useState<Record<string, number>>({});
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (mainDish) {
      setPostreQty({});
      setBebidaQty({});
      setTimeout(() => setVisible(true), 10);
    } else {
      setVisible(false);
    }
  }, [mainDish]);

  if (!mainDish) return null;

  const totalDrinks = Object.values(bebidaQty).reduce((s, q) => s + q, 0);
  const totalPostres = postres.reduce(
    (s, p) => s + (postreQty[String(p.id)] ?? 0) * Number(p.price),
    0
  );
  const totalBebidas = Math.max(0, totalDrinks - 1) * 2;
  const grandTotal = Number(mainDish.price) + totalPostres + totalBebidas;

  const changeQty = (
    id: string,
    delta: number,
    getter: Record<string, number>,
    setter: (v: Record<string, number>) => void
  ) => {
    const cur = getter[id] ?? 0;
    const next = Math.max(0, cur + delta);
    setter({ ...getter, [id]: next });
  };

  const handleAgregar = () => {
    const items: { item: MenuItem; quantity: number }[] = [];

    items.push({ item: mainDish, quantity: 1 });

    for (const p of postres) {
      const qty = postreQty[String(p.id)] ?? 0;
      if (qty > 0) items.push({ item: p, quantity: qty });
    }

    let freeDrinkUsed = false;
    for (const b of bebidas) {
      const qty = bebidaQty[String(b.id)] ?? 0;
      if (qty <= 0) continue;
      if (!freeDrinkUsed) {
        freeDrinkUsed = true;
        const freeItem: MenuItem = {
          ...b,
          id: `${b.id}-free`,
          name: `${b.name} (incluida)`,
          price: 0,
        };
        items.push({ item: freeItem, quantity: 1 });
        if (qty > 1) {
          items.push({ item: b, quantity: qty - 1 });
        }
      } else {
        items.push({ item: b, quantity: qty });
      }
    }

    addBulkItems(items);
    handleClose();
  };

  const handleClose = () => {
    setVisible(false);
    setTimeout(onClose, 300);
  };

  return (
    <div className="fixed inset-0 z-50 flex flex-col justify-end">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/40 transition-opacity duration-300"
        style={{ opacity: visible ? 1 : 0 }}
        onClick={handleClose}
      />

      {/* Sheet */}
      <div
        className="relative bg-background rounded-t-3xl max-h-[88vh] flex flex-col transition-transform duration-300 ease-out"
        style={{ transform: visible ? "translateY(0)" : "translateY(100%)" }}
      >
        {/* Handle */}
        <div className="flex justify-center pt-3 pb-1">
          <div className="w-10 h-1 rounded-full bg-border" />
        </div>

        {/* Header */}
        <div className="flex items-center justify-between px-5 pb-3 border-b border-border">
          <div>
            <h2 className="font-bold text-foreground text-lg" style={{ fontFamily: "Georgia, serif" }}>
              Personaliza tu pedido
            </h2>
          </div>
          <button
            onClick={handleClose}
            className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-accent transition-colors"
          >
            <X className="w-4 h-4 text-muted-foreground" />
          </button>
        </div>

        {/* Scrollable content */}
        <div className="overflow-y-auto flex-1 px-5 py-4 space-y-6 pb-32">

          {/* Main dish */}
          <div
            className="rounded-2xl px-4 py-3 border-2"
            style={{ backgroundColor: "hsl(40, 30%, 96%)", borderColor: "hsl(138, 42%, 40%)" }}
          >
            <div className="flex items-center justify-between">
              <div className="flex-1 min-w-0">
                <p className="font-bold text-foreground text-sm leading-snug">{mainDish.name}</p>
                {mainDish.description && (
                  <p className="text-muted-foreground text-xs mt-0.5">{mainDish.description}</p>
                )}
              </div>
              <span className="font-bold ml-3" style={{ color: "hsl(138, 42%, 26%)" }}>
                ${Number(mainDish.price).toFixed(2)}
              </span>
            </div>
            <p className="text-xs font-medium mt-2" style={{ color: "hsl(138, 42%, 30%)" }}>
              Incluye 1 bebida gratis
            </p>
          </div>

          {/* Postres */}
          {postres.length > 0 && (
            <div>
              <h3 className="font-bold text-foreground mb-3" style={{ fontFamily: "Georgia, serif" }}>
                Postres
              </h3>
              <div className="space-y-2">
                {postres.map((p) => {
                  const qty = postreQty[String(p.id)] ?? 0;
                  return (
                    <div
                      key={p.id}
                      className="bg-card border border-border rounded-xl px-4 py-3 flex items-center justify-between"
                    >
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-foreground text-sm">{p.name}</p>
                        <p className="font-bold text-primary text-sm">${Number(p.price).toFixed(2)}</p>
                      </div>
                      <QtyControl
                        qty={qty}
                        onDecrement={() => changeQty(String(p.id), -1, postreQty, setPostreQty)}
                        onIncrement={() => changeQty(String(p.id), 1, postreQty, setPostreQty)}
                      />
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Bebidas */}
          {bebidas.length > 0 && (
            <div>
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-bold text-foreground" style={{ fontFamily: "Georgia, serif" }}>
                  Bebidas
                </h3>
                <span
                  className="text-xs font-semibold px-2 py-0.5 rounded-full"
                  style={{ backgroundColor: "hsl(40, 30%, 92%)", color: "hsl(138, 42%, 26%)" }}
                >
                  1 incluida gratis
                </span>
              </div>

              {totalDrinks > 0 && (
                <div
                  className="rounded-xl px-3 py-2 mb-3 text-xs font-medium"
                  style={{ backgroundColor: "hsl(40, 30%, 92%)", color: "hsl(138, 42%, 26%)" }}
                >
                  {totalDrinks === 1
                    ? "Tu bebida está incluida con el plato."
                    : `1 bebida incluida + ${totalDrinks - 1} extra${totalDrinks - 1 > 1 ? "s" : ""} ($${((totalDrinks - 1) * 2).toFixed(2)})`}
                </div>
              )}

              <div className="space-y-2">
                {bebidas.map((b) => {
                  const qty = bebidaQty[String(b.id)] ?? 0;
                  return (
                    <div
                      key={b.id}
                      className="bg-card border border-border rounded-xl px-4 py-3 flex items-center justify-between"
                    >
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-foreground text-sm">{b.name}</p>
                        <p className="text-muted-foreground text-xs">$2.00</p>
                      </div>
                      <QtyControl
                        qty={qty}
                        onDecrement={() => changeQty(String(b.id), -1, bebidaQty, setBebidaQty)}
                        onIncrement={() => changeQty(String(b.id), 1, bebidaQty, setBebidaQty)}
                      />
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Footer with total + button */}
        <div className="absolute bottom-0 left-0 right-0 bg-background border-t border-border px-5 py-4 space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-muted-foreground">Total del combo</p>
              <p className="text-2xl font-bold" style={{ color: "hsl(138, 42%, 26%)" }}>
                ${grandTotal.toFixed(2)}
              </p>
            </div>
            <div className="text-right text-xs text-muted-foreground space-y-0.5">
              <p>Plato: ${Number(mainDish.price).toFixed(2)}</p>
              {totalPostres > 0 && <p>Postres: ${totalPostres.toFixed(2)}</p>}
              {totalBebidas > 0 && <p>Bebidas extra: ${totalBebidas.toFixed(2)}</p>}
              {totalDrinks > 0 && totalBebidas === 0 && (
                <p className="font-medium" style={{ color: "hsl(138, 42%, 30%)" }}>
                  Bebida: gratis
                </p>
              )}
            </div>
          </div>
          <button
            onClick={handleAgregar}
            className="w-full py-3.5 rounded-2xl text-white font-bold text-base shadow-lg active:scale-98 transition-transform"
            style={{ backgroundColor: "hsl(138, 42%, 26%)" }}
          >
            Agregar al pedido
          </button>
        </div>
      </div>
    </div>
  );
}

function QtyControl({
  qty,
  onDecrement,
  onIncrement,
}: {
  qty: number;
  onDecrement: () => void;
  onIncrement: () => void;
}) {
  return (
    <div className="flex items-center gap-2 ml-3">
      {qty > 0 ? (
        <>
          <button
            onClick={onDecrement}
            className="w-7 h-7 rounded-full border-2 flex items-center justify-center"
            style={{ borderColor: "hsl(138, 42%, 26%)", color: "hsl(138, 42%, 26%)" }}
          >
            <Minus className="w-3 h-3" />
          </button>
          <span className="font-bold text-sm w-4 text-center">{qty}</span>
        </>
      ) : (
        <div className="w-7 h-7" />
      )}
      <button
        onClick={onIncrement}
        className="w-7 h-7 rounded-full text-white flex items-center justify-center active:scale-90 transition-transform"
        style={{ backgroundColor: "hsl(138, 42%, 26%)" }}
      >
        <Plus className="w-3 h-3" />
      </button>
    </div>
  );
}
