import Sidebar from "./sidebar.js";
import styles from "./layout.module.css";
import { useEffect,useState } from "react";
function Layout({ children }) {
    const [isOpen, setIsOpen] = useState(false);

    useEffect(() => {
        document.body.style.overflow = isOpen ? "hidden" : "auto";
    }, [isOpen]);

    return (
        <div className={styles.layoutContainer}>
            <Sidebar />
            <main className={styles.mainContent}>
                <div className={styles.contentWrapper}>{children}</div>
            </main>
        </div>
    );
}

export default Layout;