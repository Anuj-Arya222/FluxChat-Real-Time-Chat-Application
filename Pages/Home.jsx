import React, { useEffect, useState, useRef } from "react";
import axios from "axios";
import { useSelector, useDispatch } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import socket from "../socket";
import { serverUrl } from "../main";
import { setUserData } from "../redux/userSlice";

const avatar = (u) => u?.image || `https://ui-avatars.com/api/?name=${encodeURIComponent(u?.name || u?.username || "User")}&background=2563eb&color=fff`;
const formatTime = (d) => new Date(d).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
const QUEUE_KEY = 'fluxchat_offline_queue';

const Home = () => {
  const { userData } = useSelector((state) => state.user);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [users, setUsers] = useState([]);
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const [search, setSearch] = useState("");
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [offlineMode, setOfflineMode] = useState(!navigator.onLine);
  const messagesEndRef = useRef(null);

  const flushQueue = async () => {
    const queued = JSON.parse(localStorage.getItem(QUEUE_KEY) || '[]');
    if (!queued.length || !navigator.onLine) return;
    for (const item of queued) {
      try {
        await axios.post(`${serverUrl}/api/messages/send`, item, { withCredentials: true });
      } catch (error) { console.error(error); }
    }
    localStorage.removeItem(QUEUE_KEY);
  };

  useEffect(() => {
    const online = () => { setOfflineMode(false); flushQueue(); };
    const offline = () => setOfflineMode(true);
    window.addEventListener('online', online);
    window.addEventListener('offline', offline);
    return () => {
      window.removeEventListener('online', online);
      window.removeEventListener('offline', offline);
    };
  }, []);

  useEffect(() => {
    if (!userData?._id) return;
    socket.emit("user-online", userData._id);
    const onOnline = (users) => setOnlineUsers(users);
    const onReceive = (message) => {
      if (selectedUser && message.senderId === selectedUser._id) setMessages((prev) => [...prev, message]);
    };
    socket.on("online-users", onOnline);
    socket.on("receive-message", onReceive);
    return () => {
      socket.off("online-users", onOnline);
      socket.off("receive-message", onReceive);
    };
  }, [userData?._id, selectedUser]);

  const fetchUsers = async () => {
    try {
      const res = await axios.get(`${serverUrl}/api/user/all`, { withCredentials: true });
      setUsers(res.data.users || []);
    } catch { }
  };
  const fetchMessages = async (id) => {
    try {
      const res = await axios.get(`${serverUrl}/api/messages/${id}`, { withCredentials: true });
      setMessages(res.data.messages || []);
    } catch { }
  };

  useEffect(() => { fetchUsers(); }, []);
  useEffect(() => { if (selectedUser) fetchMessages(selectedUser._id); }, [selectedUser]);
  useEffect(() => { setFilteredUsers(users.filter((u) => (u.name || u.username).toLowerCase().includes(search.toLowerCase()))); }, [search, users]);
  useEffect(() => { messagesEndRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages]);

  const sendMessage = async () => {
    if (!text.trim() || !selectedUser) return;
    const payload = { receiverId: selectedUser._id, text };
    const optimistic = { _id: Date.now(), text, senderId: userData._id, createdAt: new Date(), pending: offlineMode };
    setMessages((prev) => [...prev, optimistic]);
    setText("");

    if (offlineMode) {
      const queued = JSON.parse(localStorage.getItem(QUEUE_KEY) || '[]');
      queued.push(payload);
      localStorage.setItem(QUEUE_KEY, JSON.stringify(queued));
      return;
    }

    try {
      const res = await axios.post(`${serverUrl}/api/messages/send`, payload, { withCredentials: true });
      setMessages((prev) => prev.map(m => m._id === optimistic._id ? res.data.message : m));
      socket.emit("send-message", { ...payload, senderId: userData._id });
    } catch { }
  };

  const logout = async () => {
    try {
      await axios.get(`${serverUrl}/api/auth/logout`, {
        withCredentials: true,
      });

      dispatch(setUserData(null));
      navigate("/login");
    } catch (error) {
      console.log("Logout error:", error);
    }
  };

  return (
    <div className="h-screen bg-slate-950 text-white flex">
      <aside className="w-[370px] bg-slate-900 border-r border-slate-800 flex flex-col shadow-2xl">
        <div className="p-5 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <img src={avatar(userData)} className="w-14 h-14 rounded-full object-cover ring-2 ring-blue-500" />
            <div>
              <h1 className="text-2xl font-bold">FluxChat</h1>
              <p className="text-slate-400">{userData?.name || userData?.username}</p>
            </div>
            <div className="ml-auto flex gap-2">
              <Link to="/profile" className="text-sm bg-slate-800 px-3 py-2 rounded-lg">Profile</Link>
              <button onClick={logout} className="text-sm bg-red-600 px-3 py-2 rounded-lg">Logout</button>
            </div>
          </div>
          <div className="mt-3 text-xs px-3 py-2 rounded-lg bg-slate-800">{offlineMode ? 'Offline mode: messages will sync automatically' : 'Online'}</div>
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search users..." className="mt-4 w-full bg-slate-800 px-4 py-3 rounded-xl outline-none" />
        </div>
        <div className="overflow-y-auto flex-1 p-3 space-y-2">
          {filteredUsers.map((user) => (
            <button key={user._id} onClick={() => setSelectedUser(user)} className={`w-full p-3 rounded-2xl text-left flex items-center gap-3 transition ${selectedUser?._id === user._id ? "bg-blue-600" : "bg-slate-800 hover:bg-slate-700"}`}>
              <img src={avatar(user)} className="w-12 h-12 rounded-full object-cover" />
              <div className="flex-1 overflow-hidden">
                <div className="font-semibold truncate">{user.name || user.username}</div>
                <div className="text-sm text-slate-300 truncate">@{user.username}</div>
              </div>
              <div className={`w-3 h-3 rounded-full ${onlineUsers.includes(user._id) ? "bg-green-400" : "bg-gray-500"}`}></div>
            </button>
          ))}
        </div>
      </aside>
      <main className="flex-1 flex flex-col bg-gradient-to-b from-slate-950 to-slate-900">
        {selectedUser ? <>
          <div className="p-5 bg-slate-900/90 backdrop-blur border-b border-slate-800 flex items-center gap-3">
            <img src={avatar(selectedUser)} className="w-11 h-11 rounded-full object-cover" />
            <div>
              <h2 className="text-xl font-semibold">{selectedUser.name || selectedUser.username}</h2>
              <p className="text-sm text-slate-400">{onlineUsers.includes(selectedUser._id) ? "Online" : "Offline"}</p>
            </div>
          </div>
          <div className="flex-1 overflow-y-auto p-6 space-y-4">
            {messages.map((msg) => {
              const mine = msg.senderId === userData._id;
              return <div key={msg._id} className={`flex ${mine ? "justify-end" : "justify-start"}`}>
                <div className={`max-w-[70%] px-5 py-3 rounded-2xl shadow-lg ${mine ? "bg-blue-600" : "bg-slate-800"}`}>
                  <div>{msg.text}</div>
                  <div className="text-[10px] mt-2 opacity-70 text-right">{formatTime(msg.createdAt)} {msg.pending ? '• pending' : ''}</div>
                </div>
              </div>
            })}
            <div ref={messagesEndRef}></div>
          </div>
          <div className="p-5 bg-slate-900 border-t border-slate-800 flex gap-3">
            <input value={text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => e.key === "Enter" && sendMessage()} placeholder="Type your message..." className="flex-1 bg-slate-800 px-4 py-4 rounded-xl outline-none" />
            <button onClick={sendMessage} className="bg-blue-600 hover:bg-blue-700 px-8 rounded-xl font-semibold">Send</button>
          </div>
        </> : <div className="flex-1 flex items-center justify-center text-slate-500 text-2xl">Select a user to start chatting</div>}
      </main>
    </div>
  );
};

export default Home;
