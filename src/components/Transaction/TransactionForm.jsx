import React, { useState, useMemo, useEffect } from 'react';
import { Plus, Minus, Trash2, Save, ArrowLeft, Search, ShoppingCart, Tag, ShoppingBag } from 'lucide-react';
import { DataManager } from '../../utils/DataManager';
import { CATEGORIES } from '../../utils/ProductData';

export default function TransactionForm({ customer, onSave, onCancel }) {
    const [cart, setCart] = useState([]);
    const [products, setProducts] = useState([]);
    const [activeCategory, setActiveCategory] = useState('All');
    const [searchQuery, setSearchQuery] = useState('');
    const [date, setDate] = useState(new Date().toISOString().split('T')[0]);

    useEffect(() => {
        setProducts(DataManager.getProducts());
    }, []);

    const filteredProducts = useMemo(() => {
        return products.filter(p => {
            const matchesCategory = activeCategory === 'All' || p.category === activeCategory;
            const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase());
            return matchesCategory && matchesSearch;
        });
    }, [activeCategory, searchQuery, products]);

    const addToCart = (product) => {
        setCart(prev => {
            const existing = prev.find(item => item.productId === product.id);
            if (existing) {
                return prev.map(item =>
                    item.productId === product.id
                        ? { ...item, quantity: item.quantity + 1, total: (item.quantity + 1) * item.price }
                        : item
                );
            }
            return [...prev, {
                id: Date.now(),
                productId: product.id,
                product: product.name,
                category: product.category,
                price: product.price,
                quantity: 1,
                total: product.price
            }];
        });
    };

    const updateQuantity = (id, delta) => {
        setCart(prev => prev.map(item => {
            if (item.id === id) {
                const newQty = Math.max(1, item.quantity + delta);
                return { ...item, quantity: newQty, total: newQty * item.price };
            }
            return item;
        }));
    };

    const removeItem = (id) => {
        setCart(prev => prev.filter(item => item.id !== id));
    };

    const cartTotal = cart.reduce((sum, item) => sum + item.total, 0);

    const handleSave = () => {
        if (cart.length === 0) return;
        DataManager.addTransaction({
            customerId: customer.id,
            date: new Date(date).toISOString(),
            items: cart,
            amountOwed: cartTotal
        });
        onSave();
    };

    return (
        <div className="flex flex-col h-[calc(100vh-140px)] gap-6 fade-in">

            {/* Header */}
            <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-4">
                    <button onClick={onCancel} className="w-8 h-8 flex items-center justify-center rounded-md border border-zinc-200 hover:bg-zinc-100 text-zinc-600 transition-colors">
                        <ArrowLeft size={16} />
                    </button>
                    <div>
                        <h2 className="text-xl font-bold tracking-tight text-zinc-900">New Sale</h2>
                        <div className="flex items-center gap-2 text-sm text-zinc-500">
                            For <span className="text-zinc-900 font-semibold px-2 py-0.5 bg-zinc-100 rounded text-xs uppercase tracking-wide">{customer.name}</span>
                        </div>
                    </div>
                </div>
                <div>
                    <input
                        type="date"
                        className="input-field w-auto text-sm"
                        value={date}
                        onChange={e => setDate(e.target.value)}
                    />
                </div>
            </div>

            <div className="flex flex-col lg:flex-row gap-6 h-full overflow-hidden">

                {/* LEFT: Product Catalog */}
                <div className="flex-1 flex flex-col gap-4 overflow-hidden h-full">
                    {/* Search & Tabs */}
                    <div className="flex flex-col gap-4 pb-2">
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" size={16} />
                            <input
                                className="input-field pl-9"
                                placeholder="Search products..."
                                value={searchQuery}
                                onChange={e => setSearchQuery(e.target.value)}
                            />
                        </div>
                        <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
                            {CATEGORIES.map(cat => (
                                <button
                                    key={cat}
                                    onClick={() => setActiveCategory(cat)}
                                    className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-all border ${activeCategory === cat
                                        ? 'bg-zinc-900 text-white border-zinc-900'
                                        : 'bg-white text-zinc-600 border-zinc-200 hover:border-zinc-300'
                                        }`}
                                >
                                    {cat}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Grid using Bento/Modern Cards */}
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 overflow-y-auto pr-1 pb-4">
                        {filteredProducts.map(product => (
                            <button
                                key={product.id}
                                onClick={() => addToCart(product)}
                                className="group relative bg-white border border-zinc-200 rounded-lg p-3 text-left transition-all hover:border-zinc-400 hover:shadow-sm active:scale-[0.98] flex flex-col h-[110px]"
                            >
                                <div className="flex justify-between items-start w-full mb-2">
                                    <div className="w-8 h-8 rounded bg-zinc-50 text-zinc-900 flex items-center justify-center font-bold text-xs border border-zinc-100 group-hover:bg-zinc-100 transition-colors">
                                        {product.name.substring(0, 2).toUpperCase()}
                                    </div>
                                    <span className="text-zinc-400 bg-zinc-50 px-1.5 py-0.5 rounded text-[10px] font-medium border border-zinc-100">
                                        {product.category.substring(0, 3).toUpperCase()}
                                    </span>
                                </div>

                                <h4 className="font-medium text-sm text-zinc-900 line-clamp-2 leading-tight mb-auto">{product.name}</h4>

                                <div className="font-mono text-zinc-900 font-bold text-sm">
                                    Rs {product.price}
                                </div>
                            </button>
                        ))}
                    </div>
                </div>

                {/* RIGHT: Cart / Bill */}
                <div className="lg:w-[380px] flex flex-col bg-white border border-zinc-200 rounded-lg h-full overflow-hidden shadow-sm">
                    <div className="p-4 border-b border-zinc-100 bg-zinc-50/50 flex justify-between items-center">
                        <h3 className="font-semibold text-zinc-900 flex items-center gap-2 text-sm uppercase tracking-wide">
                            <ShoppingCart size={16} /> Current Order
                        </h3>
                        <span className="bg-zinc-900 text-white text-xs font-bold px-2 py-0.5 rounded-full">{cart.length}</span>
                    </div>

                    <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-white">
                        {cart.length === 0 ? (
                            <div className="h-full flex flex-col items-center justify-center text-zinc-300 gap-3">
                                <ShoppingBag size={48} strokeWidth={1} />
                                <p className="text-sm">No items added</p>
                            </div>
                        ) : (
                            cart.map(item => (
                                <div key={item.id} className="group flex justify-between items-start py-2 border-b border-zinc-50 last:border-0 hover:bg-zinc-50/50 rounded px-2 -mx-2 transition-colors">
                                    <div className="flex-1 pr-2">
                                        <div className="font-medium text-sm text-zinc-900">{item.product}</div>
                                        <div className="text-xs text-zinc-400">Rs {item.price} × {item.quantity}</div>
                                    </div>
                                    <div className="flex flex-col items-end gap-1">
                                        <div className="text-sm font-bold text-zinc-900 font-mono">
                                            {item.total.toLocaleString()}
                                        </div>
                                        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                            <button onClick={() => updateQuantity(item.id, -1)} className="p-1 hover:bg-zinc-200 rounded text-zinc-500"><Minus size={12} /></button>
                                            <button onClick={() => updateQuantity(item.id, 1)} className="p-1 hover:bg-zinc-200 rounded text-zinc-500"><Plus size={12} /></button>
                                            <button onClick={() => removeItem(item.id)} className="p-1 hover:bg-red-50 text-red-400 hover:text-red-500 rounded ml-1"><Trash2 size={12} /></button>
                                        </div>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>

                    <div className="p-6 border-t border-zinc-100 bg-zinc-50">
                        <div className="flex justify-between mb-2 text-zinc-500 text-sm">
                            <span>Subtotal</span>
                            <span className="font-mono">{cartTotal.toLocaleString()}</span>
                        </div>
                        <div className="flex justify-between mb-6 text-2xl font-bold text-zinc-900 tracking-tight">
                            <span>Total</span>
                            <span className="font-mono">Rs {cartTotal.toLocaleString()}</span>
                        </div>
                        <button
                            onClick={handleSave}
                            disabled={cart.length === 0}
                            className="w-full py-3 bg-zinc-900 hover:bg-black text-white font-medium rounded-md shadow-sm disabled:opacity-50 disabled:cursor-not-allowed transition-all active:scale-[0.98] text-sm flex items-center justify-center gap-2"
                        >
                            <Save size={16} /> Complete Order
                        </button>
                    </div>
                </div>

            </div>
        </div>
    );
}
