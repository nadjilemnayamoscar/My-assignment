import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Button from "../component/Button";
import { getAll, deleteUser, updateUser } from "../api/auth";
import { getAllLocations } from "../api/location";

function UserManagement() {
  const [users, setUsers] = useState([]);
  const [villages, setVillages] = useState([]);
  const [editingUser, setEditingUser] = useState(null);
  const [editForm, setEditForm] = useState({ fullname: "", email: "", password: "", locationId: "" });
  const [showModal, setShowModal] = useState(false);
  const [deleteConfirmId, setDeleteConfirmId] = useState(null);

  async function fetchUsers() {
    try {
      const res = await getAll();
      setUsers(res.data);
    } catch (error) {
      console.error("Error fetching users:", error);
    }
  }

  async function fetchVillages() {
    try {
      const res = await getAllLocations();
      const villagesOnly = res.data.filter((loc) => loc.type === "VILLAGE");
      setVillages(villagesOnly);
    } catch (error) {
      console.error("Error fetching villages:", error);
    }
  }

  useEffect(() => {
    fetchUsers();
    fetchVillages();
  }, []);

  function openEditModal(user) {
    setEditingUser(user);
    setEditForm({
      fullname: user.fullname,
      email: user.email,
      password: user.password,
      locationId: user.location?.id || "",
    });
    setShowModal(true);
  }

  function handleEditChange(e) {
    setEditForm({ ...editForm, [e.target.name]: e.target.value });
  }

  async function handleUpdate(e) {
    e.preventDefault();
    try {
      const updatedData = {
        fullname: editForm.fullname,
        email: editForm.email,
        password: editForm.password,
        location: { id: editForm.locationId },
      };
      await updateUser(editingUser.id, updatedData);
      setShowModal(false);
      fetchUsers();
    } catch (error) {
      alert(error.response?.data || "Update failed");
    }
  }

  async function handleDelete(id) {
    try {
      await deleteUser(id);
      fetchUsers();
      setDeleteConfirmId(null);
    } catch (error) {
      alert(error.response?.data || "Delete failed");
    }
  }

  return (
    <div className="min-h-screen bg-slate-50/50">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-white/80 backdrop-blur-lg border-b border-slate-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center shadow-md shadow-indigo-500/20">
                <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                </svg>
              </div>
              <h1 className="text-xl font-bold text-slate-800">User Management</h1>
            </div>
            <Link to="/locations" className="btn-secondary flex items-center gap-2 py-2 px-4 text-sm">
              <svg className="w-4 h-4 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              Manage Locations
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fade-in">
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-white">
            <div>
              <h2 className="text-lg font-semibold text-slate-800">All Users</h2>
              <p className="text-sm text-slate-500 mt-1">Manage all registered users in the system.</p>
            </div>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr>
                  <th className="th">Name</th>
                  <th className="th">Email</th>
                  <th className="th">Password</th>
                  <th className="th text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {users.length === 0 ? (
                  <tr>
                    <td colSpan="4" className="py-10 text-center text-slate-500">
                      No users found.
                    </td>
                  </tr>
                ) : (
                  users.map((user) => (
                    <tr key={user.id} className="hover:bg-slate-50/80 transition-colors group">
                      <td className="td font-medium text-slate-800">{user.fullname}</td>
                      <td className="td text-slate-600">{user.email}</td>
                      <td className="td text-slate-400 font-mono text-xs">••••••••</td>
                      <td className="td text-right">
                        <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button onClick={() => openEditModal(user)} className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors" title="Edit">
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                            </svg>
                          </button>
                          <button onClick={() => setDeleteConfirmId(user.id)} className="p-2 text-rose-600 hover:bg-rose-50 rounded-lg transition-colors" title="Delete">
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>

      {/* Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fade-in">
          <div className="bg-white rounded-3xl p-8 w-full max-w-md shadow-2xl animate-slide-up border border-slate-100">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 bg-indigo-100 text-indigo-600 rounded-xl flex items-center justify-center">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
              </div>
              <div>
                <h2 className="text-xl font-bold text-slate-800">Edit User</h2>
                <p className="text-sm text-slate-500">Update user details and location.</p>
              </div>
            </div>
            
            <form onSubmit={handleUpdate} className="flex flex-col gap-5">
              <div>
                <label className="text-sm font-semibold text-slate-700 ml-1 mb-1 block">Full Name</label>
                <input type="text" name="fullname" value={editForm.fullname} onChange={handleEditChange} className="input" required />
              </div>
              <div>
                <label className="text-sm font-semibold text-slate-700 ml-1 mb-1 block">Email Address</label>
                <input type="email" name="email" value={editForm.email} onChange={handleEditChange} className="input" required />
              </div>
              <div>
                <label className="text-sm font-semibold text-slate-700 ml-1 mb-1 block">Password</label>
                <input type="password" name="password" value={editForm.password} onChange={handleEditChange} className="input" placeholder="Leave empty to keep current" />
              </div>
              <div>
                <label className="text-sm font-semibold text-slate-700 ml-1 mb-1 block">Assigned Village</label>
                <select name="locationId" value={editForm.locationId} onChange={handleEditChange} className="input cursor-pointer appearance-none" required>
                  <option value="" disabled>Select Village</option>
                  {villages.map((v) => (
                    <option key={v.id} value={v.id}>{v.name}</option>
                  ))}
                </select>
              </div>
              <div className="flex justify-end gap-3 mt-4 pt-4 border-t border-slate-100">
                <button type="button" onClick={() => setShowModal(false)} className="btn-secondary">
                  Cancel
                </button>
                <button type="submit" className="btn">
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirm Modal */}
      {deleteConfirmId && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fade-in">
          <div className="bg-white rounded-3xl p-8 w-full max-w-sm shadow-2xl animate-slide-up border border-slate-100 text-center">
            <div className="w-16 h-16 bg-rose-100 text-rose-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            </div>
            <h3 className="text-xl font-bold text-slate-800 mb-2">Delete User?</h3>
            <p className="text-slate-500 mb-8 text-sm">This action cannot be undone. This will permanently remove the user from the system.</p>
            <div className="flex gap-3 w-full">
              <button onClick={() => setDeleteConfirmId(null)} className="btn-secondary flex-1">
                Cancel
              </button>
              <button onClick={() => handleDelete(deleteConfirmId)} className="btn bg-rose-600 hover:bg-rose-700 hover:shadow-rose-500/30 flex-1">
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default UserManagement;