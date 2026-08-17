import React, { useState, useEffect } from 'react';
import { Plus, Search, Edit, Trash2, Filter } from 'lucide-react';
import { productsAPI } from '../../services/api';
import { formatCurrency, getStockStatus } from '../../utils/formatters';
import { Button, Input, Modal, Badge, Skeleton } from '../../components/ui';
import toast from 'react-hot-toast';

const AdminProducts: React.FC = () => {
  const [products, setProducts] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');

  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  
  const [formData, setFormData] = useState({
    name: '', sku: '', description: '', price: '', discount_price: '', 
    stock: '', minimum_stock: '', category_id: '', brand: '', unit: '', status: 'active', image: ''
  });

  const fetchProducts = async () => {
    try {
      const res = await productsAPI.getAdmin();
      setProducts(res.data.data);
    } catch (e) {
      toast.error('Failed to fetch products');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload = {
        ...formData,
        price: parseFloat(formData.price),
        discount_price: formData.discount_price ? parseFloat(formData.discount_price) : null,
        stock: parseInt(formData.stock),
        minimum_stock: parseInt(formData.minimum_stock),
        category_id: parseInt(formData.category_id)
      };

      if (editingId) {
        await productsAPI.update(editingId, payload);
        toast.success('Product updated');
      } else {
        await productsAPI.create(payload);
        toast.success('Product created');
      }
      setIsModalOpen(false);
      fetchProducts();
    } catch (e: any) {
      toast.error(e.response?.data?.message || 'Failed to save product');
    }
  };

  const handleDelete = async (id: number) => {
    if (window.confirm('Are you sure you want to delete this product?')) {
      try {
        await productsAPI.delete(id);
        toast.success('Product deleted');
        fetchProducts();
      } catch (e) {
        toast.error('Failed to delete product');
      }
    }
  };

  const openModal = (product: any = null) => {
    if (product) {
      setEditingId(product.id);
      setFormData({
        name: product.name, sku: product.sku, description: product.description || '',
        price: product.price.toString(), discount_price: product.discount_price?.toString() || '',
        stock: product.stock.toString(), minimum_stock: product.minimum_stock.toString(),
        category_id: product.category_id.toString(), brand: product.brand || '', unit: product.unit,
        status: product.status, image: product.image || ''
      });
    } else {
      setEditingId(null);
      setFormData({
        name: '', sku: '', description: '', price: '', discount_price: '', 
        stock: '', minimum_stock: '5', category_id: '', brand: '', unit: 'kg', status: 'active', image: ''
      });
    }
    setIsModalOpen(true);
  };

  const filteredProducts = products.filter(p => 
    p.name.toLowerCase().includes(search.toLowerCase()) || 
    p.sku.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-display font-black text-slate-900">Products</h1>
          <p className="text-slate-500">Manage your store's inventory and catalog.</p>
        </div>
        <Button onClick={() => openModal()} leftIcon={<Plus className="w-4 h-4" />}>
          Add Product
        </Button>
      </div>

      <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
        {/* Toolbar */}
        <div className="p-4 border-b border-slate-100 flex gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input 
              type="text" 
              placeholder="Search products by name or SKU..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-green-500"
            />
          </div>
          <Button variant="outline" leftIcon={<Filter className="w-4 h-4" />}>Filter</Button>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr>
                <th>Product</th>
                <th>SKU</th>
                <th>Price</th>
                <th>Stock</th>
                <th>Status</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {isLoading ? (
                <tr>
                  <td colSpan={6} className="p-4">
                    <Skeleton className="h-10 w-full" />
                  </td>
                </tr>
              ) : filteredProducts.map((p) => {
                const stockStat = getStockStatus(p.stock, p.minimum_stock);
                return (
                  <tr key={p.id}>
                    <td>
                      <div className="flex items-center gap-3">
                        <img src={p.image || '/placeholder.png'} alt="" className="w-10 h-10 rounded border border-slate-200 object-contain" />
                        <div>
                          <p className="font-semibold text-slate-800">{p.name}</p>
                          <p className="text-xs text-slate-500">{p.category_name}</p>
                        </div>
                      </div>
                    </td>
                    <td><span className="font-mono text-slate-600 text-sm">{p.sku}</span></td>
                    <td>
                      <div className="font-semibold text-slate-800">{formatCurrency(p.price)}</div>
                    </td>
                    <td>
                      <Badge className={stockStat.color}>{p.stock} {p.unit}</Badge>
                    </td>
                    <td>
                      <Badge variant={p.status === 'active' ? 'success' : 'default'}>{p.status}</Badge>
                    </td>
                    <td className="text-right">
                      <div className="flex justify-end gap-2">
                        <button onClick={() => openModal(p)} className="p-2 text-slate-400 hover:text-blue-600 bg-slate-50 rounded-lg transition-colors">
                          <Edit className="w-4 h-4" />
                        </button>
                        <button onClick={() => handleDelete(p.id)} className="p-2 text-slate-400 hover:text-red-600 bg-slate-50 rounded-lg transition-colors">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={editingId ? 'Edit Product' : 'Add Product'} size="xl">
        <form onSubmit={handleSubmit} className="space-y-4 max-h-[70vh] overflow-y-auto p-1 custom-scrollbar">
          <div className="grid grid-cols-2 gap-4">
            <Input label="Product Name" required value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} />
            <Input label="SKU" required value={formData.sku} onChange={(e) => setFormData({...formData, sku: e.target.value})} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Input label="Category ID" required type="number" value={formData.category_id} onChange={(e) => setFormData({...formData, category_id: e.target.value})} />
            <Input label="Brand" value={formData.brand} onChange={(e) => setFormData({...formData, brand: e.target.value})} />
          </div>
          <div className="grid grid-cols-3 gap-4">
            <Input label="Price (₹)" required type="number" value={formData.price} onChange={(e) => setFormData({...formData, price: e.target.value})} />
            <Input label="Discount Price" type="number" value={formData.discount_price} onChange={(e) => setFormData({...formData, discount_price: e.target.value})} />
            <Input label="Unit (e.g., kg, L, pkt)" required value={formData.unit} onChange={(e) => setFormData({...formData, unit: e.target.value})} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Input label="Initial Stock" required type="number" value={formData.stock} onChange={(e) => setFormData({...formData, stock: e.target.value})} />
            <Input label="Minimum Stock Alert" required type="number" value={formData.minimum_stock} onChange={(e) => setFormData({...formData, minimum_stock: e.target.value})} />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Description</label>
            <textarea 
              className="w-full p-3 border border-slate-200 rounded-lg focus:outline-none focus:border-green-500 min-h-[100px]"
              value={formData.description}
              onChange={(e) => setFormData({...formData, description: e.target.value})}
            />
          </div>
          <Input label="Image URL" value={formData.image} onChange={(e) => setFormData({...formData, image: e.target.value})} />
          
          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
            <Button variant="outline" type="button" onClick={() => setIsModalOpen(false)}>Cancel</Button>
            <Button type="submit">Save Product</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default AdminProducts;
