import { useState } from "react";
import {Link, useNavigate} from "react-router-dom"
import axios from "axios"
import "./SignIn.css";

function SignIn(){
    const [email, setEmail] = useState("");
    const [password, setPassword]= useState("");
    const navigate= useNavigate();

    const handleSubmit = async(e)=>{
        e.preventDefault();
        try{
            const response= await axios.post(`${import.meta.env.VITE_API_BASE_URL}/login`,{email,password})
            localStorage.setItem("token",response.data.access_token)
            localStorage.setItem("user_id",response.data.user_id)
            localStorage.setItem("username",response.data.username)
            navigate("/dashboard")
        }catch(error){
            alert(error.response?.data?.detail || "Login Failed")
        }
    }
    return(
        <div className="auth-wrapper">
            <div className="auth-container">
                <div className="auth-header">
                    <h2>Barry Chat</h2>
                    <p>Sign in to continue</p>
                </div>
                <form className="auth-form" onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label htmlFor="email">Email</label>
                        <input id="email" type="email" placeholder="you@email.com" value ={email} onChange={(e)=>setEmail(e.target.value)} ></input><br/>
                    </div>
                    <div className="form-group">
                        <label htmlFor="password">Password</label>
                        <input id="password" type="password" placeholder="••••••••"  value={password} onChange={(e)=>setPassword(e.target.value)}></input><br/>
                    </div>
                    <button className="btn-primary" type="submit">Login</button>
                </form>

                <p className="auth-footer">Don't have an account?{" "}<Link to="/signup">Create one</Link></p>
            </div>
        </div>
    )
}
export default SignIn;