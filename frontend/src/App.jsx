import { useState } from "react";
import "./App.css";

function App() {
  const [deployment, setDeployment] = useState("Private Cloud");
  const [status, setStatus] = useState("Not deployed");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleDeploy = async () => {
    setLoading(true);
    setStatus("Deployment requested");
    setMessage("Connecting to Jenkins...");

    try {
      const response = await fetch("http://localhost:5001/deploy", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ deployment }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Deployment failed");
      }

      setStatus("Pipeline triggered");
      setMessage(data.message);

    } catch (error) {
      setStatus("Failed");
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app">

      <aside className="sidebar">
        <h2 className="logo">☁ CloudSync</h2>

        <nav>
          <a className="active" href="#overview">Dashboard</a>
          <a href="#deployment">Deployment</a>
          <a href="#environments">Cloud Environments</a>
          <a href="#security">Security</a>
          <a href="#history">Deployment History</a>
        </nav>

        <div className="sidebar-bottom">
          <p>Hybrid Cloud System</p>
          <span>Management Portal</span>
        </div>
      </aside>

      <main className="main-content">

        <header className="topbar">
          <div>
            <h1>Dashboard Overview</h1>
            <p>Monitor and manage your hybrid cloud infrastructure.</p>
          </div>
          <div className="admin">Administrator</div>
        </header>

        <section id="overview" className="stats">

          <div className="stat-card">
            <span>Cloud Environments</span>
            <h2>02</h2>
            <p>Private + Public</p>
          </div>

          <div className="stat-card">
            <span>CI/CD Platform</span>
            <h2>Jenkins</h2>
            <p>Automated deployment</p>
          </div>

          <div className="stat-card">
            <span>Container Platform</span>
            <h2>Docker</h2>
            <p>Application containers</p>
          </div>

          <div className="stat-card">
            <span>Orchestration</span>
            <h2>K3s</h2>
            <p>Private cloud</p>
          </div>

        </section>

        <section id="environments">
          <div className="section-heading">
            <h2>Cloud Environments</h2>
            <p>Your available deployment platforms</p>
          </div>

          <div className="cloud-grid">

            <div className="cloud-card">
              <div className="cloud-icon">🏠</div>
              <h3>Private Cloud</h3>
              <p>Ubuntu Server Virtual Machine</p>
              <div className="tag">Kubernetes (K3s)</div>
              <p className="cloud-detail">Deployment through your local infrastructure.</p>
            </div>

            <div className="cloud-card">
              <div className="cloud-icon">🌐</div>
              <h3>Public Cloud</h3>
              <p>Amazon Web Services</p>
              <div className="tag">AWS EC2 + Docker</div>
              <p className="cloud-detail">Deployment through AWS EC2 instance.</p>
            </div>

          </div>
        </section>

        <section id="deployment" className="deployment-section">

          <div className="section-heading">
            <h2>Deploy Application</h2>
            <p>Choose your cloud environment and start deployment.</p>
          </div>

          <div className="deploy-card">

            <label>Select Deployment Environment</label>

            <select
              value={deployment}
              onChange={(e) => setDeployment(e.target.value)}
              disabled={loading}
            >
              <option>Private Cloud</option>
              <option>Public Cloud</option>
            </select>

            <button onClick={handleDeploy} disabled={loading}>
              {loading ? "Connecting to Jenkins..." : "🚀 Deploy Application"}
            </button>

            <div className="status-box">
              <h3>Deployment Status</h3>
              <p><strong>{status}</strong></p>
              <p>{message}</p>
              <p>Selected environment: {deployment}</p>
            </div>

          </div>
        </section>

        <section id="security" className="info-section">
          <h2>Security Management</h2>
          <p>Firewall rule management will be available here.</p>
          <span className="tag">Configuration pending</span>
        </section>

        <section id="history" className="info-section">
          <h2>Deployment History</h2>
          <p>Deployment history integration will be added next.</p>
        </section>

        <footer>
          Hybrid Cloud Deployment and Management System
        </footer>

      </main>
    </div>
  );
}

export default App;