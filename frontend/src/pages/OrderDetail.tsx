import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Package, MapPin, CreditCard, Download, ExternalLink, Printer } from 'lucide-react';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import { ordersAPI } from '../services/api';
import { formatCurrency, formatDateTime, getOrderStatusColor, getOrderStatusLabel, orderStatusSteps } from '../utils/formatters';
import { Skeleton, Badge, Button } from '../components/ui';

const OrderDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [order, setOrder] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        if (!id) return;
        const res = await ordersAPI.getById(parseInt(id));
        setOrder(res.data.data);
      } catch (error) {
        console.error("Failed to load order");
      } finally {
        setIsLoading(false);
      }
    };
    fetchOrder();
  }, [id]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col">
        <Navbar />
        <main className="flex-1 max-w-5xl mx-auto px-4 sm:px-6 py-24 w-full">
          <Skeleton className="h-8 w-1/4 mb-6" />
          <Skeleton className="h-64 rounded-2xl mb-6" />
          <div className="grid md:grid-cols-3 gap-6">
            <Skeleton className="h-48 rounded-2xl col-span-2" />
            <Skeleton className="h-48 rounded-2xl" />
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (!order) return <div className="text-center py-24">Order not found</div>;

  const currentStatusIndex = orderStatusSteps.findIndex(s => s.key === order.order_status);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <Navbar />
      
      <main className="flex-1 max-w-5xl mx-auto px-4 sm:px-6 py-24 w-full">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <Link to="/orders" className="p-2 bg-white border border-slate-200 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-50 transition-colors">
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <div>
              <h1 className="text-2xl font-display font-black text-slate-900">Order #{order.order_number}</h1>
              <p className="text-sm text-slate-500 mt-1">Placed on {formatDateTime(order.created_at)}</p>
            </div>
          </div>
          <Button variant="outline" leftIcon={<Printer className="w-4 h-4" />} onClick={() => window.print()}>
            Print Invoice
          </Button>
        </div>

        {/* Status Tracker */}
        <div className="bg-white rounded-2xl p-8 border border-slate-200 shadow-sm mb-8 overflow-hidden">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-lg font-bold text-slate-800">Order Status</h2>
            <Badge className={getOrderStatusColor(order.order_status)}>{getOrderStatusLabel(order.order_status)}</Badge>
          </div>
          
          <div className="relative">
            {/* Connecting line */}
            <div className="absolute top-1/2 left-0 w-full h-1 bg-slate-100 -translate-y-1/2"></div>
            <div 
              className="absolute top-1/2 left-0 h-1 bg-green-500 -translate-y-1/2 transition-all duration-500" 
              style={{ width: `${(Math.max(0, currentStatusIndex) / (orderStatusSteps.length - 1)) * 100}%` }}
            ></div>
            
            <div className="relative flex justify-between">
              {orderStatusSteps.map((step, index) => {
                const isCompleted = index <= currentStatusIndex;
                const isCurrent = index === currentStatusIndex;
                const isCancelled = order.order_status === 'cancelled';
                
                return (
                  <div key={step.key} className="flex flex-col items-center">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center text-lg z-10 border-4 ${
                      isCancelled 
                        ? 'bg-slate-100 border-white opacity-50' 
                        : isCompleted 
                          ? 'bg-green-500 border-green-100 shadow-md' 
                          : 'bg-slate-100 border-white text-slate-400'
                    }`}>
                      {isCompleted && !isCancelled ? <span className="text-white text-sm">✓</span> : <span>{step.icon}</span>}
                    </div>
                    <span className={`text-xs font-semibold mt-3 max-w-[80px] text-center ${
                      isCancelled ? 'text-slate-400' : isCurrent ? 'text-green-600' : isCompleted ? 'text-slate-800' : 'text-slate-400'
                    }`}>
                      {step.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
          {order.order_status === 'cancelled' && (
             <div className="mt-8 bg-red-50 border border-red-200 text-red-700 p-4 rounded-xl flex items-start gap-3">
               <span className="text-xl">⚠️</span>
               <div>
                 <p className="font-bold">This order has been cancelled.</p>
                 <p className="text-sm mt-1">If you have been charged, the refund process has been initiated. It may take 3-5 business days to reflect in your account.</p>
               </div>
             </div>
          )}
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Items & Payment Info */}
          <div className="lg:col-span-2 space-y-8">
            <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
              <h2 className="text-lg font-bold text-slate-800 mb-6 flex items-center gap-2">
                <Package className="w-5 h-5 text-slate-400" /> Items ordered
              </h2>
              <div className="space-y-4">
                {order.items.map((item: any) => (
                  <div key={item.id} className="flex items-center gap-4 py-4 border-b border-slate-100 last:border-0 last:pb-0">
                    <div className="w-20 h-20 bg-slate-50 rounded-xl border border-slate-200 p-1 flex-shrink-0">
                      <img src={item.image} alt={item.name} className="w-full h-full object-contain" />
                    </div>
                    <div className="flex-1">
                      <Link to={`/products/${item.product_id}`} className="font-semibold text-slate-800 hover:text-green-600 transition-colors line-clamp-2">
                        {item.name}
                      </Link>
                      <p className="text-sm text-slate-500 mt-1">Qty: {item.quantity}</p>
                    </div>
                    <div className="font-bold text-slate-900">
                      {formatCurrency(item.total_price)}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-6">
              <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
                <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-slate-400" /> Shipping Address
                </h3>
                <div className="text-sm text-slate-600 space-y-1">
                  <p className="font-semibold text-slate-800">{order.shipping_name}</p>
                  <p>{order.shipping_address_line1}</p>
                  {order.shipping_address_line2 && <p>{order.shipping_address_line2}</p>}
                  <p>{order.shipping_city}, {order.shipping_state} - {order.shipping_pincode}</p>
                  <p className="mt-2 pt-2 border-t border-slate-100 flex items-center gap-2">
                    <span className="text-slate-400">📞</span> {order.shipping_phone}
                  </p>
                </div>
              </div>

              <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
                <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
                  <CreditCard className="w-4 h-4 text-slate-400" /> Payment Details
                </h3>
                <div className="text-sm text-slate-600 space-y-3">
                  <div>
                    <p className="text-slate-400 mb-0.5 text-xs uppercase tracking-wider">Method</p>
                    <p className="font-semibold text-slate-800">{order.payment_method === 'cod' ? 'Cash on Delivery' : 'Credit / Debit Card'}</p>
                  </div>
                  <div>
                    <p className="text-slate-400 mb-0.5 text-xs uppercase tracking-wider">Status</p>
                    <Badge variant={order.payment_status === 'completed' ? 'success' : order.payment_status === 'pending' ? 'warning' : 'danger'}>
                      {order.payment_status.toUpperCase()}
                    </Badge>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm sticky top-24">
              <h2 className="text-lg font-bold text-slate-800 mb-6">Order Summary</h2>
              
              <div className="space-y-3 text-sm mb-6">
                <div className="flex justify-between text-slate-600">
                  <span>Subtotal</span>
                  <span className="font-medium text-slate-800">{formatCurrency(order.subtotal)}</span>
                </div>
                {parseFloat(order.discount) > 0 && (
                  <div className="flex justify-between text-green-600">
                    <span>Discount</span>
                    <span className="font-medium">- {formatCurrency(order.discount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-slate-600">
                  <span>Tax (5%)</span>
                  <span className="font-medium text-slate-800">{formatCurrency(order.tax)}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Shipping</span>
                  <span className="font-medium text-slate-800">
                    {parseFloat(order.shipping_fee) === 0 ? <span className="text-green-600">Free</span> : formatCurrency(order.shipping_fee)}
                  </span>
                </div>
              </div>

              <div className="border-t border-slate-100 pt-4">
                <div className="flex justify-between items-end">
                  <span className="font-bold text-slate-900">Total</span>
                  <span className="text-2xl font-black text-green-600">{formatCurrency(order.total)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
      
      <Footer />
    </div>
  );
};

export default OrderDetail;
