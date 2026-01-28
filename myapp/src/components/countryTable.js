import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import styles from './countryTable.module.css';
import { exportFile } from './export.js';
import { Download } from 'lucide-react';
import SortComponent from './SortComponent';

function CountryTable() {
    const [country, setCountry] = useState([]);
    const [search, setSearch] = useState("");
    const navigate = useNavigate();
    const [sort, setSort] = useState(-1);
    const [sortField, setsortField] = useState('_id')
    const [page, setPage] = useState(1);
    const [limit, setLimit] = useState(5);
    const [totalPage, setTotalPage] = useState(1);

    const getCountry = async (value = "") => {
        const res = await axios.get(
            'http://localhost:5000/api/country/get',
            {
                params: {
                    search: value,
                    limit: limit,
                    page: page,
                    sort:sort,
                    sortField:sortField
                }
            }
        );

        setCountry(Array.isArray(res.data.data) ? res.data.data : []);
        setTotalPage(res.data.totalPage);
    };

    useEffect(() => {
        getCountry(search);
    }, [page,sort,sortField]);

    const getPageNumbers = () => {
        let pages = [];
        for (let i = 1; i <= totalPage; i++) {
            pages.push(i);
        }
        return pages;
    }
    const handleEditClick = (c) => {
        navigate(`/countryMaster/${c._id}`);
    };
    const handleExport = () => {
        exportFile(
            "http://localhost:5000/api/country/export-country",
            "http://localhost:5000/reports/countries.xlsx"
        );
    };

    const handleDelete = async (id) => {
        if (window.confirm("Do You Want to Delete?")) {
            await axios.delete(`http://localhost:5000/api/country/delete/${id}`);
            getCountry();
        }
    };

    const handleKeyChange = (e) => {
        const value = e.target.value;
        setSearch(value);
        if (value.trim() === "")
            getCountry("")
        setPage(1)
    };

    const handleKeyDown = (e) => {
        if (e.key === 'Enter') e.preventDefault();
    };

    return (
        <div className={styles.page}>
            <div className={styles.container}>

                <div className={styles.header}>
                    <h1 className={styles.title}>Country Management</h1>
                    <p className={styles.subtitle}>
                        Manage and organize countries with ease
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
                            placeholder="Search states..."
                            value={search}
                            onChange={handleKeyChange}
                            onKeyUp={(e) => {
                                if (e.key === "Enter") {
                                    setPage(1);
                                    getCountry(search);
                                }
                                if (e.target.value === "") {
                                    getCountry("");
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
                        onClick={() => navigate(`/countryMaster`)}
                        className={styles.addButton}
                    >
                        + Add New
                    </button>

                </div>


                <div className={styles.tableCard}>
                    <div className={styles.tableWrapper}>

                        {country.length > 0 ? (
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
                                            <SortComponent field="Country Name" onSort={() => {
                                                setsortField("countryName");
                                                setSort(sort == '1' ? '-1' : '1');
                                            }} />
                                        </th>
                                        <th>
                                            <SortComponent field="Country Code" onSort={() => {
                                                setsortField("countryCode");
                                                setSort(sort == '1' ? '-1' : '1');
                                            }} />
                                        </th>
                                        <th>
                                            <SortComponent field="Status" onSort={() => {
                                                setsortField("status");
                                                setSort(sort == '1' ? '-1' : '1');
                                            }} />
                                        </th>
                                        <th>Action</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {country.map((c, index) => (
                                        <tr key={c._id}>
                                            <td>{(page - 1) * limit + index + 1}</td>
                                            <td>{c.countryName}</td>
                                            <td>{c.countryCode}</td>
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
                                <p className={styles.emptyText}>No countries found</p>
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

export default CountryTable;
