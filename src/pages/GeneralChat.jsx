import { useState, useEffect, useRef } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import "./GeneralChat.css";
import { FaHome, FaFileAlt,FaTrash } from "react-icons/fa"

function GeneralChat() {
  const [chatHistory, setChatHistory] = useState([]);
  const user_id = localStorage.getItem("user_id");
  const [question, setQuestion] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const bottomRef = useRef(null);
  const token =localStorage.getItem("token")

  const fetchChatHistory = async () => {
    try {
      const response = await axios.get(`${import.meta.env.VITE_API_BASE_URL}/general-chat-history`,
        {
          headers:{
            Authorization:`Bearer ${token}`
          }
        }
      );
      setChatHistory(response.data);
    } catch (error) {
      console.log(error);
    }
  };

  const sendQuestion = async () => {
    if (!user_id) { alert("Please login first"); return; }
    if (!question.trim()) return;
    const currentQuestion = question;
    setChatHistory(prev=>[...prev, {question: question, answer:""}]);
    setQuestion("");
    setLoading(true);
    try {
      const response = await fetch(`${import.meta.env.VITE_API_BASE_URL}/general-chat-request`, {
        method:"POST",
        headers:{ "Content-Type":"application/json",
          Authorization:`Bearer ${token}`
        },
        body: JSON.stringify({
          question: currentQuestion
          })       
        });
      if (!response.ok) {
          throw new Error("Request failed");
        }

      if (!response.body) {
          throw new Error("No stream available");
        }
      const reader= response.body.getReader();
      const decoder = new TextDecoder();
      let generatedAnswer=""
      //updated is the copy of chat history and updated[1] will update the latest question and answer and when you return updated it contains the new question and answer with the old chat history.
      while(true){
        const {done,value} = await reader.read();
        if (done) break;
        generatedAnswer+=decoder.decode(value, { stream: true })
        setChatHistory(prev=>{
          const updated=[...prev];
          updated[updated.length-1]={
            ...updated[updated.length-1],
            answer: generatedAnswer
          };
          return updated;
        })
      }
    } catch (error) {
      console.log(error);
      setChatHistory(prev=>prev.slice(0,-1));
      alert("Failed to get response.");
    } finally {
      setLoading(false);
    }
  };

  const deleteChatHistory=async()=>{
    const confirmed= window.confirm("Are you sure you want delete all chat history?");
      if (!confirmed) return;
    try{
      const response= await axios.delete(`${import.meta.env.VITE_API_BASE_URL}/delete-general-chat`,
        {headers:{
          Authorization: `Bearer ${token}`
        }}
      )
      console.log(response.data)
      setChatHistory([]);
      alert("Chat history deleted successfully.")

    }catch(error){
      console.log(error)
      alert(error.response?.data?.detail || "Failed to delet chat history.")
    }
  };

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatHistory]);

  useEffect(() => {
    if (!user_id) { alert("Please login first"); return; }
    fetchChatHistory();
  }, [user_id]);

  return (
    <div className="chat-page">
      {/* Top bar */}
      <div className="chat-topbar">
        <div className="topbar-left">
          <div className="topbar-home" onClick={() => navigate("/dashboard")}><FaHome /></div>
        </div>
        <div className="chat-topbar-center">
            <div className="status-dot"></div>
            General Chat
        </div>
        <div className="topbar-actions">
            <button className="btn-switch" onClick={deleteChatHistory}>
              <FaTrash/> Delete Chat
            </button>
            <button className="btn-switch" onClick={() => navigate("/document-chat")}>
              <FaFileAlt/> Document Chat
            </button>
        </div>
      </div>

      {/* Messages */}
      <div className="chat-messages">
        {chatHistory.length === 0 ? (
          <div className="chat-empty">
            <span>💬</span>
            <p>No messages yet. Say something!</p>
          </div>
        ) : (
          chatHistory.map((chat, index) => (
            <div className="message-pair" key={index}>
              <div className="msg-user">
                <div className="msg-label">You</div>
                {chat.question}
              </div>
              <div className="msg-bot">
                <div className="msg-label">Bot</div>
                {chat.answer?(chat.answer):(
                  <div className="typing-indicator">
                    <span>.</span>
                    <span>.</span>
                    <span>.</span>
                  </div>                
                )}
              </div>
            </div>
          ))
        )}
      <div ref={bottomRef} />
      </div>

      {/* Input bar */}
      <div className="chat-input-bar">
        <input
          className="chat-input"
          type="text"
          value={question}
          placeholder={loading?"Bot is responding...":"Ask anything..."}
          onChange={(e) => setQuestion(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter") sendQuestion(); }}
          disabled={loading}
        />
        <button className="btn-send" onClick={sendQuestion} disabled={loading}>
          {loading ? "Fetching…" : "Send"}
        </button>
      </div>
    </div>
  );
}

export default GeneralChat;
