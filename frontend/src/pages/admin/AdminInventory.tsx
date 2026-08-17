import React, { useState, useEffect } from 'react';
import { AlertTriangle, TrendingDown, Warehouse } from 'lucide-react';
import { adminAPI, productsAPI } from '../../services/api';
import { formatCurrency, getStockStatus } from '../../utils/formatters';
import { Badge, Skeleton, Button, Input } from '../../components/ui';
import toast from 'react-hot-toast';

const AdminInventory: React.FC = () => {
  const [inventory, setInventory] = useState<any[]>([]);
  const [summary, setSummary] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [updatingStock, setUpdatingStock] = useState<number | null>(null);
  const [stockValues, setStockValues] = useState<Record<number, string>>({});

  const fetchInventory = async () => {
    try {
      const res = await adminAPI.getInventoryReport();
      setInventory(res.data.data);
      setSummary(res.data.summary);
      
      const initialStock: Record<number, string> = {};
      res.data.data.forEach((i: any) => initialStock[i.id] = i.stock.toString());
      setStockValues(initialStock);
    } catch (e) {
      toast.error('Failed to load inventory');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => { fetchInventory(); }, []);

  const handleUpdateStock = async (id: number) => {
    const newStock = parseInt(stockValues[id]);
    if (isNaN(newStock) || newStock < 0) {
      toast.error('Invalid stock value');
      return;
    }
    
    setUpdatingStock(id);
    try {
      await productsAPI.update(id, { stock: newStock });
      toast.success('Stock updated successfully');
      fetchInventory();
    } catch (e) {
      toast.error('Failed to update stock');
    } finally {
      setUpdatingStock(null);
    }
  };

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-display font-black text-slate-900">Inventory Management</h1>
        <p className="text-slate-500">Monitor stock levels and perform quick updates.</p>
      </div>

      {summary && (
        <div className="grid sm:grid-cols-4 gap-4 mb-8">
          <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm">
            <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Total Items</p>
            <p className="text-2xl font-black text-slate-800">{summary.total}</p>
          </div>
          <div className="bg-white rounded-2xl p-5 border border-green-200 shadow-sm bg-green-50/30">
            <p className="text-xs font-bold text-green-700 uppercase tracking-wider mb-1">In Stock</p>
            <p className="text-2xl font-black text-green-700 flex items-center gap-2"><Warehouse className="w-5 h-5"/> {summary.in_stock}</p>
          </div>
          <div className="bg-white rounded-2xl p-5 border border-orange-200 shadow-sm bg-orange-50/30">
            <p className="text-xs font-bold text-orange-700 uppercase tracking-wider mb-1">Low Stock</p>
            <p className="text-2xl font-black text-orange-700 flex items-center gap-2"><TrendingDown className="w-5 h-5"/> {summary.low_stock}</p>
          </div>
          <div className="bg-white rounded-2xl p-5 border border-red-200 shadow-sm bg-red-50/30">
            <p className="text-xs font-bold text-red-700 uppercase tracking-wider mb-1">Out of Stock</p>
            <p className="text-2xl font-black text-red-700 flex items-center gap-2"><AlertTriangle className="w-5 h-5"/> {summary.out_of_stock}</p>
          </div>
        </div>
      )}

      <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
        <table className="w-full">
          <thead>
            <tr>
              <th>SKU / Product</th>
              <th>Category</th>
              <th>Price</th>
              <th>Status</th>
              <th>Current Stock</th>
              <th className="text-right">Quick Update</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {isLoading ? (
              <tr><td colSpan={6}><Skeleton className="h-10 w-full m-4" /></td></tr>
            ) : inventory.map((i) => {
              const stockStat = getStockStatus(i.stock, i.minimum_stock);
              return (
                <tr key={i.id}>
                  <td>
                    <p className="font-semibold text-slate-800">{i.name}</p>
                    <p className="font-mono text-slate-500 text-xs">{i.sku}</p>
                  </td>
                  <td className="text-sm text-slate-600">{i.category_name}</td>
                  <td className="font-semibold text-slate-800">{formatCurrency(i.price)}</td>
                  <td>
                    <Badge className={stockStat.color}>{stockStat.label}</Badge>
                  </td>
                  <td className="text-slate-600">
                    <div className="flex items-center gap-1">
                      <span className={`font-bold ${i.stock === 0 ? 'text-red-500' : i.stock <= i.minimum_stock ? 'text-orange-500' : 'text-slate-800'}`}>
                        {i.stock}
                      </span>
                      <span className="text-xs">/ Min: {i.minimum_stock}</span>
                    </div>
                  </td>
                  <td className="text-right">
                    <div className="flex justify-end gap-2">
                      <input 
                        type="number" 
                        className="w-20 p-2 border border-slate-200 rounded-lg text-sm text-center focus:border-green-500 focus:outline-none"
                        value={stockValues[i.id] || ''}
                        onChange={(e) => setStockValues({...stockValues, [i.id]: e.target.value})}
                      />
                      <Button size="sm" onClick={() => handleUpdateStock(i.id)} isLoading={updatingStock === i.id}>
                        Update
                      </Button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminInventory;
