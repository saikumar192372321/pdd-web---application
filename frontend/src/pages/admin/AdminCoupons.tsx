import React, { useState, useEffect } from 'react';
import { Plus, Edit, Trash2 } from 'lucide-react';
import { couponsAPI } from '../../services/api';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { Button, Input, Modal, Badge, Skeleton } from '../../components/ui';
import toast from 'react-hot-toast';

const AdminCoupons: React.FC = () => {
  const [coupons, setCoupons] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] = useState({ 
    code: '', discount_type: 'percentage', discount_value: '', 
    min_order_amount: '', max_discount: '', valid_until: '', usage_limit: '', status: 'active' 
  });

  const fetchCoupons = async () => {
    try {
      const res = await couponsAPI.getAdmin();
      setCoupons(res.data.data);
    } catch (e) {
      toast.error('Failed to fetch coupons');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => { fetchCoupons(); }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload = {
        ...formData,
        discount_value: parseFloat(formData.discount_value),
        min_order_amount: formData.min_order_amount ? parseFloat(formData.min_order_amount) : 0,
        max_discount: formData.max_discount ? parseFloat(formData.max_discount) : null,
        usage_limit: formData.usage_limit ? parseInt(formData.usage_limit) : null,
      };

      if (editingId) {
        await couponsAPI.update(editingId, payload);
        toast.success('Coupon updated');
      } else {
        await couponsAPI.create(payload);
        toast.success('Coupon created');
      }
      setIsModalOpen(false);
      fetchCoupons();
    } catch (e: any) {
      toast.error(e.response?.data?.message || 'Failed to save');
    }
  };

  const handleDelete = async (id: number) => {
    if (window.confirm('Delete coupon?')) {
      try {
        await couponsAPI.delete(id);
        toast.success('Coupon deleted');
        fetchCoupons();
      } catch (e) {
        toast.error('Failed to delete');
      }
    }
  };

  const openModal = (c: any = null) => {
    if (c) {
      setEditingId(c.id);
      setFormData({ 
        code: c.code, discount_type: c.discount_type, 
        discount_value: c.discount_value.toString(), 
        min_order_amount: c.min_order_amount?.toString() || '', 
        max_discount: c.max_discount?.toString() || '', 
        valid_until: c.valid_until ? c.valid_until.split('T')[0] : '', 
        usage_limit: c.usage_limit?.toString() || '', 
        status: c.status 
      });
    } else {
      setEditingId(null);
      setFormData({ 
        code: '', discount_type: 'percentage', discount_value: '', 
        min_order_amount: '', max_discount: '', valid_until: '', usage_limit: '', status: 'active' 
      });
    }
    setIsModalOpen(true);
  };

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-display font-black text-slate-900">Coupons</h1>
          <p className="text-slate-500">Manage discount codes and promotions.</p>
        </div>
        <Button onClick={() => openModal()} leftIcon={<Plus className="w-4 h-4" />}>
          Add Coupon
        </Button>
      </div>

      <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
        <table className="w-full">
          <thead>
            <tr>
              <th>Code</th>
              <th>Discount</th>
              <th>Min Order</th>
              <th>Usage</th>
              <th>Valid Until</th>
              <th>Status</th>
              <th className="text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {isLoading ? (
              <tr><td colSpan={7}><Skeleton className="h-10 w-full m-4" /></td></tr>
            ) : coupons.map((c) => (
              <tr key={c.id}>
                <td className="font-bold text-slate-800 uppercase">{c.code}</td>
                <td>
                  <span className="font-semibold text-green-600">
                    {c.discount_type === 'percentage' ? `${c.discount_value}%` : formatCurrency(c.discount_value)}
                  </span>
                  {c.max_discount && <span className="text-xs text-slate-500 block">Up to {formatCurrency(c.max_discount)}</span>}
                </td>
                <td>{formatCurrency(c.min_order_amount)}</td>
                <td><Badge>{c.used_count} / {c.usage_limit || '∞'}</Badge></td>
                <td className="text-sm text-slate-600">{c.valid_until ? formatDate(c.valid_until) : 'Never'}</td>
                <td><Badge variant={c.status === 'active' ? 'success' : 'default'}>{c.status}</Badge></td>
                <td className="text-right">
                  <button onClick={() => openModal(c)} className="p-2 text-slate-400 hover:text-blue-600"><Edit className="w-4 h-4" /></button>
                  <button onClick={() => handleDelete(c.id)} className="p-2 text-slate-400 hover:text-red-600"><Trash2 className="w-4 h-4" /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={editingId ? 'Edit Coupon' : 'Add Coupon'} size="lg">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Input label="Coupon Code" required value={formData.code} onChange={e => setFormData({...formData, code: e.target.value.toUpperCase()})} />
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Discount Type</label>
              <select className="w-full p-2.5 border rounded-lg" value={formData.discount_type} onChange={e => setFormData({...formData, discount_type: e.target.value})}>
                <option value="percentage">Percentage (%)</option>
                <option value="fixed">Fixed Amount (₹)</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Input label="Discount Value" required type="number" value={formData.discount_value} onChange={e => setFormData({...formData, discount_value: e.target.value})} />
            <Input label="Max Discount (Optional for %)" type="number" value={formData.max_discount} onChange={e => setFormData({...formData, max_discount: e.target.value})} />
          </div>
          <div className="grid grid-cols-3 gap-4">
            <Input label="Min Order Amount" type="number" value={formData.min_order_amount} onChange={e => setFormData({...formData, min_order_amount: e.target.value})} />
            <Input label="Usage Limit (Overall)" type="number" value={formData.usage_limit} onChange={e => setFormData({...formData, usage_limit: e.target.value})} />
            <Input label="Valid Until" type="date" value={formData.valid_until} onChange={e => setFormData({...formData, valid_until: e.target.value})} />
          </div>
          <div className="flex justify-end gap-3 pt-4 border-t">
            <Button variant="outline" type="button" onClick={() => setIsModalOpen(false)}>Cancel</Button>
            <Button type="submit">Save</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default AdminCoupons;
