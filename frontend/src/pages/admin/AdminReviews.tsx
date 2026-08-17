import React, { useState, useEffect } from 'react';
import { Check, X } from 'lucide-react';
import { reviewsAPI } from '../../services/api';
import { StarRating, Badge, Skeleton } from '../../components/ui';
import toast from 'react-hot-toast';

const AdminReviews: React.FC = () => {
  const [reviews, setReviews] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchReviews = async () => {
    try {
      const res = await reviewsAPI.getAdmin();
      setReviews(res.data.data);
    } catch (e) {
      toast.error('Failed to load reviews');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => { fetchReviews(); }, []);

  const handleModerate = async (id: number, status: string) => {
    try {
      await reviewsAPI.moderate(id, status);
      toast.success(`Review marked as ${status}`);
      fetchReviews();
    } catch (e) {
      toast.error('Failed to moderate review');
    }
  };

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-display font-black text-slate-900">Reviews</h1>
        <p className="text-slate-500">Moderate customer reviews before they appear publicly.</p>
      </div>

      <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
        <table className="w-full">
          <thead>
            <tr>
              <th>Product</th>
              <th>Reviewer</th>
              <th>Rating & Review</th>
              <th>Status</th>
              <th className="text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {isLoading ? (
              <tr><td colSpan={5}><Skeleton className="h-10 w-full m-4" /></td></tr>
            ) : reviews.map((r) => (
              <tr key={r.id}>
                <td>
                  <p className="font-semibold text-slate-800 text-sm">{r.product_name}</p>
                </td>
                <td>
                  <p className="text-sm font-medium text-slate-700">{r.reviewer_name}</p>
                  <p className="text-xs text-slate-500">{new Date(r.created_at).toLocaleDateString()}</p>
                </td>
                <td className="max-w-xs">
                  <StarRating rating={r.rating} size="sm" />
                  <p className="text-sm text-slate-600 mt-1 line-clamp-2">{r.review}</p>
                </td>
                <td>
                  <Badge variant={r.status === 'approved' ? 'success' : r.status === 'rejected' ? 'danger' : 'warning'}>
                    {r.status}
                  </Badge>
                </td>
                <td className="text-right">
                  {r.status === 'pending' && (
                    <div className="flex justify-end gap-2">
                      <button onClick={() => handleModerate(r.id, 'approved')} className="p-1.5 text-green-600 bg-green-50 hover:bg-green-100 rounded-md">
                        <Check className="w-4 h-4" />
                      </button>
                      <button onClick={() => handleModerate(r.id, 'rejected')} className="p-1.5 text-red-600 bg-red-50 hover:bg-red-100 rounded-md">
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminReviews;
