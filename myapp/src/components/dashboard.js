import Layout from "./layout.js";
import styles from "./dashboard.module.css";
import { Users, FileText, BarChart3, TrendingUp } from "lucide-react";

function Dashboard() {
  const stats = [
    {
      title: "Total Users",
      value: "2,543",
      change: "+12.5%",
      icon: Users,
      color: "#667eea",
    },
    {
      title: "Reports",
      value: "1,234",
      change: "+8.2%",
      icon: FileText,
      color: "#764ba2",
    },
    {
      title: "Analytics",
      value: "8,945",
      change: "+15.3%",
      icon: BarChart3,
      color: "#f59e0b",
    },
    {
      title: "Growth",
      value: "23.4%",
      change: "+4.1%",
      icon: TrendingUp,
      color: "#10b981",
    },
  ];

  return (
    <Layout>
      <div className={styles.dashboard}>
        {/* Header */}
        <div className={styles.header}>
          <h1 className={styles.title}>Dashboard</h1>
          <p className={styles.subtitle}>Welcome back! Here's your overview</p>
        </div>

        {/* Stats Grid */}
        <div className={styles.statsGrid}>
          {stats.map((stat, index) => {
            const Icon = stat.icon;
            return (
              <div
                key={index}
                className={styles.statCard}
                style={{ borderLeftColor: stat.color }}
              >
                <div className={styles.statIcon} style={{ color: stat.color }}>
                  <Icon size={32} />
                </div>
                <div className={styles.statInfo}>
                  <p className={styles.statTitle}>{stat.title}</p>
                  <h3 className={styles.statValue}>{stat.value}</h3>
                  <span className={styles.statChange}>{stat.change}</span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Content Area */}
        <div className={styles.contentGrid}>
          <div className={styles.card}>
            <h2 className={styles.cardTitle}>Recent Activity</h2>
            <p className={styles.cardText}>
              Your recent activity will appear here.
            </p>
          </div>

          <div className={styles.card}>
            <h2 className={styles.cardTitle}>Quick Actions</h2>
            <p className={styles.cardText}>
              Access frequently used features quickly.
            </p>
          </div>
        </div>
      </div>
    </Layout>
  );
}

export default Dashboard;