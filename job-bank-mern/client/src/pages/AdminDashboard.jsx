
import { useEffect, useState } from 'react';
import api from '../api/axios';
import { Link } from 'react-router-dom';


function CompanyLogo({ src, name, className }) {
    const [error, setError] = useState(false);

    if (error || !src) {
        return (
            <div className={`rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold text-lg ${className}`}>
                {name.charAt(0)}
            </div>
        );
    }

    return (
        <img
            src={src}
            alt={name}
            className={`rounded-lg object-contain bg-gray-50 p-1 border border-gray-100 ${className}`}
            onError={() => setError(true)}
        />
    );
}

export default function AdminDashboard() {
    const [companies, setCompanies] = useState([]);
    const [newCompany, setNewCompany] = useState({ name: '', description: '', website: '', logo: '' });

    useEffect(() => {
        fetchCompanies();
    }, []);

    const fetchCompanies = async () => {
        try {
            const res = await api.get('/companies');
            setCompanies(res.data);
        } catch (err) {
            console.error(err);
        }
    };

    const addCompany = async (e) => {
        e.preventDefault();
        try {
            const res = await api.post('/companies', newCompany);
            setCompanies([res.data, ...companies]);
            setNewCompany({ name: '', description: '', website: '', logo: '' });
        } catch (err) {
            alert('Error adding company');
        }
    };


    const deleteCompany = async (id) => {
        if (!window.confirm('Are you sure? This will delete all associated jobs.')) return;
        try {
            await api.delete(`/companies/${id}`);
            setCompanies(companies.filter(c => c._id !== id));
        } catch (err) {
            alert('Error deleting company');
        }
    };

    const handleAutoLogo = () => {
        if (!newCompany.website || newCompany.logo) return;
        try {
            // Extract domain
            const domain = newCompany.website.replace(/^(https?:\/\/)?(www\.)?/, '').split('/')[0];
            if (domain) {
                // Google Favicon API 
                setNewCompany(prev => ({ ...prev, logo: `https://www.google.com/s2/favicons?domain=${domain}&sz=128` }));
            }
        } catch (e) {
            console.error("Auto-logo failed", e);
        }
    };

    return (
        <div className="max-w-6xl mx-auto px-4">
            <div className="flex justify-between items-center mb-10">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
                    <p className="text-gray-500 mt-1">Manage companies and job listings</p>
                </div>
                <div className="bg-indigo-50 text-indigo-700 px-4 py-2 rounded-lg font-medium shadow-sm border border-indigo-100">
                    Total Companies: {companies.length}
                </div>
            </div>

            <div className="grid lg:grid-cols-3 gap-8">

                <div className="lg:col-span-1">
                    <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-100 sticky top-24">

                        <h2 className="text-xl font-bold mb-6 text-gray-800 flex items-center gap-2">
                            {newCompany.logo ? (
                                <CompanyLogo src={newCompany.logo} name={newCompany.name || "?"} className="w-8 h-8" />
                            ) : (
                                <span className="w-8 h-8 rounded bg-indigo-100 text-indigo-600 flex items-center justify-center text-lg">+</span>
                            )}
                            Add New Company
                        </h2>
                        <form onSubmit={addCompany} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Company Name</label>
                                <input type="text" placeholder="e.g. Google" value={newCompany.name} onChange={e => setNewCompany({ ...newCompany, name: e.target.value })} className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none" required />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Website URL</label>
                                <input type="text" placeholder="https://..." value={newCompany.website} onChange={e => setNewCompany({ ...newCompany, website: e.target.value })} onBlur={handleAutoLogo} className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Logo URL</label>
                                <input type="text" placeholder="https://..." value={newCompany.logo} onChange={e => setNewCompany({ ...newCompany, logo: e.target.value })} className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                                <textarea placeholder="Brief overview..." value={newCompany.description} onChange={e => setNewCompany({ ...newCompany, description: e.target.value })} className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none" rows="3"></textarea>
                            </div>
                            <button type="submit" className="w-full bg-indigo-600 text-white py-2.5 rounded-lg font-bold hover:bg-indigo-700 shadow-md transition-all">
                                Create Partner
                            </button>
                        </form>
                    </div>
                </div>

                <div className="lg:col-span-2 space-y-4">
                    <h2 className="text-xl font-bold text-gray-800 mb-4">Partner Companies</h2>
                    {companies.map(company => (
                        <div key={company._id} className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 hover:shadow-md transition-all group">
                            <div className="flex justify-between items-start">
                                <div className="flex-1">
                                    <div className="flex items-center gap-3 mb-2">
                                        <CompanyLogo src={company.logo} name={company.name} className="w-10 h-10" />
                                        <h3 className="text-xl font-bold text-gray-900 group-hover:text-indigo-600 transition-colors">
                                            <Link to={`/company/${company._id}`}>
                                                {company.name}
                                            </Link>
                                        </h3>
                                        {company.website && (
                                            <a href={company.website} target="_blank" rel="noreferrer" className="text-xs bg-gray-100 text-gray-500 px-2 py-1 rounded hover:bg-gray-200">
                                                {company.website.replace(/^https?:\/\//, '')}
                                            </a>
                                        )}
                                    </div>
                                    <p className="text-gray-600 text-sm mb-4 line-clamp-2">{company.description || "No description provided."}</p>

                                    <div className="flex gap-3">
                                        <Link to={`/company/${company._id}`} className="text-sm font-medium text-indigo-600 hover:text-indigo-800">
                                            Manage Jobs &rarr;
                                        </Link>
                                    </div>
                                </div>

                                <button
                                    onClick={() => deleteCompany(company._id)}
                                    className="text-gray-400 hover:text-red-500 p-2 rounded-full hover:bg-red-50 transition-colors"
                                    title="Delete Company"
                                >
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                    </svg>
                                </button>
                            </div>
                        </div>
                    ))}

                    {companies.length === 0 && (
                        <div className="bg-gray-50 border-2 border-dashed border-gray-300 rounded-xl p-8 text-center">
                            <p className="text-gray-500 font-medium">No companies found. Create one to get started.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

