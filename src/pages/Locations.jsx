import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  getAllLocations,
  createLocation,
  updateLocation,
  deleteLocation,
  getParentOptions,
  getLocationTypes,
} from "../api/location";

function Locations() {
  const [locations, setLocations] = useState([]);
  const [types, setTypes] = useState([]);
  const [form, setForm] = useState({ name: "", type: "PROVINCE", parentId: "" });
  const [parentOptions, setParentOptions] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [message, setMessage] = useState("");

  const fetchLocations = async () => {
    try {
      const res = await getAllLocations();
      setLocations(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchTypes = async () => {
    try {
      const res = await getLocationTypes();
      setTypes(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchLocations();
    fetchTypes();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === 'type') {
      setForm(f => ({ ...f, [name]: value, parentId: value === 'PROVINCE' ? '' : f.parentId }));
      if (value === 'PROVINCE') {
        setParentOptions([]);
      } else {
        getParentOptions(value)
          .then((res) => setParentOptions(res.data))
          .catch(console.error);
      }
    } else {
      setForm({ ...form, [name]: value });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const data = { name: form.name, type: form.type };
      if (form.parentId) data.parent = { id: form.parentId };
      if (editingId) {
        await updateLocation(editingId, data);
        setMessage("Location updated");
      } else {
        await createLocation(data);
        setMessage("Location created");
      }
      setForm({ name: "", type: "PROVINCE", parentId: "" });
      setEditingId(null);
      fetchLocations();
    } catch (err) {
      setMessage(err.response?.data || "Error");
    }
  };

  const handleEdit = (loc) => {
    setEditingId(loc.id);
    setForm({
      name: loc.name,
      type: loc.type,
      parentId: loc.parent?.id || "",
    });
  };

  const handleDelete = async (id) => {
    if (window.confirm("Delete this location? Children must be deleted first.")) {
      try {
        await deleteLocation(id);
        fetchLocations();
        setMessage("Deleted");
      } catch (err) {
        setMessage(err.response?.data || "Delete failed");
      }
    }
  };

  return (
    <div className="min-h-screen bg-slate-50/50 pb-12">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-white/80 backdrop-blur-lg border-b border-slate-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center shadow-md shadow-indigo-500/20">
                <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
              </div>
              <h1 className="text-xl font-bold text-slate-800">Location Management</h1>
            </div>
            <Link to="/users" className="btn-secondary flex items-center gap-2 py-2 px-4 text-sm">
              <svg className="w-4 h-4 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
              Back to Users
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fade-in">
        {/* Status Message */}
        {message && (
          <div className="mb-6 p-4 bg-emerald-50 text-emerald-700 border border-emerald-100 rounded-xl flex items-center gap-3 animate-fade-in">
            <svg className="w-5 h-5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span className="font-medium text-sm">{message}</span>
          </div>
        )}

        {/* Action Form */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden mb-8">
          <div className="p-6 border-b border-slate-100 bg-white">
            <h2 className="text-lg font-semibold text-slate-800">{editingId ? "Edit Location" : "Add New Location"}</h2>
            <p className="text-sm text-slate-500 mt-1">Create or modify location hierarchies.</p>
          </div>
          <form onSubmit={handleSubmit} className="p-6 bg-slate-50/30 flex flex-wrap gap-5 items-end">
            <div className="flex-1 min-w-[200px]">
              <label className="block text-sm font-semibold text-slate-700 mb-1.5 ml-1">Location Name</label>
              <input name="name" value={form.name} onChange={handleChange} className="input" placeholder="e.g. Kigali City" required />
            </div>
            <div className="w-48">
              <label className="block text-sm font-semibold text-slate-700 mb-1.5 ml-1">Type</label>
              <select name="type" value={form.type} onChange={handleChange} className="input cursor-pointer appearance-none">
                {types.map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>
            {form.type !== "PROVINCE" && (
              <div className="flex-1 min-w-[200px] animate-fade-in">
                <label className="block text-sm font-semibold text-slate-700 mb-1.5 ml-1">
                  Parent ({form.type === "DISTRICT" ? "Province" : form.type === "SECTOR" ? "District" : form.type === "CELL" ? "Sector" : "Cell"})
                </label>
                <select name="parentId" value={form.parentId} onChange={handleChange} className="input cursor-pointer appearance-none" required>
                  <option value="" disabled>Select parent location</option>
                  {parentOptions.map((p) => (
                    <option key={p.id} value={p.id}>{p.name} ({p.type})</option>
                  ))}
                </select>
              </div>
            )}
            <div className="flex gap-2 w-full sm:w-auto mt-2 sm:mt-0">
              <button type="submit" className="btn flex-1 sm:flex-none flex items-center justify-center gap-2 px-6">
                {editingId ? (
                  <>
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                    Update
                  </>
                ) : (
                  <>
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                    </svg>
                    Create
                  </>
                )}
              </button>
              {editingId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingId(null);
                    setForm({ name: "", type: "PROVINCE", parentId: "" });
                  }}
                  className="btn-secondary px-6"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        </div>

        {/* Data Table */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-white">
            <h2 className="text-lg font-semibold text-slate-800">Location Directory</h2>
            <div className="text-sm text-slate-500 bg-slate-100 px-3 py-1 rounded-full font-medium">{locations.length} total</div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr>
                  <th className="th">Name</th>
                  <th className="th">Type</th>
                  <th className="th">Parent</th>
                  <th className="th text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {locations.length === 0 ? (
                  <tr>
                    <td colSpan="4" className="py-10 text-center text-slate-500">
                      No locations found. Start by adding one above.
                    </td>
                  </tr>
                ) : (
                  locations.map((loc) => (
                    <tr key={loc.id} className="hover:bg-slate-50/80 transition-colors group">
                      <td className="td font-semibold text-slate-800">{loc.name}</td>
                      <td className="td">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-indigo-50 text-indigo-700 border border-indigo-100">
                          {loc.type}
                        </span>
                      </td>
                      <td className="td text-slate-500">
                        {loc.parent?.name ? (
                          <div className="flex items-center gap-1.5">
                            <svg className="w-3.5 h-3.5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4" />
                            </svg>
                            {loc.parent.name}
                          </div>
                        ) : (
                          <span className="text-slate-300 italic">—</span>
                        )}
                      </td>
                      <td className="td text-right">
                        <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button onClick={() => handleEdit(loc)} className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors" title="Edit">
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                            </svg>
                          </button>
                          <button onClick={() => handleDelete(loc.id)} className="p-2 text-rose-600 hover:bg-rose-50 rounded-lg transition-colors" title="Delete">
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
    </div>
  );
}

export default Locations;