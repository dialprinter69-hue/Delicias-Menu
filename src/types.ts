export interface MenuItem {
  id: string | number;
  name: string;
  description?: string;
  price: number;
  category?: string;
  image?: string;
  available?: boolean;
}

export interface MenuCategory {
  name: string;
  items: MenuItem[];
}

export interface MenuData {
  restaurant?: string;
  categories?: MenuCategory[];
  items?: MenuItem[];
}

export interface CartItem {
  item: MenuItem;
  quantity: number;
}

export interface OrderInfo {
  name: string;
  phone: string;
  city: string;
  delivery: boolean;
  paymentMethod: "efectivo" | "cashapp";
}
