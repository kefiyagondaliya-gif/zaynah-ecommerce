import { useEffect, useState } from 'react';
import axios from 'axios';
import { useNavigate, useParams } from 'react-router-dom';
import styles from './countryMaster.module.css';
function StateMaster() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [countries, setCountries] = useState([]);

    const [form, setForm] = useState({
        stateName: "",
        stateCode: "",
        status: "Active"
    });
    const [editId, setEditId] = useState(null);

    const getCountries = async () => {
    try {
        const res = await axios.get("http://localhost:5000/api/country/get");
        setCountries(res.data.data);
    } catch (error) {
        console.log(`failed to fetch countries ${error}`);
    }
};


    const getStateById = async () => {
        try {
            setLoading(true);
            const res = await axios.get(`http://localhost:5000/api/state/getS/${id}`);
            const state = res.data.data;

            setForm({
                stateName: state.stateName || "",
                stateCode: state.stateCode || "",
                status: state.status || "",
                countryName: state.countryName?._id || ""
            });
            setEditId(state._id);
            getCountries(state.country._id);
        } catch (error) {
            console.log(`error in getStateById : ${error}`);
            getCountries();
        }
        finally {
            setLoading(false)
        }
    }
    useEffect(() => {
        if (id) {
            getStateById()
        }
        else {
            setForm({
                countryName: "",
                stateName: "",
                stateCode: "",
                status: "Active"
            })
            setEditId(null);
        }
    }, [id])
    // FORM HANDLERS
    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const resetForm = () => {
        setForm({
            stateName: "",
            stateCode: "",
            status: "Active"
        });
        setEditId(null);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (editId) {
            await axios.put(
                `http://localhost:5000/api/state/updateS/${editId}`,
                form
            );
        } else {
            await axios.post(
                `http://localhost:5000/api/state/createS`,
                form,
                { headers: { "Content-Type": "application/json" } }
            );
        }
        // resetForm();

        navigate("/stateTable");
       };

    const handleKeyDown = (e) => {
        if (e.key === "Enter") e.preventDefault();
    };

    return (
        <>
            <div className={styles.page}>
                <div className={styles.masterContainer}>
                    <div className={styles.masterHeader}>
                        <h1 className={styles.masterTitle}>State Master</h1>
                        <p className={styles.masterSubtitle}>Create and manage country records</p>
                    </div>

                    <div className={styles.formCard}>
                        <form onSubmit={handleSubmit}>
                            <div className={styles.formGroup}>
                                <label className={styles.formLabel}>State Name</label>
                                <input
                                    type="text"
                                    name="stateName"
                                    placeholder="Enter state name"
                                    value={form.stateName}
                                    onChange={handleChange}
                                    className={styles.formInput}
                                    required
                                />
                            </div>

                            <div className={styles.formGroup}>
                                <label className={styles.formLabel}>State Code</label>
                                <input
                                    type="text"
                                    name="stateCode"
                                    placeholder="Enter state code (e.g., US, IN)"
                                    value={form.stateCode}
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
                            <div className={styles.formGroup}>
                                <label className={styles.formLabel}>Country</label>
                                <select
                                    name="country"
                                    value={form.country || " "}
                                    onChange={(e) => setForm({ ...form, country: e.target.value })}
                                    className={styles.formSelect}
                                >
                                    <option value="">--Select Country--</option>
                                    {countries.map((c) => (
                                        <option key={c._id} value={c._id}>
                                            {c.countryName}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className={styles.buttonGroup}>
                                <button
                                    type="submit"
                                    onKeyDown={handleKeyDown}
                                    className={`${styles.btn} ${editId ? styles.success : styles.primary}`}

                                >
                                    {editId ? '✓ Update State' : '+ Add State'}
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
                                        navigate("/stateTable");
                                    }}
                                    className="view-table-link"
                                >
                                    <span>View All States</span>
                                    <span className="icon">→</span>
                                </a>
                            </div>
                        </form>
                    </div>
                </div >
            </div >
        </>
    );
}

export default StateMaster;