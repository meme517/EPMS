import React, { useState } from 'react';
import { useAuth } from '../App';
import { usersApi } from '../services/api/users';
import { motion, AnimatePresence } from 'framer-motion';
import { LogIn, Lock, User, AlertCircle, ReceiptRussianRuble, X, ChevronRight } from 'lucide-react';
import { toast } from 'react-hot-toast';

export default function Login() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showRecover, setShowRecover] = useState(false);
  const [recoverUsername, setRecoverUsername] = useState('');
  const [recoveryWord, setRecoveryWord] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [recoveryStep, setRecoveryStep] = useState(1); // 1: username, 2: recovery word, 3: new password
  const { login } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await usersApi.login({ username, password });
      toast.success('Login successful! Welcome back.');
      login(res.data.user, res.data.token);
    } catch (err) {
      const msg = err.response?.data?.error || 'Login failed';
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleRecover = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (recoveryStep === 1) {
        await usersApi.recover(recoverUsername);
        setRecoveryStep(2);
        toast.success('User found. Please enter your recovery word.');
      } else if (recoveryStep === 2) {
        await usersApi.verifyRecoveryWord({ username: recoverUsername, recoveryWord });
        setRecoveryStep(3);
        toast.success('Recovery word accepted. Set your new password.');
      } else {
        await usersApi.resetPassword({ username: recoverUsername, newPassword });
        toast.success('Password reset successfully!');
        setShowRecover(false);
        setRecoveryStep(1);
        setRecoverUsername('');
        setRecoveryWord('');
        setNewPassword('');
      }
    } catch (err) {
      toast.error(err.response?.data?.error || 'Operation failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 flex items-center justify-center p-3 sm:p-4 md:p-6 bg-[#f8fafc]">
      <div className="absolute inset-0 z-0 opacity-40 hidden sm:block">
        <div className="absolute top-0 -left-4 w-72 h-72 bg-indigo-300 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob" />
        <div className="absolute top-0 -right-4 w-72 h-72 bg-purple-300 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-2000" />
        <div className="absolute -bottom-8 left-20 w-72 h-72 bg-emerald-300 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-4000" />
      </div>

      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-[440px] bg-white rounded-2xl sm:rounded-3xl shadow-[0_20px_50px_rgba(0,0,0,0.05)] border border-slate-100 p-6 sm:p-8 md:p-10 relative z-10"
      >
        <div className="flex flex-col items-center mb-8 sm:mb-10 text-center">
          <div className="w-12 sm:w-16 h-12 sm:h-16 bg-gradient-to-br from-indigo-500 to-indigo-700 rounded-xl sm:rounded-2xl flex items-center justify-center mb-4 sm:mb-6 shadow-indigo-200 shadow-lg rotate-3 group hover:rotate-0 transition-transform duration-300">
            <ReceiptRussianRuble className="text-white w-6 sm:w-9 h-6 sm:h-9" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-800">Payroll Portal</h1>
          <p className="text-slate-500 text-xs sm:text-sm font-medium mt-2 leading-relaxed">Enter your credentials to access the internal payroll management system.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-6">
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">Username</label>
            <div className="relative">
              <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full pl-11 pr-4 py-2.5 sm:py-3 bg-slate-50 border border-slate-200 rounded-lg sm:rounded-xl text-sm outline-none focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500 focus:bg-white transition-all text-slate-700 placeholder:text-slate-400"
                placeholder="admin"
                required
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between items-center ml-1">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Security Key</label>
              <button 
                type="button" 
                onClick={() => {
                  setShowRecover(true);
                  setRecoveryStep(1);
                }}
                className="text-[10px] font-bold text-indigo-600 hover:underline tracking-wider uppercase"
              >
                Forgot?
              </button>
            </div>
            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-11 pr-4 py-2.5 sm:py-3 bg-slate-50 border border-slate-200 rounded-lg sm:rounded-xl text-sm outline-none focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500 focus:bg-white transition-all text-slate-700 placeholder:text-slate-400"
                placeholder="••••••••"
                required
              />
            </div>
          </div>

          {error && (
            <motion.div 
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              className="flex items-start gap-3 p-3 bg-red-50 text-red-600 text-[13px] rounded-lg sm:rounded-xl border border-red-100 font-medium"
            >
              <AlertCircle className="w-5 h-5 shrink-0" />
              {error}
            </motion.div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 sm:py-4 bg-slate-900 text-white rounded-lg sm:rounded-2xl text-sm font-bold shadow-lg shadow-slate-200 hover:bg-slate-800 transition-all flex items-center justify-center group active:scale-[0.98]"
          >
            {loading ? 'Validating...' : (
              <>
                Access Dashboard
                <LogIn className="w-4 h-4 ml-2 transition-transform group-hover:translate-x-1" />
              </>
            )}
          </button>
        </form>

        <div className="mt-8 sm:mt-10 pt-6 sm:pt-8 border-t border-slate-100 flex flex-col items-center gap-4">
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] font-mono">System Secure • SSL Encrypted</p>
          <div className="flex gap-4">
            <span className="w-1.5 h-1.5 bg-indigo-400 rounded-full opacity-40" />
            <span className="w-1.5 h-1.5 bg-purple-400 rounded-full opacity-40" />
            <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full opacity-40" />
          </div>
        </div>
      </motion.div>

      {/* Password Recovery Modal */}
      <AnimatePresence>
        {showRecover && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/40 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="bg-white rounded-2xl sm:rounded-3xl p-6 sm:p-8 w-full max-w-md shadow-2xl relative"
            >
              <button 
                onClick={() => { setShowRecover(false); setRecoveryStep(1); setRecoverUsername(''); setRecoveryWord(''); setNewPassword(''); }}
                className="absolute top-4 sm:top-6 right-4 sm:right-6 p-2 hover:bg-slate-100 rounded-lg sm:rounded-xl transition-colors"
              >
                <X className="w-5 h-5 text-slate-500" />
              </button>

              {/* Step indicator */}
              <div className="flex items-center gap-2 mb-5">
                {[1, 2, 3].map((s) => (
                  <div key={s} className="flex items-center gap-2">
                    <div className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold transition-all ${
                      recoveryStep === s
                        ? 'bg-indigo-600 text-white'
                        : recoveryStep > s
                        ? 'bg-indigo-100 text-indigo-600'
                        : 'bg-slate-100 text-slate-400'
                    }`}>{s}</div>
                    {s < 3 && <div className={`h-px w-6 transition-all ${recoveryStep > s ? 'bg-indigo-300' : 'bg-slate-200'}`} />}
                  </div>
                ))}
              </div>

              <h2 className="text-lg sm:text-xl font-bold text-slate-800 mb-2">Password Recovery</h2>
              <p className="text-slate-500 text-xs sm:text-sm mb-6">
                {recoveryStep === 1
                  ? "Enter your username to initiate the reset process."
                  : recoveryStep === 2
                  ? "Enter your recovery word to verify your identity."
                  : "Set a new security key for your account."}
              </p>

              <form onSubmit={handleRecover} className="space-y-4 sm:space-y-5">
                {recoveryStep === 1 && (
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">Username</label>
                    <input
                      type="text"
                      value={recoverUsername}
                      onChange={(e) => setRecoverUsername(e.target.value)}
                      className="w-full px-4 py-2.5 sm:py-3 bg-slate-50 border border-slate-200 rounded-lg sm:rounded-xl text-sm outline-none focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500 focus:bg-white transition-all text-slate-700"
                      placeholder="Enter your username"
                      required
                    />
                  </div>
                )}

                {recoveryStep === 2 && (
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">Recovery Word</label>
                    <input
                      type="text"
                      value={recoveryWord}
                      onChange={(e) => setRecoveryWord(e.target.value)}
                      className="w-full px-4 py-2.5 sm:py-3 bg-slate-50 border border-slate-200 rounded-lg sm:rounded-xl text-sm outline-none focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500 focus:bg-white transition-all text-slate-700"
                      placeholder="Enter your recovery word"
                      autoComplete="off"
                      required
                    />
                  </div>
                )}

                {recoveryStep === 3 && (
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">New Password</label>
                    <input
                      type="password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      className="w-full px-4 py-2.5 sm:py-3 bg-slate-50 border border-slate-200 rounded-lg sm:rounded-xl text-sm outline-none focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500 focus:bg-white transition-all text-slate-700"
                      placeholder="Enter new password"
                      required
                    />
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 sm:py-3.5 bg-indigo-600 text-white rounded-lg sm:rounded-xl text-sm font-bold shadow-lg shadow-indigo-100 hover:bg-indigo-700 transition-all flex items-center justify-center group"
                >
                  {loading ? 'Processing...' : (
                    <>
                      {recoveryStep === 1 ? 'Verify User' : recoveryStep === 2 ? 'Verify Recovery Word' : 'Reset Password'}
                      <ChevronRight className="w-4 h-4 ml-1 transition-transform group-hover:translate-x-0.5" />
                    </>
                  )}
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
