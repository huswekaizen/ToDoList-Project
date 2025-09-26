import React, { useState } from "react";
import { MdOutlineEmail } from "react-icons/md";
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import { useNavigate } from 'react-router-dom';
function Sign() {
  
  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [already, setAlready] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

    const navigate = useNavigate();


const handleSubmit = async (e) => {
    e.preventDefault();

    if (!email || !username || !password) {
        alert("❌ Please fill in all fields.");
        return;
    }

    console.log("Sending data:", { username, email, password });

    try {
        const res = await fetch("http://localhost:4000/register", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({ username, email, password })
        });

        const data = await res.json();

        if (res.ok) {
            alert("✅ Registration successful!");
            setErrorMsg("");
            setAlready(false);
            navigate('/');
        } else {
            // Set custom message for duplicate errors
            if (data.error && data.error.includes("exists")) {
                setErrorMsg("Username or email already exists.");
                setAlready(true);
            } else {
                 setErrorMsg(data.error || "Something went wrong.");
            }
        }
    } catch (err) {
        console.error("Error:", err);
        setErrorMsg("Server error. Please try again.");
    }
};



  return (
    <div className="sign">
        <div className="web">
            
            <div className="main">
                <div className="form">
                    <h1>Sign in</h1>

                    {already  === true && (
                    <div className="error">
                        <p>{errorMsg}</p>
                    </div>
                    )}

                    <div className="form-input">
                        <form className="forms" onSubmit={handleSubmit}>
                            <div className="form-div">
                                <input value={username} onChange={(e) => setUsername(e.target.value)} type="text" placeholder="Username" />
                                <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" placeholder="Email" />
                                <input value={password} onChange={(e) => setPassword(e.target.value)} type="password" placeholder="Password" />
                                
                            </div>
                        
                            <button type="submit">Sign in</button>

                        </form>
                        
                    </div>
                    
                    <Link to="/">Already have an account?</Link>
                </div>
            </div>

        </div>
    </div>
    
  )
}

export default Sign;
