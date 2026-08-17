import React from 'react';
import { Outlet } from 'react-router-dom';
import AdminSidebar from './AdminSidebar';

const AdminLayout: React.FC = () => {
  return (
    <div className="min-h-screen bg-slate-900 flex overflow-hidden">
      <AdminSidebar />
      <main className="flex-1 overflow-y-auto bg-slate-50 relative custom-scrollbar">
        {/* Top decorative gradient */}
        <div className="absolute top-0 left-0 right-0 h-64 bg-slate-900 pointer-events-none -z-10" />
        <div className="absolute top-0 left-0 right-0 h-64 bg-gradient-to-b from-slate-900 to-slate-50 pointer-events-none -z-10" />
        
        <div className="p-6 md:p-8 lg:p-10 min-h-full">
          <Outlet />
        </div>
      </main>
    </div>
  );
};

export default AdminLayout;
