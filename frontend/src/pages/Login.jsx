import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function Login(){
//     import React, { useState } from "react";
// import { useNavigate } from "react-router-dom";

function Login() {

    const navigate = useNavigate();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    const handleLogin = (e) => {
        e.preventDefault();

        // Temporary login for frontend testing
        navigate("/admin");
    };

    return (
        <div className="login-container">

            <div className="login-card">

                {/* Left Side */}
                <div className="login-left">

                    <div>
                        <i className="bi bi-mortarboard-fill fs-2"></i>

                        <h2 className="mt-3">CourseFlow</h2>

                        <p>
                            Course Management & Staff
                            Workload Tracking System.
                        </p>
                    </div>

                    <div>
                        <h5>Manage smarter.<br/>Teach better.</h5>

                        <p>
                            One platform for managing courses,
                            schedules and teaching activities.
                        </p>
                    </div>

                </div>

                {/* Right Side */}
                <div className="login-right">

                    <h3>Welcome Back!</h3>

                    <p className="text-muted">
                        Please sign in to continue.
                    </p>

                    <form onSubmit={handleLogin}>

                        <div className="mb-3">
                            <label className="form-label">
                                Email Address
                            </label>

                            <div className="input-group">
                                <span className="input-group-text">
                                    <i className="bi bi-envelope"></i>
                                </span>

                                <input
                                    type="email"
                                    className="form-control"
                                    placeholder="Enter your email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    required
                                />
                            </div>
                        </div>

                        <div className="mb-3">
                            <label className="form-label">
                                Password
                            </label>

                            <div className="input-group">
                                <span className="input-group-text">
                                    <i className="bi bi-lock-fill"></i>
                                </span>

                                <input
                                    type="password"
                                    className="form-control"
                                    placeholder="Enter your password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    required
                                />
                            </div>
                        </div>

                        <button className="btn btn-primary w-100">
                            Sign In
                        </button>

                    </form>

                    <p className="text-center text-muted mt-4 small">
                        Course Management System
                        <br/>
                        © 2026 All rights reserved.
                    </p>

                </div>
            </div>
        </div>
    );
}
}

