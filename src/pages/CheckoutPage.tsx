import { useState } from "react";
import { useCart } from "../context/CartContext";
import { OrderInfo } from "../types";
import { ArrowLeft, Minus, Plus, Trash2 } from "lucide-react";

const WHATSAPP_NUMBER = "19785027983";
const CASHAPP_HANDLE = "$Aleshkamatos6";
const CASHAPP_USERNAME = "Aleshkamatos6";
const DELIVERY_FEE = 4.0;

interface CheckoutPageProps {
  onBack: () => void;
}

export default function CheckoutPage({ onBack }: CheckoutPageProps) {
  const { cart, totalPrice, updateQuantity, removeFromCart, clearCart } = useCart();
  const [orderInfo, setOrderInfo] = useState<OrderInfo>({
    name: "",
    phone: "",
    city: "",
    delivery: false,
    paymentMethod: "efectivo",
  });
  const [step, setStep] = useState<"cart" | "order">("cart");

  const finalTotal = totalPrice + (orderInfo.delivery ? DELIVERY_FEE : 0);

  const buildWhatsAppMessage = () => {
    const lines: string[] = [];
    lines.push("🍽️ *NUEVO PEDIDO*");
    lines.push("");
    lines.push(`👤 *Nombre:* ${orderInfo.name}`);
    lines.push(`📞 *Teléfono:* ${orderInfo.phone}`);
    lines.push(`📍 *Ciudad:* ${orderInfo.city}`);
    lines.push(`🚚 *Delivery:* ${orderInfo.delivery ? "Sí (+$4.00)" : "No (Recoge)"}`);
    lines.push(`💳 *Pago:* ${orderInfo.paymentMethod === "cashapp" ? `Cash App (${CASHAPP_HANDLE})` : "Efectivo"}`);
    lines.push("");
    lines.push("📋 *Pedido:*");
    for (const { item, quantity } of cart) {
      lines.push(`  • ${item.name} x${quantity} — $${(Number(item.price) * quantity).toFixed(2)}`);
    }
    lines.push("");
    if (orderInfo.delivery) {
      lines.push(`  Delivery: $${DELIVERY_FEE.toFixed(2)}`);
    }
    lines.push(`💰 *Total: $${finalTotal.toFixed(2)}*`);

    return encodeURIComponent(lines.join("\n"));
  };

  const handleSendOrder = () => {
    if (!orderInfo.name.trim() || !orderInfo.phone.trim() || !orderInfo.city.trim()) {
      alert("Por favor completa todos los campos.");
      return;
    }

    const msg = buildWhatsAppMessage();
    const waUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${msg}`;
    const total = finalTotal.toFixed(2);
    const cashAppUrl = `https://cash.app/$${CASHAPP_USERNAME}/${total}`;

    if (orderInfo.paymentMethod === "cashapp") {
      // Open Cash App in new tab on the click event
      window.open(cashAppUrl, "_blank");

      // When the user returns to this tab (after paying in Cash App),
      // redirect to WhatsApp. visibilitychange fires even when iOS resumes the tab.
      const sendToWhatsApp = () => {
        if (document.visibilityState === "visible") {
          document.removeEventListener("visibilitychange", sendToWhatsApp);
          window.location.href = waUrl;
        }
      };
      document.addEventListener("visibilitychange", sendToWhatsApp);
    } else {
      window.location.href = waUrl;
    }

    clearCart();
    onBack();
  };

  if (step === "cart") {
    return (
      <div className="min-h-screen bg-background pb-32">
        <div className="sticky top-0 z-20 bg-background/95 backdrop-blur-sm border-b border-border">
          <div className="max-w-lg mx-auto px-4 py-4 flex items-center gap-3">
            <button onClick={onBack} className="p-2 rounded-full hover:bg-accent transition-colors">
              <ArrowLeft className="w-5 h-5 text-foreground" />
            </button>
            <h1 className="text-xl font-bold text-foreground" style={{ fontFamily: "Georgia, serif" }}>
              Tu pedido
            </h1>
          </div>
        </div>

        <div className="max-w-lg mx-auto px-4 py-4 space-y-3">
          {cart.length === 0 ? (
            <div className="text-center py-20 text-muted-foreground">
              <p className="text-4xl mb-4">🛒</p>
              <p>Tu carrito está vacío</p>
            </div>
          ) : (
            <>
              {cart.map(({ item, quantity }) => (
                <div key={item.id} className="bg-card border border-border rounded-2xl p-4 flex items-center gap-3">
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-sm text-foreground">{item.name}</p>
                    <p className="text-primary font-bold text-sm mt-0.5">${(Number(item.price) * quantity).toFixed(2)}</p>
                    <p className="text-muted-foreground text-xs">${Number(item.price).toFixed(2)} c/u</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => updateQuantity(item.id, quantity - 1)}
                      className="w-8 h-8 rounded-full border-2 flex items-center justify-center"
                      style={{ borderColor: "hsl(15, 60%, 45%)", color: "hsl(15, 60%, 45%)" }}
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="font-bold text-sm w-5 text-center">{quantity}</span>
                    <button
                      onClick={() => updateQuantity(item.id, quantity + 1)}
                      className="w-8 h-8 rounded-full text-white flex items-center justify-center"
                      style={{ backgroundColor: "hsl(15, 60%, 45%)" }}
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => removeFromCart(item.id)}
                      className="w-8 h-8 rounded-full flex items-center justify-center text-destructive hover:bg-destructive/10 ml-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}

              <div className="bg-card border border-border rounded-2xl p-4 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Subtotal</span>
                  <span className="font-semibold">${totalPrice.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-base font-bold pt-2 border-t border-border">
                  <span>Total</span>
                  <span className="text-primary">${totalPrice.toFixed(2)}</span>
                </div>
              </div>
            </>
          )}
        </div>

        {cart.length > 0 && (
          <div className="fixed bottom-6 left-0 right-0 px-4 z-30">
            <div className="max-w-lg mx-auto">
              <button
                onClick={() => setStep("order")}
                className="w-full py-4 rounded-2xl text-white font-semibold text-base shadow-lg transition-transform active:scale-98"
                style={{ backgroundColor: "hsl(15, 60%, 45%)" }}
              >
                Continuar pedido
              </button>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background pb-40">
      <div className="sticky top-0 z-20 bg-background/95 backdrop-blur-sm border-b border-border">
        <div className="max-w-lg mx-auto px-4 py-4 flex items-center gap-3">
          <button onClick={() => setStep("cart")} className="p-2 rounded-full hover:bg-accent transition-colors">
            <ArrowLeft className="w-5 h-5 text-foreground" />
          </button>
          <h1 className="text-xl font-bold text-foreground" style={{ fontFamily: "Georgia, serif" }}>
            Tu pedido
          </h1>
        </div>
      </div>

      <div className="max-w-lg mx-auto px-4 py-6 space-y-5">
        {/* Customer info */}
        <div className="space-y-3">
          <input
            type="text"
            placeholder="Nombre completo"
            value={orderInfo.name}
            onChange={(e) => setOrderInfo({ ...orderInfo, name: e.target.value })}
            className="w-full px-4 py-3.5 rounded-2xl border-2 bg-card text-foreground placeholder-muted-foreground text-sm outline-none transition-colors"
            style={{ borderColor: orderInfo.name ? "hsl(138, 42%, 40%)" : "hsl(40, 20%, 82%)" }}
          />
          <input
            type="tel"
            placeholder="Teléfono"
            value={orderInfo.phone}
            onChange={(e) => setOrderInfo({ ...orderInfo, phone: e.target.value })}
            className="w-full px-4 py-3.5 rounded-2xl border-2 bg-card text-foreground placeholder-muted-foreground text-sm outline-none transition-colors"
            style={{ borderColor: orderInfo.phone ? "hsl(138, 42%, 40%)" : "hsl(40, 20%, 82%)" }}
          />
          <input
            type="text"
            placeholder="Pueblo o ciudad"
            value={orderInfo.city}
            onChange={(e) => setOrderInfo({ ...orderInfo, city: e.target.value })}
            className="w-full px-4 py-3.5 rounded-2xl border-2 bg-card text-foreground placeholder-muted-foreground text-sm outline-none transition-colors"
            style={{ borderColor: orderInfo.city ? "hsl(138, 42%, 40%)" : "hsl(40, 20%, 82%)" }}
          />
        </div>

        {/* Delivery toggle */}
        <div
          className="rounded-2xl px-4 py-4 border-2 transition-all duration-300"
          style={orderInfo.delivery
            ? { backgroundColor: "hsl(138, 42%, 26%)", borderColor: "hsl(138, 42%, 20%)" }
            : { backgroundColor: "hsl(40, 30%, 98%)", borderColor: "hsl(40, 20%, 82%)" }
          }
        >
          <div className="flex items-center justify-between">
            <span className={`font-semibold ${orderInfo.delivery ? "text-white" : "text-foreground"}`}>
              Delivery a domicilio
            </span>
            <button
              onClick={() => setOrderInfo({ ...orderInfo, delivery: !orderInfo.delivery })}
              className={`relative w-12 h-6 rounded-full transition-colors duration-300 ${
                orderInfo.delivery ? "bg-white/30" : "bg-muted"
              }`}
            >
              <div
                className={`absolute top-1 w-4 h-4 rounded-full shadow-sm transition-transform duration-300 ${
                  orderInfo.delivery ? "translate-x-7 bg-white" : "translate-x-1 bg-white"
                }`}
              />
            </button>
          </div>
          {orderInfo.delivery ? (
            <p className="text-sm font-semibold text-white mt-2">
              ¡Has seleccionado Delivery a domicilio! (+$4.00)
            </p>
          ) : (
            <p className="text-xs text-muted-foreground mt-1">
              Se añade $4.00 al total cuando seleccionas delivery.
            </p>
          )}
        </div>

        {/* Payment method */}
        <div>
          <h3 className="font-bold text-foreground mb-3 px-1" style={{ fontFamily: "Georgia, serif" }}>
            Método de pago
          </h3>
          <div className="space-y-3">
            {/* Efectivo */}
            <button
              type="button"
              onClick={() => setOrderInfo({ ...orderInfo, paymentMethod: "efectivo" })}
              className="w-full flex items-center gap-4 rounded-2xl px-5 py-4 border-2 transition-all text-left"
              style={
                orderInfo.paymentMethod === "efectivo"
                  ? { borderColor: "hsl(138, 42%, 26%)", backgroundColor: "hsl(138, 42%, 95%)" }
                  : { borderColor: "hsl(40, 20%, 82%)", backgroundColor: "hsl(40, 30%, 98%)" }
              }
            >
              <div
                className="w-6 h-6 rounded-full border-2 flex-shrink-0 flex items-center justify-center transition-colors"
                style={{
                  borderColor: orderInfo.paymentMethod === "efectivo" ? "hsl(138, 42%, 26%)" : "hsl(40, 20%, 75%)",
                }}
              >
                {orderInfo.paymentMethod === "efectivo" && (
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: "hsl(138, 42%, 26%)" }} />
                )}
              </div>
              <div>
                <p className="font-bold text-foreground text-base">💵 Efectivo</p>
                <p className="text-xs text-muted-foreground mt-0.5">Paga al recibir tu pedido</p>
              </div>
            </button>

            {/* Cash App */}
            <button
              type="button"
              onClick={() => setOrderInfo({ ...orderInfo, paymentMethod: "cashapp" })}
              className="w-full flex items-center gap-4 rounded-2xl px-5 py-4 border-2 transition-all text-left"
              style={
                orderInfo.paymentMethod === "cashapp"
                  ? { borderColor: "hsl(138, 42%, 26%)", backgroundColor: "hsl(138, 42%, 95%)" }
                  : { borderColor: "hsl(40, 20%, 82%)", backgroundColor: "hsl(40, 30%, 98%)" }
              }
            >
              <div
                className="w-6 h-6 rounded-full border-2 flex-shrink-0 flex items-center justify-center transition-colors"
                style={{
                  borderColor: orderInfo.paymentMethod === "cashapp" ? "hsl(138, 42%, 26%)" : "hsl(40, 20%, 75%)",
                }}
              >
                {orderInfo.paymentMethod === "cashapp" && (
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: "hsl(138, 42%, 26%)" }} />
                )}
              </div>
              <div>
                <p className="font-bold text-foreground text-base">📱 Cash App</p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Pago a {CASHAPP_HANDLE} · Se abre automáticamente
                </p>
              </div>
            </button>
          </div>

          {orderInfo.paymentMethod === "cashapp" && (
            <div
              className="rounded-xl px-4 py-3 border-2 mt-3"
              style={{ backgroundColor: "hsl(138, 42%, 95%)", borderColor: "hsl(138, 42%, 60%)" }}
            >
              <p className="text-sm font-bold" style={{ color: "hsl(138, 42%, 20%)" }}>
                Al confirmar, se abrirán WhatsApp y Cash App al mismo tiempo.
              </p>
              <p className="text-xs font-medium mt-1" style={{ color: "hsl(138, 42%, 30%)" }}>
                Total a pagar: ${finalTotal.toFixed(2)}
              </p>
            </div>
          )}
        </div>

        {/* Order summary */}
        <div className="bg-card border border-border rounded-2xl px-4 py-4 space-y-2">
          <h3 className="font-bold text-foreground mb-3" style={{ fontFamily: "Georgia, serif" }}>
            Resumen
          </h3>
          {cart.map(({ item, quantity }) => (
            <div key={item.id} className="flex justify-between text-sm">
              <span className="text-foreground">{item.name} x{quantity}</span>
              <span className="font-medium">${(Number(item.price) * quantity).toFixed(2)}</span>
            </div>
          ))}
          {orderInfo.delivery && (
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Delivery</span>
              <span className="font-medium">$4.00</span>
            </div>
          )}
          <div className="flex justify-between font-bold text-base pt-2 border-t border-border">
            <span>Total</span>
            <span className="text-primary">${finalTotal.toFixed(2)}</span>
          </div>
        </div>
      </div>

      {/* Send button */}
      <div className="fixed bottom-6 left-0 right-0 px-4 z-30">
        <div className="max-w-lg mx-auto">
          <button
            onClick={handleSendOrder}
            className="w-full py-4 rounded-2xl font-semibold text-base shadow-lg transition-transform active:scale-98 flex items-center justify-center gap-2"
            style={{ backgroundColor: "hsl(138, 42%, 26%)", color: "white" }}
          >
            {orderInfo.paymentMethod === "cashapp" ? (
              <>
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
                  <path d="M20.924 7.625a1.523 1.523 0 0 0-1.238-1.044l-5.051-.734-2.259-4.577a1.534 1.534 0 0 0-2.752 0L7.365 5.847l-5.051.734A1.535 1.535 0 0 0 1.463 9.2l3.656 3.563-.863 5.031a1.532 1.532 0 0 0 2.226 1.616L11 17.033l4.518 2.375a1.534 1.534 0 0 0 2.226-1.617l-.863-5.03L20.537 9.2a1.523 1.523 0 0 0 .387-1.575z"/>
                </svg>
                Pagar con Cash App · ${finalTotal.toFixed(2)}
              </>
            ) : (
              <>
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51a12.8 12.8 0 0 0-.57-.01c-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413z"/>
                </svg>
                Enviar pedido por WhatsApp
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
