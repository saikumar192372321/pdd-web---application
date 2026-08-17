import React, { useState, useEffect } from 'react';
import { 
  TrendingUp, Users, Package, ShoppingBag, DollarSign, 
  ArrowUpRight, ArrowDownRight, Warehouse, CheckCircle2 
} from 'lucide-react';
import { adminAPI } from '../../services/api';
import { formatCurrency } from '../../utils/formatters';
import { Skeleton } from '../../components/ui';

// Mock chart component for now (will use Recharts later if needed)
const MiniChart: React.FC<{ data: number[], isPositive: boolean }> = ({ data, isPositive }) => {
  const max = Math.max(...data);
  const min = Math.min(...data);
  const range = max - min || 1;
  
  return (
    <div className="h-10 w-24 flex items-end gap-1">
      {data.map((val, i) => (
        <div 
          key={i} 
          className={`w-full rounded-t-sm ${isPositive ? 'bg-green-500' : 'bg-red-500'}`}
          style={{ height: `${((val - min) / range) * 80 + 20}%`, opacity: 0.5 + (i/data.length)*0.5 }}
        />
      ))}
    </div>
  );
};

const StatCard: React.FC<{ 
  title: string; 
  value: string; 
  trend: number; 
  icon: React.ElementType; 
  color: string;
  chartData: number[];
}> = ({ title, value, trend, icon: Icon, color, chartData }) => {
  const isPositive = trend >= 0;
  
  return (
    <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 flex flex-col hover:shadow-md transition-shadow">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${color}`}>
            <Icon className="w-6 h-6" />
          </div>
          <h3 className="font-semibold text-slate-500 text-sm uppercase tracking-wider">{title}</h3>
        </div>
      </div>
      
      <div className="flex items-end justify-between mt-2">
        <div>
          <div className="text-3xl font-black text-slate-800 mb-2">{value}</div>
          <div className={`flex items-center gap-1 text-sm font-medium ${isPositive ? 'text-green-600' : 'text-red-500'}`}>
            {isPositive ? <ArrowUpRight className="w-4 h-4" /> : <ArrowDownRight className="w-4 h-4" />}
            {Math.abs(trend)}% from last month
          </div>
        </div>
        <MiniChart data={chartData} isPositive={isPositive} />
      </div>
    </div>
  );
};

const AdminDashboard: React.FC = () => {
  const [stats, setStats] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const res = await adminAPI.getDashboard();
        setStats(res.data.data);
      } catch (error) {
        console.error('Failed to load dashboard stats');
      } finally {
        setIsLoading(false);
      }
    };
    fetchDashboard();
  }, []);

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div>
          <Skeleton className="h-8 w-64 mb-2" />
          <Skeleton className="h-4 w-48" />
        </div>
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map(i => <Skeleton key={i} className="h-40 rounded-2xl" />)}
        </div>
        <div className="grid lg:grid-cols-3 gap-6">
          <Skeleton className="h-96 rounded-2xl lg:col-span-2" />
          <Skeleton className="h-96 rounded-2xl" />
        </div>
      </div>
    );
  }

  const data = stats?.stats || { totalRevenue: 0, totalOrders: 0, totalUsers: 0, totalProducts: 0, lowStockProducts: 0, pendingOrders: 0 };
  const recentOrders = stats?.recentOrders || [];
  const lowStock = stats?.lowStockList || [];

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-display font-black text-white">Dashboard Overview</h1>
        <p className="text-slate-300">Welcome back, here's what's happening in your store today.</p>
      </div>

      {/* KPI Cards */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatCard 
          title="Total Revenue" 
          value={formatCurrency(data.totalRevenue)} 
          trend={12.5} 
          icon={DollarSign} 
          color="bg-green-100 text-green-700"
          chartData={[4, 6, 5, 8, 7, 9, 12]}
        />
        <StatCard 
          title="Total Orders" 
          value={data.totalOrders.toString()} 
          trend={8.2} 
          icon={ShoppingBag} 
          color="bg-blue-100 text-blue-700"
          chartData={[10, 15, 12, 18, 14, 20, 25]}
        />
        <StatCard 
          title="Active Customers" 
          value={data.totalUsers.toString()} 
          trend={-2.4} 
          icon={Users} 
          color="bg-purple-100 text-purple-700"
          chartData={[30, 32, 28, 25, 26, 24, 23]}
        />
        <StatCard 
          title="Total Products" 
          value={data.totalProducts.toString()} 
          trend={5.1} 
          icon={Package} 
          color="bg-amber-100 text-amber-700"
          chartData={[100, 105, 105, 110, 115, 115, 120]}
        />
      </div>

      <div className="grid lg:grid-cols-3 gap-6 mb-8">
        {/* Recent Orders */}
        <div className="bg-white rounded-3xl p-6 lg:p-8 shadow-sm border border-slate-100 lg:col-span-2">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-slate-800">Recent Orders</h2>
            <button className="text-sm font-semibold text-green-600 hover:text-green-700">View All</button>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider border-b border-slate-100">
                  <th className="pb-3 pr-4">Order ID</th>
                  <th className="pb-3 pr-4">Customer</th>
                  <th className="pb-3 pr-4">Date</th>
                  <th className="pb-3 pr-4">Status</th>
                  <th className="pb-3 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {recentOrders.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-slate-500">No recent orders</td>
                  </tr>
                ) : recentOrders.map((order: any) => (
                  <tr key={order.id} className="hover:bg-slate-50 transition-colors">
                    <td className="py-4 pr-4 font-semibold text-slate-800">#{order.order_number}</td>
                    <td className="py-4 pr-4 text-slate-600">{order.customer_name}</td>
                    <td className="py-4 pr-4 text-slate-500 text-sm">{new Date(order.created_at).toLocaleDateString()}</td>
                    <td className="py-4 pr-4">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-bold
                        ${order.order_status === 'delivered' ? 'bg-green-100 text-green-700' : 
                          order.order_status === 'pending' ? 'bg-amber-100 text-amber-700' : 
                          order.order_status === 'cancelled' ? 'bg-red-100 text-red-700' : 
                          'bg-blue-100 text-blue-700'}`}>
                        {order.order_status.toUpperCase()}
                      </span>
                    </td>
                    <td className="py-4 text-right font-bold text-slate-800">{formatCurrency(order.total)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Low Stock Alerts */}
        <div className="bg-white rounded-3xl p-6 lg:p-8 shadow-sm border border-slate-100">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
              <Warehouse className="w-5 h-5 text-orange-500" /> Low Stock
            </h2>
            <span className="bg-orange-100 text-orange-700 text-xs font-bold px-2 py-1 rounded-md">{data.lowStockProducts} Items</span>
          </div>

          <div className="space-y-4">
            {lowStock.length === 0 ? (
              <div className="text-center py-8 text-slate-500">
                <div className="w-12 h-12 bg-green-50 rounded-full flex items-center justify-center mx-auto mb-3">
                  <CheckCircle2 className="w-6 h-6 text-green-500" />
                </div>
                Stock levels are looking good!
              </div>
            ) : lowStock.map((item: any) => (
              <div key={item.id} className="flex items-center gap-4">
                <img src={item.image} alt={item.name} className="w-12 h-12 rounded-lg bg-slate-50 object-contain p-1 border border-slate-100" />
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-slate-800 text-sm truncate">{item.name}</p>
                  <p className="text-slate-500 text-xs">SKU: {item.sku}</p>
                </div>
                <div className="text-right flex-shrink-0">
                  <p className={`font-bold text-sm ${item.stock === 0 ? 'text-red-500' : 'text-orange-500'}`}>
                    {item.stock} left
                  </p>
                  <p className="text-slate-400 text-xs">Min: {item.minimum_stock}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
