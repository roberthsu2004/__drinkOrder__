import React, { useState, useEffect, useMemo } from "react";

// API URL Provided by user
const API_URL = "https://script.google.com/macros/s/AKfycbxzPyiVfvw_Nbw4xoGSedgCI-rI-4-vZfa7floxk4II6pSdDNyNTmRD8_gm6ju-vnSeTA/exec";

// Types
export interface MenuItem {
  name: string;
  price: number;
  category: string;
  description: string;
}

export interface Order {
  orderId: string;
  name: string;
  drink: string;
  sugar: string;
  ice: string;
  quantity: number;
  totalPrice: number;
  timestamp?: string;
}

export interface Toast {
  id: string;
  type: "success" | "error" | "warning";
  message: string;
}

// Standard high-quality fallback menu in case sheet menu is unreachable/empty
const DEFAULT_MENU: MenuItem[] = [
  { name: "茉莉花香綠茶", price: 35, category: "經典名茶", description: "帶有淡淡清雅茉莉花香，解油膩首選。" },
  { name: "錫蘭極上品紅茶", price: 35, category: "經典名茶", description: "香氣飽滿、滋味醇厚，帶有頂級莊園紅茶尾韻。" },
  { name: "黃金四季春茶", price: 35, category: "經典名茶", description: "茶湯清香透亮，入口甘醇，喉韻持久。" },
  { name: "珍珠厚黑糖鮮奶", price: 65, category: "濃醇鮮奶", description: "手熬香濃黑糖珍珠，搭配優質在地小農鮮乳。" },
  { name: "大甲手搗芋頭鮮奶", price: 65, category: "濃醇鮮奶", description: "嚴選大甲芋頭蒸熟搗泥，每一口都有濃郁芋香。" },
  { name: "翡翠生搾檸檬綠", price: 50, category: "新鮮果茶", description: "現榨現榨新鮮檸檬原汁，酸甜完美融合綠茶底。" },
  { name: "百香雙重奏綠茶", price: 55, category: "新鮮果茶", description: "新鮮百香果粒搭配Q彈椰果與珍珠，口感層次豐富。" },
  { name: "芝芝岩鹽厚奶蓋綠", price: 60, category: "起司奶蓋", description: "香濃海鹽起司奶蓋覆蓋清爽綠茶，層次分明。" },
  { name: "蜜香凍檸紅焙茶", price: 50, category: "新鮮果茶", description: "獨家特調蜜香凍搭配新鮮黃檸檬切片與紅茶風味。" }
];

// Sweetness and Ice Level Options
const SWEETNESS_OPTIONS = ["無糖", "微糖", "半糖", "少糖", "正常糖"];
const ICE_OPTIONS = ["去冰", "微冰", "少冰", "正常冰", "溫熱"];

interface IconProps {
  className?: string;
}

// Custom Inline SVG Icons Container to avoid external failures offline
const Icons = {
  Coffee: () => (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
      <path d="M18 8h1a4 4 0 0 1 0 8h-1M2 8h16v9a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V8z"></path>
      <line x1="6" y1="1" x2="6" y2="4"></line>
      <line x1="10" y1="1" x2="10" y2="4"></line>
      <line x1="14" y1="1" x2="14" y2="4"></line>
    </svg>
  ),
  User: () => (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
      <circle cx="12" cy="7" r="4"></circle>
    </svg>
  ),
  Plus: ({ className = "" }: IconProps) => (
    <svg className={`w-3.5 h-3.5 ${className}`} fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
      <line x1="12" y1="5" x2="12" y2="19"></line>
      <line x1="5" y1="12" x2="19" y2="12"></line>
    </svg>
  ),
  Minus: ({ className = "" }: IconProps) => (
    <svg className={`w-3.5 h-3.5 ${className}`} fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
      <line x1="5" y1="12" x2="19" y2="12"></line>
    </svg>
  ),
  Trash: ({ className = "" }: IconProps) => (
    <svg className={`w-4 h-4 ${className}`} fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
      <polyline points="3 6 5 6 21 6"></polyline>
      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
      <line x1="10" y1="11" x2="10" y2="17"></line>
      <line x1="14" y1="11" x2="14" y2="17"></line>
    </svg>
  ),
  Edit: ({ className = "" }: IconProps) => (
    <svg className={`w-4 h-4 ${className}`} fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
      <path d="M18.5 2.5a2.121 2.121 0 1 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
    </svg>
  ),
  Refresh: ({ className = "" }: IconProps) => (
    <svg className={`w-4 h-4 ${className}`} fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
      <path d="M21.5 2v6h-6M21.34 15.57a10 10 0 1 1-.57-8.38l5.67-5.67"></path>
    </svg>
  ),
  Check: ({ className = "" }: IconProps) => (
    <svg className={`w-4 h-4 pointer-events-none ${className}`} fill="none" stroke="currentColor" strokeWidth="3" viewBox="0 0 24 24">
      <polyline points="20 6 9 17 4 12"></polyline>
    </svg>
  ),
  Search: () => (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
      <circle cx="11" cy="11" r="8"></circle>
      <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
    </svg>
  ),
  Calendar: () => (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
      <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
      <line x1="16" y1="2" x2="16" y2="6"></line>
      <line x1="8" y1="2" x2="8" y2="6"></line>
      <line x1="3" y1="10" x2="21" y2="10"></line>
    </svg>
  ),
  Alert: () => (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
      <circle cx="12" cy="12" r="10"></circle>
      <line x1="12" y1="8" x2="12" y2="12"></line>
      <line x1="12" y1="16" x2="12.01" y2="16"></line>
    </svg>
  ),
  TrendingUp: () => (
    <svg className="w-5 h-5 text-teal-600" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
      <polyline points="23 6 13.5 15.5 8.5 10.5 1 18"></polyline>
      <polyline points="17 6 23 6 23 12"></polyline>
    </svg>
  ),
  Sparkles: () => (
    <svg className="w-6 h-6 text-yellow-300 mr-2" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
      <path d="M5 3a2 2 0 0 0-2 2v2a2 2 0 0 0 2 2h2a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2H5zM17 15a2 2 0 0 0-2 2v2a2 2 0 0 0 2 2h2a2 2 0 0 0 2-2v-2a2 2 0 0 0-2-2h-2zM12 3a9 9 0 0 0 0 18v-9h9v-9H12z"></path>
    </svg>
  ),
  WifiOff: ({ className = "" }: IconProps) => (
    <svg className={`w-4 h-4 text-amber-500 ${className}`} fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
      <line x1="1" y1="1" x2="23" y2="23"></line>
      <path d="M16.72 11.06A10.94 10.94 0 0 1 19 12.5"></path>
      <path d="M5 12.5a10.94 10.94 0 0 1 5.17-2.39"></path>
      <path d="M10.71 5.05A16 16 0 0 1 22.5 8"></path>
      <path d="M1.5 8a16 16 0 0 1 8.82-2.9"></path>
      <path d="M8.53 16.1a5.5 5.5 0 0 1 6.94 0"></path>
    </svg>
  ),
  Download: ({ className = "" }: IconProps) => (
    <svg className={`w-3.5 h-3.5 ${className}`} fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
      <polyline points="7 10 12 15 17 10"></polyline>
      <line x1="12" y1="15" x2="12" y2="3"></line>
    </svg>
  ),
  FileText: ({ className = "" }: IconProps) => (
    <svg className={`w-3.5 h-3.5 ${className}`} fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
      <polyline points="14 2 14 8 20 8"></polyline>
      <line x1="16" y1="13" x2="8" y2="13"></line>
      <line x1="16" y1="17" x2="8" y2="17"></line>
      <polyline points="10 9 9 9 8 9"></polyline>
    </svg>
  )
};

/**
 * Toast notifications module
 */
interface ToastContainerProps {
  toasts: Toast[];
  removeToast: (id: string) => void;
}

function ToastContainer({ toasts, removeToast }: ToastContainerProps) {
  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-3 max-w-sm w-full px-4">
      {toasts.map(toast => {
        const isError = toast.type === "error";
        const isWarning = toast.type === "warning";
        const bgClass = isError 
          ? "bg-red-50 border-red-200 text-red-950 shadow-md"
          : isWarning
          ? "bg-amber-50 border-amber-200 text-amber-950 shadow-md"
          : "bg-teal-50 border-teal-200 text-teal-950 shadow-md";
        
        const accentLine = isError 
          ? "bg-red-500" 
          : isWarning 
          ? "bg-amber-500" 
          : "bg-teal-500";

        return (
          <div 
            key={toast.id}
            className={`flex items-stretch rounded-xl border p-4 ${bgClass} transition-all duration-300 relative overflow-hidden`}
          >
            <div className={`absolute left-0 top-0 bottom-0 w-1.5 ${accentLine}`}></div>
            <div className="flex items-start gap-3 w-full pr-4 pl-1">
              <div className="mt-0.5">
                {isError ? <Icons.Alert /> : <Icons.Coffee />}
              </div>
              <div className="flex-1 text-sm font-medium leading-relaxed">
                {toast.message}
              </div>
            </div>
            <button 
              onClick={() => removeToast(toast.id)}
              className="absolute right-3 top-3 text-slate-400 hover:text-slate-600 transition-colors"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <line x1="18" y1="6" x2="6" y2="18"></line>
                <line x1="6" y1="6" x2="18" y2="18"></line>
              </svg>
            </button>
          </div>
        );
      })}
    </div>
  );
}

/**
 * Form components for Ordering or Editing Drink
 */
interface OrderFormProps {
  menu: MenuItem[];
  onSubmit: (formData: any) => void;
  initialData: Order | null;
  onCancelEdit: () => void;
  isSubmitting: boolean;
}

function OrderForm({ 
  menu, 
  onSubmit, 
  initialData = null, 
  onCancelEdit,
  isSubmitting 
}: OrderFormProps) {
  const isEditing = !!initialData;
  
  const [name, setName] = useState("");
  const [selectedDrink, setSelectedDrink] = useState<MenuItem | null>(null);
  const [sugar, setSugar] = useState("半糖");
  const [ice, setIce] = useState("少冰");
  const [quantity, setQuantity] = useState(1);
  
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");

  // Remember name option from localstorage
  useEffect(() => {
    const cachedName = localStorage.getItem("last_order_name");
    if (cachedName && !isEditing) {
      setName(cachedName);
    }
  }, [isEditing]);

  // Categories extraction
  const categories = useMemo(() => {
    const list = ["All"];
    menu.forEach(item => {
      if (item.category && !list.includes(item.category)) {
        list.push(item.category);
      }
    });
    return list;
  }, [menu]);

  // Populating fields whenever initialData (edit object) changes
  useEffect(() => {
    if (initialData) {
      setName(initialData.name || "");
      setSugar(initialData.sugar || "半糖");
      setIce(initialData.ice || "少冰");
      setQuantity(initialData.quantity || 1);
      
      // Match selected drink from menu
      const matched = menu.find(m => m.name === initialData.drink);
      if (matched) {
        setSelectedDrink(matched);
      } else {
        // If drink is custom
        setSelectedDrink({ name: initialData.drink, price: initialData.totalPrice / initialData.quantity, category: "", description: "原訂單飲料項目" });
      }
    } else {
      // Clear form context on clearing editing state
      setSelectedDrink(null);
      setSugar("半糖");
      setIce("少冰");
      setQuantity(1);
    }
  }, [initialData, menu]);

  // Search & select drinks filter
  const filteredMenu = useMemo(() => {
    return menu.filter(item => {
      const matchQuery = item.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                         (item.description && item.description.toLowerCase().includes(searchQuery.toLowerCase()));
      const matchCategory = selectedCategory === "All" || item.category === selectedCategory;
      return matchQuery && matchCategory;
    });
  }, [menu, searchQuery, selectedCategory]);

  // Total Price Calculation
  const totalPrice = useMemo(() => {
    if (!selectedDrink) return 0;
    return selectedDrink.price * quantity;
  }, [selectedDrink, quantity]);

  // Handle Form Submit
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!name.trim()) {
      return;
    }
    if (!selectedDrink) {
      return;
    }

    // Cache name to LocalStorage for frictionless future ordering
    localStorage.setItem("last_order_name", name.trim());

    // Prepare object
    const orderData: any = {
      name: name.trim(),
      drink: selectedDrink.name,
      sugar: sugar,
      ice: ice,
      quantity: Number(quantity),
      totalPrice: totalPrice
    };

    if (isEditing && initialData) {
      orderData.orderId = initialData.orderId;
    }

    onSubmit(orderData);
  };

  // Handle manual resets
  const handleReset = () => {
    setSelectedDrink(null);
    setSugar("半糖");
    setIce("少冰");
    setQuantity(1);
    setSearchQuery("");
    setSelectedCategory("All");
    if (onCancelEdit) onCancelEdit();
  };

  return (
    <div id="ordering-form-card" className="bg-white rounded-xl border border-black/15 p-6 md:p-8 transition-all duration-300 relative">
      
      <div className="flex justify-between items-center mb-6 pb-4 border-b border-black/5">
        <div>
          <span className="text-[10px] font-bold tracking-[0.2em] text-neutral-400 uppercase block mb-1">
            {isEditing ? "01. MODIFY ENTRY" : "01. NEW ORDER"}
          </span>
          <h2 className="text-xl font-serif font-bold text-black/80 flex items-center gap-2">
            {isEditing ? "修改點單品項" : "挑選今日飲品"}
          </h2>
        </div>
        {isEditing && (
          <span className="text-[10px] uppercase tracking-wider px-3 py-1 bg-zinc-950 font-bold rounded text-white animate-pulse">
            Editing
          </span>
        )}
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* 1. Ordering Name */}
        <div>
          <label className="block text-[11px] font-bold uppercase tracking-[0.15em] text-neutral-400 mb-2">
            訂購人姓名 <span className="text-red-500 ml-0.5 font-bold">*</span>
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="例如：王大明 / 業務部 Cathy"
            className="w-full px-4 py-3 bg-stone-50 border border-stone-200/60 rounded-md focus:outline-none focus:border-black focus:bg-white transition-all text-sm font-medium placeholder:text-stone-400"
            required
          />
        </div>

        {/* 2. Drink Menu Picker */}
        <div>
          <label className="block text-[11px] font-bold uppercase tracking-[0.15em] text-neutral-400 mb-2">
            飲品品項 <span className="text-red-500 ml-0.5 font-bold">*</span>
          </label>
          
          {/* Highlight chosen drink */}
          {selectedDrink ? (
            <div className="mb-3 border border-black bg-zinc-950 text-white rounded-md p-4 flex items-center justify-between transition-all duration-300">
              <div className="flex-1 min-w-0 pr-3">
                <span className="text-[9px] font-bold uppercase tracking-widest text-[#b7a988] bg-zinc-900 border border-zinc-800 px-2.5 py-0.5 rounded">
                  {selectedDrink.category || "自訂"}
                </span>
                <h3 className="font-serif font-bold text-base mt-2 truncate text-stone-100">{selectedDrink.name}</h3>
                <p className="text-[11px] text-zinc-400 mt-1 truncate">{selectedDrink.description || "美味人氣首選調飲"}</p>
              </div>
              <div className="text-right shrink-0">
                <div className="text-stone-100 font-extrabold text-base font-mono">${selectedDrink.price}</div>
                <button
                  type="button"
                  onClick={() => setSelectedDrink(null)}
                  className="text-[10px] text-[#b7a988] hover:text-white font-bold tracking-wider uppercase mt-1.5 transition-all block text-right"
                >
                  重新選擇
                </button>
              </div>
            </div>
          ) : (
            <div className="border border-black/10 rounded-md p-3.5 bg-stone-100/50 space-y-3">
              {/* Category tabs */}
              <div className="flex gap-1.5 overflow-x-auto pb-1.5 scrollbar-none">
                {categories.map(cat => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className={`text-[10px] font-bold tracking-wider px-3 py-1 rounded transition-all uppercase whitespace-nowrap ${
                      selectedCategory === cat 
                        ? "bg-zinc-950 text-white" 
                        : "bg-white border border-black/5 text-[#1A1A1A]/60 hover:text-black hover:bg-[#FAF9F6]"
                    }`}
                  >
                    {cat === "All" ? "ALL / 全部" : cat}
                  </button>
                ))}
              </div>

              {/* Filter Search bar */}
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-zinc-400 scale-75">
                  <Icons.Search />
                </span>
                <input
                  type="text"
                  placeholder="尋找特定風味、品項..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-8 pr-4 py-2 text-xs bg-white rounded border border-black/10 focus:outline-none focus:border-black transition-colors"
                />
              </div>

              {/* Scrollable menu window */}
              <div className="max-h-[180px] overflow-y-auto divide-y divide-black/5 pr-1">
                {filteredMenu.length > 0 ? (
                  filteredMenu.map(item => (
                    <div
                      key={item.name}
                      onClick={() => setSelectedDrink(item)}
                      className="py-2 hover:bg-black hover:text-white hover:px-2 rounded-md cursor-pointer flex justify-between items-center transition-all group duration-150"
                    >
                      <div className="flex-1 pr-3 min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="font-bold text-xs text-[#1A1A1A]/90 group-hover:text-inherit transition-colors truncate">{item.name}</span>
                          <span className="text-[9px] bg-black/5 group-hover:bg-white/10 text-black/50 group-hover:text-white/70 px-1 py-0.2 rounded font-mono shrink-0">
                            {item.category}
                          </span>
                        </div>
                        <p className="text-[10px] text-zinc-400 group-hover:text-zinc-300 truncate mt-0.5">{item.description}</p>
                      </div>
                      <div className="font-bold text-xs text-black/80 group-hover:text-white font-mono shrink-0">
                        ${item.price}
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="py-8 text-center text-xs text-[#1A1A1A]/40 font-serif italic">
                    No matches found / 查無此風味飲品
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* 3. Sugar Choice Buttons */}
        <div>
          <label className="block text-[11px] font-bold uppercase tracking-[0.15em] text-neutral-400 mb-2">
            糖分定製
          </label>
          <div className="grid grid-cols-5 gap-1 bg-stone-100 p-0.5 rounded-md border border-neutral-200/40">
            {SWEETNESS_OPTIONS.map((level) => {
              const isActive = sugar === level;
              return (
                <button
                  key={level}
                  type="button"
                  onClick={() => setSugar(level)}
                  className={`py-1.5 text-[11px] font-bold rounded text-center transition-all duration-150 ${
                    isActive
                      ? "bg-zinc-950 text-white"
                      : "text-neutral-500 hover:text-black hover:bg-white"
                  }`}
                >
                  {level}
                </button>
              );
            })}
          </div>
        </div>

        {/* 4. Ice Choice Buttons */}
        <div>
          <label className="block text-[11px] font-bold uppercase tracking-[0.15em] text-neutral-400 mb-2">
            溫度調配
          </label>
          <div className="grid grid-cols-5 gap-1 bg-stone-100 p-0.5 rounded-md border border-neutral-200/40">
            {ICE_OPTIONS.map((level) => {
              const isActive = ice === level;
              return (
                <button
                  key={level}
                  type="button"
                  onClick={() => setIce(level)}
                  className={`py-1.5 text-[11px] font-bold rounded text-center transition-all duration-150 ${
                    isActive
                      ? "bg-zinc-950 text-white"
                      : "text-neutral-500 hover:text-black hover:bg-white"
                  }`}
                >
                  {level}
                </button>
              );
            })}
          </div>
        </div>

        {/* 5. Quantity Controls & Live Total */}
        <div className="flex items-center justify-between pt-4 border-t border-black/10">
          <div>
            <label className="block text-[9px] font-bold text-black/40 uppercase tracking-widest mb-1.5">
              訂購個數 / QUANTITY
            </label>
            <div className="flex items-center gap-1 bg-stone-100 rounded-md p-0.5 border border-black/5">
              <button
                type="button"
                onClick={() => setQuantity(prev => Math.max(1, prev - 1))}
                className="p-1 px-2 text-[#1A1A1A]/80 hover:bg-white rounded hover:text-black transition-all"
              >
                <Icons.Minus className="scale-75" />
              </button>
              <span className="w-8 text-center font-bold text-[#1A1A1A] text-xs font-mono">
                {quantity}
              </span>
              <button
                type="button"
                onClick={() => setQuantity(prev => Math.min(20, prev + 1))}
                className="p-1 px-2 text-[#1A1A1A]/80 hover:bg-white rounded hover:text-black transition-all"
              >
                <Icons.Plus className="scale-75" />
              </button>
            </div>
          </div>

          <div className="text-right">
            <span className="block text-[9px] font-bold text-black/40 uppercase tracking-widest mb-1">
              總金額預估 / SUBTOTAL
            </span>
            <span className="text-2xl font-bold text-black font-mono tracking-tight">
              <span className="text-sm font-bold mr-0.5">$</span>
              {totalPrice}
            </span>
          </div>
        </div>

        {/* 6. Form Submission Buttons */}
        <div className="flex gap-3 pt-2">
          {isEditing ? (
            <>
              <button
                type="button"
                onClick={handleReset}
                className="flex-1 py-3 border border-black/10 text-neutral-600 font-bold rounded-md hover:text-black hover:border-black active:scale-[0.99] transition-all text-xs uppercase tracking-wider"
              >
                放棄編輯
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="flex-[2] py-3 bg-zinc-950 hover:bg-black text-white font-bold rounded-md active:scale-[0.99] disabled:opacity-50 transition-all flex items-center justify-center gap-2 text-xs uppercase tracking-wider"
              >
                {isSubmitting ? (
                  <div className="w-3 h-3 border border-white border-t-transparent rounded-full animate-spin"></div>
                ) : (
                  <Icons.Check className="scale-90" />
                )}
                變更登記項目
              </button>
            </>
          ) : (
            <button
              type="submit"
              disabled={isSubmitting || !selectedDrink}
              className="w-full py-4 bg-zinc-950 hover:bg-black text-white font-bold tracking-[0.2em] uppercase rounded-md shadow-sm disabled:bg-neutral-100 disabled:text-neutral-400 active:scale-[0.99] transition-all flex items-center justify-center gap-2 text-xs"
            >
              {isSubmitting ? (
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              ) : (
                <span>送出茶飲登記</span>
              )}
            </button>
          )}
        </div>
      </form>
    </div>
  );
}

/**
 * Today's Orders list view
 */
interface OrderListProps {
  orders: Order[];
  onEdit: (order: Order) => void;
  onDelete: (orderId: string) => void;
  isSubmitting: boolean;
  addToast: (type: "success" | "error" | "warning", message: string) => void;
}

function OrderList({ 
  orders, 
  onEdit, 
  onDelete, 
  isSubmitting,
  addToast
}: OrderListProps) {
  const [searchTerm, setSearchTerm] = useState("");
  
  // Keep track of which ID is pending delete confirmation
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // Micro statistics calculation for export context
  const localStats = useMemo(() => {
    const totalCups = orders.reduce((sum, o) => sum + o.quantity, 0);
    const totalAmount = orders.reduce((sum, o) => sum + o.totalPrice, 0);
    const uniquePeopleCount = new Set(orders.map(o => o.name)).size;
    return { totalCups, totalAmount, uniquePeopleCount };
  }, [orders]);

  // Filtering orders by name or drink
  const filteredOrders = useMemo(() => {
    return orders.filter(item => {
      const matchName = item.name.toLowerCase().includes(searchTerm.toLowerCase());
      const matchDrink = item.drink.toLowerCase().includes(searchTerm.toLowerCase());
      return matchName || matchDrink;
    });
  }, [orders, searchTerm]);

  // Download orders list as standard UTF-8 CSV with Excel BOM compatibility
  const handleDownloadCSV = () => {
    if (orders.length === 0) {
      addToast("warning", "目前尚無登記項目，無法下載。");
      return;
    }
    
    // Create CSV rows
    const headers = ["訂購人", "飲品品項", "糖分", "溫度", "數量", "單價", "總金額"];
    const csvRows = [headers.join(",")];
    
    orders.forEach(o => {
      const unitPrice = o.quantity > 0 ? o.totalPrice / o.quantity : 0;
      const nameEscaped = `"${o.name.replace(/"/g, '""')}"`;
      const drinkEscaped = `"${o.drink.replace(/"/g, '""')}"`;
      
      csvRows.push([
        nameEscaped,
        drinkEscaped,
        o.sugar,
        o.ice,
        o.quantity,
        unitPrice,
        o.totalPrice
      ].join(","));
    });

    const csvContent = "\uFEFF" + csvRows.join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    
    const today = new Date().toISOString().slice(0, 10);
    link.setAttribute("download", `辦公室飲料點單明細_${today}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    addToast("success", "📊 點單 CSV 檔案下載成功！可用 Excel 直接開啟。");
  };

  // Download copy layout as formatted pure TXT file
  const handleDownloadTXT = () => {
    if (orders.length === 0) {
      addToast("warning", "目前尚無登記項目，無法下載。");
      return;
    }

    const summary: Record<string, number> = {};
    orders.forEach(o => {
      const key = `${o.drink} (${o.sugar}/${o.ice})`;
      summary[key] = (summary[key] || 0) + o.quantity;
    });

    const d = new Date();
    const dateStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    
    let txtContent = `🥤 辦公室飲料團購彙整點單名冊 (${dateStr})\n`;
    txtContent += `====================================\n\n`;
    txtContent += `【今日對帳總覽】\n`;
    txtContent += `• 登記總杯數：${localStats.totalCups} 杯\n`;
    txtContent += `• 訂單總金額：$${localStats.totalAmount} 元\n`;
    txtContent += `• 登記總人數：${localStats.uniquePeopleCount} 人\n\n`;
    
    txtContent += `【店家點餐彙整清單】\n`;
    Object.entries(summary).forEach(([desc, qty], index) => {
      txtContent += `${index + 1}. ${desc} x ${qty} 杯\n`;
    });
    
    txtContent += `\n【詳細登記每人明細】\n`;
    orders.forEach((o, index) => {
      txtContent += `${index + 1}. [${o.name}] 點了：${o.drink} (${o.sugar}/${o.ice}) x ${o.quantity} 杯 (共 $${o.totalPrice} 元)\n`;
    });

    txtContent += `\n====================================\n`;
    txtContent += `(本對帳單彙整報告由「辦公室飲料點單系統」自動下載生成)`;

    const blob = new Blob([txtContent], { type: "text/plain;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    
    const today = new Date().toISOString().slice(0, 10);
    link.setAttribute("download", `辦公室飲料彙整報告_${today}.txt`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    addToast("success", "📝 彙整點餐文字報告 (.txt) 下載成功！");
  };

  // Seamless Copy text layout layout
  const handleCopyTXT = () => {
    if (orders.length === 0) {
      addToast("warning", "目前尚無登記項目，無法複製。");
      return;
    }

    const summary: Record<string, number> = {};
    orders.forEach(o => {
      const key = `${o.drink} (${o.sugar}/${o.ice})`;
      summary[key] = (summary[key] || 0) + o.quantity;
    });

    const d = new Date();
    const dateStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    
    let txtContent = `🥤 辦公室飲料團購彙整點單 (${dateStr})\n`;
    txtContent += `====================================\n`;
    txtContent += `• 總杯數：${localStats.totalCups} 杯\n`;
    txtContent += `• 總金額：$${localStats.totalAmount} 元\n\n`;
    
    txtContent += `【點餐彙整】\n`;
    Object.entries(summary).forEach(([desc, qty]) => {
      txtContent += `• ${desc} x ${qty} 杯\n`;
    });
    
    txtContent += `\n【明細清單】\n`;
    orders.forEach((o, index) => {
      txtContent += `${index + 1}. ${o.name}：${o.drink} (${o.sugar}/${o.ice}) x ${o.quantity} 杯\n`;
    });

    navigator.clipboard.writeText(txtContent).then(() => {
      addToast("success", "📋 已成功複製彙整報表！可直接至 Line/Slack 貼上送出！");
    }).catch(err => {
      console.error("Clipboard copy failed:", err);
      addToast("error", "複製失敗，您的瀏覽器可能限制了複製權限。");
    });
  };

  return (
    <div className="bg-white rounded-xl border border-black/15 p-6 md:p-8 min-h-[400px] flex flex-col transition-all duration-300">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 pb-4 border-b border-black/5">
        <div>
          <span className="text-[10px] font-bold tracking-[0.2em] text-neutral-400 uppercase block mb-1">
            02. REGISTRY DETAIL
          </span>
          <h2 className="text-xl font-serif font-bold text-black/80 flex items-center gap-2">
            本日茶飲登記對帳
            <span className="bg-black text-white text-[9px] px-2 py-0.5 rounded font-mono font-bold uppercase tracking-wider">
              {orders.length} ITEMS
            </span>
          </h2>
        </div>

        {/* 搜尋欄與下載按鈕區排 */}
        {orders.length > 0 && (
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
            {/* Search */}
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-zinc-400 scale-75">
                <Icons.Search />
              </span>
              <input
                type="text"
                placeholder="尋找登記人或茶飲品項..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full sm:w-36 pl-8 pr-4 py-2 text-xs bg-[#FAF9F6] rounded border border-black/10 focus:outline-none focus:border-black transition-colors"
              />
            </div>
            
            {/* Export buttons block */}
            <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none">
              <button
                type="button"
                onClick={handleDownloadCSV}
                className="flex-1 sm:flex-none flex items-center justify-center gap-1 px-2.5 py-1.5 bg-[#FAF9F6] border border-black/10 hover:border-black hover:bg-neutral-50 active:scale-95 text-[11px] font-bold text-neutral-700 rounded transition-all cursor-pointer whitespace-nowrap"
                title="下載 Excel CSV 點單檔案對帳"
              >
                <Icons.Download className="scale-75 text-amber-800" />
                <span>Excel CSV</span>
              </button>
              <button
                type="button"
                onClick={handleCopyTXT}
                className="flex-1 sm:flex-none flex items-center justify-center gap-1 px-2.5 py-1.5 bg-zinc-950 border border-zinc-900 hover:bg-black active:scale-95 text-[11px] font-bold text-[#FAF9F6] rounded transition-all cursor-pointer whitespace-nowrap"
                title="一鍵複製對帳彙整，方便至 Line 或 Slack 群組團購貼上"
              >
                <Icons.Check className="scale-75 text-amber-300" />
                <span>複製點單</span>
              </button>
              <button
                type="button"
                onClick={handleDownloadTXT}
                className="flex-1 sm:flex-none flex items-center justify-center gap-1 px-2.5 py-1.5 bg-[#FAF9F6] border border-black/10 hover:border-black hover:bg-neutral-50 active:scale-95 text-[11px] font-bold text-neutral-700 rounded transition-all cursor-pointer whitespace-nowrap"
                title="下載為店家純文字點餐簡報檔"
              >
                <Icons.FileText className="scale-75 text-zinc-600" />
                <span>下載 TXT</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Render content dynamically depending on order volume */}
      {orders.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center py-16 px-4 text-center border border-dashed border-black/15 rounded bg-stone-50/50">
          <div className="w-12 h-12 bg-black text-white rounded-full flex items-center justify-center mb-4 text-xl">
            🥤
          </div>
          <h3 className="font-serif font-bold text-black/80 text-base">本日登記名冊虛位以待</h3>
          <p className="text-xs text-stone-400 mt-2 max-w-[300px] leading-relaxed">
            目前尚未有登記紀錄。請使用左側定製面板登載本日第一筆茶飲品項，開啟完美的下半天。
          </p>
          <button 
            onClick={() => {
              const input = document.getElementById("ordering-form-card");
              if (input) input.scrollIntoView({ behavior: 'smooth' });
            }}
            className="mt-5 text-[10px] font-bold tracking-wider text-black bg-white border border-black/15 px-4 py-2 rounded hover:bg-neutral-100 transition-all font-sans uppercase"
          >
            開始本日登記
          </button>
        </div>
      ) : filteredOrders.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center py-16 text-center text-slate-400">
          <p className="text-sm font-medium">沒有找到符合 「{searchTerm}」 的訂單項目</p>
          <button 
            onClick={() => setSearchTerm("")}
            className="mt-2 text-xs font-bold text-teal-600 hover:underline"
          >
            清除關鍵字
          </button>
        </div>
      ) : (
        <div className="flex-1 overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[500px]">
            <thead>
              <tr className="border-b border-black text-[10px] font-bold text-neutral-400 uppercase tracking-[0.12em]">
                <th className="pb-3 pl-2 w-24">訂購人 / BUYER</th>
                <th className="pb-3 pr-2">飲品品項 / ITEM</th>
                <th className="pb-3 text-center w-36">規格狀態 / SPECS</th>
                <th className="pb-3 text-center w-16">數量</th>
                <th className="pb-3 text-right w-20">總金額</th>
                <th className="pb-3 text-center w-28">管理 & 變更</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1A1A1A]/5 text-sm">
              {filteredOrders.map(order => {
                const isDeletingNow = confirmDeleteId === order.orderId;
                
                // Sugar/Ice Tags formatting
                const sugarStyle = order.sugar === "無糖" 
                  ? "bg-stone-100 text-stone-500 border border-stone-200/50" 
                  : "bg-[#FAF9F6] text-black border border-black/10";
                
                const iceStyle = order.ice === "去冰" 
                  ? "bg-stone-100 text-stone-500 border border-stone-200/50" 
                  : "bg-zinc-900 text-[#FAF9F6]";

                return (
                  <tr 
                    key={order.orderId}
                    className="hover:bg-stone-50/40 group transition-colors duration-150"
                  >
                    {/* Column 1: Buyer Name */}
                    <td className="py-4 pl-2 font-bold text-black/90">
                      <span className="truncate block max-w-[90px]" title={order.name}>
                        {order.name}
                      </span>
                    </td>

                    {/* Column 2: Drink Chosen */}
                    <td className="py-4 pr-2">
                      <span className="font-serif font-bold text-black group-hover:text-amber-700 transition-colors block text-sm">
                        {order.drink}
                      </span>
                    </td>

                    {/* Column 3: Custom Badges */}
                    <td className="py-4 text-center">
                      <div className="flex items-center justify-center gap-1 font-sans">
                        <span className={`text-[9px] font-bold px-2 py-0.5 rounded ${sugarStyle}`}>
                          {order.sugar}
                        </span>
                        <span className={`text-[9px] font-bold px-2 py-0.5 rounded ${iceStyle}`}>
                          {order.ice}
                        </span>
                      </div>
                    </td>

                    {/* Column 4: Quantity */}
                    <td className="py-4 text-center font-bold text-stone-600 font-serif">
                      {order.quantity} <span className="text-[10px] text-neutral-400 font-sans">杯</span>
                    </td>

                    {/* Column 5: Price */}
                    <td className="py-4 text-right font-bold text-black font-mono">
                      ${order.totalPrice}
                    </td>

                    {/* Column 6: Actions with double check mechanism */}
                    <td className="py-4 text-center">
                      {isDeletingNow ? (
                        <div className="flex items-center justify-center gap-1 min-w-[90px]">
                          <button
                            onClick={() => onDelete(order.orderId)}
                            disabled={isSubmitting}
                            className="px-2 py-1 bg-neutral-900 hover:bg-black text-white text-[9px] font-bold rounded"
                          >
                            確定
                          </button>
                          <button
                            onClick={() => setConfirmDeleteId(null)}
                            className="px-2 py-1 bg-stone-100 text-stone-600 text-[9px] font-bold rounded"
                          >
                            取消
                          </button>
                        </div>
                      ) : (
                        <div className="flex items-center justify-center gap-1 opacity-60 group-hover:opacity-100 transition-opacity">
                          <button
                            onClick={() => onEdit(order)}
                            className="p-1.5 rounded text-neutral-500 hover:text-black hover:bg-neutral-100 transition-all font-bold"
                            title="編輯此筆訂單"
                          >
                            <Icons.Edit className="scale-75" />
                          </button>
                          <button
                            onClick={() => setConfirmDeleteId(order.orderId)}
                            className="p-1.5 rounded text-neutral-500 hover:text-red-600 hover:bg-red-50 transition-all font-bold"
                            title="刪除此筆訂單"
                          >
                            <Icons.Trash className="scale-75" />
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

/**
 * Primary App Shell Component
 */
export default function App() {
  const [menu, setMenu] = useState<MenuItem[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const [editingOrder, setEditingOrder] = useState<Order | null>(null);
  const [isOfflineMode, setIsOfflineMode] = useState(false);
  const [toasts, setToasts] = useState<Toast[]>([]);

  // Today's formatted Date string
  const todayDateString = useMemo(() => {
    const d = new Date();
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    const dayNames = ["星期日", "星期一", "星期二", "星期三", "星期四", "星期五", "星期六"];
    const dayOfWeek = dayNames[d.getDay()];
    return `${year}-${month}-${day} (${dayOfWeek})`;
  }, []);

  // Statistics calculations
  const stats = useMemo(() => {
    const totalCups = orders.reduce((sum, o) => sum + o.quantity, 0);
    const totalAmount = orders.reduce((sum, o) => sum + o.totalPrice, 0);
    
    // Count uniq buyers
    const uniquePeopleList = new Set(orders.map(o => o.name));
    const uniquePeopleCount = uniquePeopleList.size;

    // Count mock favorite beverages
    const beveragesCounter: Record<string, number> = {};
    orders.forEach(o => {
      beveragesCounter[o.drink] = (beveragesCounter[o.drink] || 0) + o.quantity;
    });
    
    let popularDrink = "無";
    let maxCount = 0;
    Object.entries(beveragesCounter).forEach(([name, count]) => {
      if (count > maxCount) {
        maxCount = count;
        popularDrink = name;
      }
    });

    return {
      totalCups,
      totalAmount,
      uniquePeopleCount,
      popularDrink: maxCount > 0 ? `${popularDrink} (${maxCount}杯)` : "無"
    };
  }, [orders]);

  // Add dynamic slide toasts
  const addToast = (type: "success" | "error" | "warning", message: string) => {
    const newId = Date.now() + Math.random().toString();
    setToasts(prev => [...prev, { id: newId, type, message }]);
    
    // Auto remove in 3.5s
    setTimeout(() => {
      removeToast(newId);
    }, 3500);
  };

  const removeToast = (id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  };

  // Load Sheets Data
  const loadData = async () => {
    setIsLoading(true);
    try {
      const response = await fetch(API_URL);
      if (!response.ok) throw new Error("無回應或後端連線異常");
      const data = await response.json();
      
      if (data && typeof data === 'object') {
        setMenu(data.menu && data.menu.length > 0 ? data.menu : DEFAULT_MENU);
        setOrders(data.orders || []);
        setIsOfflineMode(false);
      } else {
        throw new Error("回傳格式異常");
      }
    } catch (err) {
      console.warn("GAS backend unreachable, activating localStorage mode:", err);
      setIsOfflineMode(true);
      
      // Fallback to local storage
      const stored = localStorage.getItem("office_drink_orders");
      if (stored) {
        try {
          setOrders(JSON.parse(stored));
        } catch {
          setOrders([]);
        }
      } else {
        setOrders([]);
      }
      setMenu(DEFAULT_MENU);
      addToast("warning", "目前為[離線模擬模式] (在 API 綁定或跨網域限制時正常啟用，資料儲存於本機)");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Create / Edit order execution
  const handleFormSubmit = async (formData: any) => {
    setIsSubmitting(true);
    const action = editingOrder ? "update" : "create";
    
    if (isOfflineMode) {
      // Play Offline
      let updatedList = [...orders];
      if (action === "create") {
        const mockId = "off-" + Math.random().toString(36).substr(2, 9);
        const newOrder = {
          orderId: mockId,
          timestamp: new Date().toISOString(),
          ...formData
        };
        updatedList.push(newOrder);
        addToast("success", `🧁 已成功為 ${formData.name} 新增點單！`);
      } else {
        updatedList = updatedList.map(item => 
          item.orderId === formData.orderId ? { ...item, ...formData, timestamp: new Date().toISOString() } : item
        );
        addToast("success", `✨ 已更新 ${formData.name} 的修改項目！`);
      }
      
      setOrders(updatedList);
      localStorage.setItem("office_drink_orders", JSON.stringify(updatedList));
      
      // Clear edit mode
      setEditingOrder(null);
      setIsSubmitting(false);
      return;
    }

    // Live API execution
    try {
      const res = await fetch(API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "text/plain;charset=utf-8"
        },
        body: JSON.stringify({
          action: action,
          data: formData
        })
      });
      const result = await res.json();
      if (result && result.status === "success") {
        addToast("success", editingOrder ? `🎉 成功修改 ${formData.name} 的點單！` : `🚀 成功新增 ${formData.name} 的點單！`);
        setEditingOrder(null);
        await loadData();
      } else {
        throw new Error(result ? result.message : "發生異常");
      }
    } catch (err: any) {
      console.error("POST action failed:", err);
      addToast("error", `送出失敗：${err.message || '連線逾時'}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Delete Order Integration
  const handleDeleteOrder = async (orderId: string) => {
    setIsSubmitting(true);
    if (isOfflineMode) {
      const updatedList = orders.filter(o => o.orderId !== orderId);
      setOrders(updatedList);
      localStorage.setItem("office_drink_orders", JSON.stringify(updatedList));
      addToast("success", "🗑️ 訂單項目已移出暫存列表！");
      setIsSubmitting(false);
      return;
    }

    try {
      const res = await fetch(API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "text/plain;charset=utf-8"
        },
        body: JSON.stringify({
          action: "delete",
          data: { orderId: orderId }
        })
      });
      const result = await res.json();
      if (result && result.status === "success") {
        addToast("success", "🗑️ 訂單項目已成功移出雲端試算表！");
        await loadData();
      } else {
        throw new Error(result ? result.message : "刪除異常");
      }
    } catch (err: any) {
      console.error("Delete call failed:", err);
      addToast("error", `刪除失敗：${err.message || '連線異常'}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Prompt Edit Mode
  const handleTriggerEdit = (item: Order) => {
    setEditingOrder(item);
    // Scroll smoothly to form container
    const formEl = document.getElementById("ordering-form-card");
    if (formEl) {
      formEl.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      
      {/* TOP BANNER */}
      <header className="border border-black bg-zinc-950 text-white p-6 md:p-8 relative overflow-hidden mb-8 rounded-md">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
          <div className="flex items-start gap-4">
            <span className="text-3xl filter drop-shadow-md">🍵</span>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl md:text-2xl font-serif font-bold tracking-tight text-stone-100">
                  辦公室飲料點單名冊
                </h1>
                {isOfflineMode && (
                  <span className="flex items-center text-[9px] bg-red-950 text-red-200 border border-red-900 px-2.5 py-0.5 rounded font-bold ml-1 animate-pulse uppercase tracking-wider">
                    <Icons.WifiOff className="scale-75 mr-1" />
                    離線暫存
                  </span>
                )}
              </div>
              <p className="text-stone-400 text-xs md:text-sm font-serif italic mt-1.5">
                即時登載與對帳運作，支援 Office Apps Script 雲端雙向同步。
              </p>
            </div>
          </div>

          {/* Action Trigger Buttons */}
          <div className="flex items-center gap-3 font-sans">
            <div className="flex items-center text-xs text-stone-300 font-bold bg-zinc-900 px-3.5 py-2 rounded border border-zinc-800">
              <span className="mr-1.5"><Icons.Calendar /></span>
              今日：{todayDateString}
            </div>
            <button
              type="button"
              onClick={loadData}
              disabled={isLoading}
              className="p-2.5 bg-zinc-900 hover:bg-zinc-800 active:scale-95 disabled:opacity-50 text-stone-300 rounded border border-zinc-800 cursor-pointer transition-all flex items-center justify-center animate-none"
              title="重新整理同步最新資料"
            >
              <Icons.Refresh className={isLoading ? "animate-spin" : "scale-90"} />
            </button>
          </div>
        </div>

        {/* LIVE DASHBOARD STATS */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-8 pt-6 border-t border-zinc-900">
          <div className="bg-zinc-900 border border-zinc-800 rounded p-4 transition-all hover:bg-zinc-900/90">
            <span className="text-[9px] uppercase font-bold text-stone-400 tracking-widest">今日採購總數 / CUPS</span>
            <p className="text-2xl font-serif font-bold mt-1 text-stone-100 tracking-tight">{stats.totalCups}<span className="text-xs font-sans font-medium text-neutral-400 ml-1">杯</span></p>
          </div>
          <div className="bg-zinc-900 border border-zinc-800 rounded p-4 transition-all hover:bg-zinc-900/90">
            <span className="text-[9px] uppercase font-bold text-stone-400 tracking-widest">今日合算金 / TOTAL</span>
            <p className="text-2xl font-serif font-bold mt-1 text-stone-100 tracking-tight font-mono">${stats.totalAmount}</p>
          </div>
          <div className="bg-zinc-900 border border-zinc-800 rounded p-4 transition-all hover:bg-zinc-900/90">
            <span className="text-[9px] uppercase font-bold text-stone-400 tracking-widest">登記人數 / PEOPLE</span>
            <p className="text-2xl font-serif font-bold mt-1 text-stone-100 tracking-tight font-mono">{stats.uniquePeopleCount}<span className="text-xs font-sans font-medium text-neutral-400 ml-1">人</span></p>
          </div>
          <div className="bg-zinc-900 border border-zinc-800 rounded p-4 transition-all hover:bg-zinc-900/90">
            <span className="text-[9px] uppercase font-bold text-[#b7a988] tracking-widest font-sans">超人氣榜首 / TOP DRINK</span>
            <p className="text-xs font-serif font-bold mt-2.5 truncate text-stone-200" title={stats.popularDrink}>
              👑 {stats.popularDrink}
            </p>
          </div>
        </div>
      </header>

      {/* MAIN GRID BLOCK */}
      {isLoading ? (
        <div className="py-24 text-center">
          <div className="w-12 h-12 border-4 border-black border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="text-slate-500 font-bold mt-4 animate-pulse">正在讀取雲端試算表資料中...</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* LEFT FORM FIELD */}
          <div className="lg:col-span-5">
            <OrderForm 
              menu={menu}
              onSubmit={handleFormSubmit}
              initialData={editingOrder}
              onCancelEdit={() => setEditingOrder(null)}
              isSubmitting={isSubmitting}
            />
          </div>

          {/* RIGHT DATA FIELD */}
          <div className="lg:col-span-7">
            <OrderList 
              orders={orders}
              onEdit={handleTriggerEdit}
              onDelete={handleDeleteOrder}
              isSubmitting={isSubmitting}
              addToast={addToast}
            />
          </div>

        </div>
      )}

      {/* TOAST PANEL */}
      <ToastContainer toasts={toasts} removeToast={removeToast} />

      {/* FOOTER NOTICE */}
      <footer className="mt-16 text-center text-slate-400 text-xs border-t border-slate-200/50 pt-6">
        <p>辦公室飲料團購小秘書 &copy; {new Date().getFullYear()} - 手機與電腦皆可流暢閱覽的最佳響應式網頁</p>
        <p className="mt-1 text-[10px]">自動連線 Google Apps Script 開發：{API_URL.substring(0, 45)}...</p>
      </footer>
    </div>
  );
}
