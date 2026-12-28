import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  Menu, Search, X, Send, Paperclip, Smile, Mic, MoreVertical, Phone, Video,
  Check, CheckCheck, Pin, Trash2, Reply, Edit3, Heart, MessageCircle, Repeat2,
  Globe, Users, User, Settings, Moon, Sun, Image as ImageIcon, Film, Plus,
  ArrowLeft, Info, Bell, BellOff, Bookmark, BarChart2, Play, Pause, Upload,
  Lock, ChevronRight, PhoneCall, Copy
} from 'lucide-react';

// ==========================================
// SAFE LOCALSTORAGE HELPERS
// ==========================================
const STORAGE_KEY = 'tg_clone_v1_state';

function safeLoadState(fallback) {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return fallback;
    return {
      ...fallback,
      ...parsed,
      darkMode: typeof parsed.darkMode === 'boolean' ? parsed.darkMode : fallback.darkMode,
      profile: parsed.profile && typeof parsed.profile === 'object' ? { ...fallback.profile, ...parsed.profile } : fallback.profile,
      chats: Array.isArray(parsed.chats) && parsed.chats.length > 0
        ? parsed.chats.filter((chat) => chat && typeof chat.id === 'string' && typeof chat.name === 'string')
            .map((chat) => ({ ...chat, messages: Array.isArray(chat.messages) ? chat.messages : [] }))
        : fallback.chats,
      posts: Array.isArray(parsed.posts)
        ? parsed.posts.filter((post) => post && typeof post.id === 'string')
            .map((post) => ({ ...post, comments: Array.isArray(post.comments) ? post.comments : [] }))
        : fallback.posts,
      calls: Array.isArray(parsed.calls) ? parsed.calls : fallback.calls,
      drafts: parsed.drafts && typeof parsed.drafts === 'object' && !Array.isArray(parsed.drafts) ? parsed.drafts : fallback.drafts,
    };
  } catch {
    return fallback;
  }
}

function safeSaveState(state) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}

// ==========================================
// PRESETS & INITIAL DATA (ZERO BOTS)
// ==========================================
const BANNER_PRESETS = [
  'linear-gradient(135deg, #0ea5e9 0%, #6366f1 50%, #8b5cf6 100%)',
  'linear-gradient(135deg, #10b981 0%, #0d9488 50%, #0369a1 100%)',
  'linear-gradient(135deg, #f43f5e 0%, #ec4899 50%, #8b5cf6 100%)',
  'linear-gradient(135deg, #f59e0b 0%, #ea580c 50%, #dc2626 100%)',
  'linear-gradient(135deg, #1e293b 0%, #334155 50%, #0f172a 100%)',
];

const AVATAR_PRESETS = [
  'https://api.dicebear.com/9.x/avataaars/svg?seed=Alex',
  'https://api.dicebear.com/9.x/avataaars/svg?seed=Maya',
  'https://api.dicebear.com/9.x/avataaars/svg?seed=Liam',
  'https://api.dicebear.com/9.x/avataaars/svg?seed=Sofia',
  'https://api.dicebear.com/9.x/avataaars/svg?seed=Noah',
];

const INITIAL_PROFILE = {
  displayName: 'Alex Rivera',
  username: 'alexrivera',
  bio: 'Building cool web apps. Coffee enthusiast. Photography on weekends.',
  avatar: AVATAR_PRESETS[0],
  banner: BANNER_PRESETS[0],
  bannerType: 'gradient', // 'gradient' | 'image'
  privacy: 'public', // 'public' | 'friends'
  friendsCount: 142,
};

const INITIAL_CHATS = [
  {
    id: 'chat-saved',
    name: 'Saved Messages',
    type: 'saved',
    avatar: '',
    online: true,
    lastSeen: 'always',
    unread: 0,
    muted: false,
    pinned: true,
    bio: 'Your personal cloud storage for notes, links, and media.',
    username: 'saved',
    messages: [
      {
        id: 'm-s1',
        sender: 'me',
        text: 'Welcome to Saved Messages! Drop links, drafts, or ideas here.',
        time: '09:00',
        status: 'read',
        reactions: { '👍': 1 },
      },
    ],
  },
  {
    id: 'chat-maya',
    name: 'Maya Santos',
    type: 'friend',
    avatar: AVATAR_PRESETS[1],
    online: true,
    lastSeen: 'online',
    unread: 2,
    muted: false,
    pinned: true,
    bio: 'UI/UX Designer in Manila. Let’s build something great.',
    username: 'mayasantos',
    messages: [
      {
        id: 'm-m1',
        sender: 'other',
        senderName: 'Maya Santos',
        text: 'Hey! Did you push the latest Telegram clone build to GitHub yet?',
        time: '10:12',
        status: 'read',
        reactions: {},
      },
      {
        id: 'm-m2',
        sender: 'me',
        text: 'Almost! I just finished adding the Profile banner/photo system and the Social Feed.',
        time: '10:14',
        status: 'read',
        reactions: { '🔥': 1 },
      },
      {
        id: 'm-m3',
        sender: 'other',
        senderName: 'Maya Santos',
        text: 'Nice! Send me a voice note or post a preview in the Feed.',
        time: '10:15',
        status: 'delivered',
        reactions: {},
      },
      {
        id: 'm-m4',
        sender: 'other',
        senderName: 'Maya Santos',
        type: 'voice',
        duration: '0:18',
        text: '',
        time: '10:16',
        status: 'delivered',
        reactions: {},
      },
    ],
  },
  {
    id: 'chat-group-dev',
    name: 'Web Builders Club',
    type: 'group',
    avatar: '',
    online: true,
    lastSeen: '4 members online',
    membersCount: 18,
    unread: 0,
    muted: false,
    pinned: false,
    bio: 'A group for frontend and full-stack developers sharing builds.',
    username: 'webbuilders',
    messages: [
      {
        id: 'm-g1',
        sender: 'other',
        senderName: 'Liam Cruz',
        text: 'Anyone tried deploying Vite + React directly from GitHub Pages?',
        time: '08:40',
        status: 'read',
        reactions: { '💯': 2 },
      },
      {
        id: 'm-g2',
        sender: 'other',
        senderName: 'Sofia Lim',
        type: 'poll',
        question: 'Which feature should we ship next?',
        options: [
          { id: 'o1', text: 'Real-time WebSocket sync', votes: 7 },
          { id: 'o2', text: 'Video calls (WebRTC)', votes: 5 },
          { id: 'o3', text: 'Custom chat wallpapers', votes: 3 },
        ],
        votedOptionId: null,
        time: '08:45',
        status: 'read',
        reactions: {},
      },
    ],
  },
  {
    id: 'chat-liam',
    name: 'Liam Cruz',
    type: 'friend',
    avatar: AVATAR_PRESETS[2],
    online: false,
    lastSeen: 'last seen 25m ago',
    unread: 0,
    muted: true,
    pinned: false,
    bio: 'Weekend hiker & open-source contributor.',
    username: 'liamcruz',
    messages: [
      {
        id: 'm-l1',
        sender: 'other',
        senderName: 'Liam Cruz',
        text: 'Coffee tomorrow afternoon?',
        time: 'Yesterday',
        status: 'read',
        reactions: { '☕': 1 },
      },
    ],
  },
];

const INITIAL_POSTS = [
  {
    id: 'post-1',
    authorName: 'Maya Santos',
    authorUsername: 'mayasantos',
    authorAvatar: AVATAR_PRESETS[1],
    isMe: false,
    privacy: 'public',
    text: 'Golden hour walk before getting back to coding. Loving the clean dark theme on this app!',
    mediaType: 'image',
    mediaUrl: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1000&q=80',
    time: '2h ago',
    likes: 24,
    likedByMe: false,
    reposts: 5,
    repostedByMe: false,
    comments: [
      { id: 'c1', author: 'Liam Cruz', text: 'Incredible shot!', time: '1h ago' },
      { id: 'c2', author: 'Alex Rivera', text: 'Colors look amazing.', time: '45m ago' },
    ],
  },
  {
    id: 'post-2',
    authorName: 'Alex Rivera',
    authorUsername: 'alexrivera',
    authorAvatar: AVATAR_PRESETS[0],
    isMe: true,
    privacy: 'friends',
    text: 'Just finished upgrading the Profile & Social Feed system with zero bots and full localStorage persistence. Ready to push to GitHub!',
    mediaType: null,
    mediaUrl: '',
    time: '5h ago',
    likes: 12,
    likedByMe: true,
    reposts: 2,
    repostedByMe: false,
    comments: [
      { id: 'c3', author: 'Maya Santos', text: 'Can’t wait to try it!', time: '4h ago' },
    ],
  },
];

const INITIAL_CALLS = [
  { id: 'call-1', name: 'Maya Santos', type: 'video', direction: 'incoming', time: 'Today, 10:02 AM', avatar: AVATAR_PRESETS[1] },
  { id: 'call-2', name: 'Liam Cruz', type: 'voice', direction: 'outgoing', time: 'Yesterday, 6:40 PM', avatar: AVATAR_PRESETS[2] },
];

const EMOJI_REACTIONS = ['👍', '❤️', '🔥', '😂', '😮', '😢', '💯'];

const QUICK_EMOJIS = ['😀', '😂', '❤️', '🔥', '👍', '🎉', '😎', '☕', '🚀', '✨', '🙌', '💯'];

// ==========================================
// HELPER COMPONENTS
// ==========================================
function Avatar({ src, name, size = 'md', type = 'friend', online = false }) {
  const sizes = {
    sm: 'w-9 h-9 text-xs',
    md: 'w-11 h-11 text-sm',
    lg: 'w-14 h-14 text-lg',
    xl: 'w-24 h-24 text-2xl',
  };
  const initials = (name || '?')
    .split(' ')
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className={`relative flex-shrink-0 ${sizes[size]}`}>
      {type === 'saved' ? (
        <div className="w-full h-full rounded-full bg-gradient-to-br from-sky-500 to-blue-600 flex items-center justify-center text-white font-semibold">
          <Bookmark className={size === 'sm' ? 'w-4 h-4' : 'w-5 h-5'} />
        </div>
      ) : src ? (
        <img src={src} alt={name} className="w-full h-full rounded-full object-cover bg-slate-200 dark:bg-slate-700" />
      ) : (
        <div className="w-full h-full rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-semibold">
          {initials}
        </div>
      )}
      {online && type !== 'saved' && type !== 'group' && (
        <span className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-500 border-2 border-white dark:border-slate-900 rounded-full" />
      )}
    </div>
  );
}

function VoiceNoteBubble({ duration = '0:15', isMe }) {
  const [playing, setPlaying] = useState(false);
  const bars = [35, 65, 90, 50, 80, 40, 95, 70, 55, 85, 45, 75, 60, 40, 80, 50, 35, 65];
  useEffect(() => {
    if (!playing) return;
    const timer = setTimeout(() => setPlaying(false), 3500);
    return () => clearTimeout(timer);
  }, [playing]);

  return (
    <div className="flex items-center gap-3 min-w-[190px] py-1">
      <button
        onClick={() => setPlaying((p) => !p)}
        className={`w-9 h-9 rounded-full flex items-center justify-center transition ${
          isMe ? 'bg-white/25 hover:bg-white/35 text-white' : 'bg-sky-500 hover:bg-sky-600 text-white'
        }`}
      >
        {playing ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
      </button>
      <div className="flex-1 flex flex-col gap-1">
        <div className="flex items-center gap-0.5 h-6">
          {bars.map((h, i) => (
            <div
              key={i}
              style={{ height: `${h}%` }}
              className={`w-1 rounded-full transition-all duration-300 ${
                playing ? 'animate-pulse' : ''
              } ${isMe ? 'bg-white/80' : 'bg-sky-500/80'}`}
            />
          ))}
        </div>
        <span className={`text-[11px] ${isMe ? 'text-white/80' : 'text-slate-500 dark:text-slate-400'}`}>
          {playing ? 'Playing...' : duration}
        </span>
      </div>
    </div>
  );
}

// ==========================================
// MAIN APP
// ==========================================
export default function App() {
  const initialState = useMemo(
    () =>
      safeLoadState({
        darkMode: true,
        profile: INITIAL_PROFILE,
        chats: INITIAL_CHATS,
        posts: INITIAL_POSTS,
        calls: INITIAL_CALLS,
        drafts: {},
      }),
    []
  );

  const [darkMode, setDarkMode] = useState(initialState.darkMode);
  const [profile, setProfile] = useState(initialState.profile);
  const [chats, setChats] = useState(initialState.chats);
  const [posts, setPosts] = useState(initialState.posts);
  const [calls] = useState(initialState.calls);
  const [drafts, setDrafts] = useState(initialState.drafts || {});

  const [activeChatId, setActiveChatId] = useState(initialState.chats[1]?.id || initialState.chats[0]?.id);
  const [activeView, setActiveView] = useState('chats'); // 'chats' | 'feed' | 'profile' | 'calls' | 'settings'
  const [mobileChatOpen, setMobileChatOpen] = useState(false);
  const [folder, setFolder] = useState('all'); // 'all' | 'friend' | 'group' | 'unread'
  const [searchQuery, setSearchQuery] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
  const [rightPanelOpen, setRightPanelOpen] = useState(true);
  const [toast, setToast] = useState(null);
  const toastTimerRef = useRef(null);

  // Composer state
  const [replyTo, setReplyTo] = useState(null);
  const [editingMsgId, setEditingMsgId] = useState(null);
  const [emojiOpen, setEmojiOpen] = useState(false);
  const [pollModalOpen, setPollModalOpen] = useState(false);
  const [pollQuestion, setPollQuestion] = useState('');
  const [pollOptions, setPollOptions] = useState(['', '']);
  const [activeMsgMenu, setActiveMsgMenu] = useState(null);
  const messagesEndRef = useRef(null);

  // Feed state
  const [feedFilter, setFeedFilter] = useState('all'); // 'all' | 'public' | 'friends' | 'mine'
  const [newPostText, setNewPostText] = useState('');
  const [newPostPrivacy, setNewPostPrivacy] = useState(profile.privacy || 'public');
  const [newPostMediaType, setNewPostMediaType] = useState(null);
  const [newPostMediaUrl, setNewPostMediaUrl] = useState('');
  const [openCommentsPostId, setOpenCommentsPostId] = useState(null);
  const [commentInputs, setCommentInputs] = useState({});

  // Profile edit state
  const [editProfile, setEditProfile] = useState(false);
  const [profileDraft, setProfileDraft] = useState(profile);

  // Persist to localStorage
  useEffect(() => {
    const saved = safeSaveState({ darkMode, profile, chats, posts, calls, drafts });
    if (!saved) showToast('Device storage is full. Remove large media or reset local data to continue saving.');
  }, [darkMode, profile, chats, posts, calls, drafts]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeChatId, chats]);

  const showToast = (msg) => {
    setToast(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 2800);
  };

  useEffect(() => () => {
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
  }, []);

  const activeChat = chats.find((c) => c.id === activeChatId) || chats[0] || null;

  useEffect(() => {
    if (chats.length && !chats.some((chat) => chat.id === activeChatId)) setActiveChatId(chats[0].id);
  }, [chats, activeChatId]);
  const currentDraft = drafts[activeChat?.id] || '';

  const setDraft = (text) => {
    if (!activeChat) return;
    setDrafts((prev) => ({ ...prev, [activeChat.id]: text }));
  };

  // Filtered chats
  const filteredChats = useMemo(() => {
    return chats
      .filter((c) => {
        if (folder === 'friend' && c.type !== 'friend') return false;
        if (folder === 'group' && c.type !== 'group') return false;
        if (folder === 'unread' && c.unread === 0) return false;
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          return c.name.toLowerCase().includes(q) || (c.username || '').toLowerCase().includes(q);
        }
        return true;
      })
      .sort((a, b) => Number(b.pinned) - Number(a.pinned));
  }, [chats, folder, searchQuery]);

  // Select chat
  const handleSelectChat = (id) => {
    setActiveChatId(id);
    setActiveView('chats');
    setMobileChatOpen(true);
    setReplyTo(null);
    setEditingMsgId(null);
    setActiveMsgMenu(null);
    setChats((prev) => prev.map((c) => (c.id === id ? { ...c, unread: 0 } : c)));
  };

  // Send or Edit Message (ZERO automated bot replies)
  const handleSendMessage = (e) => {
    if (e) e.preventDefault();
    const text = currentDraft.trim();
    if (!text || !activeChat) return;

    const now = new Date();
    const time = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    if (editingMsgId) {
      setChats((prev) =>
        prev.map((c) =>
          c.id === activeChat.id
            ? {
                ...c,
                messages: c.messages.map((m) =>
                  m.id === editingMsgId ? { ...m, text, edited: true } : m
                ),
              }
            : c
        )
      );
      setEditingMsgId(null);
      setDraft('');
      showToast('Message edited');
      return;
    }

    const newMsg = {
      id: `m-${Date.now()}`,
      sender: 'me',
      text,
      time,
      status: 'sent',
      reactions: {},
      replyTo: replyTo
        ? { id: replyTo.id, senderName: replyTo.sender === 'me' ? 'You' : replyTo.senderName || activeChat.name, text: replyTo.text || '[Media]' }
        : null,
    };

    setChats((prev) =>
      prev.map((c) =>
        c.id === activeChat.id ? { ...c, messages: [...c.messages, newMsg] } : c
      )
    );
    setDraft('');
    setReplyTo(null);
    setEmojiOpen(false);
  };

  const handleSendVoiceNote = () => {
    if (!activeChat) return;
    const now = new Date();
    const time = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const newMsg = {
      id: `m-${Date.now()}`,
      sender: 'me',
      type: 'voice',
      duration: '0:07',
      text: '',
      time,
      status: 'sent',
      reactions: {},
    };
    setChats((prev) =>
      prev.map((c) => (c.id === activeChat.id ? { ...c, messages: [...c.messages, newMsg] } : c))
    );
    showToast('Voice note sent');
  };

  const handleCreatePoll = (e) => {
    e.preventDefault();
    const cleanOpts = pollOptions.map((o) => o.trim()).filter(Boolean);
    if (!pollQuestion.trim() || cleanOpts.length < 2) {
      showToast('Enter a question and at least 2 options');
      return;
    }
    const now = new Date();
    const time = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const newMsg = {
      id: `m-${Date.now()}`,
      sender: 'me',
      type: 'poll',
      question: pollQuestion.trim(),
      options: cleanOpts.map((t, i) => ({ id: `opt-${i}-${Date.now()}`, text: t, votes: 0 })),
      votedOptionId: null,
      time,
      status: 'sent',
      reactions: {},
    };
    setChats((prev) =>
      prev.map((c) => (c.id === activeChat.id ? { ...c, messages: [...c.messages, newMsg] } : c))
    );
    setPollModalOpen(false);
    setPollQuestion('');
    setPollOptions(['', '']);
    showToast('Poll created');
  };

  const handleVotePoll = (msgId, optId) => {
    setChats((prev) =>
      prev.map((c) =>
        c.id === activeChat.id
          ? {
              ...c,
              messages: c.messages.map((m) => {
                if (m.id !== msgId || m.type !== 'poll') return m;
                const alreadyVoted = m.votedOptionId === optId;
                return {
                  ...m,
                  votedOptionId: alreadyVoted ? null : optId,
                  options: m.options.map((o) => {
                    if (o.id === optId) return { ...o, votes: alreadyVoted ? Math.max(0, o.votes - 1) : o.votes + 1 };
                    if (o.id === m.votedOptionId) return { ...o, votes: Math.max(0, o.votes - 1) };
                    return o;
                  }),
                };
              }),
            }
          : c
      )
    );
  };

  const handleToggleReaction = (msgId, emoji) => {
    setChats((prev) =>
      prev.map((c) =>
        c.id === activeChat.id
          ? {
              ...c,
              messages: c.messages.map((m) => {
                if (m.id !== msgId) return m;
                const reactions = { ...(m.reactions || {}) };
                if (reactions[emoji]) {
                  delete reactions[emoji];
                } else {
                  reactions[emoji] = 1;
                }
                return { ...m, reactions };
              }),
            }
          : c
      )
    );
    setActiveMsgMenu(null);
  };

  const handleDeleteMessage = (msgId) => {
    setChats((prev) =>
      prev.map((c) =>
        c.id === activeChat.id ? { ...c, messages: c.messages.filter((m) => m.id !== msgId) } : c
      )
    );
    setActiveMsgMenu(null);
    showToast('Message deleted');
  };

  const handleToggleMuteChat = (chatId) => {
    setChats((prev) => prev.map((c) => (c.id === chatId ? { ...c, muted: !c.muted } : c)));
  };

  // ==========================================
  // FEED HANDLERS (Strictly Heart, Comments, Repost)
  // ==========================================
  const handlePostMediaUpload = (e, kind) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (kind === 'video') {
      showToast('Video posting needs cloud storage. Choose a photo for now.');
      e.target.value = '';
      return;
    }
    if (!file.type.startsWith('image/')) {
      showToast('Please choose a valid image file.');
      e.target.value = '';
      return;
    }
    if (file.size > 1.5 * 1024 * 1024) {
      showToast('Image must be 1.5 MB or smaller for reliable offline storage.');
      e.target.value = '';
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setNewPostMediaType('image');
        setNewPostMediaUrl(reader.result);
        showToast('Photo attached');
      } else showToast('Could not read that image. Try another file.');
    };
    reader.onerror = () => showToast('Could not read that image. Try another file.');
    reader.readAsDataURL(file);
  };

  const handleCreatePost = (e) => {
    e.preventDefault();
    if (!newPostText.trim() && !newPostMediaUrl) return;
    const post = {
      id: `post-${Date.now()}`,
      authorName: profile.displayName,
      authorUsername: profile.username,
      authorAvatar: profile.avatar,
      isMe: true,
      privacy: newPostPrivacy,
      text: newPostText.trim(),
      mediaType: newPostMediaType,
      mediaUrl: newPostMediaUrl,
      time: 'Just now',
      likes: 0,
      likedByMe: false,
      reposts: 0,
      repostedByMe: false,
      comments: [],
    };
    setPosts((prev) => [post, ...prev]);
    setNewPostText('');
    setNewPostMediaType(null);
    setNewPostMediaUrl('');
    showToast('Published to Feed');
  };

  const handleToggleLike = (postId) => {
    setPosts((prev) =>
      prev.map((p) =>
        p.id === postId
          ? { ...p, likedByMe: !p.likedByMe, likes: p.likedByMe ? Math.max(0, p.likes - 1) : p.likes + 1 }
          : p
      )
    );
  };

  const handleToggleRepost = (postId) => {
    setPosts((prev) =>
      prev.map((p) =>
        p.id === postId
          ? {
              ...p,
              repostedByMe: !p.repostedByMe,
              reposts: p.repostedByMe ? Math.max(0, p.reposts - 1) : p.reposts + 1,
            }
          : p
      )
    );
  };

  const handleAddComment = (postId) => {
    const text = (commentInputs[postId] || '').trim();
    if (!text) return;
    setPosts((prev) =>
      prev.map((p) =>
        p.id === postId
          ? {
              ...p,
              comments: [
                ...p.comments,
                { id: `c-${Date.now()}`, author: profile.displayName, text, time: 'Just now' },
              ],
            }
          : p
      )
    );
    setCommentInputs((prev) => ({ ...prev, [postId]: '' }));
  };

  const handleTogglePostPrivacy = (postId) => {
    setPosts((prev) =>
      prev.map((p) =>
        p.id === postId ? { ...p, privacy: p.privacy === 'public' ? 'friends' : 'public' } : p
      )
    );
  };

  const filteredPosts = useMemo(() => {
    return posts.filter((p) => {
      if (feedFilter === 'public') return p.privacy === 'public';
      if (feedFilter === 'friends') return p.privacy === 'friends';
      if (feedFilter === 'mine') return p.isMe;
      return true;
    });
  }, [posts, feedFilter]);

  // Profile image/banner upload
  const handleProfileUpload = (e, target) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      showToast('Please choose a valid image file.');
      e.target.value = '';
      return;
    }
    if (file.size > 1.5 * 1024 * 1024) {
      showToast('Image must be 1.5 MB or smaller.');
      e.target.value = '';
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== 'string') {
        showToast('Could not read that image. Try another file.');
        return;
      }
      if (target === 'avatar') setProfileDraft((p) => ({ ...p, avatar: reader.result }));
      else setProfileDraft((p) => ({ ...p, banner: reader.result, bannerType: 'image' }));
    };
    reader.onerror = () => showToast('Could not read that image. Try another file.');
    reader.readAsDataURL(file);
  };

  const handleSaveProfile = () => {
    if (!profileDraft.displayName?.trim() || !profileDraft.username?.trim()) {
      showToast('Display name and username are required.');
      return;
    }
    setProfile((current) => ({ ...current, ...profileDraft, displayName: profileDraft.displayName.trim(), username: profileDraft.username.trim() }));
    setEditProfile(false);
    showToast('Profile saved');
  };

  const myPostsCount = posts.filter((p) => p.isMe).length;
  const myRepostsCount = posts.filter((p) => p.repostedByMe).length;

  // Theme tokens
  const t = darkMode
    ? {
        bg: 'bg-[#0e1621] text-slate-100',
        sidebar: 'bg-[#17212b] border-[#0b1219]',
        panel: 'bg-[#17212b] border-[#0b1219]',
        hover: 'hover:bg-[#202b36]',
        active: 'bg-[#2b5278]',
        input: 'bg-[#242f3d] text-slate-100 placeholder-slate-400',
        bubbleOut: 'bg-[#2b5278] text-white',
        bubbleIn: 'bg-[#182533] text-slate-100',
        muted: 'text-slate-400',
        border: 'border-[#242f3d]',
        card: 'bg-[#17212b] border border-[#242f3d]',
      }
    : {
        bg: 'bg-[#e6ebee] text-slate-900',
        sidebar: 'bg-white border-slate-200',
        panel: 'bg-white border-slate-200',
        hover: 'hover:bg-slate-100',
        active: 'bg-sky-500 text-white',
        input: 'bg-slate-100 text-slate-900 placeholder-slate-500',
        bubbleOut: 'bg-[#effdde] text-slate-900',
        bubbleIn: 'bg-white text-slate-900',
        muted: 'text-slate-500',
        border: 'border-slate-200',
        card: 'bg-white border border-slate-200',
      };

  return (
    <div className={`${darkMode ? 'dark' : ''} h-screen w-screen flex overflow-hidden font-sans ${t.bg}`}>
      {/* Toast */}
      {toast && (
        <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-full bg-slate-900/90 text-white text-sm shadow-lg">
          {toast}
        </div>
      )}

      {/* HAMBURGER MENU DRAWER */}
      {menuOpen && (
        <div className="fixed inset-0 z-40 flex">
          <div className="fixed inset-0 bg-black/50" onClick={() => setMenuOpen(false)} />
          <div className={`relative z-50 w-72 max-w-[85vw] h-full flex flex-col shadow-2xl ${t.sidebar}`}>
            {/* Profile Header in Drawer */}
            <div
              className="p-4 text-white relative"
              style={
                profile.bannerType === 'image'
                  ? { backgroundImage: `url(${profile.banner})`, backgroundSize: 'cover', backgroundPosition: 'center' }
                  : { background: profile.banner }
              }
            >
              <div className="absolute inset-0 bg-black/25" />
              <div className="relative z-10 flex items-start justify-between">
                <Avatar src={profile.avatar} name={profile.displayName} size="lg" />
                <button
                  onClick={() => setDarkMode((d) => !d)}
                  className="p-2 rounded-full bg-black/25 hover:bg-black/40 transition"
                  title="Toggle Theme"
                >
                  {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
                </button>
              </div>
              <div className="relative z-10 mt-3">
                <div className="font-semibold text-base">{profile.displayName}</div>
                <div className="text-xs text-white/80">@{profile.username}</div>
              </div>
            </div>

            {/* Menu Items */}
            <nav className="flex-1 py-2 overflow-y-auto">
              {[
                { id: 'profile', label: 'My Profile', icon: User },
                { id: 'feed', label: 'Feed', icon: Globe },
                { id: 'chats', label: 'Chats', icon: MessageCircle },
                { id: 'calls', label: 'Calls', icon: PhoneCall },
                { id: 'settings', label: 'Settings', icon: Settings },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      setActiveView(item.id);
                      setMobileChatOpen(false);
                      if (item.id === 'profile') setProfileDraft(profile);
                      setMenuOpen(false);
                    }}
                    className={`w-full flex items-center gap-4 px-5 py-3 text-sm font-medium transition ${t.hover} ${
                      activeView === item.id ? 'text-sky-500' : ''
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
              <button
                onClick={() => {
                  handleSelectChat('chat-saved');
                  setMenuOpen(false);
                }}
                className={`w-full flex items-center gap-4 px-5 py-3 text-sm font-medium transition ${t.hover}`}
              >
                <Bookmark className="w-5 h-5" />
                <span>Saved Messages</span>
              </button>
            </nav>

            <div className={`px-5 py-3 text-xs border-t ${t.border} ${t.muted}`}>
              OmniHub • Offline preview
            </div>
          </div>
        </div>
      )}

      {/* LEFT SIDEBAR */}
      <aside className={`w-full md:w-80 lg:w-96 flex-shrink-0 border-r flex flex-col ${t.sidebar} ${activeView !== 'chats' || mobileChatOpen ? 'hidden md:flex' : 'flex'}`}>
        {/* Header */}
        <div className="p-3 flex items-center gap-2">
          <button onClick={() => setMenuOpen(true)} className={`p-2 rounded-full transition ${t.hover}`} title="Menu">
            <Menu className="w-5 h-5" />
          </button>
          <div className={`flex-1 flex items-center gap-2 px-3 py-2 rounded-full ${t.input}`}>
            <Search className={`w-4 h-4 ${t.muted}`} />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search chats..."
              className="bg-transparent outline-none text-sm flex-1"
            />
            {searchQuery && (
              <button onClick={() => setSearchQuery('')}>
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Folder Tabs */}
        <div className={`flex items-center gap-1 px-3 pb-2 border-b ${t.border} overflow-x-auto`}>
          {[
            { id: 'all', label: 'All' },
            { id: 'friend', label: 'Friends' },
            { id: 'group', label: 'Groups' },
            { id: 'unread', label: 'Unread' },
          ].map((f) => (
            <button
              key={f.id}
              onClick={() => setFolder(f.id)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition ${
                folder === f.id ? 'bg-sky-500 text-white' : `${t.hover} ${t.muted}`
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        {/* Chat List */}
        <div className="flex-1 overflow-y-auto">
          {filteredChats.length === 0 ? (
            <div className={`p-8 text-center text-sm ${t.muted}`}>No chats found.</div>
          ) : (
            filteredChats.map((chat) => {
              const lastMsg = chat.messages[chat.messages.length - 1];
              const isSelected = activeView === 'chats' && activeChat?.id === chat.id;
              return (
                <button
                  key={chat.id}
                  onClick={() => handleSelectChat(chat.id)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 text-left transition ${
                    isSelected ? t.active : t.hover
                  }`}
                >
                  <Avatar src={chat.avatar} name={chat.name} type={chat.type} online={chat.online} />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-sm truncate flex items-center gap-1">
                        {chat.name}
                        {chat.muted && <BellOff className="w-3.5 h-3.5 opacity-60" />}
                      </span>
                      <span className={`text-[11px] flex-shrink-0 ${isSelected ? 'text-white/80' : t.muted}`}>
                        {lastMsg?.time || ''}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2 mt-0.5">
                      <span className={`text-xs truncate ${isSelected ? 'text-white/85' : t.muted}`}>
                        {lastMsg?.type === 'voice'
                          ? '🎤 Voice message'
                          : lastMsg?.type === 'poll'
                          ? `📊 ${lastMsg.question}`
                          : lastMsg?.text || 'No messages yet'}
                      </span>
                      <div className="flex items-center gap-1">
                        {chat.pinned && <Pin className="w-3 h-3 opacity-60" />}
                        {chat.unread > 0 && (
                          <span className="min-w-[18px] h-[18px] px-1 rounded-full bg-sky-500 text-white text-[10px] font-bold flex items-center justify-center">
                            {chat.unread}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </button>
              );
            })
          )}
        </div>
      </aside>

      {/* CENTER MAIN AREA */}
      <main className={`flex-1 flex flex-col min-w-0 h-full relative ${activeView === "chats" && !mobileChatOpen ? "hidden md:flex" : "flex"}`}>
        {/* VIEW: PROFILE */}
        {activeView === 'profile' && (
          <div className="flex-1 overflow-y-auto">
            <div className={`sticky top-0 z-20 flex items-center gap-3 px-4 py-3 border-b ${t.panel}`}>
              <button onClick={() => setActiveView('chats')} className={`p-2 rounded-full ${t.hover}`}>
                <ArrowLeft className="w-5 h-5" />
              </button>
              <h1 className="font-semibold text-lg">My Profile</h1>
              <div className="flex-1" />
              {!editProfile ? (
                <button
                  onClick={() => {
                    setProfileDraft(profile);
                    setEditProfile(true);
                  }}
                  className="px-4 py-1.5 rounded-full bg-sky-500 hover:bg-sky-600 text-white text-sm font-medium transition"
                >
                  Edit Profile
                </button>
              ) : (
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setEditProfile(false)}
                    className={`px-3 py-1.5 rounded-full text-sm ${t.hover}`}
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleSaveProfile}
                    className="px-4 py-1.5 rounded-full bg-sky-500 hover:bg-sky-600 text-white text-sm font-medium"
                  >
                    Save
                  </button>
                </div>
              )}
            </div>

            <div className="max-w-3xl mx-auto pb-12">
              {/* Banner */}
              <div
                className="h-44 sm:h-52 relative w-full"
                style={
                  (editProfile ? profileDraft : profile).bannerType === 'image'
                    ? {
                        backgroundImage: `url(${(editProfile ? profileDraft : profile).banner})`,
                        backgroundSize: 'cover',
                        backgroundPosition: 'center',
                      }
                    : { background: (editProfile ? profileDraft : profile).banner }
                }
              >
                {editProfile && (
                  <div className="absolute bottom-3 right-3 flex items-center gap-2">
                    <label className="cursor-pointer px-3 py-1.5 rounded-full bg-black/60 hover:bg-black/80 text-white text-xs font-medium flex items-center gap-1.5">
                      <Upload className="w-3.5 h-3.5" />
                      Upload Banner
                      <input type="file" accept="image/*" className="hidden" onChange={(e) => handleProfileUpload(e, 'banner')} />
                    </label>
                  </div>
                )}
              </div>

              <div className="px-6 -mt-12 relative z-10">
                <div className="flex items-end justify-between">
                  <div className="relative">
                    <div className="ring-4 ring-white dark:ring-[#0e1621] rounded-full">
                      <Avatar src={(editProfile ? profileDraft : profile).avatar} name={(editProfile ? profileDraft : profile).displayName} size="xl" />
                    </div>
                    {editProfile && (
                      <label className="absolute bottom-1 right-1 p-2 rounded-full bg-sky-500 hover:bg-sky-600 text-white cursor-pointer shadow">
                        <ImageIcon className="w-4 h-4" />
                        <input type="file" accept="image/*" className="hidden" onChange={(e) => handleProfileUpload(e, 'avatar')} />
                      </label>
                    )}
                  </div>

                  <span className={`px-3 py-1 rounded-full text-xs font-medium flex items-center gap-1.5 ${t.card}`}>
                    {profile.privacy === 'public' ? <Globe className="w-3.5 h-3.5 text-emerald-500" /> : <Users className="w-3.5 h-3.5 text-amber-500" />}
                    {profile.privacy === 'public' ? 'Public Profile' : 'Friends Only'}
                  </span>
                </div>

                {editProfile ? (
                  <div className={`mt-6 p-5 rounded-2xl space-y-4 ${t.card}`}>
                    <div>
                      <label className={`text-xs font-medium ${t.muted}`}>Display Name</label>
                      <input
                        value={profileDraft.displayName}
                        onChange={(e) => setProfileDraft((p) => ({ ...p, displayName: e.target.value }))}
                        className={`w-full mt-1 px-3 py-2 rounded-xl outline-none text-sm ${t.input}`}
                      />
                    </div>
                    <div>
                      <label className={`text-xs font-medium ${t.muted}`}>Username</label>
                      <input
                        value={profileDraft.username}
                        onChange={(e) => setProfileDraft((p) => ({ ...p, username: e.target.value.replace(/[^a-zA-Z0-9_]/g, '') }))}
                        className={`w-full mt-1 px-3 py-2 rounded-xl outline-none text-sm ${t.input}`}
                      />
                    </div>
                    <div>
                      <label className={`text-xs font-medium ${t.muted}`}>Bio</label>
                      <textarea
                        rows={3}
                        value={profileDraft.bio}
                        onChange={(e) => setProfileDraft((p) => ({ ...p, bio: e.target.value }))}
                        className={`w-full mt-1 px-3 py-2 rounded-xl outline-none text-sm ${t.input}`}
                      />
                    </div>
                    <div>
                      <label className={`text-xs font-medium ${t.muted}`}>Default Privacy</label>
                      <div className="flex gap-2 mt-1">
                        {['public', 'friends'].map((pv) => (
                          <button
                            key={pv}
                            type="button"
                            onClick={() => setProfileDraft((p) => ({ ...p, privacy: pv }))}
                            className={`px-4 py-2 rounded-xl text-sm font-medium capitalize flex items-center gap-2 transition ${
                              profileDraft.privacy === pv ? 'bg-sky-500 text-white' : t.input
                            }`}
                          >
                            {pv === 'public' ? <Globe className="w-4 h-4" /> : <Users className="w-4 h-4" />}
                            {pv}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div>
                      <label className={`text-xs font-medium ${t.muted}`}>Banner Presets</label>
                      <div className="flex gap-2 mt-2">
                        {BANNER_PRESETS.map((bg, i) => (
                          <button
                            key={i}
                            type="button"
                            onClick={() => setProfileDraft((p) => ({ ...p, banner: bg, bannerType: 'gradient' }))}
                            className="w-12 h-8 rounded-lg ring-2 ring-transparent hover:ring-sky-500 transition"
                            style={{ background: bg }}
                          />
                        ))}
                      </div>
                    </div>
                    <div>
                      <label className={`text-xs font-medium ${t.muted}`}>Avatar Presets</label>
                      <div className="flex gap-2 mt-2">
                        {AVATAR_PRESETS.map((url, i) => (
                          <button
                            key={i}
                            type="button"
                            onClick={() => setProfileDraft((p) => ({ ...p, avatar: url }))}
                            className={`rounded-full p-0.5 transition ${profileDraft.avatar === url ? 'ring-2 ring-sky-500' : ''}`}
                          >
                            <img src={url} alt="" className="w-10 h-10 rounded-full" />
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="mt-4">
                    <h2 className="text-2xl font-bold">{profile.displayName}</h2>
                    <div className={`text-sm ${t.muted}`}>@{profile.username}</div>
                    <p className="mt-3 text-sm leading-relaxed">{profile.bio}</p>

                    <div className="grid grid-cols-3 gap-3 mt-6">
                      {[
                        { label: 'Posts', value: myPostsCount },
                        { label: 'Friends', value: profile.friendsCount },
                        { label: 'Reposts', value: myRepostsCount },
                      ].map((s) => (
                        <div key={s.label} className={`p-4 rounded-2xl text-center ${t.card}`}>
                          <div className="text-xl font-bold">{s.value}</div>
                          <div className={`text-xs mt-0.5 ${t.muted}`}>{s.label}</div>
                        </div>
                      ))}
                    </div>

                    <div className="mt-8">
                      <h3 className="font-semibold text-base mb-3">Your Posts</h3>
                      <div className="space-y-4">
                        {posts.filter((p) => p.isMe).length === 0 ? (
                          <div className={`p-6 rounded-2xl text-center text-sm ${t.card} ${t.muted}`}>
                            No posts yet. Open the Feed from the menu to share something!
                          </div>
                        ) : (
                          posts
                            .filter((p) => p.isMe)
                            .map((post) => (
                              <div key={post.id} className={`p-4 rounded-2xl ${t.card}`}>
                                <div className="flex items-center justify-between text-xs mb-2">
                                  <span className={t.muted}>{post.time}</span>
                                  <span className="flex items-center gap-1 capitalize">
                                    {post.privacy === 'public' ? <Globe className="w-3.5 h-3.5" /> : <Users className="w-3.5 h-3.5" />}
                                    {post.privacy}
                                  </span>
                                </div>
                                <p className="text-sm">{post.text}</p>
                                {post.mediaType === 'image' && post.mediaUrl && (
                                  <img src={post.mediaUrl} alt="" className="mt-3 rounded-xl max-h-72 w-full object-cover" />
                                )}
                                {post.mediaType === 'video' && post.mediaUrl && (
                                  <video src={post.mediaUrl} controls className="mt-3 rounded-xl max-h-72 w-full" />
                                )}
                              </div>
                            ))
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* VIEW: SOCIAL FEED */}
        {activeView === 'feed' && (
          <div className="flex-1 overflow-y-auto">
            <div className={`sticky top-0 z-20 flex items-center gap-3 px-4 py-3 border-b ${t.panel}`}>
              <button onClick={() => setActiveView('chats')} className={`p-2 rounded-full ${t.hover}`}>
                <ArrowLeft className="w-5 h-5" />
              </button>
              <h1 className="font-semibold text-lg">Feed</h1>
              <div className="flex-1" />
              <div className="flex items-center gap-1">
                {['all', 'public', 'friends', 'mine'].map((f) => (
                  <button
                    key={f}
                    onClick={() => setFeedFilter(f)}
                    className={`px-3 py-1 rounded-full text-xs font-medium capitalize transition ${
                      feedFilter === f ? 'bg-sky-500 text-white' : `${t.hover} ${t.muted}`
                    }`}
                  >
                    {f === 'mine' ? 'My Posts' : f}
                  </button>
                ))}
              </div>
            </div>

            <div className="max-w-2xl mx-auto p-4 space-y-5 pb-12">
              {/* Composer */}
              <form onSubmit={handleCreatePost} className={`p-4 rounded-2xl ${t.card}`}>
                <div className="flex gap-3">
                  <Avatar src={profile.avatar} name={profile.displayName} size="md" />
                  <div className="flex-1">
                    <textarea
                      rows={3}
                      value={newPostText}
                      onChange={(e) => setNewPostText(e.target.value)}
                      placeholder="Share something with your network..."
                      className="w-full bg-transparent outline-none text-sm resize-none"
                    />
                    {newPostMediaUrl && (
                      <div className="relative mt-2">
                        {newPostMediaType === 'video' ? (
                          <video src={newPostMediaUrl} controls className="rounded-xl max-h-64 w-full" />
                        ) : (
                          <img src={newPostMediaUrl} alt="" className="rounded-xl max-h-64 w-full object-cover" />
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            setNewPostMediaType(null);
                            setNewPostMediaUrl('');
                          }}
                          className="absolute top-2 right-2 p-1.5 rounded-full bg-black/70 text-white"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    )}
                    <div className={`flex flex-wrap items-center justify-between gap-2 pt-3 mt-2 border-t ${t.border}`}>
                      <div className="flex items-center gap-2">
                        <label className={`cursor-pointer p-2 rounded-full transition ${t.hover}`} title="Upload Photo">
                          <ImageIcon className="w-4 h-4 text-sky-500" />
                          <input type="file" accept="image/*" className="hidden" onChange={(e) => handlePostMediaUpload(e, 'image')} />
                        </label>
                        <label className={`cursor-pointer p-2 rounded-full transition ${t.hover}`} title="Upload Video">
                          <Film className="w-4 h-4 text-purple-500" />
                          <input type="file" accept="video/*" className="hidden" onChange={(e) => handlePostMediaUpload(e, 'video')} />
                        </label>
                        <button
                          type="button"
                          onClick={() => setNewPostPrivacy((p) => (p === 'public' ? 'friends' : 'public'))}
                          className={`px-3 py-1 rounded-full text-xs font-medium flex items-center gap-1.5 ${t.input}`}
                        >
                          {newPostPrivacy === 'public' ? <Globe className="w-3.5 h-3.5 text-emerald-500" /> : <Users className="w-3.5 h-3.5 text-amber-500" />}
                          {newPostPrivacy === 'public' ? 'Public' : 'Friends'}
                        </button>
                      </div>
                      <button
                        type="submit"
                        className="px-4 py-1.5 rounded-full bg-sky-500 hover:bg-sky-600 text-white text-sm font-medium transition"
                      >
                        Post
                      </button>
                    </div>
                  </div>
                </div>
              </form>

              {/* Posts */}
              {filteredPosts.map((post) => (
                <article key={post.id} className={`p-4 rounded-2xl ${t.card}`}>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <Avatar src={post.authorAvatar} name={post.authorName} size="md" />
                      <div>
                        <div className="font-semibold text-sm">{post.authorName}</div>
                        <div className={`text-xs flex items-center gap-1.5 ${t.muted}`}>
                          <span>@{post.authorUsername}</span>
                          <span>•</span>
                          <span>{post.time}</span>
                        </div>
                      </div>
                    </div>
                    <button
                      onClick={() => handleTogglePostPrivacy(post.id)}
                      className={`px-2.5 py-1 rounded-full text-[11px] flex items-center gap-1 ${t.input}`}
                      title="Toggle privacy"
                    >
                      {post.privacy === 'public' ? <Globe className="w-3 h-3 text-emerald-500" /> : <Users className="w-3 h-3 text-amber-500" />}
                      <span className="capitalize">{post.privacy}</span>
                    </button>
                  </div>

                  {post.text && <p className="mt-3 text-sm leading-relaxed whitespace-pre-wrap">{post.text}</p>}

                  {post.mediaType === 'image' && post.mediaUrl && (
                    <img src={post.mediaUrl} alt="" className="mt-3 rounded-xl max-h-96 w-full object-cover" />
                  )}
                  {post.mediaType === 'video' && post.mediaUrl && (
                    <video src={post.mediaUrl} controls className="mt-3 rounded-xl max-h-96 w-full" />
                  )}

                  {/* STRICTLY 3 ACTION BUTTONS: Heart, Comments, Repost */}
                  <div className={`grid grid-cols-3 gap-2 pt-3 mt-3 border-t ${t.border}`}>
                    <button
                      onClick={() => handleToggleLike(post.id)}
                      className={`flex items-center justify-center gap-2 py-2 rounded-xl text-sm font-medium transition ${t.hover} ${
                        post.likedByMe ? 'text-rose-500' : t.muted
                      }`}
                    >
                      <Heart className={`w-4 h-4 ${post.likedByMe ? 'fill-rose-500' : ''}`} />
                      <span>{post.likes}</span>
                    </button>
                    <button
                      onClick={() => setOpenCommentsPostId((id) => (id === post.id ? null : post.id))}
                      className={`flex items-center justify-center gap-2 py-2 rounded-xl text-sm font-medium transition ${t.hover} ${t.muted}`}
                    >
                      <MessageCircle className="w-4 h-4" />
                      <span>{post.comments.length}</span>
                    </button>
                    <button
                      onClick={() => handleToggleRepost(post.id)}
                      className={`flex items-center justify-center gap-2 py-2 rounded-xl text-sm font-medium transition ${t.hover} ${
                        post.repostedByMe ? 'text-emerald-500' : t.muted
                      }`}
                    >
                      <Repeat2 className="w-4 h-4" />
                      <span>{post.reposts}</span>
                    </button>
                  </div>

                  {/* Inline Comments */}
                  {openCommentsPostId === post.id && (
                    <div className={`mt-3 pt-3 border-t space-y-3 ${t.border}`}>
                      {post.comments.map((c) => (
                        <div key={c.id} className="text-sm flex justify-between gap-2">
                          <div>
                            <span className="font-semibold mr-2">{c.author}</span>
                            <span>{c.text}</span>
                          </div>
                          <span className={`text-[11px] flex-shrink-0 ${t.muted}`}>{c.time}</span>
                        </div>
                      ))}
                      <div className="flex gap-2">
                        <input
                          value={commentInputs[post.id] || ''}
                          onChange={(e) => setCommentInputs((prev) => ({ ...prev, [post.id]: e.target.value }))}
                          onKeyDown={(e) => e.key === 'Enter' && handleAddComment(post.id)}
                          placeholder="Write a comment..."
                          className={`flex-1 px-3 py-2 rounded-full text-sm outline-none ${t.input}`}
                        />
                        <button
                          onClick={() => handleAddComment(post.id)}
                          className="px-4 py-2 rounded-full bg-sky-500 text-white text-sm font-medium"
                        >
                          Send
                        </button>
                      </div>
                    </div>
                  )}
                </article>
              ))}
            </div>
          </div>
        )}

        {/* VIEW: CALLS */}
        {activeView === 'calls' && (
          <div className="flex-1 overflow-y-auto">
            <div className={`sticky top-0 z-20 flex items-center gap-3 px-4 py-3 border-b ${t.panel}`}>
              <button onClick={() => setActiveView('chats')} className={`p-2 rounded-full ${t.hover}`}>
                <ArrowLeft className="w-5 h-5" />
              </button>
              <h1 className="font-semibold text-lg">Calls</h1>
            </div>
            <div className="max-w-2xl mx-auto p-4 space-y-2">
              {calls.map((c) => (
                <div key={c.id} className={`flex items-center justify-between p-3 rounded-2xl ${t.card}`}>
                  <div className="flex items-center gap-3">
                    <Avatar src={c.avatar} name={c.name} size="md" />
                    <div>
                      <div className="font-semibold text-sm">{c.name}</div>
                      <div className={`text-xs ${t.muted}`}>{c.direction} • {c.time}</div>
                    </div>
                  </div>
                  <button onClick={() => showToast('Voice and video calls need a real-time calling service.')} className={`p-2.5 rounded-full ${t.hover} text-sky-500`}>
                    {c.type === 'video' ? <Video className="w-5 h-5" /> : <Phone className="w-5 h-5" />}
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* VIEW: SETTINGS */}
        {activeView === 'settings' && (
          <div className="flex-1 overflow-y-auto">
            <div className={`sticky top-0 z-20 flex items-center gap-3 px-4 py-3 border-b ${t.panel}`}>
              <button onClick={() => setActiveView('chats')} className={`p-2 rounded-full ${t.hover}`}>
                <ArrowLeft className="w-5 h-5" />
              </button>
              <h1 className="font-semibold text-lg">Settings</h1>
            </div>
            <div className="max-w-2xl mx-auto p-4 space-y-3">
              <div className={`p-4 rounded-2xl flex items-center justify-between ${t.card}`}>
                <div>
                  <div className="font-semibold text-sm">Dark Mode</div>
                  <div className={`text-xs ${t.muted}`}>Switch between dark and light theme</div>
                </div>
                <button
                  onClick={() => setDarkMode((d) => !d)}
                  className="px-4 py-1.5 rounded-full bg-sky-500 text-white text-xs font-medium"
                >
                  {darkMode ? 'Dark' : 'Light'}
                </button>
              </div>
              <div className={`p-4 rounded-2xl flex items-center justify-between ${t.card}`}>
                <div>
                  <div className="font-semibold text-sm">Default Privacy</div>
                  <div className={`text-xs ${t.muted}`}>Currently: {profile.privacy}</div>
                </div>
                <button
                  onClick={() =>
                    setProfile((p) => ({ ...p, privacy: p.privacy === 'public' ? 'friends' : 'public' }))
                  }
                  className={`px-4 py-1.5 rounded-full text-xs font-medium capitalize ${t.input}`}
                >
                  {profile.privacy}
                </button>
              </div>
              <div className={`p-4 rounded-2xl flex items-center justify-between ${t.card}`}>
                <div>
                  <div className="font-semibold text-sm text-rose-500">Reset Local Data</div>
                  <div className={`text-xs ${t.muted}`}>Clear localStorage and restore defaults</div>
                </div>
                <button
                  onClick={() => {
                    window.localStorage.removeItem(STORAGE_KEY);
                    window.location.reload();
                  }}
                  className="px-4 py-1.5 rounded-full bg-rose-500/15 text-rose-500 text-xs font-medium hover:bg-rose-500/25"
                >
                  Reset
                </button>
              </div>
            </div>
          </div>
        )}

        {/* VIEW: ACTIVE CHAT */}
        {activeView === 'chats' && activeChat && (
          <>
            {/* Chat Header */}
            <header className={`px-4 py-2.5 border-b flex items-center justify-between gap-3 ${t.panel}`}>
              <div className="flex items-center gap-3 min-w-0">
                <button onClick={() => setMobileChatOpen(false)} className={`md:hidden p-2 -ml-2 rounded-full ${t.hover}`} aria-label="Back to chats">
                  <ArrowLeft className="w-5 h-5" />
                </button>
                <Avatar src={activeChat.avatar} name={activeChat.name} type={activeChat.type} online={activeChat.online} size="sm" />
                <div className="min-w-0">
                  <div className="font-semibold text-sm truncate">{activeChat.name}</div>
                  <div className={`text-xs truncate ${activeChat.online ? 'text-sky-500' : t.muted}`}>
                    {activeChat.lastSeen}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <button onClick={() => showToast('Voice and video calls need a real-time calling service.')} className={`p-2 rounded-full ${t.hover}`}>
                  <Phone className="w-4 h-4" />
                </button>
                <button onClick={() => handleToggleMuteChat(activeChat.id)} className={`p-2 rounded-full ${t.hover}`}>
                  {activeChat.muted ? <BellOff className="w-4 h-4 text-rose-400" /> : <Bell className="w-4 h-4" />}
                </button>
                <button onClick={() => setRightPanelOpen((o) => !o)} className={`p-2 rounded-full hidden lg:flex ${t.hover}`}>
                  <Info className="w-4 h-4" />
                </button>
              </div>
            </header>

            {/* Messages Area */}
            <div className="flex-1 overflow-y-auto px-4 py-4 space-y-2.5">
              {activeChat.messages.map((msg) => {
                const isMe = msg.sender === 'me';
                const totalVotes = msg.type === 'poll' ? msg.options.reduce((s, o) => s + o.votes, 0) : 0;
                return (
                  <div key={msg.id} className={`flex flex-col ${isMe ? 'items-end' : 'items-start'} group relative`}>
                    <div
                      className={`max-w-[80%] sm:max-w-[65%] rounded-2xl px-3.5 py-2 shadow-sm relative ${
                        isMe ? `${t.bubbleOut} rounded-br-sm` : `${t.bubbleIn} rounded-bl-sm`
                      }`}
                    >
                      {/* Group sender name */}
                      {!isMe && activeChat.type === 'group' && msg.senderName && (
                        <div className="text-xs font-semibold text-sky-400 mb-0.5">{msg.senderName}</div>
                      )}

                      {/* Reply quote */}
                      {msg.replyTo && (
                        <div className="mb-1.5 pl-2 border-l-2 border-sky-400 text-xs opacity-80">
                          <div className="font-semibold">{msg.replyTo.senderName}</div>
                          <div className="truncate">{msg.replyTo.text}</div>
                        </div>
                      )}

                      {/* Content */}
                      {msg.type === 'voice' ? (
                        <VoiceNoteBubble duration={msg.duration} isMe={isMe} />
                      ) : msg.type === 'poll' ? (
                        <div className="min-w-[240px] space-y-2 py-1">
                          <div className="font-semibold text-sm flex items-center gap-1.5">
                            <BarChart2 className="w-4 h-4 text-sky-400" />
                            {msg.question}
                          </div>
                          {msg.options.map((opt) => {
                            const pct = totalVotes > 0 ? Math.round((opt.votes / totalVotes) * 100) : 0;
                            const voted = msg.votedOptionId === opt.id;
                            return (
                              <button
                                key={opt.id}
                                onClick={() => handleVotePoll(msg.id, opt.id)}
                                className="w-full text-left rounded-lg overflow-hidden relative px-3 py-1.5 text-xs bg-black/15 hover:bg-black/25 transition"
                              >
                                <div
                                  className={`absolute inset-y-0 left-0 transition-all ${voted ? 'bg-sky-500/50' : 'bg-white/15'}`}
                                  style={{ width: `${pct}%` }}
                                />
                                <div className="relative flex justify-between gap-2">
                                  <span className="font-medium">{opt.text}</span>
                                  <span>{pct}%</span>
                                </div>
                              </button>
                            );
                          })}
                          <div className="text-[11px] opacity-70">{totalVotes} votes</div>
                        </div>
                      ) : (
                        <div className="text-sm whitespace-pre-wrap break-words">{msg.text}</div>
                      )}

                      {/* Meta */}
                      <div className="flex items-center justify-end gap-1 mt-1 text-[10px] opacity-70">
                        {msg.edited && <span>edited</span>}
                        <span>{msg.time}</span>
                        {isMe && (msg.status === 'read' ? <CheckCheck className="w-3.5 h-3.5 text-sky-300" /> : <Check className="w-3.5 h-3.5" />)}
                      </div>

                      {/* Quick Action Button */}
                      <button
                        onClick={() => setActiveMsgMenu((id) => (id === msg.id ? null : msg.id))}
                        className={`opacity-0 group-hover:opacity-100 transition absolute top-1 ${
                          isMe ? '-left-8' : '-right-8'
                        } p-1 rounded-full ${t.card}`}
                      >
                        <MoreVertical className="w-3.5 h-3.5" />
                      </button>

                      {/* Context Menu */}
                      {activeMsgMenu === msg.id && (
                        <div
                          className={`absolute z-30 top-7 ${isMe ? 'right-0' : 'left-0'} w-44 rounded-xl shadow-xl p-1.5 ${t.card}`}
                        >
                          <div className="flex justify-between px-1 pb-1.5 mb-1 border-b border-slate-500/20">
                            {EMOJI_REACTIONS.slice(0, 5).map((em) => (
                              <button
                                key={em}
                                onClick={() => handleToggleReaction(msg.id, em)}
                                className="hover:scale-125 transition text-sm"
                              >
                                {em}
                              </button>
                            ))}
                          </div>
                          <button
                            onClick={() => {
                              setReplyTo(msg);
                              setActiveMsgMenu(null);
                            }}
                            className={`w-full flex items-center gap-2 px-2 py-1.5 rounded-lg text-xs ${t.hover}`}
                          >
                            <Reply className="w-3.5 h-3.5" /> Reply
                          </button>
                          {isMe && !msg.type && (
                            <button
                              onClick={() => {
                                setEditingMsgId(msg.id);
                                setDraft(msg.text);
                                setActiveMsgMenu(null);
                              }}
                              className={`w-full flex items-center gap-2 px-2 py-1.5 rounded-lg text-xs ${t.hover}`}
                            >
                              <Edit3 className="w-3.5 h-3.5" /> Edit
                            </button>
                          )}
                          <button
                            onClick={() => handleDeleteMessage(msg.id)}
                            className={`w-full flex items-center gap-2 px-2 py-1.5 rounded-lg text-xs text-rose-500 ${t.hover}`}
                          >
                            <Trash2 className="w-3.5 h-3.5" /> Delete
                          </button>
                        </div>
                      )}
                    </div>

                    {/* Reactions */}
                    {msg.reactions && Object.keys(msg.reactions).length > 0 && (
                      <div className="flex gap-1 mt-1 px-1">
                        {Object.entries(msg.reactions).map(([em, count]) => (
                          <button
                            key={em}
                            onClick={() => handleToggleReaction(msg.id, em)}
                            className={`px-2 py-0.5 rounded-full text-xs flex items-center gap-1 ${t.card}`}
                          >
                            <span>{em}</span>
                            <span>{count}</span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
              <div ref={messagesEndRef} />
            </div>

            {/* Reply / Edit Banner */}
            {(replyTo || editingMsgId) && (
              <div className={`px-4 py-2 border-t flex items-center justify-between text-xs ${t.panel}`}>
                <div className="flex items-center gap-2 truncate">
                  {editingMsgId ? <Edit3 className="w-4 h-4 text-sky-500" /> : <Reply className="w-4 h-4 text-sky-500" />}
                  <span className="font-semibold text-sky-500">{editingMsgId ? 'Editing message' : `Replying to ${replyTo.sender === 'me' ? 'You' : activeChat.name}`}</span>
                  <span className={`truncate ${t.muted}`}>{replyTo?.text || ''}</span>
                </div>
                <button
                  onClick={() => {
                    setReplyTo(null);
                    setEditingMsgId(null);
                    if (editingMsgId) setDraft('');
                  }}
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            )}

            {/* Emoji Picker */}
            {emojiOpen && (
              <div className={`px-4 py-2 border-t flex flex-wrap gap-2 ${t.panel}`}>
                {QUICK_EMOJIS.map((em) => (
                  <button
                    key={em}
                    onClick={() => setDraft(currentDraft + em)}
                    className="text-xl hover:scale-125 transition"
                  >
                    {em}
                  </button>
                ))}
              </div>
            )}

            {/* Composer */}
            <form onSubmit={handleSendMessage} className={`px-3 py-2.5 border-t flex items-center gap-2 ${t.panel}`}>
              <button
                type="button"
                onClick={() => setPollModalOpen(true)}
                className={`p-2 rounded-full ${t.hover}`}
                title="Create Poll"
              >
                <BarChart2 className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={() => setEmojiOpen((o) => !o)}
                className={`p-2 rounded-full ${t.hover}`}
                title="Emoji"
              >
                <Smile className="w-5 h-5" />
              </button>
              <input
                type="text"
                value={currentDraft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder="Write a message..."
                className={`flex-1 px-4 py-2 rounded-full text-sm outline-none ${t.input}`}
              />
              {currentDraft.trim() ? (
                <button type="submit" className="p-2.5 rounded-full bg-sky-500 hover:bg-sky-600 text-white transition">
                  <Send className="w-4 h-4" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => showToast('Voice recording is not available in offline mode yet.')}
                  className={`p-2.5 rounded-full ${t.hover} text-sky-500`}
                  title="Send Voice Note"
                >
                  <Mic className="w-5 h-5" />
                </button>
              )}
            </form>
          </>
        )}
      </main>

      {/* RIGHT CHAT INFO PANEL */}
      {activeView === 'chats' && activeChat && rightPanelOpen && (
        <aside className={`hidden lg:flex w-72 flex-shrink-0 border-l flex-col overflow-y-auto ${t.panel}`}>
          <div className="p-4 flex items-center justify-between border-b border-inherit">
            <span className="font-semibold text-sm">Chat Info</span>
            <button onClick={() => setRightPanelOpen(false)} className={`p-1 rounded-full ${t.hover}`}>
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="p-6 flex flex-col items-center text-center border-b border-inherit">
            <Avatar src={activeChat.avatar} name={activeChat.name} type={activeChat.type} size="xl" />
            <h2 className="mt-3 font-semibold text-base">{activeChat.name}</h2>
            <div className={`text-xs ${t.muted}`}>{activeChat.lastSeen}</div>
          </div>
          <div className="p-4 space-y-4 text-sm">
            <div>
              <div className={`text-xs font-medium ${t.muted}`}>Bio</div>
              <p className="mt-1">{activeChat.bio}</p>
            </div>
            <div>
              <div className={`text-xs font-medium ${t.muted}`}>Username</div>
              <div className="mt-1 text-sky-500">@{activeChat.username}</div>
            </div>
            <div>
              <div className={`text-xs font-medium ${t.muted}`}>Messages</div>
              <div className="mt-1">{activeChat.messages.length} total</div>
            </div>
          </div>
        </aside>
      )}

      {/* POLL MODAL */}
      {pollModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <form onSubmit={handleCreatePoll} className={`w-full max-w-md rounded-2xl p-5 space-y-4 shadow-2xl ${t.card}`}>
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-base">Create Poll</h3>
              <button type="button" onClick={() => setPollModalOpen(false)}>
                <X className="w-5 h-5" />
              </button>
            </div>
            <input
              value={pollQuestion}
              onChange={(e) => setPollQuestion(e.target.value)}
              placeholder="Ask a question..."
              className={`w-full px-3 py-2 rounded-xl text-sm outline-none ${t.input}`}
            />
            <div className="space-y-2">
              {pollOptions.map((opt, idx) => (
                <input
                  key={idx}
                  value={opt}
                  onChange={(e) =>
                    setPollOptions((prev) => prev.map((o, i) => (i === idx ? e.target.value : o)))
                  }
                  placeholder={`Option ${idx + 1}`}
                  className={`w-full px-3 py-2 rounded-xl text-sm outline-none ${t.input}`}
                />
              ))}
              {pollOptions.length < 5 && (
                <button
                  type="button"
                  onClick={() => setPollOptions((prev) => [...prev, ''])}
                  className="text-xs text-sky-500 font-medium flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" /> Add option
                </button>
              )}
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setPollModalOpen(false)} className={`px-4 py-2 rounded-xl text-sm ${t.hover}`}>
                Cancel
              </button>
              <button type="submit" className="px-4 py-2 rounded-xl bg-sky-500 text-white text-sm font-medium">
                Create Poll
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
