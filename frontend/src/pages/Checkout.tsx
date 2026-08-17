import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2, CreditCard, MapPin, Truck, AlertCircle, ShoppingBag, ArrowRight, ShieldCheck } from 'lucide-react';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import { useCart } from '../context/CartContext';
import { addressesAPI, ordersAPI, couponsAPI } from '../services/api';
import { formatCurrency, getProductImage } from '../utils/formatters';
import { Button, Input, Modal, Badge } from '../components/ui';
import toast from 'react-hot-toast';

const Checkout: React.FC = () => {
  const { items, subtotal, clearCart, isLoading: cartLoading } = useCart();
  const navigate = useNavigate();

  const [step, setStep] = useState(1);
  const [addresses, setAddresses] = useState<any[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState<number | null>(null);
  const [paymentMethod, setPaymentMethod] = useState('cod');
  
  const [couponCode, setCouponCode] = useState('');
  const [discount, setDiscount] = useState(0);
  const [couponApplied, setCouponApplied] = useState(false);
  const [couponError, setCouponError] = useState('');
  const [validatingCoupon, setValidatingCoupon] = useState(false);

  const [isAddressModalOpen, setIsAddressModalOpen] = useState(false);
  const [newAddress, setNewAddress] = useState({
    name: '', phone: '', address_line1: '', address_line2: '',
    city: '', state: '', pincode: '', is_default: false
  });
  const [addressLoading, setAddressLoading] = useState(false);
  const [placingOrder, setPlacingOrder] = useState(false);

  // Redirect if cart is empty
  useEffect(() => {
    if (!cartLoading && items.length === 0) {
      navigate('/cart');
    }
  }, [items, cartLoading, navigate]);

  // Load addresses
  const loadAddresses = async () => {
    try {
      const res = await addressesAPI.getAll();
      setAddresses(res.data.data);
      if (res.data.data.length > 0) {
        const defaultAddr = res.data.data.find((a: any) => a.is_default);
        setSelectedAddressId(defaultAddr ? defaultAddr.id : res.data.data[0].id);
      }
    } catch (e) {
      toast.error('Failed to load addresses');
    }
  };

  useEffect(() => {
    loadAddresses();
  }, []);

  const handleApplyCoupon = async () => {
    if (!couponCode) return;
    setValidatingCoupon(true);
    setCouponError('');
    try {
      const res = await couponsAPI.validate({ code: couponCode, subtotal });
      setDiscount(res.data.data.discountAmount);
      setCouponApplied(true);
      toast.success('Coupon applied successfully!');
    } catch (error: any) {
      setCouponError(error.response?.data?.message || 'Invalid coupon');
      setDiscount(0);
      setCouponApplied(false);
    } finally {
      setValidatingCoupon(false);
    }
  };

  const handleRemoveCoupon = () => {
    setCouponCode('');
    setDiscount(0);
    setCouponApplied(false);
    setCouponError('');
  };

  const handleSaveAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    setAddressLoading(true);
    try {
      await addressesAPI.add(newAddress);
      await loadAddresses();
      setIsAddressModalOpen(false);
      setNewAddress({
        name: '', phone: '', address_line1: '', address_line2: '',
        city: '', state: '', pincode: '', is_default: false
      });
      toast.success('Address added successfully');
    } catch (error) {
      toast.error('Failed to add address');
    } finally {
      setAddressLoading(false);
    }
  };

  const handlePlaceOrder = async () => {
    if (!selectedAddressId) {
      toast.error('Please select a delivery address');
      return;
    }
    
    setPlacingOrder(true);
    try {
      const taxAmount = (subtotal - discount) * 0.05;
      const shippingAmount = subtotal > 1000 ? 0 : 50;
      const totalAmount = subtotal - discount + taxAmount + shippingAmount;

      const res = await ordersAPI.create({
        shipping_address_id: selectedAddressId,
        payment_method: paymentMethod,
        subtotal,
        tax: taxAmount,
        shipping_fee: shippingAmount,
        discount,
        total: totalAmount,
        coupon_code: couponApplied ? couponCode : undefined,
      });

      await clearCart();
      navigate(`/order-success/${res.data.data.orderId}`);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to place order');
    } finally {
      setPlacingOrder(false);
    }
  };

  // Calculations
  const tax = (subtotal - discount) * 0.05;
  const shipping = subtotal > 1000 ? 0 : 50;
  const total = subtotal - discount + tax + shipping;

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <Navbar />
      
      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 py-24 w-full">
        <div className="mb-8">
          <h1 className="text-3xl font-display font-black text-slate-900">Checkout</h1>
        </div>

        {/* Checkout Steps */}
        <div className="flex items-center justify-between mb-8 max-w-3xl mx-auto relative">
          <div className="absolute top-1/2 left-0 right-0 h-1 bg-slate-200 -z-10 -translate-y-1/2 rounded-full"></div>
          <div className="absolute top-1/2 left-0 h-1 bg-green-500 -z-10 -translate-y-1/2 rounded-full transition-all duration-300" style={{ width: step === 1 ? '0%' : step === 2 ? '50%' : '100%' }}></div>
          
          {[
            { num: 1, label: 'Shipping', icon: MapPin },
            { num: 2, label: 'Payment', icon: CreditCard },
            { num: 3, label: 'Review', icon: CheckCircle2 }
          ].map((s) => (
            <div key={s.num} className="flex flex-col items-center gap-2 bg-slate-50 px-2">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold border-2 transition-colors
                ${step >= s.num ? 'bg-green-500 border-green-500 text-white shadow-md' : 'bg-white border-slate-300 text-slate-400'}`}
              >
                <s.icon className="w-5 h-5" />
              </div>
              <span className={`text-xs font-semibold ${step >= s.num ? 'text-slate-900' : 'text-slate-400'}`}>{s.label}</span>
            </div>
          ))}
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main Content Area */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* Step 1: Address */}
            {step === 1 && (
              <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 animate-fade-in">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                    <MapPin className="w-6 h-6 text-green-500" /> Select Delivery Address
                  </h2>
                  <button 
                    onClick={() => setIsAddressModalOpen(true)}
                    className="text-sm font-semibold text-green-600 hover:text-green-700 bg-green-50 px-4 py-2 rounded-lg"
                  >
                    + Add New Address
                  </button>
                </div>

                {addresses.length === 0 ? (
                  <div className="text-center py-8 bg-slate-50 rounded-xl border border-dashed border-slate-300">
                    <MapPin className="w-8 h-8 text-slate-400 mx-auto mb-2" />
                    <p className="text-slate-600 font-medium">No saved addresses</p>
                    <p className="text-sm text-slate-500 mb-4">Please add a delivery address to proceed.</p>
                  </div>
                ) : (
                  <div className="grid sm:grid-cols-2 gap-4">
                    {addresses.map((addr) => (
                      <div 
                        key={addr.id}
                        onClick={() => setSelectedAddressId(addr.id)}
                        className={`cursor-pointer border-2 rounded-xl p-4 transition-all ${
                          selectedAddressId === addr.id 
                            ? 'border-green-500 bg-green-50' 
                            : 'border-slate-200 hover:border-green-200 hover:bg-slate-50'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-2">
                          <span className="font-semibold text-slate-800">{addr.name}</span>
                          {addr.is_default && <Badge variant="info">Default</Badge>}
                        </div>
                        <p className="text-sm text-slate-600 mb-1">{addr.address_line1}</p>
                        {addr.address_line2 && <p className="text-sm text-slate-600 mb-1">{addr.address_line2}</p>}
                        <p className="text-sm text-slate-600 mb-2">{addr.city}, {addr.state} - {addr.pincode}</p>
                        <p className="text-sm font-medium text-slate-700 flex items-center gap-1">
                          <span className="text-slate-400">📞</span> {addr.phone}
                        </p>
                      </div>
                    ))}
                  </div>
                )}

                <div className="mt-8 flex justify-end">
                  <Button 
                    onClick={() => setStep(2)} 
                    disabled={!selectedAddressId}
                    rightIcon={<ArrowRight className="w-4 h-4" />}
                  >
                    Continue to Payment
                  </Button>
                </div>
              </div>
            )}

            {/* Step 2: Payment */}
            {step === 2 && (
              <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 animate-fade-in">
                <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2 mb-6">
                  <CreditCard className="w-6 h-6 text-green-500" /> Select Payment Method
                </h2>

                <div className="space-y-4">
                  <label className={`flex items-center gap-4 p-4 border-2 rounded-xl cursor-pointer transition-colors ${
                    paymentMethod === 'cod' ? 'border-green-500 bg-green-50' : 'border-slate-200 hover:bg-slate-50'
                  }`}>
                    <input 
                      type="radio" 
                      name="payment" 
                      value="cod" 
                      checked={paymentMethod === 'cod'}
                      onChange={() => setPaymentMethod('cod')}
                      className="w-5 h-5 text-green-600 focus:ring-green-500"
                    />
                    <div className="flex-1">
                      <span className="font-semibold text-slate-800 block">Cash on Delivery (COD)</span>
                      <span className="text-sm text-slate-500">Pay when your order arrives</span>
                    </div>
                    <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center border border-slate-200 shadow-sm text-xl">
                      💵
                    </div>
                  </label>

                  <label className={`flex items-center gap-4 p-4 border-2 rounded-xl cursor-pointer transition-colors ${
                    paymentMethod === 'card' ? 'border-green-500 bg-green-50' : 'border-slate-200 hover:bg-slate-50'
                  }`}>
                    <input 
                      type="radio" 
                      name="payment" 
                      value="card" 
                      checked={paymentMethod === 'card'}
                      onChange={() => setPaymentMethod('card')}
                      className="w-5 h-5 text-green-600 focus:ring-green-500"
                    />
                    <div className="flex-1">
                      <span className="font-semibold text-slate-800 block">Credit / Debit Card</span>
                      <span className="text-sm text-slate-500">Secure online payment (Demo)</span>
                    </div>
                    <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center border border-slate-200 shadow-sm text-xl">
                      💳
                    </div>
                  </label>
                </div>

                <div className="mt-8 flex justify-between">
                  <Button variant="outline" onClick={() => setStep(1)}>Back</Button>
                  <Button onClick={() => setStep(3)} rightIcon={<ArrowRight className="w-4 h-4" />}>
                    Review Order
                  </Button>
                </div>
              </div>
            )}

            {/* Step 3: Review */}
            {step === 3 && (
              <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 animate-fade-in">
                <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2 mb-6">
                  <CheckCircle2 className="w-6 h-6 text-green-500" /> Review Your Order
                </h2>

                <div className="space-y-6">
                  {/* Selected Address */}
                  <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 flex justify-between items-start">
                    <div>
                      <h3 className="font-semibold text-slate-800 mb-1 flex items-center gap-2">
                        <MapPin className="w-4 h-4 text-slate-400" /> Delivery Address
                      </h3>
                      {addresses.find(a => a.id === selectedAddressId)?.address_line1}, {addresses.find(a => a.id === selectedAddressId)?.city}
                    </div>
                    <button onClick={() => setStep(1)} className="text-sm font-semibold text-green-600 hover:underline">Change</button>
                  </div>

                  {/* Selected Payment */}
                  <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 flex justify-between items-start">
                    <div>
                      <h3 className="font-semibold text-slate-800 mb-1 flex items-center gap-2">
                        <CreditCard className="w-4 h-4 text-slate-400" /> Payment Method
                      </h3>
                      {paymentMethod === 'cod' ? 'Cash on Delivery' : 'Credit / Debit Card'}
                    </div>
                    <button onClick={() => setStep(2)} className="text-sm font-semibold text-green-600 hover:underline">Change</button>
                  </div>

                  {/* Items Review */}
                  <div>
                    <h3 className="font-semibold text-slate-800 mb-3">Items in Order ({items.length})</h3>
                    <div className="space-y-3">
                      {items.map((item) => (
                        <div key={item.id} className="flex items-center gap-4 border-b border-slate-100 pb-3 last:border-0 last:pb-0">
                          <img src={getProductImage(item.image)} alt={item.name} className="w-16 h-16 object-contain bg-slate-50 rounded-lg border border-slate-200" />
                          <div className="flex-1">
                            <p className="font-medium text-slate-800 text-sm line-clamp-1">{item.name}</p>
                            <p className="text-slate-500 text-sm">Qty: {item.quantity}</p>
                          </div>
                          <div className="font-bold text-slate-900">
                            {formatCurrency(item.active_price * item.quantity)}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="mt-8 flex justify-between">
                  <Button variant="outline" onClick={() => setStep(2)}>Back</Button>
                  <Button 
                    onClick={handlePlaceOrder} 
                    isLoading={placingOrder}
                    className="bg-green-600 hover:bg-green-700"
                  >
                    Place Order - {formatCurrency(total)}
                  </Button>
                </div>
              </div>
            )}
          </div>

          {/* Right Sidebar - Order Summary */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 sticky top-24">
              <h2 className="text-lg font-bold text-slate-900 mb-6">Order Summary</h2>
              
              {/* Coupon Section */}
              <div className="mb-6 pb-6 border-b border-slate-100">
                {!couponApplied ? (
                  <div className="flex gap-2">
                    <input 
                      type="text" 
                      placeholder="Enter Coupon Code" 
                      value={couponCode}
                      onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                      className="flex-1 px-3 py-2 border border-slate-200 rounded-lg text-sm uppercase focus:outline-none focus:border-green-500"
                    />
                    <Button 
                      variant="secondary" 
                      onClick={handleApplyCoupon}
                      isLoading={validatingCoupon}
                      disabled={!couponCode}
                    >
                      Apply
                    </Button>
                  </div>
                ) : (
                  <div className="bg-green-50 border border-green-200 rounded-lg p-3 flex justify-between items-center">
                    <div>
                      <p className="text-green-800 font-bold text-sm flex items-center gap-1">
                        <CheckCircle2 className="w-4 h-4" /> {couponCode}
                      </p>
                      <p className="text-green-600 text-xs mt-0.5">Coupon applied successfully</p>
                    </div>
                    <button onClick={handleRemoveCoupon} className="text-slate-400 hover:text-red-500 transition-colors">
                      <AlertCircle className="w-5 h-5" />
                    </button>
                  </div>
                )}
                {couponError && <p className="text-red-500 text-xs mt-2">{couponError}</p>}
              </div>

              {/* Breakdown */}
              <div className="space-y-3 text-sm mb-6">
                <div className="flex justify-between text-slate-600">
                  <span>Items Subtotal</span>
                  <span className="font-semibold text-slate-800">{formatCurrency(subtotal)}</span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-green-600">
                    <span>Coupon Discount</span>
                    <span className="font-semibold">- {formatCurrency(discount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-slate-600">
                  <span>Tax (5%)</span>
                  <span className="font-semibold text-slate-800">{formatCurrency(tax)}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Shipping</span>
                  <span className="font-semibold text-slate-800">
                    {shipping === 0 ? <span className="text-green-600">Free</span> : formatCurrency(shipping)}
                  </span>
                </div>
              </div>

              <div className="border-t border-slate-200 pt-4 mb-4">
                <div className="flex justify-between items-end">
                  <span className="text-lg font-bold text-slate-900">Total</span>
                  <span className="text-2xl font-black text-slate-900">{formatCurrency(total)}</span>
                </div>
              </div>
              
              <div className="flex items-center gap-2 text-xs text-slate-500 justify-center bg-slate-50 py-2 rounded-lg">
                <ShieldCheck className="w-4 h-4 text-green-500" /> SSL Encrypted Checkout
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Add Address Modal */}
      <Modal isOpen={isAddressModalOpen} onClose={() => setIsAddressModalOpen(false)} title="Add New Address" size="md">
        <form onSubmit={handleSaveAddress} className="space-y-4">
          <Input label="Full Name" required value={newAddress.name} onChange={(e) => setNewAddress({...newAddress, name: e.target.value})} />
          <Input label="Phone Number" required value={newAddress.phone} onChange={(e) => setNewAddress({...newAddress, phone: e.target.value})} />
          <Input label="Address Line 1" required value={newAddress.address_line1} onChange={(e) => setNewAddress({...newAddress, address_line1: e.target.value})} />
          <Input label="Address Line 2 (Optional)" value={newAddress.address_line2} onChange={(e) => setNewAddress({...newAddress, address_line2: e.target.value})} />
          <div className="grid grid-cols-2 gap-4">
            <Input label="City" required value={newAddress.city} onChange={(e) => setNewAddress({...newAddress, city: e.target.value})} />
            <Input label="State" required value={newAddress.state} onChange={(e) => setNewAddress({...newAddress, state: e.target.value})} />
          </div>
          <Input label="Pincode" required value={newAddress.pincode} onChange={(e) => setNewAddress({...newAddress, pincode: e.target.value})} />
          <label className="flex items-center gap-2 mt-2 cursor-pointer">
            <input type="checkbox" checked={newAddress.is_default} onChange={(e) => setNewAddress({...newAddress, is_default: e.target.checked})} className="rounded text-green-600 focus:ring-green-500" />
            <span className="text-sm font-medium text-slate-700">Set as default address</span>
          </label>
          <div className="flex justify-end gap-3 mt-6">
            <Button type="button" variant="outline" onClick={() => setIsAddressModalOpen(false)}>Cancel</Button>
            <Button type="submit" isLoading={addressLoading}>Save Address</Button>
          </div>
        </form>
      </Modal>
      
      <Footer />
    </div>
  );
};

export default Checkout;
