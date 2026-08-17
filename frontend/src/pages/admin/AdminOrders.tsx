import React, { useState, useEffect } from 'react';
import { Eye, CheckCircle, Package, Truck, XCircle } from 'lucide-react';
import { ordersAPI } from '../../services/api';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { Button, Badge, Skeleton, Modal } from '../../components/ui';
import toast from 'react-hot-toast';

const AdminOrders: React.FC = () => {
  const [orders, setOrders] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  
  const [selectedOrder, setSelectedOrder] = useState<any>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [statusUpdate, setStatusUpdate] = useState('');

  const fetchOrders = async () => {
    try {
      const res = await ordersAPI.getAdmin();
      setOrders(res.data.data);
    } catch (e) {
      toast.error('Failed to load orders');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => { fetchOrders(); }, []);

  const handleUpdateStatus = async () => {
    if (!statusUpdate || !selectedOrder) return;
    try {
      await ordersAPI.updateStatus(selectedOrder.id, { order_status: statusUpdate });
      toast.success('Order status updated');
      setIsModalOpen(false);
      fetchOrders();
    } catch (e) {
      toast.error('Failed to update status');
    }
  };

  const openOrder = async (id: number) => {
    try {
      const res = await ordersAPI.getById(id);
      setSelectedOrder(res.data.data);
      setStatusUpdate(res.data.data.order_status);
      setIsModalOpen(true);
    } catch (e) {
      toast.error('Failed to load details');
    }
  };

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-display font-black text-slate-900">Orders</h1>
        <p className="text-slate-500">Manage and process customer orders.</p>
      </div>

      <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
        <table className="w-full">
          <thead>
            <tr>
              <th>Order ID</th>
              <th>Date</th>
              <th>Customer</th>
              <th>Total</th>
              <th>Status</th>
              <th className="text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {isLoading ? (
              <tr><td colSpan={6}><Skeleton className="h-10 w-full m-4" /></td></tr>
            ) : orders.map((o) => (
              <tr key={o.id}>
                <td className="font-bold text-slate-800">#{o.order_number}</td>
                <td className="text-slate-500 text-sm">{formatDate(o.created_at)}</td>
                <td className="font-medium text-slate-700">{o.customer_name}</td>
                <td className="font-bold text-slate-900">{formatCurrency(o.total)}</td>
                <td>
                  <Badge variant={
                    o.order_status === 'delivered' ? 'success' : 
                    o.order_status === 'cancelled' ? 'danger' : 
                    'warning'
                  }>{o.order_status}</Badge>
                </td>
                <td className="text-right">
                  <Button variant="outline" size="sm" onClick={() => openOrder(o.id)} leftIcon={<Eye className="w-4 h-4" />}>
                    Manage
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={`Manage Order #${selectedOrder?.order_number}`} size="lg">
        {selectedOrder && (
          <div>
            <div className="grid grid-cols-2 gap-4 mb-6">
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                <p className="text-xs text-slate-500 font-semibold uppercase mb-1">Customer</p>
                <p className="font-bold text-slate-800">{selectedOrder.shipping_name}</p>
                <p className="text-sm text-slate-600">{selectedOrder.shipping_phone}</p>
                <p className="text-sm text-slate-600 mt-2">{selectedOrder.shipping_address_line1}, {selectedOrder.shipping_city}</p>
              </div>
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                <p className="text-xs text-slate-500 font-semibold uppercase mb-1">Payment</p>
                <p className="font-bold text-slate-800">{selectedOrder.payment_method.toUpperCase()}</p>
                <Badge variant={selectedOrder.payment_status === 'completed' ? 'success' : 'warning'} className="mt-2">
                  {selectedOrder.payment_status}
                </Badge>
              </div>
            </div>

            <div className="mb-6">
              <h3 className="font-bold text-slate-800 mb-3">Update Status</h3>
              <div className="flex gap-2">
                <select 
                  value={statusUpdate} 
                  onChange={(e) => setStatusUpdate(e.target.value)}
                  className="flex-1 p-2.5 border border-slate-200 rounded-lg"
                >
                  <option value="pending">Pending</option>
                  <option value="confirmed">Confirmed</option>
                  <option value="processing">Processing</option>
                  <option value="packed">Packed</option>
                  <option value="shipped">Shipped</option>
                  <option value="out_for_delivery">Out for Delivery</option>
                  <option value="delivered">Delivered</option>
                  <option value="cancelled">Cancelled</option>
                </select>
                <Button onClick={handleUpdateStatus}>Update</Button>
              </div>
            </div>

            <h3 className="font-bold text-slate-800 mb-3">Order Items</h3>
            <div className="space-y-2 max-h-48 overflow-y-auto">
              {selectedOrder.items.map((item: any) => (
                <div key={item.id} className="flex justify-between items-center p-3 border border-slate-100 rounded-lg">
                  <div className="flex items-center gap-3">
                    <img src={item.image} alt="" className="w-10 h-10 object-contain rounded" />
                    <div>
                      <p className="font-medium text-slate-800 text-sm">{item.name}</p>
                      <p className="text-xs text-slate-500">Qty: {item.quantity}</p>
                    </div>
                  </div>
                  <span className="font-bold text-slate-900">{formatCurrency(item.total_price)}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default AdminOrders;
