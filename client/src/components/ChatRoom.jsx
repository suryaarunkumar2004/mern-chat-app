import React, { useState, useEffect, useRef, useCallback, memo } from "react";
import { socket } from "../socket";
import StickerPicker from "./StickerPicker";
import QuickReplyManager from "./QuickReplyManager";
import MessageForwarder from "./MessageForwarder";
import AutoMessageManager from "./AutoMessageManager";
import Poll from "./Poll";
import { playSound } from "../utils/soundManager";

const DEFAULT_ROOMS = ["General Lounge", "Team Announcements", "Project Discussion", "Ideas & Brainstorming"];

const getAvatarColor = (name) => {
  const colors = ['#6366f1', '#8b5cf6', '#ec4899', '#ef4444', '#f59e0b', '#22c55e', '#3b82f6', '#06b6d4'];
  return colors[(name?.length || 0) % colors.length];
};

const getTimeString = (date) =>
  new Date(date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

function ChatRoom({ username, room, user, onLeave, onLogout, onShowGroups, onShowAdmin, onShowProfile, onShowNotifications, onShowPrivacy, onShowTheme }) {
  const [currentRoom, setCurrentRoom] = useState(room || "General Lounge");
  const [roomsList, setRoomsList] = useState(DEFAULT_ROOMS);
  const [dmRooms, setDmRooms] = useState([]);
  const [message, setMessage] = useState("");
  const [chat, setChat] = useState([]);
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [unreadCounts, setUnreadCounts] = useState({});
  const [customStatusMsg, setCustomStatusMsg] = useState("Active & ready to chat");
  const [showStatusModal, setShowStatusModal] = useState(false);
  const [replyingTo, setReplyingTo] = useState(null);
  const [editingMessage, setEditingMessage] = useState(null);
  const [typingUsers, setTypingUsers] = useState([]);
  const [darkMode, setDarkMode] = useState(() => localStorage.getItem('darkMode') !== 'false');
  const [isLoading, setIsLoading] = useState(true);
  const [previewImage, setPreviewImage] = useState(null);
  const [selectedMessages, setSelectedMessages] = useState([]);
  const [isSelectMode, setIsSelectMode] = useState(false);
  const [showPinnedOnly, setShowPinnedOnly] = useState(false);
  const [notificationsEnabled, setNotificationsEnabled] = useState(() => localStorage.getItem('notificationsEnabled') !== 'false');
  const [soundEnabled, setSoundEnabled] = useState(() => localStorage.getItem('soundEnabled') !== 'false');
  const [uploadingFile, setUploadingFile] = useState(false);

  const [showStickerPicker, setShowStickerPicker] = useState(false);
  const [showQuickReply, setShowQuickReply] = useState(false);
  const [showForwarder, setShowForwarder] = useState(false);
  const [forwardMessage, setForwardMessage] = useState(null);
  const [showAutoMessages, setShowAutoMessages] = useState(false);
  const [showSettingsMenu, setShowSettingsMenu] = useState(false);
  const [showDmModal, setShowDmModal] = useState(false);
  const [dmTarget, setDmTarget] = useState("");
  const [showPollCreate, setShowPollCreate] = useState(false);
  const [pollForm, setPollForm] = useState({ question: "", options: ["", ""], expiresIn: 24 });
  const [activePolls, setActivePolls] = useState([]);
  const [showPolls, setShowPolls] = useState(false);

  const chatEndRef = useRef(null);
  const typingTimeoutRef = useRef(null);
  const currentRoomRef = useRef(currentRoom);
  const roomCache = useRef({});

  const applyDarkMode = useCallback((dark) => {
    const cls = dark ? 'dark-mode' : 'light-mode';
    const remove = dark ? 'light-mode' : 'dark-mode';
    document.body.classList.remove(remove);
    document.body.classList.add(cls);
    document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light');
    localStorage.setItem('darkMode', String(dark));
  }, []);

  useEffect(() => { applyDarkMode(darkMode); }, [darkMode, applyDarkMode]);

  useEffect(() => { currentRoomRef.current = currentRoom; }, [currentRoom]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chat]);

  useEffect(() => {
    const token = localStorage.getItem('accessToken');
    fetch("/api/messages/rooms/all")
      .then(r => r.json())
      .then(data => {
        if (Array.isArray(data)) {
          const channels = data.filter(r => !r.startsWith("DM: "));
          setRoomsList(prev => Array.from(new Set([...prev, ...channels])));
        }
      }).catch(() => {});

    if (token && username) {
      fetch("/api/dm/list", {
        headers: { Authorization: `Bearer ${token}` }
      })
        .then(r => r.json())
        .then(data => {
          if (data.success && Array.isArray(data.rooms)) {
            setDmRooms(data.rooms);
          }
        }).catch(() => {});
    }
  }, [username]);

  useEffect(() => {
    if (!chat.length || !username) return;
    chat.filter(msg => msg.username !== username && msg.username !== "System" && !msg.readBy?.some(r => r.username === username))
      .forEach(msg => socket.emit("mark_as_read", { messageId: msg._id, username, room: currentRoom }));
  }, [chat, username, currentRoom]);

  useEffect(() => {
    setIsSelectMode(false);
    setSelectedMessages([]);
  }, [currentRoom]);

  useEffect(() => {
    const handleReceiveMessage = (msg) => {
      const isCurrent = msg.room === currentRoomRef.current;
      const isFromSelf = msg.username === username;
      const existing = roomCache.current[msg.room] || [];

      const isDuplicate = existing.some(m =>
        m._id === msg._id ||
        (m._id?.startsWith("temp-") && m.text === msg.text && m.username === msg.username)
      );
      if (isDuplicate) return;

      roomCache.current[msg.room] = [...existing, msg];

      if (isCurrent) {
        setChat(prev => {
          const cleaned = prev.filter(m => !(m._id?.startsWith("temp-") && m.text === msg.text && m.username === msg.username));
          return [...cleaned, msg];
        });
      } else if (!isFromSelf && msg.username !== "System") {
        setUnreadCounts(prev => ({ ...prev, [msg.room]: (prev[msg.room] || 0) + 1 }));
      }

      if (!isFromSelf && msg.username !== "System") {
        if (soundEnabled) playSound('message_receive');
        if (notificationsEnabled && !document.hasFocus() && Notification.permission === 'granted') {
          try {
            new Notification(`💬 ${msg.username}`, {
              body: msg.text?.slice(0, 80) || '📎 File',
              tag: msg.room,
            });
          } catch (e) {}
        }
      }
    };

    const handleReactionUpdated = ({ messageId, reactions }) =>
      setChat(prev => prev.map(m => m._id === messageId ? { ...m, reactions } : m));

    const handleMessageDeleted = ({ id }) => {
      setChat(prev => prev.filter(m => m._id !== id));
      setSelectedMessages(prev => prev.filter(msgId => msgId !== id));
    };

    const handleMessageEdited = ({ messageId, newText, room, editedAt }) => {
      if (room === currentRoomRef.current)
        setChat(prev => prev.map(m => m._id === messageId ? { ...m, text: newText, editedAt } : m));
    };

    const handleMessageReadUpdate = ({ messageId, readBy }) =>
      setChat(prev => prev.map(m => m._id === messageId ? { ...m, readBy } : m));

    const handleMessagePinnedUpdated = ({ messageId, isPinned }) =>
      setChat(prev => prev.map(m => m._id === messageId ? { ...m, isPinned } : m));

    const handleOnlineUsers = (users) => { if (Array.isArray(users)) setOnlineUsers(users); };

    const handleOnlineUsersUpdate = (allUsers) => {
      if (Array.isArray(allUsers)) {
        setOnlineUsers(allUsers.filter(u => u.room === currentRoomRef.current).map(u => u.username));
      }
    };

    const handleShowTyping = ({ username: typingUser, room: typingRoom }) => {
      if (typingRoom !== currentRoomRef.current) return;
      setTypingUsers(prev => prev.includes(typingUser) ? prev : [...prev, typingUser]);
      setTimeout(() => setTypingUsers(prev => prev.filter(u => u !== typingUser)), 3000);
    };

    const handleHideTyping = ({ room: typingRoom }) => {
      if (typingRoom === currentRoomRef.current) setTypingUsers([]);
    };

    socket.on("receive_message", handleReceiveMessage);
    socket.on("reaction_updated", handleReactionUpdated);
    socket.on("message_deleted", handleMessageDeleted);
    socket.on("message_edited", handleMessageEdited);
    socket.on("message_read_update", handleMessageReadUpdate);
    socket.on("message_pinned_updated", handleMessagePinnedUpdated);
    socket.on("online_users", handleOnlineUsers);
    socket.on("online_users_update", handleOnlineUsersUpdate);
    socket.on("display_typing", handleShowTyping);
    socket.on("hide_typing", handleHideTyping);

    socket.connect();
    socket.emit("join_room", { username, room: currentRoom });
    socket.emit("join_dm", { username });

    setIsLoading(true);
    if (roomCache.current[currentRoom]) {
      setChat(roomCache.current[currentRoom]);
      setIsLoading(false);
    }

    fetch(`/api/messages/${encodeURIComponent(currentRoom)}`)
      .then(r => r.json())
      .then(data => {
        if (Array.isArray(data)) { roomCache.current[currentRoom] = data; setChat(data); }
        setIsLoading(false);
      }).catch(() => setIsLoading(false));

    return () => {
      socket.off("receive_message", handleReceiveMessage);
      socket.off("reaction_updated", handleReactionUpdated);
      socket.off("message_deleted", handleMessageDeleted);
      socket.off("message_edited", handleMessageEdited);
      socket.off("message_read_update", handleMessageReadUpdate);
      socket.off("message_pinned_updated", handleMessagePinnedUpdated);
      socket.off("online_users", handleOnlineUsers);
      socket.off("online_users_update", handleOnlineUsersUpdate);
      socket.off("display_typing", handleShowTyping);
      socket.off("hide_typing", handleHideTyping);
      socket.disconnect();
    };
  }, [username, currentRoom, notificationsEnabled, soundEnabled]);

  useEffect(() => {
    if (!showPolls) return;
    const token = localStorage.getItem('accessToken');
    fetch(`/api/polls/room/${encodeURIComponent(currentRoom)}`, {
      headers: { Authorization: `Bearer ${token}` }
    }).then(r => r.json())
      .then(data => setActivePolls(data?.polls || (Array.isArray(data) ? data : [])))
      .catch(() => {});
  }, [showPolls, currentRoom]);

  const switchRoom = useCallback((newRoom) => {
    if (newRoom === currentRoom) return;
    socket.emit("switch_room", { username, oldRoom: currentRoom, newRoom });
    setCurrentRoom(newRoom);
    setUnreadCounts(prev => ({ ...prev, [newRoom]: 0 }));
    setIsSelectMode(false);
    setSelectedMessages([]);
    if (roomCache.current[newRoom]) {
      setChat(roomCache.current[newRoom]);
    } else {
      setChat([]);
      fetch(`/api/messages/${encodeURIComponent(newRoom)}`)
        .then(r => r.json())
        .then(data => { if (Array.isArray(data)) { roomCache.current[newRoom] = data; setChat(data); } })
        .catch(() => {});
    }
  }, [currentRoom, username]);

  const sendMessage = (e) => {
    e.preventDefault();
    if (!message || !message.trim()) return;
    const textToSend = message.trim();

    const tempMsg = {
      _id: `temp-${Date.now()}-${Math.random()}`,
      username,
      text: textToSend,
      room: currentRoom,
      reactions: [],
      readBy: [],
      deliveredTo: [],
      attachments: [],
      createdAt: new Date().toISOString(),
      replyTo: replyingTo ? { username: replyingTo.username, text: replyingTo.text } : null,
    };
    setChat(prev => [...prev, tempMsg]);

    socket.emit("send_message", {
      username,
      room: currentRoom,
      text: textToSend,
      replyTo: replyingTo ? { username: replyingTo.username, text: replyingTo.text } : null,
    });

    if (soundEnabled) playSound('message_sent');
    setMessage("");
    setEditingMessage(null);
    setReplyingTo(null);
  };

  const editMessage = (e) => {
    e.preventDefault();
    if (!message || !message.trim() || !editingMessage) return;
    socket.emit("edit_message", { messageId: editingMessage._id, newText: message.trim(), room: currentRoom });
    setEditingMessage(null);
    setMessage("");
  };

  const addReaction = (messageId, emoji) => {
    if (!messageId || String(messageId).startsWith("temp-")) return;
    socket.emit("add_reaction", { messageId, emoji, username, room: currentRoom });
  };

  const deleteMessage = (id) => {
    if (!id || String(id).startsWith("temp-")) return;
    if (window.confirm("Delete this message?"))
      socket.emit("delete_message", { id, room: currentRoom });
  };

  const handlePinMessage = (messageId) => {
    if (!messageId || String(messageId).startsWith("temp-")) return;
    socket.emit("pin_message", { messageId, room: currentRoom });
  };

  const deleteSelectedMessages = () => {
    if (!selectedMessages.length || !window.confirm(`Delete ${selectedMessages.length} message(s)?`)) return;
    selectedMessages.forEach(id => { if (!String(id).startsWith("temp-")) socket.emit("delete_message", { id, room: currentRoom }); });
    setSelectedMessages([]);
    setIsSelectMode(false);
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) { alert('Maximum file size is 10MB.'); e.target.value = null; return; }

    setUploadingFile(true);
    const formData = new FormData();
    formData.append('file', file);

    try {
      const res = await fetch('/api/upload/file', { method: 'POST', body: formData });
      const data = await res.json();
      if (data.success) {
        const fileInfo = data.file;
        const displayText = `📎 ${fileInfo.fileName}`;
        const tempMsg = {
          _id: `temp-${Date.now()}-${Math.random()}`,
          username, text: displayText, room: currentRoom,
          attachments: [fileInfo], reactions: [], readBy: [], deliveredTo: [],
          createdAt: new Date().toISOString(),
        };
        setChat(prev => [...prev, tempMsg]);
        socket.emit("send_message", { username, room: currentRoom, text: displayText, attachments: [fileInfo] });
      } else { alert('Upload failed.'); }
    } catch (err) { alert('Upload failed.'); }
    finally { setUploadingFile(false); e.target.value = null; }
  };

  const handleStickerSelect = (sticker) => {
    const text = `[sticker:${sticker._id}:${sticker.emoji || '😊'}:${sticker.name}]`;
    const tempMsg = {
      _id: `temp-${Date.now()}-${Math.random()}`,
      username, text, room: currentRoom,
      reactions: [], readBy: [], deliveredTo: [], attachments: [],
      createdAt: new Date().toISOString(),
    };
    setChat(prev => [...prev, tempMsg]);
    socket.emit("send_message", { username, room: currentRoom, text });
    setShowStickerPicker(false);
    if (soundEnabled) playSound('message_sent');
  };

  const handleQuickReplySelect = (reply) => {
    setMessage(reply.message);
    setShowQuickReply(false);
  };

  const handleForwardMessage = (msg, targetDestinations) => {
    targetDestinations.forEach(dest => {
      const room = dest.startsWith('user-') ? `DM: ${[username, dest.replace('user-', '')].sort().join(' & ')}` : dest;
      socket.emit("send_message", { username, room, text: `↪ Forwarded: ${msg.text}` });
      if (room.startsWith('DM: ')) {
        setDmRooms(prev => Array.from(new Set([...prev, room])));
      }
    });
    if (soundEnabled) playSound('notification');
    alert(`✅ Message forwarded to ${targetDestinations.length} chat(s)!`);
  };

  const startDM = async (targetUser) => {
    const target = (typeof targetUser === 'string' && targetUser) || (typeof dmTarget === 'string' ? dmTarget.trim() : '');
    if (!target) { alert('Enter a valid username.'); return; }

    const isSelf = target === username;
    const dmRoomName = isSelf ? `DM: ${username} (Saved Messages)` : `DM: ${[username, target].sort().join(' & ')}`;

    const token = localStorage.getItem('accessToken');
    try {
      await fetch('/api/dm/start', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ targetUser: target })
      });
    } catch (e) {}

    setDmRooms(prev => Array.from(new Set([...prev, dmRoomName])));
    switchRoom(dmRoomName);
    setShowDmModal(false);
    setDmTarget('');
  };

  const handleTyping = (e) => {
    setMessage(e.target.value);
    socket.emit("typing", { username, room: currentRoom });
    clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(() => socket.emit("stop_typing", { room: currentRoom }), 1500);
  };

  const handleCreateChannel = () => {
    const name = window.prompt("New channel name:");
    if (name?.trim()) { setRoomsList(prev => prev.includes(name.trim()) ? prev : [...prev, name.trim()]); switchRoom(name.trim()); }
  };

  const handleCreatePoll = async () => {
    if (!pollForm.question.trim()) return alert('Enter a poll question.');
    const opts = pollForm.options.filter(o => o.trim());
    if (opts.length < 2) return alert('Need at least 2 options.');

    const token = localStorage.getItem('accessToken');
    try {
      const res = await fetch('/api/polls', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          question: pollForm.question.trim(),
          options: opts,
          room: currentRoom,
          expiresAt: new Date(Date.now() + pollForm.expiresIn * 3600000).toISOString(),
        }),
      });
      const data = await res.json();
      if (data.success || data.poll || data._id) {
        socket.emit("send_message", { username, room: currentRoom, text: `📊 Poll: "${pollForm.question}" — click 🗳️ to vote!` });
        setShowPollCreate(false);
        setPollForm({ question: "", options: ["", ""], expiresIn: 24 });
        if (soundEnabled) playSound('notification');
        alert('✅ Poll created!');
      } else {
        alert(data.error || 'Failed to create poll.');
      }
    } catch (err) { alert('Failed to create poll.'); }
  };

  const toggleSound = () => {
    const next = !soundEnabled;
    setSoundEnabled(next);
    localStorage.setItem('soundEnabled', String(next));
    if (next) playSound('notification');
  };

  const toggleNotifications = async () => {
    const next = !notificationsEnabled;
    setNotificationsEnabled(next);
    localStorage.setItem('notificationsEnabled', String(next));
    if (next && Notification.permission !== 'granted') {
      await Notification.requestPermission();
    }
  };

  const filteredChat = chat.filter(m => {
    if (showPinnedOnly && !m.isPinned) return false;
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return m.text?.toLowerCase().includes(q) || m.username?.toLowerCase().includes(q);
  });

  const groupMessagesByDate = (messages) => {
    const groups = {};
    messages.forEach(msg => {
      const date = new Date(msg.createdAt).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
      if (!groups[date]) groups[date] = [];
      groups[date].push(msg);
    });
    return groups;
  };

  const groupedMessages = groupMessagesByDate(filteredChat);
  const pinnedCount = chat.filter(m => m.isPinned).length;
  const isDM = currentRoom.startsWith('DM: ');
  const dmPartner = isDM ? currentRoom.replace('DM: ', '').split(' & ').find(u => u !== username) : null;

  const renderMessageText = (msg) => {
    const match = msg.text?.match(/^\[sticker:([^:]+):([^:]+):([^\]]+)\]$/);
    if (match) {
      const [, , emoji, name] = match;
      return (
        <div className="sticker-message" title={name}>
          <span style={{ fontSize: '2.8rem', lineHeight: 1 }}>{emoji}</span>
          <span className="sticker-msg-name">{name}</span>
        </div>
      );
    }
    if (msg.text?.startsWith('↪ Forwarded:')) {
      return <div className="message-text forwarded-message"><span className="forward-tag">↪ Forwarded</span>{msg.text.replace('↪ Forwarded:', '')}</div>;
    }
    if (msg.text?.startsWith('📊 Poll:') || msg.text?.includes('Poll:')) {
      return (
        <div className="message-text poll-message-preview" style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', background: 'rgba(99,102,241,0.1)', padding: '0.75rem', borderRadius: 8, border: '1px solid rgba(99,102,241,0.3)' }}>
          <span style={{ fontWeight: 600 }}>{msg.text}</span>
          <button
            onClick={() => setShowPolls(true)}
            style={{
              background: '#6366f1',
              color: 'white',
              border: 'none',
              borderRadius: 6,
              padding: '0.4rem 0.8rem',
              cursor: 'pointer',
              fontWeight: 600,
              fontSize: '0.85rem',
              alignSelf: 'flex-start'
            }}
          >
            🗳️ Vote / View Results
          </button>
        </div>
      );
    }
    return <div className="message-text">{msg.text}</div>;
  };

  const getMessageStatus = (msg) => {
    if (msg.username !== username) return null;
    return msg.readBy?.some(r => r.username !== username) ? '✓✓' : '✓';
  };

  const openSettingsItem = (fn) => {
    setShowSettingsMenu(false);
    setTimeout(() => fn?.(), 50);
  };

  return (
    <div className={`chat-app ${darkMode ? 'dark' : 'light'}`}>
      {showSettingsMenu && <div style={{ position: 'fixed', inset: 0, zIndex: 999 }} onClick={() => setShowSettingsMenu(false)} />}

      <div className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="sidebar-header">
          <h2>NexusChat</h2>
          <span className="status-dot online"></span>
        </div>

        <div className="user-profile" onClick={() => setShowStatusModal(true)} style={{ cursor: 'pointer' }}>
          <div className="user-avatar" style={{ background: getAvatarColor(username), overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            {user?.avatar ? (
              <img src={user.avatar} alt="Avatar" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            ) : (
              username?.charAt(0)?.toUpperCase() || 'U'
            )}
          </div>
          <div className="user-info">
            <div className="user-name">{username}</div>
            <div className="user-status">{customStatusMsg}</div>
          </div>
        </div>

        <div className="sidebar-actions">
          <button className="sidebar-action-btn" onClick={() => setShowDmModal(true)}>💬 New DM</button>
          <button className="sidebar-action-btn" onClick={() => startDM(username)}>📌 Note to Self</button>
          <button className="sidebar-action-btn" onClick={onShowGroups}>👥 Groups</button>
          {user?.role === 'admin' && (
            <button className="sidebar-action-btn admin-btn" onClick={onShowAdmin}>🛡️ Admin Panel</button>
          )}
        </div>

        <div className="sidebar-nav">
          <div className="nav-section">
            <div className="nav-section-title">
              Channels
              <button className="add-channel-btn" onClick={handleCreateChannel}>+</button>
            </div>
            {roomsList.map(r => (
              <div key={r} className={`nav-item ${r === currentRoom ? 'active' : ''}`} onClick={() => switchRoom(r)}>
                <span className="name">{r}</span>
                {unreadCounts[r] > 0 && <span className="badge">{unreadCounts[r]}</span>}
              </div>
            ))}
          </div>

          <div className="nav-section">
            <div className="nav-section-title">
              Direct Messages
              <button className="add-channel-btn" onClick={() => setShowDmModal(true)}>+</button>
            </div>
            {dmRooms.map(r => {
              const isSelfRoom = r.includes('(Saved Messages)');
              const partner = isSelfRoom ? '📌 Note to Self' : (r.replace('DM: ', '').split(' & ').find(u => u !== username) || r);
              return (
                <div key={r} className={`nav-item ${r === currentRoom ? 'active' : ''}`} onClick={() => switchRoom(r)}>
                  <span className="status-dot online" style={{ marginRight: 6, flexShrink: 0 }}></span>
                  <span className="name">{partner}</span>
                  {unreadCounts[r] > 0 && <span className="badge">{unreadCounts[r]}</span>}
                </div>
              );
            })}
            {!dmRooms.length && (
              <div className="nav-item" style={{ opacity: 0.5, cursor: 'pointer' }} onClick={() => setShowDmModal(true)}>
                + Start a conversation
              </div>
            )}
          </div>

          <div className="nav-section">
            <div className="nav-section-title">Online — {onlineUsers.length}</div>
            <div className="user-list">
              {onlineUsers.map(u => (
                <div key={u} className="user-list-item" style={{ cursor: u !== username ? 'pointer' : 'default' }}
                  title={u !== username ? `💬 DM ${u}` : 'You'}
                  onClick={() => { if (u !== username) startDM(u); }}>
                  <span className="status-dot online"></span>
                  <span className={`username ${u === username ? 'you' : ''}`}>
                    {u}{u === username && <span className="you-tag"> (You)</span>}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="main-chat">
        <div className="chat-header">
          <div className="chat-header-left">
            <button className="menu-btn" onClick={() => setSidebarOpen(s => !s)}>☰</button>
            <div className="channel-info">
              <span className="channel-name">{isDM ? `💬 ${dmPartner}` : currentRoom}</span>
              <span className="member-count">{onlineUsers.length} online</span>
            </div>
          </div>
          <div className="chat-header-right">
            <input type="text" className="search-box" placeholder="Search…" value={searchQuery} onChange={e => setSearchQuery(e.target.value)} />
            <button className={`pinned-toggle ${showPinnedOnly ? 'active' : ''}`} onClick={() => setShowPinnedOnly(s => !s)} title="Pinned">
              📌{pinnedCount > 0 && ` ${pinnedCount}`}
            </button>
            {isSelectMode && <button className="icon-btn" onClick={() => { setIsSelectMode(false); setSelectedMessages([]); }}>✕</button>}
            {isSelectMode && selectedMessages.length > 0 && (
              <button className="action-btn delete-selected" onClick={deleteSelectedMessages}>🗑️ {selectedMessages.length}</button>
            )}
            {!isSelectMode && <button className="icon-btn" onClick={() => setIsSelectMode(true)} title="Select">☑️</button>}
            <button className={`notification-btn ${notificationsEnabled ? 'active' : ''}`} onClick={toggleNotifications} title="Notifications">
              {notificationsEnabled ? '🔔' : '🔕'}
            </button>
            <button className={`notification-btn ${soundEnabled ? 'active' : ''}`} onClick={toggleSound} title="Sound">
              {soundEnabled ? '🔊' : '🔇'}
            </button>
            <button className="icon-btn theme-toggle-btn" onClick={() => { const next = !darkMode; setDarkMode(next); applyDarkMode(next); }} title={darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'} style={{ transition: 'none' }}>
              {darkMode ? '🌙' : '☀️'}
            </button>
            <div className="settings-dropdown-wrapper">
              <button className="icon-btn" onClick={(e) => { e.stopPropagation(); setShowSettingsMenu(s => !s); }} title="Settings">⚙️</button>
              {showSettingsMenu && (
                <div className="settings-dropdown" onClick={e => e.stopPropagation()}>
                  <button onClick={() => openSettingsItem(onShowProfile)}>👤 Edit Profile</button>
                  <button onClick={() => openSettingsItem(onShowNotifications)}>🔔 Notifications</button>
                  <button onClick={() => openSettingsItem(onShowPrivacy)}>🔒 Privacy & Safety</button>
                  <button onClick={() => openSettingsItem(() => setShowAutoMessages(true))}>🤖 Auto Messages</button>
                  {user?.role === 'admin' && (
                    <button onClick={() => openSettingsItem(onShowAdmin)}>🛡️ Admin Panel</button>
                  )}
                  <hr />
                  <button className="logout-item" onClick={onLogout}>🚪 Logout</button>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="messages">
          {isLoading ? (
            <div className="loading-container"><div className="loading-spinner"></div><p>Loading messages…</p></div>
          ) : filteredChat.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">{isDM ? '💬' : '📢'}</div>
              <h3>{isDM ? `Start chatting with ${dmPartner}` : 'No messages yet'}</h3>
              <p>Be the first to send a message!</p>
            </div>
          ) : (
            Object.entries(groupedMessages).map(([date, msgs]) => (
              <React.Fragment key={date}>
                <div className="date-divider"><span>{date}</span></div>
                {msgs.map(msg => {
                  if (msg.username === "System") return <div key={msg._id} className="system-message">{msg.text}</div>;
                  const isOwn = msg.username === username;
                  const isSelected = selectedMessages.includes(msg._id);
                  return (
                    <div
                      key={msg._id}
                      className={`message ${isOwn ? 'own' : ''} ${isSelected ? 'selected' : ''} ${msg.isPinned ? 'pinned-message' : ''} ${isSelectMode ? 'select-mode-active' : ''}`}
                      onClick={() => { if (isSelectMode) setSelectedMessages(prev => prev.includes(msg._id) ? prev.filter(id => id !== msg._id) : [...prev, msg._id]); }}
                      onDoubleClick={() => { if (!isSelectMode && isOwn) { setEditingMessage(msg); setMessage(msg.text); } }}
                      style={{ cursor: isSelectMode ? 'pointer' : 'default', userSelect: isSelectMode ? 'none' : 'auto' }}
                    >
                      {isSelectMode && (
                        <div className="message-checkbox" onClick={e => { e.stopPropagation(); setSelectedMessages(prev => prev.includes(msg._id) ? prev.filter(id => id !== msg._id) : [...prev, msg._id]); }}>
                          <input type="checkbox" checked={isSelected} onChange={() => {}} readOnly />
                        </div>
                      )}
                      <div className="message-avatar" style={{ background: isOwn ? '#818cf8' : getAvatarColor(msg.username), overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        {(isOwn && user?.avatar) ? (
                          <img src={user.avatar} alt="Avatar" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        ) : (
                          msg.username?.charAt(0)?.toUpperCase()
                        )}
                      </div>
                      <div className="message-content">
                        <div className="message-header">
                          <span
                            className={`message-author ${isOwn ? 'own' : ''}`}
                            style={{ cursor: isOwn ? 'default' : 'pointer' }}
                            onClick={e => { e.stopPropagation(); if (!isOwn) startDM(msg.username); }}
                            title={isOwn ? '' : `💬 DM ${msg.username}`}
                          >
                            {msg.username}
                          </span>
                          <span className="message-time">{getTimeString(msg.createdAt)}</span>
                          {msg.isPinned && <span className="pinned-badge">📌</span>}
                          {msg.editedAt && <span className="edited-tag">(edited)</span>}
                          {isOwn && <span className={`message-status ${getMessageStatus(msg) === '✓✓' ? 'read' : 'sent'}`}>{getMessageStatus(msg)}</span>}
                        </div>
                        {msg.replyTo && (
                          <div className="reply-context">
                            <span className="reply-context-author">{msg.replyTo.username}</span>
                            <span className="reply-context-text">{msg.replyTo.text?.slice(0, 60)}</span>
                          </div>
                        )}
                        {renderMessageText(msg)}
                        {msg.attachments?.length > 0 && (
                          <div className="message-attachments">
                            {msg.attachments.map((att, i) => {
                              const isImage = att.fileType?.startsWith('image/');
                              return (
                                <div key={i} className="attachment-item">
                                  {isImage ? (
                                    <img src={att.url} alt={att.fileName} className="attachment-image"
                                      onClick={() => setPreviewImage(att.url)} />
                                  ) : (
                                    <div className="attachment-link" onClick={() => window.open(`/api/upload/download/${att.url?.split('/').pop() || att.fileId}`, '_blank')}>
                                      <span className="attachment-icon">📄</span>
                                      <span className="attachment-name">{att.fileName}</span>
                                      <span className="attachment-size">{(att.fileSize / 1024 / 1024).toFixed(2)} MB</span>
                                    </div>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        )}
                        <div className="message-actions">
                          {['👍','❤️','😂','🔥','🎉'].map(emoji => (
                            <button key={emoji} onClick={e => { e.stopPropagation(); addReaction(msg._id, emoji); }}>{emoji}</button>
                          ))}
                          <button onClick={e => { e.stopPropagation(); setReplyingTo(msg); }} title="Reply">↩️</button>
                          <button onClick={e => { e.stopPropagation(); setForwardMessage(msg); setShowForwarder(true); }} title="Forward / Share">↪️</button>
                          <button onClick={e => { e.stopPropagation(); navigator.clipboard.writeText(msg.text); alert('📋 Copied to clipboard!'); }} title="Copy Text">📋</button>
                          <button onClick={e => { e.stopPropagation(); handlePinMessage(msg._id); }} title="Pin">📌</button>
                          {isOwn && <>
                            <button onClick={e => { e.stopPropagation(); setEditingMessage(msg); setMessage(msg.text); }} title="Edit">✏️</button>
                            <button className="danger" onClick={e => { e.stopPropagation(); deleteMessage(msg._id); }} title="Delete">🗑️</button>
                          </>}
                        </div>
                        {msg.reactions?.length > 0 && (
                          <div className="message-reactions">
                            {Object.entries(msg.reactions.reduce((acc, r) => { acc[r.emoji] = (acc[r.emoji] || 0) + 1; return acc; }, {})).map(([emoji, count]) => (
                              <span key={emoji}
                                className={`reaction-emoji ${msg.reactions.some(r => r.username === username && r.emoji === emoji) ? 'reacted' : ''}`}
                                onClick={() => addReaction(msg._id, emoji)}>
                                {emoji} <span className="count">{count}</span>
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </React.Fragment>
            ))
          )}
          {typingUsers.length > 0 && (
            <div className="typing-indicator">
              <div className="typing-dots"><span className="typing-dot"></span><span className="typing-dot"></span><span className="typing-dot"></span></div>
              <span>{typingUsers.join(', ')} {typingUsers.length === 1 ? 'is' : 'are'} typing…</span>
            </div>
          )}
          <div ref={chatEndRef} />
        </div>

        <div className="chat-input">
          {replyingTo && (
            <div className="reply-preview">
              <span className="reply-author">↩ Replying to {replyingTo.username}</span>
              <span className="reply-text">{replyingTo.text?.slice(0, 60)}</span>
              <button className="reply-close" onClick={() => setReplyingTo(null)}>✕</button>
            </div>
          )}
          {editingMessage && (
            <div className="reply-preview editing-preview">
              <span className="reply-author">✏️ Editing</span>
              <span className="reply-text">{editingMessage.text?.slice(0, 60)}</span>
              <button className="reply-close" onClick={() => { setEditingMessage(null); setMessage(''); }}>✕</button>
            </div>
          )}
          <div className="input-toolbar">
            <button className="toolbar-btn" onClick={() => setShowStickerPicker(s => !s)} title="Stickers">😊</button>
            <button className="toolbar-btn" onClick={() => setShowQuickReply(s => !s)} title="Quick Replies">⚡</button>
            <button className="toolbar-btn" onClick={() => setShowPollCreate(true)} title="Create Poll">📊</button>
            <button className="toolbar-btn" onClick={() => setShowPolls(true)} title="View Polls">🗳️</button>
          </div>
          <form className="input-wrapper" onSubmit={editingMessage ? editMessage : sendMessage}>
            <input type="file" id="file-upload" style={{ display: 'none' }} onChange={handleFileUpload} accept=".pdf,.doc,.docx,.xls,.xlsx,.zip,.txt,image/*" />
            <button type="button" className="input-btn" onClick={() => document.getElementById('file-upload').click()} title="Attach file" disabled={uploadingFile}>
              {uploadingFile ? '⏳' : '📎'}
            </button>
            <input
              type="text"
              placeholder={editingMessage ? "Edit message…" : isDM ? `Message ${dmPartner}…` : `Message in ${currentRoom}…`}
              value={message}
              onChange={handleTyping}
              autoComplete="off"
            />
            <button type="submit" className="send-btn" disabled={!message || !message.trim()}>
              {editingMessage ? '✓' : '➤'}
            </button>
          </form>
        </div>
      </div>

      {previewImage && (
        <div className="image-preview-overlay" onClick={() => setPreviewImage(null)}>
          <div className="image-preview-content" onClick={e => e.stopPropagation()}>
            <img src={previewImage} alt="Preview" />
            <button className="image-preview-close" onClick={() => setPreviewImage(null)}>×</button>
          </div>
        </div>
      )}

      {showStatusModal && (
        <div className="modal-overlay" onClick={() => setShowStatusModal(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <h3>Set Status</h3>
            {["🟢 Online", "🟡 Away", "🔴 Do Not Disturb", "⚪ Invisible"].map(opt => (
              <div key={opt} className="status-option" onClick={() => setCustomStatusMsg(opt)}>{opt}</div>
            ))}
            <input type="text" className="status-input" placeholder="Custom status…" value={customStatusMsg} onChange={e => setCustomStatusMsg(e.target.value)} />
            <button className="modal-close-btn" onClick={() => setShowStatusModal(false)}>Save</button>
          </div>
        </div>
      )}

      {showDmModal && (
        <div className="modal-overlay" onClick={() => setShowDmModal(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <h3>💬 New Private Chat</h3>
            <p style={{ opacity: 0.6, fontSize: '0.9rem', marginBottom: '1rem' }}>Enter a username or click someone online below.</p>
            <input type="text" className="status-input" placeholder="Username…" value={dmTarget} onChange={e => setDmTarget(e.target.value)} onKeyDown={e => e.key === 'Enter' && startDM()} autoFocus />
            <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1rem' }}>
              <button className="modal-close-btn" onClick={() => startDM()}>Start Chat</button>
              <button className="modal-close-btn" style={{ background: 'transparent', border: '1px solid rgba(255,255,255,0.15)' }} onClick={() => setShowDmModal(false)}>Cancel</button>
            </div>
            {onlineUsers.filter(u => u !== username).length > 0 && (
              <div style={{ marginTop: '1.5rem' }}>
                <p style={{ opacity: 0.5, fontSize: '0.8rem', marginBottom: '0.75rem' }}>🟢 Online now</p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                  {onlineUsers.filter(u => u !== username).map(u => (
                    <button key={u} style={{ background: 'rgba(99,102,241,0.15)', border: '1px solid rgba(99,102,241,0.3)', borderRadius: '20px', padding: '0.3rem 0.9rem', cursor: 'pointer', color: 'inherit', fontSize: '0.875rem' }}
                      onClick={() => startDM(u)}>
                      {u}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {showPollCreate && (
        <div className="modal-overlay" onClick={() => setShowPollCreate(false)}>
          <div className="modal-content poll-modal" onClick={e => e.stopPropagation()}>
            <h3>📊 Create Poll</h3>
            <input type="text" className="status-input" placeholder="Question…" value={pollForm.question}
              onChange={e => setPollForm(p => ({ ...p, question: e.target.value }))} style={{ marginBottom: '0.75rem' }} autoFocus />
            {pollForm.options.map((opt, i) => (
              <div key={i} style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.5rem', alignItems: 'center' }}>
                <input type="text" className="status-input" placeholder={`Option ${i + 1}`} value={opt} style={{ flex: 1 }}
                  onChange={e => { const o = [...pollForm.options]; o[i] = e.target.value; setPollForm(p => ({ ...p, options: o })); }} />
                {pollForm.options.length > 2 && (
                  <button style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: '#ef4444', fontSize: '1rem' }}
                    onClick={() => setPollForm(p => ({ ...p, options: p.options.filter((_, idx) => idx !== i) }))}>✕</button>
                )}
              </div>
            ))}
            <button style={{ width: '100%', background: 'transparent', border: '1px dashed rgba(255,255,255,0.2)', borderRadius: 8, padding: '0.5rem', cursor: 'pointer', color: 'inherit', marginBottom: '0.75rem' }}
              onClick={() => setPollForm(p => ({ ...p, options: [...p.options, ''] }))}>+ Add Option</button>
            <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', marginBottom: '1rem' }}>
              <label style={{ opacity: 0.7, fontSize: '0.9rem' }}>Expires:</label>
              <select className="status-input" style={{ flex: 1 }} value={pollForm.expiresIn} onChange={e => setPollForm(p => ({ ...p, expiresIn: Number(e.target.value) }))}>
                <option value={1}>1 hour</option>
                <option value={6}>6 hours</option>
                <option value={24}>24 hours</option>
                <option value={72}>3 days</option>
                <option value={168}>7 days</option>
              </select>
            </div>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button className="modal-close-btn" onClick={handleCreatePoll}>📊 Create Poll</button>
              <button className="modal-close-btn" style={{ background: 'transparent', border: '1px solid rgba(255,255,255,0.15)' }} onClick={() => setShowPollCreate(false)}>Cancel</button>
            </div>
          </div>
        </div>
      )}

      {showPolls && (
        <div className="modal-overlay" onClick={() => setShowPolls(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()} style={{ maxHeight: '85vh', overflowY: 'auto', width: '100%', maxWidth: '540px', padding: '1.5rem' }}>
            <h3 style={{ marginBottom: '1rem', borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '0.5rem' }}>🗳️ Room Polls ({currentRoom})</h3>
            {activePolls.length === 0 ? (
              <p style={{ opacity: 0.5, textAlign: 'center', padding: '2rem 0' }}>No active polls in this room. Create one with 📊!</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {activePolls.map(poll => (
                  <Poll
                    key={poll._id}
                    poll={poll}
                    onVote={() => {
                      const token = localStorage.getItem('accessToken');
                      fetch(`/api/polls/room/${encodeURIComponent(currentRoom)}`, {
                        headers: { Authorization: `Bearer ${token}` }
                      }).then(r => r.json())
                        .then(data => setActivePolls(data?.polls || (Array.isArray(data) ? data : [])))
                        .catch(() => {});
                    }}
                  />
                ))}
              </div>
            )}
            <button className="modal-close-btn" onClick={() => setShowPolls(false)} style={{ marginTop: '1rem' }}>Close</button>
          </div>
        </div>
      )}

      {showStickerPicker && <StickerPicker onSelect={handleStickerSelect} onClose={() => setShowStickerPicker(false)} />}
      {showQuickReply && <QuickReplyManager onSelect={handleQuickReplySelect} onClose={() => setShowQuickReply(false)} />}
      {showForwarder && forwardMessage && (
        <MessageForwarder
          message={forwardMessage}
          roomsList={roomsList}
          users={onlineUsers}
          onForward={handleForwardMessage}
          onClose={() => { setShowForwarder(false); setForwardMessage(null); }}
        />
      )}
      {showAutoMessages && <AutoMessageManager onClose={() => setShowAutoMessages(false)} />}
    </div>
  );
}

export default memo(ChatRoom);
