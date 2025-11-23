import { useState, useEffect } from 'react';
import { ethers } from 'ethers';
import './App.css';
import ContractABI from './Antigravity_SupplyChain.json';

// Update this with your deployed contract address
const CONTRACT_ADDRESS = "0x5FbDB2315678afecb367f032d93F642f64180aa3"; // Localhost default

function App() {
  const [account, setAccount] = useState(null);
  const [contract, setContract] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  // Forms
  const [regName, setRegName] = useState("");
  const [regDesc, setRegDesc] = useState("");

  const [transId, setTransId] = useState("");
  const [transAddr, setTransAddr] = useState("");
  const [transRole, setTransRole] = useState("1"); // Default Distributor
  const [transStatus, setTransStatus] = useState("1"); // Default InTransit

  const [viewId, setViewId] = useState("");
  const [productDetails, setProductDetails] = useState(null);

  const connectWallet = async () => {
    if (window.ethereum) {
      try {
        const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
        setAccount(accounts[0]);

        const provider = new ethers.BrowserProvider(window.ethereum);
        const signer = await provider.getSigner();
        const tempContract = new ethers.Contract(CONTRACT_ADDRESS, ContractABI.abi, signer);
        setContract(tempContract);
        setMessage("Wallet connected!");
      } catch (error) {
        console.error(error);
        setMessage("Failed to connect wallet.");
      }
    } else {
      setMessage("Please install MetaMask!");
    }
  };

  const registerProduct = async () => {
    if (!contract) return;
    try {
      setLoading(true);
      const tx = await contract.registerProduct(regName, regDesc);
      await tx.wait();
      setMessage("Product Registered Successfully!");
      setLoading(false);
    } catch (error) {
      console.error(error);
      setMessage("Registration failed: " + (error.reason || error.message));
      setLoading(false);
    }
  };

  const transferOwnership = async () => {
    if (!contract) return;
    try {
      setLoading(true);
      const tx = await contract.transferOwnership(transId, transAddr, transRole, transStatus);
      await tx.wait();
      setMessage("Ownership Transferred Successfully!");
      setLoading(false);
    } catch (error) {
      console.error(error);
      setMessage("Transfer failed: " + (error.reason || error.message));
      setLoading(false);
    }
  };

  const getProduct = async () => {
    if (!contract) return;
    try {
      setLoading(true);
      const p = await contract.getProduct(viewId);
      // Struct: id, name, description, currentOwner, currentOwnerRole, status, history
      const roles = ["Manufacturer", "Distributor", "Retailer", "Consumer"];
      const statuses = ["Manufactured", "In Transit", "Delivered"];

      setProductDetails({
        id: p[0].toString(),
        name: p[1],
        description: p[2],
        owner: p[3],
        role: roles[Number(p[4])],
        status: statuses[Number(p[5])],
        history: p[6]
      });
      setLoading(false);
    } catch (error) {
      console.error(error);
      setMessage("Fetch failed: " + (error.reason || error.message));
      setLoading(false);
    }
  };

  return (
    <div className="App">
      <header className="App-header">
        <h1>Supply Chain DApp</h1>
        <p>By Asad (21I-0545)</p>
        {!account ? (
          <button onClick={connectWallet} className="connect-btn">Connect Wallet</button>
        ) : (
          <p>Connected: {account.slice(0, 6)}...{account.slice(-4)}</p>
        )}
        {message && <p className="message">{message}</p>}
      </header>

      <main>
        <section className="card">
          <h2>Register Product</h2>
          <input placeholder="Product Name" value={regName} onChange={(e) => setRegName(e.target.value)} />
          <input placeholder="Description" value={regDesc} onChange={(e) => setRegDesc(e.target.value)} />
          <button onClick={registerProduct} disabled={loading || !account}>Register</button>
        </section>

        <section className="card">
          <h2>Transfer Ownership</h2>
          <input placeholder="Product ID" value={transId} onChange={(e) => setTransId(e.target.value)} />
          <input placeholder="New Owner Address" value={transAddr} onChange={(e) => setTransAddr(e.target.value)} />
          <select value={transRole} onChange={(e) => setTransRole(e.target.value)}>
            <option value="1">Distributor</option>
            <option value="2">Retailer</option>
            <option value="3">Consumer</option>
          </select>
          <select value={transStatus} onChange={(e) => setTransStatus(e.target.value)}>
            <option value="1">In Transit</option>
            <option value="2">Delivered</option>
          </select>
          <button onClick={transferOwnership} disabled={loading || !account}>Transfer</button>
        </section>

        <section className="card">
          <h2>Track Product</h2>
          <input placeholder="Product ID" value={viewId} onChange={(e) => setViewId(e.target.value)} />
          <button onClick={getProduct} disabled={loading || !account}>Get Details</button>

          {productDetails && (
            <div className="details">
              <p><strong>ID:</strong> {productDetails.id}</p>
              <p><strong>Name:</strong> {productDetails.name}</p>
              <p><strong>Description:</strong> {productDetails.description}</p>
              <p><strong>Owner:</strong> {productDetails.owner}</p>
              <p><strong>Role:</strong> {productDetails.role}</p>
              <p><strong>Status:</strong> {productDetails.status}</p>
              <h3>History</h3>
              <ul>
                {productDetails.history.map((h, i) => (
                  <li key={i}>{h}</li>
                ))}
              </ul>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default App;
