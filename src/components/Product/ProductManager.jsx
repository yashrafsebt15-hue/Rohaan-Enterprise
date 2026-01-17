import React, { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, X, Save, Search, Package, Tag } from 'lucide-react';
import { DataManager } from '../../utils/DataManager';
import { CATEGORIES } from '../../utils/ProductData';

export default function ProductManager() {
    const [products, setProducts] = useState([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [editingProduct, setEditingProduct] = useState(null);

    // Form State
    const [formData, setFormData] = useState({
        name: '',
        category: 'Serums',
        price: '',
        stock: ''
    });

    const [isCustomCategory, setIsCustomCategory] = useState(false);

    // Compute unique categories from defaults + existing products
    const uniqueCategories = Array.from(new Set([
        ...CATEGORIES.filter(c => c !== 'All'),
        ...products.map(p => p.category)
    ])).sort();

    const handleCategoryChange = (e) => {
        const value = e.target.value;
        if (value === '___custom___') {
            setIsCustomCategory(true);
            setFormData({ ...formData, category: '' });
        } else {
            setFormData({ ...formData, category: value });
        }
    };

    useEffect(() => {
        loadProducts();
    }, []);

    const loadProducts = () => {
        setProducts(DataManager.getProducts());
    };

    const handleOpenModal = (product = null) => {
        if (product) {
            setEditingProduct(product);
            setFormData({ name: product.name, category: product.category, price: product.price, stock: product.stock || 0 });
        } else {
            setEditingProduct(null);
            setFormData({ name: '', category: 'Serums', price: '', stock: '' });
        }
        setIsModalOpen(true);
    };

    const handleSave = () => {
        if (!formData.name || !formData.price) return;

        const productToSave = {
            id: editingProduct ? editingProduct.id : null,
            name: formData.name,
            category: formData.category,
            price: Number(formData.price),
            stock: Number(formData.stock)
        };

        DataManager.saveProduct(productToSave);
        loadProducts();
        setIsModalOpen(false);
    };

    const handleDelete = (id) => {
        if (window.confirm('Are you sure you want to delete this product?')) {
            DataManager.deleteProduct(id);
            loadProducts();
        }
    };

    const filteredProducts = products.filter(p =>
        p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.category.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="flex flex-col gap-6 fade-in">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight text-zinc-900">Product Management</h1>
                    <p className="text-zinc-500">Manage your inventory items and prices.</p>
                </div>
                <button onClick={() => handleOpenModal()} className="btn btn-primary shadow-sm">
                    <Plus size={16} /> Add Product
                </button>
            </div>

            {/* Search */}
            <div className="relative w-full md:w-96">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" size={16} />
                <input
                    className="input-field pl-9"
                    placeholder="Search products..."
                    value={searchTerm}
                    onChange={e => setSearchTerm(e.target.value)}
                />
            </div>

            {/* Product List Table */}
            <div className="card p-0 overflow-hidden shadow-sm border-zinc-200">
                <div className="overflow-x-auto">
                    <table className="modern-table w-full">
                        <thead>
                            <tr>
                                <th className="pl-6 py-4 w-1/3">Product Name</th>
                                <th className="py-4">Category</th>
                                <th className="py-4 !text-right">Avl Qty</th>
                                <th className="py-4 !text-right">Price</th>
                                <th className="pr-6 py-4 w-24 text-center">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredProducts.map(product => (
                                <tr key={product.id} className="group transition-colors">
                                    <td className="pl-6 py-4">
                                        <div className="flex items-center gap-3">
                                            <div className="w-9 h-9 rounded-md bg-indigo-50 text-indigo-600 flex items-center justify-center border border-indigo-100 group-hover:bg-indigo-600 group-hover:text-white transition-colors">
                                                <Package size={18} />
                                            </div>
                                            <span className="font-semibold text-zinc-900">{product.name}</span>
                                        </div>
                                    </td>
                                    <td className="py-4">
                                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-zinc-100 text-zinc-600 border border-zinc-200">
                                            {product.category}
                                        </span>
                                    </td>
                                    <td className="py-4 text-right">
                                        <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${product.stock > 10 ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'}`}>
                                            {product.stock || 0}
                                        </span>
                                    </td>
                                    <td className="py-4 text-right font-mono font-medium text-zinc-900">
                                        Rs {product.price.toLocaleString()}
                                    </td>
                                    <td className="pr-6 py-4">
                                        <div className="flex justify-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                            <button
                                                onClick={() => handleOpenModal(product)}
                                                className="p-1.5 hover:bg-indigo-50 rounded text-zinc-400 hover:text-indigo-600 transition-colors"
                                                title="Edit"
                                            >
                                                <Edit size={16} />
                                            </button>
                                            <button
                                                onClick={() => handleDelete(product.id)}
                                                className="p-1.5 hover:bg-red-50 rounded text-zinc-400 hover:text-red-600 transition-colors"
                                                title="Delete"
                                            >
                                                <Trash2 size={16} />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                            {filteredProducts.length === 0 && (
                                <tr>
                                    <td colSpan="4" className="py-12 text-center text-zinc-400">
                                        No products found.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 bg-zinc-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-in fade-in duration-200">
                    <div className="bg-white w-full max-w-lg rounded-xl shadow-2xl border border-zinc-200 overflow-hidden animate-in zoom-in-95 duration-200" onClick={e => e.stopPropagation()}>

                        {/* Header */}
                        <div className="px-6 py-5 border-b border-zinc-100 flex justify-between items-start bg-zinc-50/50">
                            <div className="flex gap-4">
                                <div className="p-3 bg-indigo-50 text-indigo-600 rounded-lg border border-indigo-100 mb-auto">
                                    <Package size={24} />
                                </div>
                                <div>
                                    <h2 className="text-xl font-bold text-zinc-900 tracking-tight">
                                        {editingProduct ? 'Update Product' : 'Add New Product'}
                                    </h2>
                                    <p className="text-sm text-zinc-500 mt-1">
                                        {editingProduct ? 'Modify details for this inventory item.' : 'Add a new item to your inventory.'}
                                    </p>
                                </div>
                            </div>
                            <button onClick={() => setIsModalOpen(false)} className="text-zinc-400 hover:text-zinc-600 hover:bg-zinc-100 p-2 rounded-lg transition-colors">
                                <X size={20} />
                            </button>
                        </div>

                        {/* Body */}
                        <div className="p-6 flex flex-col gap-5">
                            {/* Name Input */}
                            <div>
                                <label className="block text-xs font-bold text-zinc-500 uppercase tracking-wider mb-2">Product Name</label>
                                <div className="relative group">
                                    <div className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400 group-focus-within:text-indigo-500 transition-colors pointer-events-none">
                                        <Tag size={18} />
                                    </div>
                                    <input
                                        className="input-field pl-10"
                                        placeholder="e.g. Glow Serum 50ml"
                                        value={formData.name}
                                        onChange={e => setFormData({ ...formData, name: e.target.value })}
                                        autoFocus
                                    />
                                </div>
                            </div>

                            {/* Category Input */}
                            <div>
                                <label className="block text-xs font-bold text-zinc-500 uppercase tracking-wider mb-2">Category</label>
                                {isCustomCategory ? (
                                    <div className="flex gap-2 animate-in fade-in slide-in-from-left-2">
                                        <input
                                            className="input-field flex-1"
                                            placeholder="Enter new category name..."
                                            value={formData.category}
                                            onChange={e => setFormData({ ...formData, category: e.target.value })}
                                            autoFocus
                                        />
                                        <button
                                            onClick={() => { setIsCustomCategory(false); setFormData({ ...formData, category: 'Serums' }); }}
                                            className="btn btn-secondary px-3"
                                            title="Cancel custom category"
                                        >
                                            <X size={16} />
                                        </button>
                                    </div>
                                ) : (
                                    <select
                                        className="input-field w-full appearance-none bg-[url('data:image/svg+xml;charset=US-ASCII,%3Csvg%20width%3D%2220%22%20height%3D%2220%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%3Cpath%20d%3D%22M5%207l5%205%205-5%22%20stroke%3D%22%236b7280%22%20stroke-width%3D%222%22%20fill%3D%22none%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%2F%3E%3C%2Fsvg%3E')] bg-[length:20px_20px] bg-[right_0.75rem_center] bg-no-repeat pr-10"
                                        value={formData.category}
                                        onChange={handleCategoryChange}
                                    >
                                        {uniqueCategories.map(cat => (
                                            <option key={cat} value={cat}>{cat}</option>
                                        ))}
                                        <option value="___custom___" className="font-semibold text-indigo-600 bg-indigo-50">
                                            + Create New Category
                                        </option>
                                    </select>
                                )}
                            </div>

                            <div className="grid grid-cols-2 gap-5">
                                {/* Price */}
                                <div>
                                    <label className="block text-xs font-bold text-zinc-500 uppercase tracking-wider mb-2">Price (PKR)</label>
                                    <div className="relative group">
                                        <div className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400 group-focus-within:text-indigo-500 transition-colors font-medium pointer-events-none text-sm">Rs</div>
                                        <input
                                            type="number"
                                            className="input-field pl-10 font-mono"
                                            placeholder="0.00"
                                            value={formData.price}
                                            onChange={e => setFormData({ ...formData, price: e.target.value })}
                                        />
                                    </div>
                                </div>
                                {/* Stock */}
                                <div>
                                    <label className="block text-xs font-bold text-zinc-500 uppercase tracking-wider mb-2">Stock Quantity</label>
                                    <input
                                        type="number"
                                        className="input-field font-mono"
                                        placeholder="0"
                                        value={formData.stock}
                                        onChange={e => setFormData({ ...formData, stock: e.target.value })}
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Footer */}
                        <div className="px-6 py-4 bg-zinc-50 border-t border-zinc-100 flex justify-end gap-3">
                            <button
                                onClick={() => setIsModalOpen(false)}
                                className="px-4 py-2 rounded-lg text-sm font-medium text-zinc-600 hover:text-zinc-900 hover:bg-zinc-200/50 transition-colors"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleSave}
                                className="btn btn-primary px-6 shadow-md hover:shadow-lg hover:shadow-indigo-500/20 active:scale-[0.98] transition-all"
                            >
                                <Save size={18} className="mr-2" />
                                {editingProduct ? 'Save Changes' : 'Create Product'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
