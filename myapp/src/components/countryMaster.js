import { useEffect, useState } from 'react';
import axios from 'axios';
import { useNavigate, useParams } from 'react-router-dom';
import styles from './countryMaster.module.css';
function CountryMaster() {
    const navigate = useNavigate();
    const { id } = useParams();
    const [loading, setLoading] = useState(false);
    const [form, setForm] = useState({
        countryName: "",
        countryCode: "",
        status: "Active"
    });
    const [editId, setEditId] = useState(null);

    const getCountryById = async () => {
    try {
        setLoading(true);
        const res = await axios.get(
            `http://localhost:5000/api/country/get/${id}`
        );

        setForm({
            countryName: res.data.data.countryName || "",
            countryCode: res.data.data.countryCode || "",
            status: res.data.data.status || "Active",
        });

        setEditId(res.data.data._id);
    } catch (err) {
        console.error(err);
    } finally {
        setLoading(false);
    }
};

    // FORM HANDLERS
    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };
useEffect(() => {
    if (id) {
        getCountryById();   // EDIT MODE
    } else {
        setForm({
            countryName: "",
            countryCode: "",
            status: "Active",
        });
        setEditId(null);    // ADD MODE
    }
}, [id]);



    const resetForm = () => {
        setForm({
            countryName: "",
            countryCode: "",
            status: "Active"
        });
        setEditId(null);
    };

const handleSubmit = async (e) => {
    e.preventDefault();

    if (editId) {
        await axios.put(
            `http://localhost:5000/api/country/update/${editId}`,
            form
        );
    } else {
        await axios.post(
            `http://localhost:5000/api/country/create`,
            form
        );
    }

    navigate("/countryTable");
};


    const handleDelete = async (id) => {
        if (window.confirm("Do You Want to Delete?")) {
            await axios.delete(
                `http://localhost:5000/api/country/delete/${id}`
            );
        }
    };

    const handleKeyDown = (e) => {
        if (e.key === "Enter") e.preventDefault();
    };

    return (
        <>
            {loading ? (
                <p>Loading...</p>
            ) : (
                <div className={styles.page}>
                    <div className={styles.masterContainer}>
                        <div className={styles.masterHeader}>
                            <h1 className={styles.masterTitle}>Country Master</h1>
                            <p className={styles.masterSubtitle}>Create and manage country records</p>
                        </div>

                        <div className={styles.formCard}>
                            <form onSubmit={handleSubmit}>
                                <div className={styles.formGroup}>
                                    <label className={styles.formLabel}>Country Name</label>
                                    <input
                                        type="text"
                                        name="countryName"
                                        placeholder="Enter country name"
                                        value={form.countryName}
                                        onChange={handleChange}
                                        className={styles.formInput}
                                        required
                                    />
                                </div>

                                <div className={styles.formGroup}>
                                    <label className={styles.formLabel}>Country Code</label>
                                    <input
                                        type="text"
                                        name="countryCode"
                                        placeholder="Enter country code (e.g., US, IN)"
                                        value={form.countryCode}
                                        onChange={handleChange}
                                        className={styles.formInput}
                                        maxLength="3"
                                        required
                                    />
                                </div>

                                <div className={styles.formGroup}>
                                    <label className={styles.formLabel}>Status</label>
                                    <select
                                        name="status"
                                        value={form.status}
                                        onChange={handleChange}
                                        className={styles.formSelect}
                                    >
                                        <option value="Active">Active</option>
                                        <option value="Inactive">Inactive</option>
                                    </select>
                                </div>

                                <div className={styles.buttonGroup}>
                                    <button
                                        type="submit"
                                        onKeyDown={handleKeyDown}
                                        className={`${styles.btn} ${editId ? styles.success : styles.primary}`}
                                    >
                                        {editId ? '✓ Update Country' : '+ Add Country'}
                                    </button>

                                    {editId && (
                                        <button
                                            type="button"
                                            onClick={resetForm}
                                            className={`${styles.btn} ${styles.secondary}`}
                                        >
                                            Cancel
                                        </button>
                                    )}
                                </div>

                                <div className={styles.formFooter}>
                                    <a
                                        href="#"
                                        onClick={(e) => {
                                            e.preventDefault();
                                            navigate("/countryTable");
                                        }}
                                        className="view-table-link"
                                    >
                                        <span>View All Countries</span>
                                        <span className="icon">→</span>
                                    </a>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}

export default CountryMaster;