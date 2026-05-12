import { useState } from "react";
import axios from "axios";
import "./index.css";

const API = "http://localhost:3000";
const AUTH = "Bearer admin-secret-token";

export default function App() {
  const [machineHash, setMachineHash] = useState("");
  const [licenseId, setLicenseId] = useState("");
  const [assignedTo, setAssignedTo] = useState("");
  const [result, setResult] = useState("");

  const headers = {
    Authorization: AUTH,
    "Content-Type": "application/json",
  };

  const createLicense = async () => {
    try {
      const res = await axios.post(
        `${API}/CreateLicense`,
        {
          instituteId: "test-institute",
          serviceName: "QuizBeacon",
          validationMode: "remote",
          machineHash: machineHash,
          features: {},
          gracePeriodDays: 30,
          checkIntervalDays: 30,
        },
        { headers }
      );

      setResult(JSON.stringify(res.data, null, 2));
      setLicenseId(res.data.licenseId);
    } catch (err) {
      console.log(err);
      setResult(
        JSON.stringify(err.response?.data || { error: err.message }, null, 2)
      );
    }
  };

  const checkLicense = async () => {
    try {
      const res = await axios.post(
        `${API}/CheckLicense`,
        {
          licenseId,
          machineHash,
        },
        { headers }
      );

      setResult(JSON.stringify(res.data, null, 2));
    } catch (err) {
      console.log(err);
      setResult(
        JSON.stringify(err.response?.data || { error: err.message }, null, 2)
      );
    }
  };

  const assignLicense = async () => {
    try {
      const res = await axios.post(
        `${API}/AssignLicense`,
        {
          licenseId,
          assignedTo,
        },
        { headers }
      );

      setResult(JSON.stringify(res.data, null, 2));
    } catch (err) {
      console.log(err);
      setResult(
        JSON.stringify(err.response?.data || { error: err.message }, null, 2)
      );
    }
  };

  const revokeLicense = async () => {
    try {
      const res = await axios.post(
        `${API}/RevokeLicense`,
        {
          licenseId,
        },
        { headers }
      );

      setResult(JSON.stringify(res.data, null, 2));
    } catch (err) {
      console.log(err);
      setResult(
        JSON.stringify(err.response?.data || { error: err.message }, null, 2)
      );
    }
  };

  return (
    <div className="app">
      <h1>License Management Dashboard</h1>

      <div className="grid">
        <div className="card">
          <h2>Create License</h2>
          <input
            placeholder="Machine Hash"
            value={machineHash}
            onChange={(e) => setMachineHash(e.target.value)}
          />
          <button onClick={createLicense}>Create License</button>
        </div>

        <div className="card">
          <h2>Check License</h2>
          <input
            placeholder="License ID"
            value={licenseId}
            onChange={(e) => setLicenseId(e.target.value)}
          />
          <button onClick={checkLicense}>Check License</button>
        </div>

        <div className="card">
          <h2>Assign License</h2>
          <input
            placeholder="Assigned To"
            value={assignedTo}
            onChange={(e) => setAssignedTo(e.target.value)}
          />
          <button onClick={assignLicense}>Assign License</button>
        </div>

        <div className="card">
          <h2>Revoke License</h2>
          <button onClick={revokeLicense}>Revoke License</button>
        </div>
      </div>

      <div className="result">
        <h2>Response</h2>
        <pre>{result}</pre>
      </div>
    </div>
  );
}