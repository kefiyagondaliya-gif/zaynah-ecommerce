import { useEffect, useState } from 'react';
import axios from 'axios';
import { useNavigate, useParams } from 'react-router-dom';
import styles from './countryMaster.module.css';
function CityMaster() {
    const navigate = useNavigate();
    const { id } = useParams();
    console.log("URL id:", id);

    const [city, setCity] = useState([]);
    const [countries, setCountries] = useState([]);
    const [states, setStates] = useState([]);
    const [loading, setLoading] = useState(false);

    const [form, setForm] = useState({
        country: "",
        state: "",
        cityName: "",
        cityCode: "",
        status: "Active"
    });

    const [editId, setEditId] = useState(null);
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
    const getCityById = async () => {
    try {
        setLoading(true);
        const res = await axios.get(
            `http://localhost:5000/api/city/getC/${id}`
        );

        const c = res.data.data;

        setForm({
            country: c.country?._id || "",
            state: c.state?._id || "",
            cityName: c.cityName || "",
            cityCode: c.cityCode || "",
            status: c.status || "Active",
        });

        setEditId(c._id);

        // load states of selected country
        if (c.country?._id) {
            getStates(c.country._id);
        }
    } catch (error) {
        console.log("error in getCityById:", error);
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
        getCityById();
    }
}, [id]);


    useEffect(() => {
        if (form.country) {
            getStates(form.country);
        }
    }, [form.country]);

    const resetForm = () => {
        setForm({
            cityName: "",
            cityCode: "",
            status: "Active"
        });
        setEditId(null);
    };

const handleSubmit = async (e) => {
    e.preventDefault();
    try {
        if (editId) {
            await axios.put(`http://localhost:5000/api/city/updateC/${editId}`, form);
        } else {
            await axios.post(`http://localhost:5000/api/city/createC`, form, {
                headers: { "Content-Type": "application/json" }
            });
        }
        navigate("/cityTable");
    } catch (error) {
        console.log("Error in handleSubmit:", error);
    }
};



    const handleKeyDown = (e) => {
        if (e.key === "Enter") e.preventDefault();
    };

    return (
        <>
            <div className={styles.page}>
                <div className={styles.masterContainer}>
                    <div className={styles.masterHeader}>
                        <h1 className={styles.masterTitle}>City Master</h1>
                        <p className={styles.masterSubtitle}>Create and manage city records</p>
                    </div>

                    <div className={styles.formCard}>
                        <form onSubmit={handleSubmit}>
                            <div className={styles.formGroup}>
                                <label className={styles.formLabel}>Country</label>
                                <select
                                    name="country"
                                    value={form.country}
                                    onChange={(e) =>
                                        setForm({ ...form, country: e.target.value, state: "" })
                                    }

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
                            <div className={styles.formGroup}>
                                <label className={styles.formLabel}>State</label>
                                <select
                                    name="state"
                                    value={form.state || " "}
                                    onChange={(e) => setForm({ ...form, state: e.target.value })}
                                    className={styles.formSelect}
                                >
                                    <option value="">--Select State--</option>
                                    {states.map((c) => (
                                        <option key={c._id} value={c._id}>
                                            {c.stateName}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className={styles.formGroup}>
                                <label className={styles.formLabel}>City Name</label>
                                <input
                                    type="text"
                                    name="cityName"
                                    placeholder="Enter city name"
                                    value={form.cityName}
                                    onChange={handleChange}
                                    className={styles.formInput}
                                    required
                                />
                            </div>

                            <div className={styles.formGroup}>
                                <label className={styles.formLabel}>City Code</label>
                                <input
                                    type="text"
                                    name="cityCode"
                                    placeholder="Enter city code"
                                    value={form.cityCode}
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
                                    {editId ? '✓ Update City' : '+ Add City'}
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
                                        navigate("/cityTable");
                                    }}
                                    className="view-table-link"
                                >
                                    <span>View All City</span>
                                    <span className="icon">→</span>
                                </a>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        </>
    );
}

export default CityMaster;