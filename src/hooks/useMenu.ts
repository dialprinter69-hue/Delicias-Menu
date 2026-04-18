import { useState, useEffect } from "react";
import { MenuCategory, MenuItem } from "../types";

const MENU_URL =
  "https://raw.githubusercontent.com/dialprinter69-hue/delicia-menu/refs/heads/main/menu.json";

const DISH_IMAGES: Record<string, string> = {
  "dish-arroz-pernil-coditos": "/dishes/arroz-gandules.png",
  "dish-tres-leches": "/dishes/tres-leches.png",
  "dish-churro-cheesecake": "/dishes/churro-cheesecake.png",
  "dish-flan-queso": "/dishes/flan-queso.png",
  "dish-flan-vainilla": "/dishes/flan-vainilla.png",
};

const BEBIDAS_IMAGE = "/dishes/bebidas.jpg";

const BEBIDAS_CATEGORY = {
  name: "Bebidas",
  items: [
    { id: "beb-coca-cola", name: "Coca-Cola", price: 2, description: "Refresco Coca-Cola frío.", image: BEBIDAS_IMAGE },
    { id: "beb-sprite", name: "Sprite", price: 2, description: "Refresco Sprite frío.", image: BEBIDAS_IMAGE },
    { id: "beb-fanta", name: "Fanta", price: 2, description: "Refresco Fanta frío.", image: BEBIDAS_IMAGE },
    { id: "beb-agua", name: "Agua", price: 2, description: "Botella de agua.", image: BEBIDAS_IMAGE },
    { id: "beb-jugo", name: "Jugo", price: 2, description: "Jugo natural.", image: BEBIDAS_IMAGE },
  ],
};

interface UseMenuResult {
  categories: MenuCategory[];
  restaurantName: string;
  loading: boolean;
  error: string | null;
}

function parsePrice(raw: unknown): number {
  if (typeof raw === "number") return raw;
  if (typeof raw === "string") {
    const cleaned = raw.replace(/[^0-9.]/g, "");
    return parseFloat(cleaned) || 0;
  }
  return 0;
}

function normalizeItems(rawItems: Record<string, unknown>[]): MenuItem[] {
  return rawItems.map((item) => {
    const id = (item.id ?? item._id ?? Math.random()) as string | number;
    const rawImage = (item.imageUrl ?? item.image ?? item.img) as string | undefined | null;
    const image = rawImage || DISH_IMAGES[String(id)] || undefined;
    return {
      id,
      name: (item.name ?? item.nombre ?? "") as string,
      description: (item.description ?? item.descripcion ?? "") as string,
      price: parsePrice(item.price ?? item.precio),
      category: (item.category ?? item.categoria) as string | undefined,
      image,
      available: item.available !== false,
    };
  });
}

export function useMenu(): UseMenuResult {
  const [categories, setCategories] = useState<MenuCategory[]>([]);
  const [restaurantName, setRestaurantName] = useState<string>("Delicias");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchMenu() {
      try {
        const res = await fetch(MENU_URL);
        if (!res.ok) throw new Error("No se pudo cargar el menú");
        const data = await res.json();

        if (data.restaurant) setRestaurantName(data.restaurant);

        let rawItems: Record<string, unknown>[] = [];

        if (data.categories && Array.isArray(data.categories)) {
          const cats: MenuCategory[] = data.categories.map((c: Record<string, unknown>) => ({
            name: (c.name ?? c.nombre ?? "Menu") as string,
            items: normalizeItems(Array.isArray(c.items) ? c.items : []),
          }));
          setCategories([...cats, BEBIDAS_CATEGORY]);
          return;
        } else if (data.items && Array.isArray(data.items)) {
          rawItems = data.items;
        } else if (Array.isArray(data)) {
          rawItems = data;
        }

        const items = normalizeItems(rawItems);
        const grouped: Record<string, MenuItem[]> = {};
        for (const item of items) {
          const cat = item.category || "Menu";
          if (!grouped[cat]) grouped[cat] = [];
          grouped[cat].push(item);
        }
        const fetchedCats = Object.entries(grouped).map(([name, items]) => ({ name, items }));
        setCategories([...fetchedCats, BEBIDAS_CATEGORY]);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Error desconocido");
      } finally {
        setLoading(false);
      }
    }

    fetchMenu();
  }, []);

  return { categories, restaurantName, loading, error };
}
