import { useState } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { CartProvider } from "./context/CartContext";
import MenuPage from "./pages/MenuPage";
import CheckoutPage from "./pages/CheckoutPage";

const queryClient = new QueryClient();

type Page = "menu" | "checkout";

function AppContent() {
  const [page, setPage] = useState<Page>("menu");

  return (
    <>
      {page === "menu" && (
        <MenuPage onCheckout={() => setPage("checkout")} />
      )}
      {page === "checkout" && (
        <CheckoutPage onBack={() => setPage("menu")} />
      )}
    </>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <CartProvider>
        <AppContent />
      </CartProvider>
    </QueryClientProvider>
  );
}

export default App;
