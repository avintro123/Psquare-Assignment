import { useState } from 'react';
import api from '../api/axios';
import { useNavigate, Link } from 'react-router-dom';

export default function SignUp() {
    const [step, setStep] = useState(1);
    const [formData, setFormData] = useState({ name: '', email: '', otp: '', password: '' });
    const [message, setMessage] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const navigate = useNavigate();

    const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

    const sendOtp = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        try {
            await api.post('/auth/send-otp', { name: formData.name, email: formData.email });
            setStep(2);
            setMessage('OTP sent to your email!');
        } catch (err) {
            setMessage(err.response?.data?.msg || 'Failed to send OTP');
        } finally {
            setIsLoading(false);
        }
    };

    const verifyOtp = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        try {
            await api.post('/auth/verify-otp', { email: formData.email, otp: formData.otp });
            setStep(3);
            setMessage('Verified! Create your password.');
        } catch (err) {
            setMessage(err.response?.data?.msg || 'Invalid OTP');
        } finally {
            setIsLoading(false);
        }
    };

    const register = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        try {
            await api.post('/auth/register', formData);
            navigate('/signin');
        } catch (err) {
            setMessage(err.response?.data?.msg || 'Registration failed');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-[80vh] flex items-center justify-center">
            <div className="bg-white p-10 rounded-2xl shadow-xl w-full max-w-md border border-gray-100 relative overflow-hidden">
                {/* Progress Bar */}
                <div className="absolute top-0 left-0 w-full h-1 bg-gray-100">
                    <div
                        className="h-full bg-indigo-600 transition-all duration-500 ease-out"
                        style={{ width: `${(step / 3) * 100}%` }}
                    />
                </div>

                <div className="text-center mb-8">
                    <h2 className="text-3xl font-bold text-gray-900">
                        {step === 1 ? 'Create Account' : step === 2 ? 'Verification' : 'Secure Account'}
                    </h2>
                    <p className="text-gray-500 mt-2">
                        {step === 1 ? 'Join us to find your next opportunity' : step === 2 ? 'Check your email for the code' : 'Set a strong password'}
                    </p>
                </div>

                {message && (
                    <div className={`mb-6 p-3 text-sm rounded-lg flex items-center justify-center ${message.includes('sent') || message.includes('Verified') ? 'bg-green-50 text-green-700 border border-green-200' : 'bg-red-50 text-red-600 border border-red-100'}`}>
                        {message}
                    </div>
                )}

                <form onSubmit={step === 1 ? sendOtp : step === 2 ? verifyOtp : register} className="space-y-6">

                    {step === 1 && (
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
                                <input type="text" name="name" placeholder="John Doe" onChange={handleChange} required className="w-full px-4 py-3 rounded-lg bg-gray-50 border border-gray-200 focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all outline-none" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Email Address</label>
                                <input type="email" name="email" placeholder="john@example.com" onChange={handleChange} required className="w-full px-4 py-3 rounded-lg bg-gray-50 border border-gray-200 focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all outline-none" />
                            </div>
                            <button
                                type="submit"
                                disabled={isLoading}
                                className="w-full bg-indigo-600 text-white py-3 rounded-lg font-bold shadow-lg shadow-indigo-200 hover:bg-indigo-700 hover:shadow-indigo-300 transition-all"
                            >
                                {isLoading ? 'Sending...' : 'Continue'}
                            </button>
                        </div>
                    )}

                    {step === 2 && (
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Enter OTP Code</label>
                                <input type="text" name="otp" placeholder="123456" onChange={handleChange} required className="w-full px-4 py-3 rounded-lg bg-gray-50 border border-gray-200 focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all outline-none text-center text-2xl tracking-[0.5em] font-mono" maxLength="6" />
                            </div>
                            <button
                                type="submit"
                                disabled={isLoading}
                                className="w-full bg-indigo-600 text-white py-3 rounded-lg font-bold shadow-lg shadow-indigo-200 hover:bg-indigo-700 hover:shadow-indigo-300 transition-all"
                            >
                                {isLoading ? 'Verifying...' : 'Verify Email'}
                            </button>
                        </div>
                    )}

                    {step === 3 && (
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Create Password</label>
                                <input type="password" name="password" placeholder="••••••••" onChange={handleChange} required className="w-full px-4 py-3 rounded-lg bg-gray-50 border border-gray-200 focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all outline-none" />
                            </div>
                            <button
                                type="submit"
                                disabled={isLoading}
                                className="w-full bg-indigo-600 text-white py-3 rounded-lg font-bold shadow-lg shadow-indigo-200 hover:bg-indigo-700 hover:shadow-indigo-300 transition-all"
                            >
                                {isLoading ? 'Finalizing...' : 'Complete Registration'}
                            </button>
                        </div>
                    )}
                </form>

                {step === 1 && (
                    <p className="mt-8 text-center text-sm text-gray-600">
                        Already have an account?{' '}
                        <Link to="/signin" className="font-semibold text-indigo-600 hover:text-indigo-500">
                            Sign in
                        </Link>
                    </p>
                )}
            </div>
        </div>
    );
}
