import React, { useState, useEffect } from "react";
import { MdOutlineEmail } from "react-icons/md";
import { Link } from "react-router-dom";
import { useNavigate } from 'react-router-dom';

function Login() {

  const [error, setError] = useState(false);
  const [pass, setPass] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  const navigate = useNavigate();

  useEffect(() => {
    const isLoggedIn = localStorage.getItem('pasado') === 'true';
    if (isLoggedIn) {
      navigate('/home');
    }
  }, []);


  const handleLogin = async (e) => {

    if(!username || !password) {
      alert("❌ Please fill in all fields.");
      return;
    }

    e.preventDefault();
    try {
      const res = await fetch("http://localhost:4000/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          username,
          password
        })
      });

      const data = await res.json();
      if (res.ok) {
        setPass(true);
        setError(false);
        localStorage.setItem('userId', data.user._id); // ✅ this grabs the user ID correctly
        localStorage.setItem('pasado', 'true');
        localStorage.setItem('username', username);
        navigate('/home');
      } else {
        setError(true);
        setPass(false);
      }
    } catch (err) {
      console.error("Login Error:", err);
      setError(true);
      setPass(false);
    }
  };


  return (
    <div className="login">
      <div className="web">
          
        <div className="main">
          <div className="form">
              <h1>Login</h1>

              {error === true && (
                <div className="error">
                  <p>Incorrect Username or Password.</p>
                </div>
              )}
              {pass === true && (
                <div className="pass">
                  <p>Login Success.</p>
                </div>
              )}

              <form onSubmit={handleLogin}>
                <div className="forms">
                  <div className="form-input">
                    <input value={username} onChange={(e) => setUsername(e.target.value)} type="text" placeholder="Username" />
                    <input value={password} onChange={(e) => setPassword(e.target.value)} type="password" placeholder="Password" />
                  </div>
                  <button type="submit">Login</button>
                </div>
                
              </form>
              
              <Link to="/sign"><a href="">Don't have an account?</a></Link>
            </div>
        </div>

      </div>
    </div>
  )
}

export default Login;
