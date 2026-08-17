import React, { useState, useEffect } from 'react';
import { BarChart3, TrendingUp, Calendar, DollarSign, ShoppingBag } from 'lucide-react';
import { adminAPI } from '../../services/api';
import { formatCurrency } from '../../utils/formatters';
import { Skeleton } from '../../components/ui';

const AdminReports: React.FC = () => {
  const [salesData, setSalesData] = useState<any[]>([]);
  const [topProducts, setTopProducts] = useState<any[]>([]);
  const [period, setPeriod] = useState('monthly');
  const [isLoading, setIsLoading] = useState(true);

  const fetchReports = async () => {
    setIsLoading(true);
    try {
      const [salesRes, topRes] = await Promise.all([
        adminAPI.getSalesReport({ period }),
        adminAPI.getTopProducts({ limit: 5 })
      ]);
      setSalesData(salesRes.data.data);
      setTopProducts(topRes.data.data);
    } catch (e) {
      console.error('Failed to load reports');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => { fetchReports(); }, [period]);

  const maxRevenue = Math.max(...salesData.map(d => parseFloat(d.total_revenue) || 0));

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-display font-black text-slate-900">Reports & Analytics</h1>
          <p className="text-slate-500">Track your store's performance and sales trends.</p>
        </div>
        <select 
          className="p-2 border border-slate-200 rounded-lg focus:border-green-500 focus:outline-none"
          value={period}
          onChange={(e) => setPeriod(e.target.value)}
        >
          <option value="daily">Daily</option>
          <option value="weekly">Weekly</option>
          <option value="monthly">Monthly</option>
        </select>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Sales Chart Area */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-3xl p-6 lg:p-8 shadow-sm border border-slate-100 mb-8">
            <h2 className="text-xl font-bold text-slate-800 mb-6 flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-green-500" /> Sales Trend
            </h2>
            
            {isLoading ? (
              <Skeleton className="h-64 w-full" />
            ) : salesData.length === 0 ? (
              <div className="h-64 flex items-center justify-center text-slate-400">No data available for this period</div>
            ) : (
              <div className="h-64 flex items-end gap-2 pb-6 border-b border-slate-100">
                {salesData.map((d, i) => {
                  const revenue = parseFloat(d.total_revenue) || 0;
                  const heightPct = maxRevenue > 0 ? (revenue / maxRevenue) * 100 : 0;
                  return (
                    <div key={i} className="flex-1 flex flex-col items-center group relative">
                      <div className="absolute -top-12 bg-slate-800 text-white text-xs py-1 px-2 rounded opacity-0 group-hover:opacity-100 transition-opacity z-10 whitespace-nowrap">
                        {formatCurrency(revenue)}<br/>{d.total_orders} Orders
                      </div>
                      <div 
                        className="w-full bg-green-500/20 rounded-t hover:bg-green-500 transition-colors cursor-pointer"
                        style={{ height: `${heightPct}%`, minHeight: '10%' }}
                      ></div>
                      <div className="text-[10px] text-slate-400 mt-2 rotate-45 origin-left truncate w-full text-center">
                        {d.period}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
          
          <div className="grid sm:grid-cols-2 gap-4">
             <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-2xl p-6 text-white shadow-lg">
               <DollarSign className="w-8 h-8 text-green-200 mb-4" />
               <p className="text-green-100 font-medium">Total Revenue (Period)</p>
               <p className="text-3xl font-black">
                 {formatCurrency(salesData.reduce((sum, d) => sum + (parseFloat(d.total_revenue) || 0), 0))}
               </p>
             </div>
             <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl p-6 text-white shadow-lg">
               <ShoppingBag className="w-8 h-8 text-blue-200 mb-4" />
               <p className="text-blue-100 font-medium">Total Orders (Period)</p>
               <p className="text-3xl font-black">
                 {salesData.reduce((sum, d) => sum + (parseInt(d.total_orders) || 0), 0)}
               </p>
             </div>
          </div>
        </div>

        {/* Top Products Area */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 h-full">
            <h2 className="text-xl font-bold text-slate-800 mb-6 flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-blue-500" /> Top Selling Products
            </h2>
            
            {isLoading ? (
              <div className="space-y-4">
                {[1, 2, 3, 4, 5].map(i => <Skeleton key={i} className="h-16 w-full rounded-xl" />)}
              </div>
            ) : topProducts.length === 0 ? (
              <div className="text-center py-12 text-slate-400">No sales data yet</div>
            ) : (
              <div className="space-y-4">
                {topProducts.map((p, i) => (
                  <div key={p.id} className="flex items-center gap-4 p-3 rounded-xl border border-slate-100 hover:bg-slate-50 transition-colors">
                    <div className="w-8 h-8 rounded-full bg-slate-100 text-slate-500 font-bold flex items-center justify-center flex-shrink-0">
                      #{i + 1}
                    </div>
                    <img src={p.image} alt="" className="w-12 h-12 object-contain bg-slate-50 rounded border border-slate-200 p-1" />
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-slate-800 text-sm truncate">{p.name}</p>
                      <p className="text-xs text-slate-500">{p.total_sold} units sold</p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-slate-900 text-sm">{formatCurrency(p.total_revenue)}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminReports;
