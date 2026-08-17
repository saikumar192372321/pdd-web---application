import React, { useState, useEffect } from 'react';
import { Plus, Edit, Trash2 } from 'lucide-react';
import { categoriesAPI } from '../../services/api';
import { Button, Input, Modal, Badge, Skeleton } from '../../components/ui';
import toast from 'react-hot-toast';

const AdminCategories: React.FC = () => {
  const [categories, setCategories] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] = useState({ name: '', description: '', image: '', status: 'active' });

  const fetchCategories = async () => {
    try {
      const res = await categoriesAPI.getAdmin();
      setCategories(res.data.data);
    } catch (e) {
      toast.error('Failed to fetch categories');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => { fetchCategories(); }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingId) {
        await categoriesAPI.update(editingId, formData);
        toast.success('Category updated');
      } else {
        await categoriesAPI.create(formData);
        toast.success('Category created');
      }
      setIsModalOpen(false);
      fetchCategories();
    } catch (e: any) {
      toast.error(e.response?.data?.message || 'Failed to save');
    }
  };

  const handleDelete = async (id: number) => {
    if (window.confirm('Delete category? This might fail if products are linked.')) {
      try {
        await categoriesAPI.delete(id);
        toast.success('Category deleted');
        fetchCategories();
      } catch (e: any) {
        toast.error(e.response?.data?.message || 'Failed to delete');
      }
    }
  };

  const openModal = (cat: any = null) => {
    if (cat) {
      setEditingId(cat.id);
      setFormData({ name: cat.name, description: cat.description || '', image: cat.image || '', status: cat.status });
    } else {
      setEditingId(null);
      setFormData({ name: '', description: '', image: '', status: 'active' });
    }
    setIsModalOpen(true);
  };

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-display font-black text-slate-900">Categories</h1>
          <p className="text-slate-500">Organize your products into categories.</p>
        </div>
        <Button onClick={() => openModal()} leftIcon={<Plus className="w-4 h-4" />}>
          Add Category
        </Button>
      </div>

      <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
        <table className="w-full">
          <thead>
            <tr>
              <th>ID</th>
              <th>Category</th>
              <th>Description</th>
              <th>Products Count</th>
              <th>Status</th>
              <th className="text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {isLoading ? (
              <tr><td colSpan={6}><Skeleton className="h-10 w-full m-4" /></td></tr>
            ) : categories.map((c) => (
              <tr key={c.id}>
                <td className="font-mono text-slate-500">#{c.id}</td>
                <td className="font-semibold text-slate-800">{c.name}</td>
                <td className="text-slate-500 text-sm max-w-xs truncate">{c.description}</td>
                <td><Badge>{c.product_count || 0}</Badge></td>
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

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={editingId ? 'Edit Category' : 'Add Category'}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input label="Category Name" required value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Description</label>
            <textarea className="w-full p-3 border rounded-lg" value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} />
          </div>
          <Input label="Image URL" value={formData.image} onChange={e => setFormData({...formData, image: e.target.value})} />
          <div className="flex justify-end gap-3 pt-4 border-t">
            <Button variant="outline" type="button" onClick={() => setIsModalOpen(false)}>Cancel</Button>
            <Button type="submit">Save</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default AdminCategories;
