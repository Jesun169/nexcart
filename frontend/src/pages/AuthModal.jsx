import React, { useState } from 'react';
import { X, Lock, Mail, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const AuthModal = ({ isOpen, onClose }) => {
  const { login, register } = useAuth();
  const [isRegister, setIsRegister] = useState(false);
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (isRegister) {
      if (!name || !email || !password) {
        setErrorMsg('Please fill out all required fields.');
        return;
      }
      const res = await register({
        name,
        email,
        password,
        phone
      });

      if (res.success) {
        alert("Account registered successfully! You can now browse products, make purchases, or apply for seller status from your user portal.");
        onClose();
      } else {
        setErrorMsg(res.message || 'Registration failed');
      }
    } else {
      if (!email || !password) {
        setErrorMsg('Please enter your email and password.');
        return;
      }
      const res = await login(email, password);
      if (res.success) {
        onClose();
      } else {
        setErrorMsg(res.message || 'Invalid email or password.');
      }
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
      <div className="w-full max-w-md glass-panel p-6 rounded-3xl border border-cyan-500/30 shadow-2xl space-y-6">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <h3 className="font-bold text-slate-100 text-lg">
            {isRegister ? 'Register Real User Account' : 'Sign In to NexCart'}
          </h3>
          <button onClick={onClose} className="p-2 rounded-lg hover:bg-slate-800 text-slate-400">
            <X className="w-5 h-5" />
          </button>
        </div>

        {errorMsg && (
          <div className="p-3 rounded-xl bg-rose-500/20 border border-rose-500/40 text-rose-300 text-xs font-semibold">
            {errorMsg}
          </div>
        )}

        {/* Primary Admin Login Hint */}
        {!isRegister && (
          <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 text-xs space-y-1">
            <div className="text-[11px] font-bold text-cyan-400">Primary Admin Login Credentials:</div>
            <div className="text-slate-300">Email: <code className="text-cyan-300 bg-slate-950 px-1 py-0.5 rounded">admin@nexcart.com</code></div>
            <div className="text-slate-300">Password: <code className="text-cyan-300 bg-slate-950 px-1 py-0.5 rounded">admin123password</code></div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          {isRegister && (
            <>
              <div>
                <label className="text-slate-400 block mb-1">Full Name:</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. John Doe"
                  className="w-full glass-input px-3 py-2 rounded-xl"
                />
              </div>

              <div>
                <label className="text-slate-400 block mb-1">Phone Number (optional):</label>
                <input
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+8801700000000"
                  className="w-full glass-input px-3 py-2 rounded-xl"
                />
              </div>
            </>
          )}

          <div>
            <label className="text-slate-400 block mb-1">Email Address:</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="e.g. user@domain.com"
              className="w-full glass-input px-3 py-2 rounded-xl"
            />
          </div>

          <div>
            <label className="text-slate-400 block mb-1">Password:</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full glass-input px-3 py-2 rounded-xl"
            />
          </div>

          <button
            type="submit"
            className="w-full py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-bold text-xs shadow-lg shadow-cyan-500/25 transition-all"
          >
            {isRegister ? 'Register Account' : 'Sign In'}
          </button>
        </form>

        <div className="text-center text-xs text-slate-400 pt-2 border-t border-slate-800">
          {isRegister ? 'Already have an account?' : "Don't have an account yet?"}{' '}
          <button onClick={() => { setIsRegister(!isRegister); setErrorMsg(''); }} className="text-cyan-400 font-bold hover:underline ml-1">
            {isRegister ? 'Sign In' : 'Register Real User Account'}
          </button>
        </div>
      </div>
    </div>
  );
};
