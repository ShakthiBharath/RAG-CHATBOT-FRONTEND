
import React, {useState, useEffect, useRef} from "react";
import axios from "axios";
import { Navigate, useNavigate } from "react-router-dom";
import "./DocumentChat.css"
import { FaHome, FaFileAlt, FaTrash } from "react-icons/fa"

function DocumentChat(){
    const [documents, setDocuments]=useState([])
    //selected file is the that is being uploaded and selected document is the one we are fetching summary and doing the chat.
    const [selectedFile, setSelectedFile]= useState(null)
    const [selectedDocument, setSelectedDocument]= useState(null)
    const [summary, setSummary] = useState("")
    const [chatHistory, setChatHistory]= useState([])
    const [question, setQuestion] = useState("")
    const [fileLoading, setFileLoading] = useState(false);
    const [questionLoading, setQuestionLoading]= useState(false)
    const user_id = localStorage.getItem("user_id")
    const token = localStorage.getItem("token")
    const navigate = useNavigate();
    const bottomRef = useRef(null);
    const fileInputRef = useRef(null);

    const fetchDocuments=async()=>{
        try{
            const response= await axios.get(`${import.meta.env.VITE_API_BASE_URL}/documents`,
                {
                headers:{
                    Authorization : `${token}`
                    }
                }
            );
            setDocuments(response.data);
        }catch(error){
            console.log(error);
        }  
    }
    const handleUpload = async() => {
        if (!selectedFile){
            alert("Please upload a document.")
            return
        }
        setFileLoading(true);
        try{
            const formData = new FormData();
            formData.append("file",selectedFile)
            const uploadResponse = await axios.post( `${import.meta.env.VITE_API_BASE_URL}/upload`,formData,
                {
                    headers:{
                        Authorization: `${token}`,
                        "Content-Type": "multipart/form-data"
                    }
                }
            )
            const document_id= uploadResponse.data.document_id
            const response= await fetch(`${import.meta.env.VITE_API_BASE_URL}/stream_summary/${document_id}`,
                {
                    headers:{
                        Authorization: `${token}`
                    }
                }
            );
            if (!response.ok){
                throw new Error("Failed to generate summary")
            }
            if (!response.body){
                throw new Error("Streaming not supported.")
            }
            const reader=response.body.getReader();
            const decoder= new TextDecoder();
            let generated_summary="";
            while(true){
                const {done,value}= await reader.read();
                if (done) break;
                generated_summary+=decoder.decode(value, { stream: true });
                setSummary(generated_summary);
            }
            setSelectedDocument({
                document_id: uploadResponse.data.document_id,
                document_name: uploadResponse.data.document_name,
                summary: generated_summary
            })
            setSelectedFile(null);
            if (fileInputRef.current){
                    fileInputRef.current.value="";
                }
            setChatHistory([]);
            fetchDocuments();
        }catch(error){
            if (error.response?.status===409 || error.response?.status===400){
                alert(error.response.data.detail)
                setSelectedFile(null);
                if (fileInputRef.current){
                    fileInputRef.current.value="";
                }
            }else if (error.message==="Failed to generate summary"){
                alert("Failed to generate summary")
            }else {
                alert("Failed to upload document.")
            }
            console.log(error)
        }finally{
            setFileLoading(false)
        }
    }
    const handleDocumentSelect= async(doc)=>{
        try{
            setSelectedDocument(doc);
            setSummary(doc.summary);
            // clear previous chat history while loading new document's history
            setChatHistory([]);
            const response= await axios.get(`${import.meta.env.VITE_API_BASE_URL}/chat-history/${doc.document_id}`,
                {
                    headers:{
                        Authorization: `Bearer ${token}`
                    }
                }
            )
            setChatHistory(response.data)
        }catch(error){
            console.log(error)
        } 
    }
    const sendQuestion = async()=>{
        if(!selectedDocument){
            alert("Please select a document.")
            return;
        }
        if(!question.trim()){
            alert("Please send a question.")
            return;
        }
        const currentQuestion= question;
        setQuestionLoading(true);
        setChatHistory(prev=>[...prev,{question:question, answer:""}])
        setQuestion("");
        try{
            const response= await fetch(`${import.meta.env.VITE_API_BASE_URL}/chat`,{
                method:"POST",
                headers:{"Content-Type":"application/json",
                    Authorization: `Bearer ${token}`
                },
                body:JSON.stringify({document_id:selectedDocument.document_id, question:currentQuestion})
            })
            if (!response.body) {
                throw new Error("No response stream available");
            }
            if (!response.ok) {
                throw new Error("Failed to get response");
                }
            const reader= response.body.getReader();
            const decoder = new TextDecoder();
            let generatedAnswer=""
            while (true){
                const {done,value}= await reader.read();
                if (done) break;
                generatedAnswer+=decoder.decode(value, {stream: true});
                setChatHistory(prev=>{
                    const updated= [...prev]
                    updated[updated.length-1]={
                        ...updated[updated.length-1],
                        answer: generatedAnswer
                    }
                    return updated;
                })
            }
        }catch(error){
            console.log(error);
            setChatHistory(prev => prev.slice(0, -1));
            alert("Failed to get response.")
        }finally{
            setQuestionLoading(false);
        }
    }
    const handleDocumentDelete = async(doc)=>{
        const confirmed= window.confirm(`Are you sure you want to delete ${doc.document_name}?`)
        if (!confirmed) return;
        try{
            const response= await axios.delete(`${import.meta.env.VITE_API_BASE_URL}/document/${doc.document_id}`)
            setChatHistory([]);
            setSummary("");
            setSelectedDocument(null);
            fetchDocuments();
            
        }catch(error){
            alert(error?.response?.data?.detail || "Failed to delete.")
        }
    }
    // Auto-scroll to bottom when new messages arrive
    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [chatHistory]);
    useEffect(()=>{
        if (!user_id){
            alert("Please login first.");
            return;
        }
        fetchDocuments();
    },[])
    return(
        <>
        <div className="document-chat-container">
            {/* ── Sidebar ── */}
            <aside className="sidebar">
                <div className="sidebar-header">
                    <div className="topbar-home" onClick={() => navigate("/dashboard")}><FaHome /></div>

                {/* Upload zone */}
                <div className="upload-zone">
                    <input
                    ref={fileInputRef}
                    type="file"
                    accept=".pdf"
                    id="file-input"
                    onChange={(e) => setSelectedFile(e.target.files[0])}
                    />
                    <label htmlFor="file-input">
                    {selectedFile
                        ? <span className="file-name-preview">{selectedFile.name}</span>
                        : <><span>Browse</span> or drop a PDF here</>}
                    </label>
                </div>

                <button className="btn-upload" onClick={handleUpload} disabled={fileLoading}>
                    {fileLoading ? "Uploading…" : "Upload & Summarise"}
                </button>
                </div>

                {/* Document list */}
                <div className="doc-list">
                {documents.map((doc) => (
                    <div
                    key={doc.document_id}
                    className={`doc-item ${selectedDocument?.document_id === doc.document_id ? "active" : ""}`}
                    onClick={() => handleDocumentSelect(doc)}
                    >
                    <span className="doc-item-icon">📄</span>
                    <span className="doc-item-name">{doc.document_name}</span>
                    {/* e.stopPropagation() prevents the click event from bubbling up to parent elements.*/}
                    <span className="doc-item-delete" onClick={(e)=>{e.stopPropagation();handleDocumentDelete(doc)}}><FaTrash/></span>
                    </div>
                ))}
                </div>

                <div className="sidebar-footer">
                <button className="doc-btn-switch" onClick={() => navigate("/general-chat")}>
                    💬 Switch to General Chat
                </button>
                </div>
            </aside>

            {/* ── Chat Area ── */}
            <main className="chat-area">
                {/* Document header */}
                <div className="chat-doc-header">
                <h3 className={!selectedDocument ? "placeholder" : ""}>
                    {selectedDocument ? selectedDocument.document_name : "No document selected"}
                </h3>
                </div>

                {/* Messages */}
                <div className="chat-messages">
                    {/* Summary */}
                    {summary && (
                    <div className="summary-box">
                        <div className="summary-label">Summary</div>
                        {summary}
                    </div>
                    )}
                {chatHistory.length === 0 ? (
                    <div className="chat-empty">
                    {selectedDocument
                        ? "No messages yet — ask something about this document."
                        : "Select or upload a document to get started."}
                    </div>
                ) : (
                    chatHistory.map((chat, index) => (
                    <div className="message-pair" key={chat.chat_id ? `db-${chat.chat_id}` : `temp-${index}`}>
                        <div className="msg-user">
                        <div className="msg-label">You</div>
                        {chat.question}
                        </div>
                        <div className="msg-bot">
                        <div className="msg-label">Bot</div>
                        {chat.answer?(chat.answer):(<div className="typing-indicator">
                            <span>.</span>
                            <span>.</span>
                            <span>.</span>
                        </div>)}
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
                    placeholder={questionLoading?"Bot is responding...":"Ask anything..."}
                    value={question}
                    disabled={questionLoading}
                    onChange={(e) => setQuestion(e.target.value)}
                    onKeyDown={(e) => { if (e.key === "Enter") sendQuestion();
                     }}
                />
                <button className="btn-send" onClick={sendQuestion} disabled={questionLoading}>
                    {questionLoading ? "Fetching…" : "Send"}
                </button>
                </div>
            </main>
        </div>

        </>
    )
}
export default DocumentChat;