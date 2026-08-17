import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Package, ChevronRight, Eye } from 'lucide-react';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import { ordersAPI } from '../services/api';
import { formatCurrency, formatDate, getOrderStatusLabel, getOrderStatusColor, getPaymentStatusLabel, getPaymentStatusColor } from '../utils/formatters';
import { EmptyState, Skeleton, Badge } from '../components/ui';

const Orders: React.FC = () => {
  const [orders, setOrders] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const res = await ordersAPI.getUserOrders();
        setOrders(res.data.data);
      } catch (error) {
        console.error("Failed to load orders");
      } finally {
        setIsLoading(false);
      }
    };
    fetchOrders();
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <Navbar />
      
      <main className="flex-1 max-w-5xl mx-auto px-4 sm:px-6 py-24 w-full">
        <div className="mb-8">
          <h1 className="text-3xl font-display font-black text-slate-900 mb-2">My Orders</h1>
          <p className="text-slate-500">Track and manage your recent purchases</p>
        </div>

        {isLoading ? (
          <div className="space-y-4">
            {[1, 2, 3].map(i => <Skeleton key={i} className="h-32 rounded-2xl" />)}
          </div>
        ) : orders.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 border border-slate-100 shadow-sm text-center">
            <EmptyState
              icon={<Package className="w-16 h-16 text-slate-200 mx-auto" />}
              title="No orders yet"
              description="Looks like you haven't placed any orders yet. Explore our products and start shopping!"
              action={
                <Link to="/shop" className="btn-primary mt-6">
                  Start Shopping
                </Link>
              }
            />
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => (
              <div key={order.id} className="bg-white rounded-2xl border border-slate-200 overflow-hidden hover:shadow-md transition-shadow group">
                {/* Header */}
                <div className="bg-slate-50 px-6 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-6">
                    <div>
                      <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Order Number</p>
                      <p className="font-bold text-slate-900">{order.order_number}</p>
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Date Placed</p>
                      <p className="font-medium text-slate-700">{formatDate(order.created_at)}</p>
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Total Amount</p>
                      <p className="font-bold text-slate-900">{formatCurrency(order.total)}</p>
                    </div>
                  </div>
                  
                  <Link 
                    to={`/orders/${order.id}`}
                    className="btn btn-outline bg-white flex items-center gap-2"
                  >
                    View Details <ChevronRight className="w-4 h-4" />
                  </Link>
                </div>

                {/* Body */}
                <div className="p-6">
                  <div className="flex flex-wrap items-center gap-4 mb-4">
                    <span className={`px-3 py-1 rounded-full text-xs font-bold ${getOrderStatusColor(order.order_status)}`}>
                      Order: {getOrderStatusLabel(order.order_status)}
                    </span>
                    <span className={`px-3 py-1 rounded-full text-xs font-bold ${getPaymentStatusColor(order.payment_status)}`}>
                      Payment: {getPaymentStatusLabel(order.payment_status)}
                    </span>
                  </div>
                  
                  <div className="flex -space-x-3 overflow-hidden">
                    {order.items?.map((item: any, index: number) => (
                      <div key={index} className="inline-block w-12 h-12 rounded-full ring-2 ring-white bg-slate-100 border border-slate-200 z-10 overflow-hidden" title={item.name}>
                         <img src={item.image} alt="product" className="w-full h-full object-cover" />
                      </div>
                    ))}
                    {order.items?.length > 5 && (
                       <div className="inline-flex w-12 h-12 rounded-full ring-2 ring-white bg-slate-100 border border-slate-200 z-10 items-center justify-center text-xs font-bold text-slate-500">
                         +{order.items.length - 5}
                       </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
      
      <Footer />
    </div>
  );
};

export default Orders;
