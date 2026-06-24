import {useNavigate} from "react-router-dom"
import { useEffect, useState } from "react"
//import api from "../services/api"
import axios from "axios";
import "./Dashboard.css"


function Dashboard(){
    const username=localStorage.getItem("username")
    const navigate= useNavigate();
    const handleLogout=()=>{
        localStorage.removeItem("token")
        localStorage.removeItem("user_id")
        localStorage.removeItem("username")
        navigate("/")
    }
    return(
        <>
        <div className="dashboard-page">
            <nav className="dashboard-nav">
                <span className="dashboard-logo">Barry Chat</span>
                <div className="nav-user">
                    <span>Signed in as <strong>{username}</strong></span>
                    <button className="btn-ghost" onClick={handleLogout}>Log out</button>
                </div>
            </nav>
            <main className="dashboard-main">
                <h1 className="dashboard-greeting">Welcome back,<span>{username}</span></h1>
                <p className="dashboard-subtitle">What would you like to do today?</p>

                <div className="mode-cards">
                    <div className="mode-card" onClick={()=>navigate("/general-chat")}>
                        <span className="mode-icon">💬</span>
                        <h3>General Chat</h3>
                        <p>Ask anything — have a free-flowing conversation with the AI.</p>
                    </div>
                    <div className="mode-card" onClick={()=>navigate("/document-chat")}>
                        <span className="mode-icon">💬</span>
                        <h3>Document Chat</h3>
                        <p>Upload a pdf and ask questions on it.</p>
                    </div>
                </div>
            </main>
        </div>
        </>
    );
}
export default Dashboard;