import { useEffect, useState } from 'react';
import axios from "axios";
import { useNavigate } from 'react-router-dom';
import { Download, Filter, Search } from 'lucide-react';
import SortComponent from './SortComponent';
import styles from './UserTable.module.css';
import "bootstrap/dist/css/bootstrap.min.css";
import Layout from './layout.js';
function UserTable() {
    const navigate = useNavigate();
    const [filters, setFilters] = useState({
        startDate: "",
        endDate: "",
        country: "",
        state: "",
        city: ""
    });

    const [countries, setCountries] = useState([]);
    const [states, setStates] = useState([]);
    const [cities, setCities] = useState([]);
    const [sort, setSort] = useState(-1);
    const [sortField, setsortField] = useState('_id');
    const [filterModel, setFilterModel] = useState(false);
    const [users, setUsers] = useState([]);
    const [editingUser, setEditingUser] = useState(null);
    const [searchTerm, setSearchTerm] = useState("");
    const [search, setSearch] = useState("");
    const [page, setPage] = useState(1);
    const [limit] = useState(5);
    const [totalPages, setTotalPages] = useState(1);
    const [viewImage, setViewImage] = useState(null);

    const handleSearchKeyUp = (e) => {
        if (e.key === "Enter" || e.target.value == "") {
            try {
                setSearch(searchTerm);
                setPage(1);
            } catch (error) {
                console.log(`error in search:${error}`);
            }
        }
    }

    const openEdit = (user) => {
        setEditingUser(user);
    }

    const handleUpdate = async () => {
        try {
            const formData = new FormData();

            formData.append("firstName", editingUser.firstName);
            formData.append("lastName", editingUser.lastName);
            formData.append("email", editingUser.email);
            formData.append("city", editingUser.city);
            formData.append("state", editingUser.state);
            formData.append("zip", editingUser.zip);

            if (editingUser.newPhoto) {
                formData.append("photo", editingUser.newPhoto);
            }

            const res = await axios.put(`http://localhost:5000/api/users/update/${editingUser._id}`,
                formData,
                {
                    headers: {
                        "Content-Type": "multipart/form-data",
                    }
                }
            );
            alert(res.data.message);
            setEditingUser(null);
            fetchUsers();
        } catch (error) {
            console.log(`error in editing user:${error}`);
            alert(error.response?.data?.message || "Update failed");
        }
    }

    const fetchUsers = async () => {
        try {
            const res = await axios.get("http://localhost:5000/api/users/get", {
                params: { page, limit, search: searchTerm, sort: sort, sortField: sortField },
            });

            setUsers(res.data.users || []);
            setTotalPages(res.data.totalPage || 1);
        } catch (error) {
            console.log(`error fetching data:${error}`);
            setUsers([]);
        }
    }

    const deleteUser = async (id) => {
        try {
            const confirmDelete = window.confirm("Do You Want To Delete It??");
            if (!confirmDelete) {
                return;
            }
            await axios.delete(`http://localhost:5000/api/users/delete/${id}`);
            alert("User Deleted Successfully");
            fetchUsers();
        } catch (error) {
            console.log(`error in deleting data:${error}`);
        }
    }

    const getPageNumbers = () => {
        const pages = [];
        for (let i = 1; i <= totalPages; i++) {
            pages.push(i);
        }
        return pages;
    };

    useEffect(() => {
        fetchUsers();
    }, [page, search, sort, sortField]);

    const resetFilter = () => {
        setFilters({
            startDate: "",
            endDate: "",
            country: "",
            state: "",
            city: ""
        });
        setPage(1);
        fetchUsers();
        setFilterModel(false);
    };

    const applyFilter = async () => {
        try {
            const res = await axios.get("http://localhost:5000/api/users/get", {
                params: {
                    page: 1,
                    limit,
                    search,
                    sort,
                    sortField,
                    startDate: filters.startDate,
                    endDate: filters.endDate,
                    country: filters.country,
                    state: filters.state,
                    city: filters.city,
                }
            });

            setUsers(res.data.users || []);
            setTotalPages(res.data.totalPage || 1);
            setPage(1);
            setFilterModel(false);
        } catch (error) {
            console.log("Filter error:", error);
        }
    };

    useEffect(() => {
        if (!filterModel) resetFilter();
    }, [filterModel]);

    const getCountries = async () => {
        try {
            const res = await axios.get("http://localhost:5000/api/country/get");
            setCountries(res.data.data);
        } catch (error) {
            console.log(`failed to fetch countries ${error}`)
        }
    }

    useEffect(() => {
        getCountries();
    }, [])

    const getStates = async (country_id) => {
        try {
            const res = await axios.get("http://localhost:5000/api/state/getS", {
                params: {
                    country_id: country_id
                }
            });
            setStates(res.data.data);
        } catch (error) {
            console.log(`failed to fetch states ${error}`)
        }
    }

    useEffect(() => {
        getStates();
    }, [])

    const getCities = async (state_id) => {
        try {
            const res = await axios.get("http://localhost:5000/api/city/getC", {
                params: {
                    state_id: state_id
                }
            });
            setCities(res.data.data);
        } catch (error) {
            console.log(`failed to fetch cities ${error}`)
        }
    }

    useEffect(() => {
        getCities();
    }, [])

    const exportUsers = async () => {
        try {
            const res = await axios.get("http://localhost:5000/api/users/export-user");

            if (res.status == 200) {
                window.open("http://localhost:5000/reports/users.xlsx", "_blank");
            } else {
                alert("download issue")
            }
        } catch (error) {
            console.log(`error fetching data:${error}`);
            setUsers([]);
        }
    }

    return (
        <div className={styles.page}>
            <div className={styles.container}>
                {/* HEADER */}
                <div className={styles.header}>
                    <h1 className={styles.title}>User Management</h1>
                    <p className={styles.subtitle}>Manage and organize your users efficiently</p>
                </div>

                {/* SEARCH & ACTIONS */}
                <div className={styles.searchSection}>
                    <div className={styles.searchWrapper}>
                        <Search className={styles.searchIcon} size={20} />
                        <input
                            type="text"
                            className={styles.searchInput}
                            placeholder='Search by Name or Email'
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            onKeyUp={handleSearchKeyUp}
                        />
                    </div>

                    <button
                        className="btn btn-success d-inline-flex align-items-center gap-2"
                        onClick={() => setFilterModel(true)}
                    >
                        <Filter size={18} />
                        Filter
                    </button>

                    <button
                        onClick={exportUsers}
                        className="btn btn-primary d-inline-flex align-items-center gap-2"
                    >
                        <Download size={18} />
                        Export
                    </button>

                    <button
                        onClick={() => navigate(`/register`)}
                        className={styles.addButton}
                    >
                        + Add New User
                    </button>
                </div>

                {/* FILTER MODAL */}
                {filterModel && (
                    <div className="modal fade show d-block" style={{ backgroundColor: "rgba(0,0,0,0.5)" }}>
                        <div className="modal-dialog modal-dialog-centered">
                            <div className="modal-content">
                                <div className="modal-header">
                                    <h5 className="modal-title">Filter Users</h5>
                                    <button className="btn-close" onClick={() => setFilterModel(false)} />
                                </div>

                                <div className="modal-body">
                                    <div className="row g-3">
                                        <div className="col-md-6">
                                            <label className="form-label">Start Date</label>
                                            <input
                                                type="date"
                                                className="form-control"
                                                value={filters.startDate}
                                                onChange={(e) =>
                                                    setFilters({ ...filters, startDate: e.target.value })
                                                }
                                            />
                                        </div>

                                        <div className="col-md-6">
                                            <label className="form-label">End Date</label>
                                            <input
                                                type="date"
                                                className="form-control"
                                                min={filters.startDate}
                                                value={filters.endDate}
                                                onChange={(e) =>
                                                    setFilters({ ...filters, endDate: e.target.value })
                                                }
                                            />
                                        </div>

                                        <div className="col-md-12">
                                            <label className="form-label">Country</label>
                                            <select
                                                className="form-select"
                                                value={filters.country}
                                                onChange={(e) => {
                                                    setFilters({ ...filters, country: e.target.value })
                                                    getStates(e.target.value)
                                                }}
                                            >
                                                <option value="">-- Select Country --</option>
                                                {countries.map((c) => (
                                                    <option key={c._id} value={c._id}>
                                                        {c.countryName}
                                                    </option>
                                                ))}
                                            </select>
                                        </div>

                                        <div className="col-md-12">
                                            <label className="form-label">State</label>
                                            <select
                                                className="form-select"
                                                value={filters.state}
                                                onChange={(e) => {
                                                    setFilters({ ...filters, state: e.target.value })
                                                    getCities(e.target.value)
                                                }
                                                }
                                            >
                                                <option value="">-- Select State --</option>
                                                {states.map((s) => (
                                                    <option key={s._id} value={s._id}>
                                                        {s.stateName}
                                                    </option>
                                                ))}
                                            </select>
                                        </div>

                                        <div className="col-md-12">
                                            <label className="form-label">City</label>
                                            <select
                                                className="form-select"
                                                value={filters.city || ""}
                                                onChange={(e) =>
                                                    setFilters({ ...filters, city: e.target.value })
                                                }
                                            >
                                                <option value="">-- Select City --</option>
                                                {cities.map((c) => (
                                                    <option key={c._id} value={c._id}>
                                                        {c.cityName}
                                                    </option>
                                                ))}
                                            </select>
                                        </div>
                                    </div>
                                </div>

                                <div className="modal-footer">
                                    <button className="btn btn-secondary" onClick={resetFilter}>
                                        Reset
                                    </button>
                                    <button className="btn btn-success" onClick={applyFilter}>
                                        Apply
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* TABLE */}
                <div className={styles.tableCard}>
                    <div className={styles.tableWrapper}>
                        <table className={styles.table}>
                            <thead>
                                <tr>
                                    <th>
                                        <SortComponent
                                            field="Index"
                                            onSort={() => {
                                                setsortField("_id");
                                                setSort(sort == '1' ? '-1' : '1');
                                            }} />
                                    </th>
                                    <th>Photo</th>
                                    <th>
                                        <SortComponent field="First Name" onSort={() => {
                                            setsortField("firstName");
                                            setSort(sort == '1' ? '-1' : '1');
                                        }} />
                                    </th>
                                    <th>
                                        <SortComponent field="Last Name" onSort={() => {
                                            setsortField("lastName");
                                            setSort(sort == '1' ? '-1' : '1');
                                        }} />
                                    </th>
                                    <th>
                                        <SortComponent field="Email" onSort={() => {
                                            setsortField("email");
                                            setSort(sort == '1' ? '-1' : '1');
                                        }} />
                                    </th>
                                    <th>
                                        <SortComponent field="Country" onSort={() => {
                                            setsortField("country");
                                            setSort(sort == '1' ? '-1' : '1');
                                        }} />
                                    </th>
                                    <th>
                                        <SortComponent field="State" onSort={() => {
                                            setsortField("state");
                                            setSort(sort == '1' ? '-1' : '1');
                                        }} />
                                    </th>
                                    <th>
                                        <SortComponent field="City" onSort={() => {
                                            setsortField("city");
                                            setSort(sort == '1' ? '-1' : '1');
                                        }} />
                                    </th>

                                    <th>
                                        <SortComponent field="Zip" onSort={() => {
                                            setsortField("zip");
                                            setSort(sort == '1' ? '-1' : '1');
                                        }} />
                                    </th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {users?.length > 0 ? (
                                    users.map((user, index) => (
                                        <tr key={user._id}>
                                            <td>{(page - 1) * limit + index + 1}</td>
                                            <td>
                                                {user.photo ? (

                                                    <button onClick={() => setViewImage(`http://localhost:5000/${user.photo}`)}
                                                        className={`${styles.btn} ${styles.btnEdit}`}
                                                    >
                                                        View
                                                    </button>
                                                ) : (
                                                    "No Photo"
                                                )}
                                            </td>
                                            <td>{user.firstName}</td>
                                            <td>{user.lastName}</td>
                                            <td>{user.email}</td>
                                            <td>{user.country ? user.country.countryName : ""}</td>
                                            <td>{user.state ? user.state.stateName : ""}</td>
                                            <td>{user.city ? user.city.cityName : ""}</td>
                                            <td>{user.zip}</td>
                                            <td>
                                                <div className={styles.actionButtons}>
                                                    <button
                                                        className={`${styles.btn} ${styles.btnEdit}`}
                                                        onClick={() => navigate(`/register/${user._id}`)}
                                                    >
                                                        Edit
                                                    </button>
                                                    <button
                                                        className={`${styles.btn} ${styles.btnDelete}`}
                                                        onClick={() => deleteUser(user._id)}
                                                    >
                                                        Delete
                                                    </button>
                                                    <button
                                                        onClick={() => navigate(`/preview/${user._id}`)}
                                                        className={`${styles.btn} ${styles.btnEdit}`}
                                                    >
                                                        Preview
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan="9">
                                            <div className={styles.emptyState}>
                                                <div className={styles.emptyIcon}>📋</div>
                                                <p className={styles.emptyText}>No users found</p>
                                            </div>
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* PAGINATION */}
                    <div className="flex justify-center items-center mt-6 mb-4 gap-2">
                        <button
                            onClick={() => setPage(prev => Math.max(prev - 1, 1))}
                            disabled={page === 1}
                            className={`px-4 py-2 rounded ${page === 1 ? "bg-gray-300 cursor-not-allowed" : "bg-blue-600 text-white hover:bg-blue-700"}`}
                        >
                            Prev
                        </button>

                        {getPageNumbers().map((num) => (
                            <button
                                key={num}
                                onClick={() => setPage(num)}
                                className={`px-4 py-2 rounded ${num === page ? "bg-blue-600 text-white" : "bg-gray-200 hover:bg-gray-300"}`}
                            >
                                {num}
                            </button>
                        ))}

                        <button
                            onClick={() => setPage(prev => Math.min(prev + 1, totalPages))}
                            disabled={page === totalPages}
                            className={`px-4 py-2 rounded ${page === totalPages ? "bg-gray-300 cursor-not-allowed" : "bg-blue-600 text-white hover:bg-blue-700"}`}
                        >
                            Next
                        </button>
                    </div>
                </div>

                {/* IMAGE VIEWER MODAL */}
                {viewImage && (
                    <div className="fixed inset-0 bg-black bg-opacity-60 flex justify-center items-center z-50">
                        <div className="bg-white p-4 rounded-lg shadow-lg relative max-w-sm">
                            <button
                                className="absolute top-2 right-2 text-gray-600 hover:text-black"
                                onClick={() => setViewImage(null)}
                            >
                                ✖
                            </button>

                            {/* IMAGE VIEWER MODAL */}
                            {viewImage && (
                                <div className="fixed inset-0 bg-black bg-opacity-60 flex justify-center items-center z-50">
                                    <div className="bg-white p-4 rounded-lg shadow-lg relative max-w-sm">
                                        <button
                                            className="absolute top-2 right-2 text-gray-600 hover:text-black"
                                            onClick={() => setViewImage(null)}
                                        >
                                            ✖
                                        </button>
                                        <img
                                            src={viewImage}
                                            alt="Preview"
                                            className="w-full h-auto max-h-[80vh] rounded-md object-contain"
                                        />
                                        <button
                                            onClick={() => setViewImage(null)}
                                            className="mt-4 w-full bg-red-500 text-white py-2 rounded-md hover:bg-red-600"
                                        >
                                            Close
                                        </button>
                                    </div>
                                </div>
                            )}

                            <button
                                onClick={() => setViewImage(null)}
                                className="mt-4 w-full bg-red-500 text-white py-2 rounded-md hover:bg-red-600"
                            >
                                Close
                            </button>
                        </div>
                    </div>
                )}

                {/* EDIT USER MODAL */}
                {editingUser && (
                    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
                        <div className="bg-white w-[450px] max-h-[90vh] rounded-2xl shadow-2xl p-6 overflow-y-auto">
                            <h2 className="text-xl font-bold mb-4">Edit User</h2>

                            <input
                                type="text"
                                className="border w-full p-2 mb-2 rounded"
                                placeholder="First Name"
                                value={editingUser.firstName}
                                onChange={(e) =>
                                    setEditingUser({ ...editingUser, firstName: e.target.value })
                                }
                            />

                            <input
                                type="text"
                                className="border w-full p-2 mb-2 rounded"
                                placeholder="Last Name"
                                value={editingUser.lastName}
                                onChange={(e) =>
                                    setEditingUser({ ...editingUser, lastName: e.target.value })
                                }
                            />

                            <input
                                type="email"
                                className="border w-full p-2 mb-2 rounded"
                                placeholder="Email"
                                value={editingUser.email}
                                onChange={(e) =>
                                    setEditingUser({ ...editingUser, email: e.target.value })
                                }
                            />

                            <div className="mb-3">
                                <label className="block font-semibold mb-1">Change Photo</label>
                                {editingUser.photo && !editingUser.newPhoto && (
                                    <img
                                        src={`http://localhost:5000/${editingUser.photo}`}
                                        className="w-20 h-20 rounded-full object-cover mb-2"
                                        alt="Current"
                                    />
                                )}
                                {editingUser.newPhoto && (
                                    <img
                                        src={URL.createObjectURL(editingUser.newPhoto)}
                                        className="w-20 h-20 rounded-full object-cover mb-2"
                                        alt="New"
                                    />
                                )}
                                <input
                                    type="file"
                                    className="border w-full p-2 rounded"
                                    onChange={(e) =>
                                        setEditingUser({
                                            ...editingUser,
                                            newPhoto: e.target.files[0]
                                        })
                                    }
                                />
                            </div>

                            {/* <input
                                type="text"
                                className="border w-full p-2 mb-2 rounded"
                                placeholder="City"
                                value={editingUser.city}
                                onChange={(e) =>
                                    setEditingUser({ ...editingUser, city: e.target.value })
                                }
                            />

                            <input
                                type="text"
                                className="border w-full p-2 mb-2 rounded"
                                placeholder="State"
                                value={editingUser.state}
                                onChange={(e) =>
                                    setEditingUser({ ...editingUser, state: e.target.value })
                                }
                            /> */}

                            <input
                                type="text"
                                className="border w-full p-2 mb-2 rounded"
                                placeholder="Zip"
                                value={editingUser.zip}
                                onChange={(e) =>
                                    setEditingUser({ ...editingUser, zip: e.target.value })
                                }
                            />

                            <div className="flex justify-end gap-3 mt-4">
                                <button
                                    className="bg-gray-400 px-4 py-2 text-white rounded hover:bg-gray-500"
                                    onClick={() => setEditingUser(null)}
                                >
                                    Cancel
                                </button>
                                <button
                                    className="bg-green-600 px-4 py-2 text-white rounded hover:bg-green-700"
                                    onClick={handleUpdate}
                                >
                                    Update
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default UserTable;