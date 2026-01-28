import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import styles from './countryTable.module.css';
import { exportFile } from './export.js';
import { Download } from 'lucide-react';
import SortComponent from './SortComponent.js';

function CityTable() {
    const [city, setCity] = useState([]);
    const [search, setSearch] = useState("");
    const navigate = useNavigate();
    const [page, setPage] = useState(1);
    const [limit, setLimit] = useState(5);
    const [sort, setSort] = useState(-1);
    const [sortField, setsortField] = useState('_id');
    const [totalPage, setTotalPage] = useState(1);

    const getCity = async (value = "") => {
        const res = await axios.get(
            'http://localhost:5000/api/city/getC',
            {
                params: {
                    search: value,
                    limit: limit,
                    page: page,
                    sort: sort,
                    sortField: sortField
                }
            }
        );

        setCity(Array.isArray(res.data.data) ? res.data.data : []);
        setTotalPage(res.data.totalPage);
    };

    useEffect(() => {
        getCity(search);
    }, [page, sort, sortField]);

    const handleExport = () => {
        exportFile(
            "http://localhost:5000/api/city/export-city",
            "http://localhost:5000/reports/cities.xlsx"
        );
    };

    const getPageNumbers = () => {
        let pages = [];
        for (let i = 1; i <= totalPage; i++) {
            pages.push(i);
        }
        return pages;
    }
    const handleEditClick = (c) => {
        navigate(`/cityMaster/${c._id}`);
    };


    const handleDelete = async (id) => {
        if (window.confirm("Do You Want to Delete?")) {
            await axios.delete(`http://localhost:5000/api/city/deleteC/${id}`);
            getCity();
        }
    };


    const handleKeyChange = (e) => {
        const value = e.target.value;
        setSearch(value);
        if (value.trim() === "")
            getCity("")
        setPage(1)
    };

    const handleKeyDown = (e) => {
        if (e.key === 'Enter') e.preventDefault();
    };

    return (
        <div className={styles.page}>
            <div className={styles.container}>

                <div className={styles.header}>
                    <h1 className={styles.title}>City Management</h1>
                    <p className={styles.subtitle}>
                        Manage and organize cities with ease
                    </p>
                </div>

                <div className={styles.searchSection}>

                    {/* Search Wrapper */}
                    <div className={styles.searchWrapper}>
                        <svg className={styles.searchIcon} width="20" height="20">
                            <path d="M8 4a4 4 0 100 8 4 4 0 000-8z" />
                        </svg>

                        <input
                            type="text"
                            className={styles.searchInput}
                            placeholder="Search cities..."
                            value={search}
                            onChange={handleKeyChange}
                            onKeyUp={(e) => {
                                if (e.key === "Enter") {
                                    setPage(1);
                                    getCity(search);
                                }
                                if (e.target.value === "") {
                                    getCity("");
                                }
                            }}
                        />
                    </div>
                    <button
                        onClick={handleExport}
                        className="btn btn-primary d-inline-flex align-items-center gap-2"
                    >
                        <Download size={18} />
                        Export
                    </button>

                    {/* Add New Button */}
                    <button
                        type="button"
                        onClick={() => navigate(`/cityMaster`)}
                        className={styles.addButton}
                    >
                        + Add New
                    </button>

                </div>


                <div className={styles.tableCard}>
                    <div className={styles.tableWrapper}>

                        {city.length > 0 ? (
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
                                        <th>
                                            <SortComponent
                                                field="Country Name"
                                                onSort={() => {
                                                    setsortField("countryName");
                                                    setSort(sort == '1' ? '-1' : '1');
                                                }} />
                                        </th>
                                        <th>
                                            <SortComponent
                                                field="State Name"
                                                onSort={() => {
                                                    setsortField("stateName");
                                                    setSort(sort == '1' ? '-1' : '1');
                                                }} />
                                        </th>
                                        <th>
                                            <SortComponent
                                                field="City Name"
                                                onSort={() => {
                                                    setsortField("cityName");
                                                    setSort(sort == '1' ? '-1' : '1');
                                                }} />
                                        </th>
                                        <th>
                                            <SortComponent
                                                field="City Code"
                                                onSort={() => {
                                                    setsortField("cityCode");
                                                    setSort(sort == '1' ? '-1' : '1');
                                                }} />
                                        </th>
                                        <th>
                                            <SortComponent
                                                field="Status"
                                                onSort={() => {
                                                    setsortField("status");
                                                    setSort(sort == '1' ? '-1' : '1');
                                                }} />
                                        </th>
                                        <th>Action</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {city.map((c, index) => (
                                        <tr key={c._id}>
                                            <td>{(page - 1) * limit + index + 1}</td>
                                            <td>{c.country ? c.country.countryName : "N/A"}</td>
                                            <td>{c.state ? c.state.stateName : "N/A"}</td>
                                            <td>{c.cityName}</td>
                                            <td>{c.cityCode}</td>
                                            <td>
                                                <span
                                                    className={`${styles.statusBadge} ${c.status === 'Active'
                                                        ? styles.statusActive
                                                        : styles.statusInactive
                                                        }`}
                                                >
                                                    {c.status}
                                                </span>
                                            </td>
                                            <td>
                                                <div className={styles.actionButtons}>
                                                    <button
                                                        className={`${styles.btn} ${styles.btnEdit}`}
                                                        onClick={() => handleEditClick(c)}
                                                        onKeyDown={handleKeyDown}
                                                    >
                                                        ✏️ Edit
                                                    </button>

                                                    <button
                                                        className={`${styles.btn} ${styles.btnDelete}`}
                                                        onClick={() => handleDelete(c._id)}
                                                        onKeyDown={handleKeyDown}
                                                    >
                                                        🗑️ Delete
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        ) : (
                            <div className={styles.emptyState}>
                                <div className={styles.emptyIcon}>🌍</div>
                                <p className={styles.emptyText}>No cities found</p>
                            </div>
                        )}
                        <div style={{ marginTop: "10px" }}>
                            <div className="flex justify-center items-center mt-6 gap-2">
                                {/* Previous Button */}
                                <button
                                    onClick={() => setPage(prev => Math.max(prev - 1, 1))}
                                    disabled={page === 1}
                                    className={`px-3 py-1 rounded ${page === 1 ? "bg-gray-300 cursor-not-allowed" : "bg-blue-600 text-white hover:bg-blue-700"}`}
                                >
                                    Prev
                                </button>

                                {/* Page Numbers */}
                                {getPageNumbers().map((num) => (
                                    <button
                                        key={num}
                                        onClick={() => setPage(num)}
                                        className={`px-3 py-1 rounded ${num === page ? "bg-blue-600 text-white" : "bg-gray-200 hover:bg-gray-300"}`}
                                    >
                                        {num}
                                    </button>
                                ))}

                                {/* Next Button */}
                                <button
                                    onClick={() => setPage(prev => Math.min(prev + 1, totalPage))}
                                    disabled={page === totalPage}
                                    className={`px-3 py-1 rounded ${page === totalPage ? "bg-gray-300 cursor-not-allowed" : "bg-blue-600 text-white hover:bg-blue-700"}`}
                                >
                                    Next
                                </button>
                            </div>

                        </div>

                    </div>
                </div>

            </div>
        </div>
    );
}

export default CityTable;
