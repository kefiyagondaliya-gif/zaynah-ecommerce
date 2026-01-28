import { Formik, Form, Field, ErrorMessage, useFormikContext } from "formik";
import { useEffect, useState } from "react";
import * as Yup from "yup";
import axios from "axios";
import { useNavigate, useParams, Link } from "react-router-dom";
import { Eye, EyeOff } from "lucide-react";
import styles from "./Register.module.css";

/* ===================== VALIDATION ===================== */
const getRegisterSchema = (isEdit) =>
    Yup.object({
        firstName: Yup.string().min(2).required("Required"),
        lastName: Yup.string().min(2).required("Required"),
        email: Yup.string().email("Invalid Email").required("Required"),

        password: isEdit
            ? Yup.string().notRequired()
            : Yup.string().min(6, "Min 6 characters").required("Required"),

        country: Yup.string().required("Required"),
        state: Yup.string().required("Required"),
        city: Yup.string().required("Required"),

        zip: Yup.string()
            .matches(/^\d{6}$/, "Zip must be 6 digits")
            .required("Required"),
    });

/* ===================== LOCATION WATCHER ===================== */
function LocationWatcher({ getStates, getCities, isEdit }) {
    const { values, setFieldValue } = useFormikContext();

    useEffect(() => {
        if (values.country) {
            getStates(values.country);

            if (!isEdit) {
                setFieldValue("state", "");
                setFieldValue("city", "");
            }
        }
    }, [values.country]);

    useEffect(() => {
        if (values.state) {
            getCities(values.state);

            if (!isEdit) {
                setFieldValue("city", "");
            }
        }
    }, [values.state]);

    return null;
}


/* ===================== COMPONENT ===================== */
function Register() {
    const navigate = useNavigate();
    const params = useParams();
    const isEdit = !!params.id;

    const [showPassword, setShowPassword] = useState(false);
    const [darkMode, setDarkMode] = useState(false);
    const [countries, setCountries] = useState([]);
    const [states, setStates] = useState([]);
    const [cities, setCities] = useState([]);
    const [previewImage, setPreviewImage] = useState(null);

    const [initialValues, setInitialValues] = useState({
        firstName: "",
        lastName: "",
        email: "",
        password: "",
        photo: null,
        country: "",
        state: "",
        city: "",
        zip: "",
    });

    /* ===================== APIs ===================== */
    const getCountries = async () => {
        const res = await axios.get("http://localhost:5000/api/country/get");
        setCountries(res.data.data);
    };

    const getStates = async (countryId) => {
        const res = await axios.get("http://localhost:5000/api/state/getS", {
            params: { country_id: countryId },
        });
        setStates(res.data.data);
    };

    const getCities = async (stateId) => {
        const res = await axios.get("http://localhost:5000/api/city/getCityByState", {
            params: { state_id: stateId },
        });
        setCities(res.data.data);
    };

    /* ===================== EDIT MODE ===================== */
    const getUserById = async (id) => {
        const res = await axios.get(`http://localhost:5000/api/users/get/${id}`);
        const u = res.data.data;

        setInitialValues({
            firstName: u.firstName,
            lastName: u.lastName,
            email: u.email,
            password: "",
            photo: u.photo || null,
            country: u.country?._id || "",
            state: u.state?._id || "",
            city: u.city?._id || "",
            zip: u.zip,
            role: "user"

        });

        if (u.photo) {
            setPreviewImage(`http://localhost:5000/${u.photo}`);
        }
        if (u.country?._id) await getStates(u.country._id);
        if (u.state?._id) await getCities(u.state._id);
    };
    useEffect(() => {
        return () => {
            if (previewImage?.startsWith("blob:")) {
                URL.revokeObjectURL(previewImage);
            }
        };
    }, [previewImage]);

    useEffect(() => {
        getCountries();
        if (params.id) getUserById(params.id);
    }, [params.id]);

    /* ===================== JSX ===================== */
    return (
        <div className={`${styles.page} ${darkMode ? styles.dark : ""}`}>
            <div className={styles.formContainer}>
                <div className={styles.header}>
                    <h1 className={styles.title}>
                        {isEdit ? "Update Account" : "Create Account"}
                    </h1>
                    <button
                        className={styles.themeToggle}
                        onClick={() => setDarkMode(!darkMode)}
                    >
                        {darkMode ? "☀️ Light" : "🌙 Dark"}
                    </button>
                </div>

                <Formik
                    enableReinitialize
                    initialValues={initialValues}
                    validationSchema={getRegisterSchema(isEdit)}
                    context={{ isEdit }}
                    onSubmit={async (values) => {
                        const formData = new FormData();
                        Object.entries(values).forEach(([key, value]) => {
                            if (key === "password" && !value) return;
                            if (key === "photo" && !value) return;
                            formData.append(key, value);
                        });

                        const url = isEdit
                            ? `http://localhost:5000/api/users/update/${params.id}`
                            : "http://localhost:5000/api/users/create";

                        isEdit
                            ? await axios.put(url, formData, {
                                headers: { "Content-Type": "multipart/form-data" },
                            })
                            : await axios.post(url, formData, {
                                headers: { "Content-Type": "multipart/form-data" },
                            });

                        navigate("/");
                    }}
                >
                    {({ setFieldValue, values }) => (
                        <Form className={styles.form}>
                            {/* PHOTO UPLOAD */}
                            <div className={`${styles.formGroup} ${styles.formGroupFull}`}>
                                <label className={styles.label}>Profile Photo</label>
                                <input
                                    id="photo"
                                    name="photo"
                                    type="file"
                                    accept="image/*"
                                    className={styles.fileInput}
                                    onChange={(e) => {
                                        const file = e.target.files[0];
                                        if (file) {
                                            setFieldValue("photo", file);
                                            setPreviewImage(URL.createObjectURL(file));
                                        }
                                    }}
                                />
                                {previewImage && (
                                    <img
                                        src={previewImage}
                                        alt="Preview"
                                        className={styles.previewImage}
                                    />
                                )}
                            </div>

                            {/* NAME FIELDS */}
                            <div className={styles.formRow}>
                                <div className={`${styles.formGroup} ${styles.formGroupHalf}`}>
                                    <label className={styles.label}>First Name</label>
                                    <Field
                                        name="firstName"
                                        type="text"
                                        placeholder="Enter your first name"
                                        className={styles.input}
                                    />
                                    <ErrorMessage
                                        name="firstName"
                                        component="div"
                                        className={styles.errorMessage}
                                    />
                                </div>

                                <div className={`${styles.formGroup} ${styles.formGroupHalf}`}>
                                    <label className={styles.label}>Last Name</label>
                                    <Field
                                        name="lastName"
                                        type="text"
                                        placeholder="Enter your last name"
                                        className={styles.input}
                                    />
                                    <ErrorMessage
                                        name="lastName"
                                        component="div"
                                        className={styles.errorMessage}
                                    />
                                </div>
                            </div>

                            {/* EMAIL */}
                            <div className={`${styles.formGroup} ${styles.formGroupFull}`}>
                                <label className={styles.label}>Email Address</label>
                                <Field
                                    name="email"
                                    type="email"
                                    placeholder="you@example.com"
                                    className={styles.input}
                                />
                                <ErrorMessage
                                    name="email"
                                    component="div"
                                    className={styles.errorMessage}
                                />
                            </div>

                            {/* PASSWORD */}
                            <div className={`${styles.formGroup} ${styles.formGroupFull}`}>
                                <label className={styles.label}>
                                    Password {isEdit && "(Leave blank to keep current)"}
                                </label>
                                <div className={styles.passwordWrapper}>
                                    <Field
                                        name="password"
                                        type={showPassword ? "text" : "password"}
                                        placeholder={isEdit ? "••••••••" : "Enter a strong password"}
                                        className={styles.input}
                                    />
                                    <div
                                        className={styles.passwordToggle}
                                        onClick={() => setShowPassword(!showPassword)}
                                    >
                                        {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                                    </div>
                                </div>
                                <ErrorMessage
                                    name="password"
                                    component="div"
                                    className={styles.errorMessage}
                                />
                            </div>

                            {/* COUNTRY & STATE */}
                            <div className={styles.formRow}>
                                <div className={`${styles.formGroup} ${styles.formGroupHalf}`}>
                                    <label className={styles.label}>Country</label>
                                    <Field as="select" name="country" className={styles.select}>
                                        <option value="">Select Country</option>
                                        {countries.map((c) => (
                                            <option key={c._id} value={c._id}>
                                                {c.countryName}
                                            </option>
                                        ))}
                                    </Field>
                                    <ErrorMessage
                                        name="country"
                                        component="div"
                                        className={styles.errorMessage}
                                    />
                                </div>

                                <div className={`${styles.formGroup} ${styles.formGroupHalf}`}>
                                    <label className={styles.label}>State</label>
                                    <Field
                                        as="select"
                                        name="state"
                                        disabled={!values.country}
                                        className={styles.select}
                                    >
                                        <option value="">Select State</option>
                                        {states.map((s) => (
                                            <option key={s._id} value={s._id}>
                                                {s.stateName}
                                            </option>
                                        ))}
                                    </Field>
                                    <ErrorMessage
                                        name="state"
                                        component="div"
                                        className={styles.errorMessage}
                                    />
                                </div>
                            </div>

                            {/* CITY & ZIP */}
                            <div className={styles.formRow}>
                                <div className={`${styles.formGroup} ${styles.formGroupHalf}`}>
                                    <label className={styles.label}>City</label>
                                    <Field
                                        as="select"
                                        name="city"
                                        disabled={!values.state}
                                        className={styles.select}
                                    >
                                        <option value="">Select City</option>
                                        {cities.map((c) => (
                                            <option key={c._id} value={c._id}>
                                                {c.cityName}
                                            </option>
                                        ))}
                                    </Field>
                                    <ErrorMessage
                                        name="city"
                                        component="div"
                                        className={styles.errorMessage}
                                    />
                                </div>

                                <div className={`${styles.formGroup} ${styles.formGroupHalf}`}>
                                    <label className={styles.label}>Zip Code</label>
                                    <Field
                                        name="zip"
                                        type="text"
                                        placeholder="123456"
                                        maxLength="6"
                                        className={styles.input}
                                    />
                                    <ErrorMessage
                                        name="zip"
                                        component="div"
                                        className={styles.errorMessage}
                                    />
                                </div>
                            </div>

                            {/* SUBMIT BUTTON */}
                            <button type="submit" className={styles.submitButton}>
                                {isEdit ? "Update Account" : "Create Account"}
                            </button>

                            {/* LOGIN LINK */}
                            {!isEdit && (
                                <div className={styles.footer}>
                                    Already have an account?{" "}
                                    <Link to="/login" className={styles.footerLink}>
                                        Log In
                                    </Link>
                                </div>
                            )}

                            <LocationWatcher
                                getStates={getStates}
                                getCities={getCities}
                                isEdit={isEdit}
                            />
                        </Form>
                    )}
                </Formik>
            </div>
        </div >
    );
}

export default Register;