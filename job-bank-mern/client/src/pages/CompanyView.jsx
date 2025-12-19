import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../api/axios';

export default function CompanyView() {
    const { id } = useParams();
    const [jobs, setJobs] = useState([]);
    const [newJob, setNewJob] = useState({ title: '', description: '', location: '' });
    const [editingJob, setEditingJob] = useState(null);

    useEffect(() => {
        fetchJobs();
    }, [id]);

    const fetchJobs = async () => {
        try {
            const res = await api.get(`/jobs?companyId=${id}`);
            setJobs(res.data);
        } catch (err) {
            console.error(err);
        }
    };

    const addJob = async (e) => {
        e.preventDefault();
        try {
            const res = await api.post('/jobs', { ...newJob, companyId: id });
            setJobs([res.data, ...jobs]);
            setNewJob({ title: '', description: '', location: '' });
        } catch (err) {
            alert('Error adding job');
        }
    };

    const deleteJob = async (jobId) => {
        if (!window.confirm('Delete this job?')) return;
        try {
            await api.delete(`/jobs/${jobId}`);
            setJobs(jobs.filter(j => j._id !== jobId));
        } catch (err) {
            alert('Error deleting job');
        }
    };

    const startEdit = (job) => {
        setEditingJob(job);
        setNewJob({ title: job.title, description: job.description, location: job.location });
    };

    const updateJob = async (e) => {
        e.preventDefault();
        try {
            const res = await api.put(`/jobs/${editingJob._id}`, newJob);
            setJobs(jobs.map(j => (j._id === editingJob._id ? res.data : j)));
            setEditingJob(null);
            setNewJob({ title: '', description: '', location: '' });
        } catch (err) {
            alert('Error updating job');
        }
    };

    const cancelEdit = () => {
        setEditingJob(null);
        setNewJob({ title: '', description: '', location: '' });
    };

    const [token, setToken] = useState(localStorage.getItem('token')); // Check auth status

    return (
        <div className="max-w-7xl mx-auto px-4">
            <div className="mb-8">
                <Link to={token ? "/dashboard" : "/"} className="text-gray-500 hover:text-indigo-600 text-sm font-medium mb-2 inline-block">
                    &larr; Back to {token ? "Dashboard" : "Home"}
                </Link>
                <h1 className="text-3xl font-bold text-gray-900">Manage Job Listings</h1>
            </div>

            <div className="grid lg:grid-cols-3 gap-8">
                {/* Form Section - Only visible to Admin (Token holders) */}
                {token && (
                    <div className="lg:col-span-1">
                        <div className={`bg-white p-6 rounded-xl shadow-lg border-2 sticky top-24 ${editingJob ? 'border-amber-400' : 'border-transparent'}`}>
                            <h2 className="text-xl font-bold mb-6 text-gray-800">
                                {editingJob ? 'Currently Editing' : 'Post Application'}
                            </h2>
                            <form onSubmit={editingJob ? updateJob : addJob} className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Job Title</label>
                                    <input type="text" placeholder="e.g. Senior React Dev" value={newJob.title} onChange={e => setNewJob({ ...newJob, title: e.target.value })} className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-indigo-500 outline-none" required />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Location</label>
                                    <input type="text" placeholder="e.g. Remote / NY" value={newJob.location} onChange={e => setNewJob({ ...newJob, location: e.target.value })} className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-indigo-500 outline-none" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                                    <textarea placeholder="Job requirements..." value={newJob.description} onChange={e => setNewJob({ ...newJob, description: e.target.value })} className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-indigo-500 outline-none" rows="5" required></textarea>
                                </div>

                                <div className="flex gap-3 pt-2">
                                    <button type="submit" className={`flex-1 text-white py-2.5 rounded-lg font-bold shadow-md transition-all ${editingJob ? 'bg-amber-500 hover:bg-amber-600' : 'bg-indigo-600 hover:bg-indigo-700'}`}>
                                        {editingJob ? 'Save Changes' : 'Post Job'}
                                    </button>
                                    {editingJob && (
                                        <button type="button" onClick={cancelEdit} className="px-4 py-2 bg-gray-100 text-gray-600 rounded-lg hover:bg-gray-200 font-medium">
                                            Cancel
                                        </button>
                                    )}
                                </div>
                            </form>
                        </div>
                    </div>
                )}

                {/* Jobs List - Full width if guest, col-span-2 if admin */}
                <div className={token ? "lg:col-span-2 space-y-4" : "col-span-3 space-y-4"}>
                    <h2 className="text-xl font-bold text-gray-800 mb-4">Active Listings ({jobs.length})</h2>
                    {jobs.map(job => (
                        <div key={job._id} className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 hover:border-indigo-100 transition-all">
                            <div className="flex justify-between items-start">
                                <div className="flex-1 pr-6">
                                    <div className="flex items-center gap-2 mb-1">
                                        <h3 className="text-xl font-bold text-gray-900">{job.title}</h3>
                                        {job.location && <span className="text-xs bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded-full font-medium">{job.location}</span>}
                                    </div>
                                    <p className="text-gray-600 text-sm whitespace-pre-wrap">{job.description}</p>
                                </div>

                                {token && (
                                    <div className="flex flex-col gap-2 shrink-0">
                                        <button onClick={() => startEdit(job)} className="p-2 text-amber-600 bg-amber-50 hover:bg-amber-100 rounded-lg transition-colors" title="Edit">
                                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                                                <path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z" />
                                            </svg>
                                        </button>
                                        <button onClick={() => deleteJob(job._id)} className="p-2 text-red-600 bg-red-50 hover:bg-red-100 rounded-lg transition-colors" title="Delete">
                                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                                                <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
                                            </svg>
                                        </button>
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}
                    {jobs.length === 0 && (
                        <div className="bg-gray-50 border-2 border-dashed border-gray-300 rounded-xl p-8 text-center">
                            <p className="text-gray-500">No jobs posted yet.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
