import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';


function CompanyLogo({ src, name, className }) {
    const [error, setError] = useState(false);

    if (error || !src) {
        return (
            <div className={`rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold text-lg group-hover:bg-indigo-600 group-hover:text-white transition-colors ${className}`}>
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

export default function Home() {
    const [companies, setCompanies] = useState([]);

    useEffect(() => {
        api.get('/companies')
            .then(res => setCompanies(res.data))
            .catch(err => console.error(err));
    }, []);

    return (
        <div className="space-y-20 pb-20">
            {/* Hero Section */}
            <div className="relative bg-white overflow-hidden">
                <div className="max-w-7xl mx-auto">
                    <div className="relative z-10 pb-8 bg-white sm:pb-16 md:pb-20 lg:max-w-2xl lg:w-full lg:pb-28 xl:pb-32">
                        <main className="mt-10 mx-auto max-w-7xl px-4 sm:mt-12 sm:px-6 md:mt-16 lg:mt-20 lg:px-8 xl:mt-28">
                            <div className="sm:text-center lg:text-left">
                                <h1 className="text-4xl tracking-tight font-extrabold text-gray-900 sm:text-5xl md:text-6xl">
                                    <span className="block xl:inline">Find your dream job</span>{' '}
                                    <span className="block text-indigo-600 xl:inline">in the tech world</span>
                                </h1>
                                <p className="mt-3 text-base text-gray-500 sm:mt-5 sm:text-lg sm:max-w-xl sm:mx-auto md:mt-5 md:text-xl lg:mx-0">
                                    Connect with top-tier companies and discover opportunities that match your potential. Your career journey starts here.
                                </p>
                            </div>
                        </main>
                    </div>
                </div>
                <div className="lg:absolute lg:inset-y-0 lg:right-0 lg:w-1/2">
                    <img
                        className="h-56 w-full object-cover sm:h-72 md:h-96 lg:w-full lg:h-full"
                        src="https://images.unsplash.com/photo-1542744173-8e7e53415bb0?ixlib=rb-4.0.3&auto=format&fit=crop&w=1470&q=80"
                        alt="Modern office team working"
                    />
                </div>
            </div>

            {/* Content Section */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex flex-col lg:flex-row items-center gap-12 mb-20">
                    <div className="lg:w-1/2">
                        <img
                            src="https://images.unsplash.com/photo-1522071820081-009f0129c71c?ixlib=rb-4.0.3&auto=format&fit=crop&w=1470&q=80"
                            alt="Team collaboration"
                            className="rounded-2xl shadow-2xl hover:scale-105 transition-transform duration-500"
                        />
                    </div>
                    <div className="lg:w-1/2 space-y-6">
                        <h2 className="text-3xl font-bold text-gray-900">Why Job-Seeker?</h2>
                        <p className="text-lg text-gray-600">
                            We bridge the gap between talent and opportunity. Our platform ensures seamless connections with verified companies, streamlined application processes, and a career-focused ecosystem designed for your growth.
                        </p>
                    </div>
                </div>

                {/* Companies List */}
                <div>
                    <div className="text-center mb-12">
                        <h2 className="text-3xl font-extrabold text-gray-900 sm:text-4xl">
                            Top Companies Hiring
                        </h2>
                        <p className="mt-4 max-w-2xl text-xl text-gray-500 mx-auto">
                            Join the best teams in the industry.
                        </p>
                    </div>

                    <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
                        {companies.map(company => (
                            <div key={company._id} className="bg-white rounded-xl shadow-md border border-gray-100 p-6 hover:shadow-xl hover:border-indigo-100 transition-all duration-300 group hover:-translate-y-1">
                                <div className="flex items-center justify-between mb-4">
                                    <CompanyLogo src={company.logo} name={company.name} className="w-12 h-12" />
                                    {company.website && (
                                        <a href={company.website} target="_blank" rel="noreferrer" className="text-sm text-gray-400 hover:text-indigo-600 transition-colors">
                                            Visit &rarr;
                                        </a>
                                    )}
                                </div>

                                <h3 className="text-xl font-bold text-gray-900 mb-2">{company.name}</h3>
                                <p className="text-gray-500 text-sm line-clamp-3 mb-4 h-12">
                                    {company.description || "No description provided."}
                                </p>

                                <Link to={`/company/${company._id}`} className="pt-4 border-t border-gray-50 flex items-center text-sm font-medium text-indigo-600 hover:text-indigo-800">
                                    View Openings &rarr;
                                </Link>
                            </div>
                        ))}

                        {companies.length === 0 && (
                            <div className="col-span-full text-center py-20 bg-gray-50 rounded-xl border-2 border-dashed border-gray-200">
                                <p className="text-gray-500 text-lg">No companies listed yet. Check back soon!</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
