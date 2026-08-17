import React, { useState } from 'react';
import { User, Lock, Save } from 'lucide-react';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import { useAuth } from '../context/AuthContext';
import { usersAPI } from '../services/api';
import { Input, Button } from '../components/ui';
import toast from 'react-hot-toast';

const Account: React.FC = () => {
  const { user, updateUser } = useAuth();
  
  const [profileData, setProfileData] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
  });
  
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  const [isUpdatingProfile, setIsUpdatingProfile] = useState(false);
  const [isUpdatingPassword, setIsUpdatingPassword] = useState(false);

  const handleProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsUpdatingProfile(true);
    try {
      await usersAPI.updateProfile(profileData);
      updateUser(profileData);
      toast.success('Profile updated successfully');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to update profile');
    } finally {
      setIsUpdatingProfile(false);
    }
  };

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      toast.error('New passwords do not match');
      return;
    }
    setIsUpdatingPassword(true);
    try {
      await usersAPI.changePassword({
        currentPassword: passwordData.currentPassword,
        newPassword: passwordData.newPassword
      });
      toast.success('Password changed successfully');
      setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to change password');
    } finally {
      setIsUpdatingPassword(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <Navbar />
      
      <main className="flex-1 max-w-4xl mx-auto px-4 sm:px-6 py-24 w-full">
        <div className="mb-8 flex items-center gap-4">
          <div className="w-16 h-16 bg-gradient-to-br from-green-400 to-green-600 rounded-2xl flex items-center justify-center shadow-lg">
            <span className="text-white font-black text-3xl">{user?.name.charAt(0)}</span>
          </div>
          <div>
            <h1 className="text-3xl font-display font-black text-slate-900">My Account</h1>
            <p className="text-slate-500">{user?.email}</p>
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-8">
          {/* Personal Info */}
          <div className="bg-white rounded-3xl p-8 border border-slate-100 shadow-sm">
            <div className="flex items-center gap-3 mb-6 pb-4 border-b border-slate-100">
              <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center text-blue-600">
                <User className="w-5 h-5" />
              </div>
              <h2 className="text-xl font-bold text-slate-800">Personal Information</h2>
            </div>
            
            <form onSubmit={handleProfileSubmit} className="space-y-5">
              <Input 
                label="Full Name" 
                value={profileData.name} 
                onChange={(e) => setProfileData({...profileData, name: e.target.value})}
                required
              />
              <Input 
                label="Email Address" 
                value={user?.email || ''} 
                disabled
                helperText="Email cannot be changed"
              />
              <Input 
                label="Mobile Number" 
                value={profileData.phone} 
                onChange={(e) => setProfileData({...profileData, phone: e.target.value})}
                required
                maxLength={10}
              />
              
              <div className="pt-4 border-t border-slate-100">
                <Button type="submit" isLoading={isUpdatingProfile} leftIcon={<Save className="w-4 h-4" />}>
                  Save Changes
                </Button>
              </div>
            </form>
          </div>

          {/* Change Password */}
          <div className="bg-white rounded-3xl p-8 border border-slate-100 shadow-sm">
            <div className="flex items-center gap-3 mb-6 pb-4 border-b border-slate-100">
              <div className="w-10 h-10 rounded-full bg-orange-50 flex items-center justify-center text-orange-600">
                <Lock className="w-5 h-5" />
              </div>
              <h2 className="text-xl font-bold text-slate-800">Change Password</h2>
            </div>
            
            <form onSubmit={handlePasswordSubmit} className="space-y-5">
              <Input 
                label="Current Password" 
                type="password"
                value={passwordData.currentPassword} 
                onChange={(e) => setPasswordData({...passwordData, currentPassword: e.target.value})}
                required
              />
              <Input 
                label="New Password" 
                type="password"
                value={passwordData.newPassword} 
                onChange={(e) => setPasswordData({...passwordData, newPassword: e.target.value})}
                required
                helperText="Must be at least 8 characters"
              />
              <Input 
                label="Confirm New Password" 
                type="password"
                value={passwordData.confirmPassword} 
                onChange={(e) => setPasswordData({...passwordData, confirmPassword: e.target.value})}
                required
              />
              
              <div className="pt-4 border-t border-slate-100">
                <Button type="submit" isLoading={isUpdatingPassword} leftIcon={<Lock className="w-4 h-4" />}>
                  Update Password
                </Button>
              </div>
            </form>
          </div>
        </div>
      </main>
      
      <Footer />
    </div>
  );
};

export default Account;
