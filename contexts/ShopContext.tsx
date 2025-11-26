import { createContext, useContext, ReactNode, useState, useEffect } from "react";

export interface Product {
  id: string;
  name: string;
  description: string;
  image: string;
  price: string; // LNTC 价格（wei 单位，字符串形式）
  stock: number; // 库存（0表示无限）
  category: "nft" | "physical"; // NFT 或实体商品
  createdAt: number; // 创建时间戳
}

interface ShopContextType {
  products: Product[];
  addProduct: (product: Omit<Product, "id" | "createdAt">) => void;
  updateProduct: (id: string, updates: Partial<Product>) => void;
  deleteProduct: (id: string) => void;
  getProductsByCategory: (category: "nft" | "physical") => Product[];
}

const ShopContext = createContext<ShopContextType | undefined>(undefined);

// 默认商品数据
const defaultProducts: Product[] = [
  {
    id: "1",
    name: "优秀学生 NFT 徽章",
    description: "纪念你在 Lingnan CrownCred 平台上的优秀表现",
    image: "https://picsum.photos/400/300?random=1",
    price: "1000000000000000000", // 1 LNTC
    stock: 100,
    category: "nft",
    createdAt: Date.now() - 86400000,
  },
  {
    id: "2",
    name: "成绩认证 NFT",
    description: "链上成绩认证数字藏品",
    image: "https://picsum.photos/400/300?random=2",
    price: "500000000000000000", // 0.5 LNTC
    stock: 0, // 无限
    category: "nft",
    createdAt: Date.now() - 172800000,
  },
  {
    id: "3",
    name: "校园纪念品套装",
    description: "包含笔记本、笔、徽章等实体商品",
    image: "https://picsum.photos/400/300?random=3",
    price: "2000000000000000000", // 2 LNTC
    stock: 50,
    category: "physical",
    createdAt: Date.now() - 259200000,
  },
  {
    id: "4",
    name: "学习用品礼包",
    description: "实用的学习用品组合",
    image: "https://picsum.photos/400/300?random=4",
    price: "1500000000000000000", // 1.5 LNTC
    stock: 30,
    category: "physical",
    createdAt: Date.now() - 345600000,
  },
];

export function ShopProvider({ children }: { children: ReactNode }) {
  const [products, setProducts] = useState<Product[]>([]);

  // 从 localStorage 加载商品数据
  useEffect(() => {
    const savedProducts = localStorage.getItem("scoreChainProducts");
    if (savedProducts) {
      try {
        setProducts(JSON.parse(savedProducts));
      } catch (error) {
        console.error("Failed to load products:", error);
        setProducts(defaultProducts);
      }
    } else {
      setProducts(defaultProducts);
      // 保存默认商品到 localStorage
      localStorage.setItem("scoreChainProducts", JSON.stringify(defaultProducts));
    }
  }, []);

  // 保存商品数据到 localStorage
  useEffect(() => {
    if (products.length > 0) {
      localStorage.setItem("scoreChainProducts", JSON.stringify(products));
    }
  }, [products]);

  const addProduct = (productData: Omit<Product, "id" | "createdAt">) => {
    const newProduct: Product = {
      ...productData,
      id: Date.now().toString(),
      createdAt: Date.now(),
    };
    setProducts((prev) => [...prev, newProduct]);
  };

  const updateProduct = (id: string, updates: Partial<Product>) => {
    setProducts((prev) =>
      prev.map((product) =>
        product.id === id ? { ...product, ...updates } : product
      )
    );
  };

  const deleteProduct = (id: string) => {
    setProducts((prev) => prev.filter((product) => product.id !== id));
  };

  const getProductsByCategory = (category: "nft" | "physical") => {
    return products.filter((product) => product.category === category);
  };

  return (
    <ShopContext.Provider
      value={{
        products,
        addProduct,
        updateProduct,
        deleteProduct,
        getProductsByCategory,
      }}
    >
      {children}
    </ShopContext.Provider>
  );
}

export function useShop() {
  const context = useContext(ShopContext);
  if (context === undefined) {
    throw new Error("useShop must be used within a ShopProvider");
  }
  return context;
}

