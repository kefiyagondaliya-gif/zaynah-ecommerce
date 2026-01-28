import { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  Home,
  Users,
  Settings,
  LogOut,
  Menu,
  X,
  MapPin,
  Globe,
  Mail,
  User,
  Map,
  Sparkles,
} from "lucide-react";
import axios from "axios";
import styles from "./sidebar.module.css";

function Sidebar() {
  const location = useLocation();
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);

  // Fetch user data on mount AND when location changes (for login updates)
  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const userId = localStorage.getItem("userId");
        if (userId) {
          const res = await axios.get(
            `http://localhost:5000/api/users/get/${userId}`
          );
          setUserData(res.data.data);
        } else {
          setUserData(null);
        }
      } catch (error) {
        console.error("Error fetching user data:", error);
        setUserData(null);
      } finally {
        setLoading(false);
      }
    };
    fetchUserData();
  }, [location]); // ✅ Re-fetch when route changes (including after login)

  const handleLogout = () => {
    localStorage.removeItem("userId");
    localStorage.removeItem("token");
    setUserData(null);
    navigate("/login");
  };

  return (
    <>
      {/* Mobile Toggle */}
      <button
        className={styles.mobileToggle}
        onClick={() => setIsOpen(!isOpen)}
      >
        {isOpen ? <X size={24} /> : <Menu size={24} />}
      </button>

      {isOpen && (
        <div
          className={styles.overlay}
          onClick={() => setIsOpen(false)}
        />
      )}

      <aside className={`${styles.sidebar} ${isOpen ? styles.open : ""}`}>
        {/* TOP */}
        <div className={styles.brand}>
          <div className={styles.logo}>
            <Sparkles size={32} />
          </div>
          <h2 className={styles.brandName}>Zaynah</h2>
        </div>

        {/* MIDDLE */}
        <div className={styles.sidebarContent}>
          {/* <div className={styles.profileSection}>
            {loading ? (
              <div className={styles.loadingSkeleton}>
                <div className={styles.skeletonAvatar}></div>
                <div className={styles.skeletonText}></div>
                <div className={styles.skeletonTextSmall}></div>
              </div>
            ) : userData ? (
              <>
                <div className={styles.profileAvatar}>
                  {userData.photo ? (
                    <img
                      src={`http://localhost:5000/${userData.photo}`}
                      alt="avatar"
                      className={styles.avatarImage}
                    />
                  ) : (
                    <div className={styles.avatarPlaceholder}>
                      <User size={32} />
                    </div>
                  )}
                </div>

                <div className={styles.profileInfo}>
                  <h3 className={styles.profileName}>
                    {userData.firstName} {userData.lastName}
                  </h3>
                  <p className={styles.profileEmail}>
                    <Mail size={14} /> {userData.email}
                  </p>
                </div>

                <div className={styles.locationInfo}>
                  <div className={styles.locationItem}>
                    <Globe size={16} />
                    {userData.country?.countryName || "N/A"}
                  </div>
                  <div className={styles.locationItem}>
                    <MapPin size={16} />
                    {userData.state?.stateName || "N/A"},{" "}
                    {userData.city?.cityName || "N/A"}
                  </div>
                </div>

                <Link
                  to={`/register/${userData._id}`}
                  className={styles.editProfileBtn}
                >
                  <Settings size={16} /> Edit Profile
                </Link>
              </>
            ) : (
              <div className={styles.noUser}>
                <div className={styles.loginIconWrapper}>
                  <User size={48} />
                  <div className={styles.loginIconGlow}></div>
                </div>
                <h3 className={styles.loginTitle}>Welcome Back!</h3>
                <p className={styles.loginSubtitle}>Sign in to continue</p>
                <Link to="/login" className={styles.loginBtn}>
                  <User size={16} />
                  <span>Sign In</span>
                </Link>
                <div className={styles.loginDivider}>
                  <span>or</span>
                </div>
                <Link to="/register" className={styles.registerBtn}>
                  Create Account
                </Link>
              </div>
            )}
          </div> */}

          {/* <div className={styles.divider}></div> */}

          <nav className={styles.navigation}>
            <ul className={styles.navList}>
              {[
                { path: "/user", icon: Home, label: "User Table" },
                { path: "/countryTable", icon: Globe, label: "Countries" },
                { path: "/stateTable", icon: Map, label: "States" },
                { path: "/cityTable", icon: MapPin, label: "Cities" },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <li key={item.path}>
                    <Link
                      to={item.path}
                      className={`${styles.navLink} ${
                        location.pathname === item.path ? styles.active : ""
                      }`}
                      onClick={() => setIsOpen(false)}
                    >
                      <Icon size={20} /> {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
        </div>

        {/* BOTTOM */}
        {userData && (
          <div className={styles.sidebarFooter}>
            <button
              className={styles.logoutBtn}
              onClick={handleLogout}
            >
              <LogOut size={20} /> Logout
            </button>
          </div>
        )}
      </aside>
    </>
  );
}

export default Sidebar;