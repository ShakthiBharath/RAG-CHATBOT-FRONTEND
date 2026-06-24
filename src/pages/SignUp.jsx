import { useState } from "react";
import {Link, useNavigate} from "react-router-dom"
import axios from "axios"
import "./SignUp.css"

function SignUp(){
    const [username, setUsername]=useState("")
    const [password, setPassword]= useState("")
    const [email, setEmail]= useState("")
    const navigate=useNavigate()

    const handleSubmit = async(e)=>{
        e.preventDefault();
        try{
            await axios.post(`${import.meta.env.VITE_API_BASE_URL}/register`,{username,email,password})
            alert("Registration Successful")
            navigate("/");
        }catch(error){
            alert (error.response?.data?.detail || "Registration Failed")
        }
    }
    return(
        <div className="auth-wrapper">
        <div className="auth-container">
            <div className="auth-header">
                <h2>Create your <span>account</span></h2>
                <p>Fill in the details below to get started.</p>
            </div>
            <form className="auth-form" onSubmit={handleSubmit}>
                <div className="form-group">
                    <label htmlFor="username">Username</label>
                    <input id="username" type="text" placeholder="username" value={username} onChange={(e)=>setUsername(e.target.value)}></input>
                </div>
                <div className="form-group">
                    <label htmlFor="email">Email</label>
                    <input id="email" type="email" placeholder="you@email.com" value={email} onChange={(e)=>setEmail(e.target.value)}></input>
                </div>
                <div className="form-group">
                    <label htmlFor="password">Password</label>
                    <input id="password" type="password" placeholder="••••••••" value={password} onChange={(e)=>setPassword(e.target.value)}></input>
                </div>
                <button className="btn-primary" type="submit">SignUp</button>
            </form>
            <p className="auth-footer">Already have an account?{" "}<Link to="/">Sign In</Link></p>
        </div>
        </div>
    )
}

export default SignUp;
    