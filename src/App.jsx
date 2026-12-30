import React, { useEffect, useMemo, useState } from 'react';
import RegisterPage from "./components/RegisterPage";
import { Home, ListTodo, Users, Gamepad2, ChartNoAxesCombined, UserRound, Plus, Search, Bell, Leaf, Check, Clock3, CalendarDays, Flame, Sparkles, ChevronRight, MoreHorizontal, X, Trash2, Pencil, Trophy, Heart, Sprout, Sun, Moon, Send, Dice5, Palette, Brain, CircleDot, RotateCcw, Star, Smile, ArrowLeft, CheckCircle2, BellRing, HeartPulse, Timer, History, ChevronLeft, ChevronRight as Right, CalendarCheck, LockKeyhole } from 'lucide-react';
import LoginPage from "./components/LoginPage";
import {
  getProtectedData,
  getMyTasks,
  createTask,
  updateTask,
  completeTask,
  deleteTask,
  updateMyProfile,
  sendFriendRequest,
  getReceivedFriendRequests,
  getSentFriendRequests,
  acceptFriendRequest,
  rejectFriendRequest,
  getMyFriends,
  removeFriend,
  createSharedTask,
  getMySharedTasks,
  updateSharedTaskProgress,
  createEvent,
  getMyEvents,
  updateEvent,
  deleteEvent,
  getMyHistory,
  getMyPeriods,
  createPeriod,
  updatePeriod,
  deletePeriod,
  createReminder,
  getMyReminders,
  updateReminder,
  completeReminder,
  deleteReminder
} from "./services/api";

const starterTasks = [
  { id: 1, title: 'Morning walk', category: 'Personal', time: '7:00 AM', priority: 'Low', done: true, date: new Date().toISOString().slice(0,10) },
  { id: 2, title: 'Practise Java for 45 minutes', category: 'Learning', time: '10:00 AM', priority: 'High', done: false, date: new Date().toISOString().slice(0,10) },
  { id: 3, title: 'Finish the Together UI design', category: 'Work', time: '2:00 PM', priority: 'High', done: false, date: new Date().toISOString().slice(0,10) },
  { id: 4, title: 'Read 10 pages', category: 'Personal', time: '6:00 PM', priority: 'Medium', done: false, date: new Date().toISOString().slice(0,10) },
];

const nav = [
  {id:'home',label:'Overview',icon:Home},
  {id:'tasks',label:'My tasks',icon:ListTodo},
  {id:'shared',label:'Shared tasks',icon:Users},
  {id:'calendar',label:'Calendar',icon:CalendarDays},
  {id:'reminders',label:'Reminders',icon:BellRing},
  {id:'period',label:'Period tracker',icon:HeartPulse},
  {id:'countdown',label:'Countdown',icon:Timer},
  {id:'history',label:'History',icon:History},
  {id:'friends',label:'Friends',icon:Users},
  {id:'play',label:'Play zone',icon:Gamepad2},
  {id:'progress',label:'My progress',icon:ChartNoAxesCombined}
];


const games = [
  {
    id: 'treasure',
    name: 'Treasure Hunt',
    desc: 'Explore a mysterious island and discover hidden gems.',
    emoji: '🗺️',
    color: 'peach',
    tag: 'Solo or 2 players'
  },
  {
    id: 'bubble',
    name: 'Bubble Shooter',
    desc: 'Match colourful bubbles, clear clusters and score points.',
    emoji: '🫧',
    color: 'mint',
    tag: 'Solo or 2 players'
  },
  {
    id: 'escape',
    name: 'Escape Room',
    desc: 'Crack three riddles and escape before time runs out.',
    emoji: '🗝️',
    color: 'lavender',
    tag: '3-minute puzzle'
  },
  {
    id: 'tic',
    name: 'Tic-Tac-Toe',
    desc: 'Challenge a friend or test your skills against the computer.',
    emoji: '⭕',
    color: 'yellow',
    tag: 'Solo or 2 players'
  },
];

const readTasks = () => { try { return JSON.parse(localStorage.getItem('together_tasks')) || starterTasks; } catch { return starterTasks; } };
const formatBackendTask = (task) => ({
  id: task.id,
  title: task.title,
  description: task.description || "",
  category: task.category || "Personal",
  time: task.time || "Anytime",
  priority: task.priority || "Medium",
  done: task.completed,
  date: task.dueDate ||
    task.createdAt?.slice(0, 10) ||
    new Date().toISOString().slice(0, 10)
});

function App(){
  const [page,setPage]=useState('home');
  const [tasks, setTasks] = useState([]);
  const [taskLoading, setTaskLoading] = useState(false);
  const [taskError, setTaskError] = useState("");
  const [query,setQuery]=useState('');
  const [showAdd,setShowAdd]=useState(false);
  const [editing,setEditing]=useState(null);
  const [selectedGame,setSelectedGame]=useState(null);
  const [dark,setDark]=useState(false);
  const [toast,setToast]=useState('');
  const language='en';
  const [reminders, setReminders] = useState([]);
  const [remindersLoading, setRemindersLoading] = useState(true);
  const [events,setEvents]=useState([]);

 useEffect(() => {
  const loadEvents = async () => {
    try {
      const data = await getMyEvents();
      setEvents(data || []);
    } catch (error) {
      console.error("Unable to load events:", error);
    }
  };

  loadEvents();
}, []);

  useEffect(() => {
  const loadReminders = async () => {
    try {
      const data = await getMyReminders();

      setReminders(
        (data || []).map(reminder => ({
          id: reminder.id,
          text: reminder.title,
          when: reminder.reminderTime,
          repeat: reminder.repeatType || "Never",
          done: reminder.completed
        }))
      );
    } catch (error) {
      console.error("Unable to load reminders:", error);
    } finally {
      setRemindersLoading(false);
    }
  };

  loadReminders();
}, []);
  const [authPage, setAuthPage] = useState(() =>
  sessionStorage.getItem("togetherToken") ? "app" : "welcome"
);

  const [currentUser, setCurrentUser] = useState(() => {
  try {
    return JSON.parse(sessionStorage.getItem("togetherUser") || "null");
  } catch {
    return null;
  }
});

  useEffect(() => {
  const token = sessionStorage.getItem("togetherToken");

  if (!token) return;

  const restoreSession = async () => {
    try {
      await getProtectedData();
      setAuthPage("app");
    } catch (error) {
      console.error("Session expired:", error);

      sessionStorage.removeItem("togetherToken");
      sessionStorage.removeItem("togetherUser");

      setCurrentUser(null);
      setAuthPage("welcome");
    }
  };

  restoreSession();
}, []);


  useEffect(()=>{if(toast){const t=setTimeout(()=>setToast(''),2400);return()=>clearTimeout(t)}},[toast]);
  const [notificationPermission,setNotificationPermission]=useState(()=>('Notification' in window?Notification.permission:'unsupported'));
  const [notifiedIds,setNotifiedIds]=useState(()=>{try{return JSON.parse(localStorage.getItem('together_notified')||'{}')}catch{return {}}});
  useEffect(()=>{localStorage.setItem('together_notified',JSON.stringify(notifiedIds))},[notifiedIds]);
  useEffect(()=>{
    if(!('Notification' in window)||Notification.permission!=='granted')return;
    const check=()=>{const now=Date.now();reminders.forEach(r=>{const due=new Date(r.when).getTime();if(!due||due>now)return;const stamp=String(due);let sent={};try{sent=JSON.parse(localStorage.getItem('together_notified')||'{}')}catch{}if(sent[r.id]===stamp)return;try{sent[r.id]=stamp;localStorage.setItem('together_notified',JSON.stringify(sent));setNotifiedIds(sent);new Notification('Together reminder',{body:r.text,icon:'/favicon.ico'});setToast(`Reminder: ${r.text}`);if(r.repeat&&r.repeat!=='Never'){const next=new Date(due);do{if(r.repeat==='Daily')next.setDate(next.getDate()+1);else if(r.repeat==='Weekly')next.setDate(next.getDate()+7);else if(r.repeat==='Monthly')next.setMonth(next.getMonth()+1)}while(next.getTime()<=now);setReminders(old=>old.map(x=>x.id===r.id?{...x,when:`${next.getFullYear()}-${String(next.getMonth()+1).padStart(2,'0')}-${String(next.getDate()).padStart(2,'0')}T${String(next.getHours()).padStart(2,'0')}:${String(next.getMinutes()).padStart(2,'0')}`}:x))}}catch{}})};
    check();const id=setInterval(check,15000);return()=>clearInterval(id);
  },[reminders,notifiedIds]);
  useEffect(() => {
  if (authPage !== "app") return;

  const loadTasks = async () => {
    try {
      setTaskLoading(true);
      setTaskError("");

      const backendTasks = await getMyTasks();

      const formattedTasks = backendTasks.map(formatBackendTask);
      setTasks(formattedTasks);

    } catch (error) {
      console.error("Unable to load tasks:", error);
      setTaskError(error.message);
      setToast("Unable to load your tasks. Please try again.");
    } finally {
      setTaskLoading(false);
    }
  };

  loadTasks();
}, [authPage]);


  const enableNotifications=async()=>{if(!('Notification' in window)){setNotificationPermission('unsupported');setToast('This browser does not support notifications.');return}const permission=await Notification.requestPermission();setNotificationPermission(permission);setToast(permission==='granted'?'Notifications enabled! Keep Together open for reminders.': 'Notifications were not allowed by the browser.');};
  const today=new Date().toISOString().slice(0,10);
  const todays=tasks.filter(t=>t.date===today);
  const done=todays.filter(t=>t.done).length;
  const pct=todays.length?Math.round(done/todays.length*100):0;
const addTask = async (task) => {
  try {
    setTaskError("");

    const taskData = {
      title: task.title,
      description: task.description || "",
      category: task.category,
      time: task.time || "Anytime",
      priority: task.priority,
      dueDate: task.date || null
    };

    let savedTask;

    if (editing) {
      savedTask = await updateTask(editing.id, taskData);

      setTasks(old =>
        old.map(t =>
          t.id === editing.id
            ? formatBackendTask(savedTask)
            : t
        )
      );

      setToast("Task updated successfully! 🌱");
    } else {
      savedTask = await createTask(taskData);

      setTasks(old => [
        formatBackendTask(savedTask),
        ...old
      ]);

      setToast("Your task was saved! 🌱");
    }

    setShowAdd(false);
    setEditing(null);

  } catch (error) {
    console.error("Unable to save task:", error);
    setTaskError(error.message);
    setToast(error.message || "Unable to save task. Please try again.");
  }
};
  const toggle = async (id) => {
  try {
    setTaskError("");

    const updatedTask = await completeTask(id);

    setTasks(old =>
      old.map(t =>
        t.id === id
          ? formatBackendTask(updatedTask)
          : t
      )
    );

    setToast("Task completed! Great job! 🎉");

  } catch (error) {
    console.error("Unable to complete task:", error);
    setTaskError(error.message);
    setToast(error.message || "Unable to complete task.");
  }
};
 const remove = async (id) => {
  try {
    setTaskError("");

    await deleteTask(id);

    setTasks(old => old.filter(t => t.id !== id));

    setToast("Task deleted successfully!");

  } catch (error) {
    console.error("Unable to delete task:", error);
    setTaskError(error.message);
    setToast(error.message || "Unable to delete task.");
  }
};
  const openEdit=(task)=>{setEditing(task);setShowAdd(true)};
  const go=(id)=>{setPage(id);setSelectedGame(null)};
  

if (authPage === "welcome") {
  return (
    <div className="auth-container">
      <div className="auth-card">
        <h1>Together 🌱</h1>
        <p>Grow, achieve and play together.</p>

        <button onClick={() => setAuthPage("register")}>
          Create an account
        </button>

        <button
          className="welcome-login"
          onClick={() => setAuthPage("login")}
        >
          Already have an account? Login
        </button>
      </div>
    </div>
  );
}

if (authPage === "register") {
  return (
    <RegisterPage
      onRegisterSuccess={() => setAuthPage("login")}
    />
  );
}

if (authPage === "login") {
  return (
    <LoginPage
      onLoginSuccess={async (data) => {
        try {
          const protectedData = await getProtectedData();

          console.log("Protected API response:", protectedData);

          sessionStorage.setItem(
  "togetherUser",
  JSON.stringify({
    userId: data.userId,
    name: data.name,
    email: data.email
  })
);

setCurrentUser(data);
setAuthPage("app");
        } catch (error) {
          alert(error.message);
        }
      }}
      onShowRegister={() => setAuthPage("register")}
    />
  );
}

  
  return <div className={dark?'app dark':'app'}>
    <aside className="sidebar">
      <div className="brand"><div className="brand-mark"><Sprout size={23}/></div><div><b>together<span>.</span></b><small>grow • achieve • play</small></div></div>
      <div className="side-label">WORKSPACE</div>
      <nav>{nav.map(n=><button key={n.id} className={page===n.id?'nav-item active':'nav-item'} onClick={()=>go(n.id)}><n.icon size={18}/><span>{n.label}</span>{n.id==='tasks'&&<em>{todays.filter(t=>!t.done).length}</em>}</button>)}</nav>
      <div className="sidebar-note"><div className="note-leaf">🌿</div><b>Little by little</b><p>Small steps every day lead to beautiful things.</p><span>Keep growing ♡</span></div>
      <button className="profile-mini" onClick={()=>go('profile')}><div className="avatar">S</div><div><b>Sindula</b><small>My little space</small></div><MoreHorizontal size={18}/></button>
    </aside>
    <main className="main">
      <header className="topbar"><div className="mobile-brand"><Sprout/> together.</div><div className="breadcrumb">Your space <span>/</span> <b>{nav.find(n=>n.id===page)?.label || (page==='profile'?'Profile':selectedGame?.name || 'Play zone')}</b></div>
      <div className="top-actions">
        <button className="btn secondary" onClick={() => {
            sessionStorage.removeItem("togetherToken");
            sessionStorage.removeItem("togetherUser");
            setCurrentUser(null);
            setAuthPage("welcome");
            setPage("home");
          }}
          >
         Logout
        </button>
        <button className="icon-btn" aria-label="Toggle theme" onClick={()=>setDark(!dark)}>{dark?<Sun size={18}/>:<Moon size={18}/>}</button><button className="icon-btn notification" onClick={()=>setToast('You’re all caught up! 💛')}><Bell size={18}/><i/></button>
        <button
          className="avatar small"
          onClick={() => go('profile')}
          aria-label="Open profile"
          title="My Profile"
        >
          {(currentUser?.name || "S").charAt(0).toUpperCase()}
          </button>
         </div>  
        </header>
      {page==='home'&&<HomePage
        tasks={todays}
        done={done}
        pct={pct}
        reminders={reminders}
        events={events}
        onToggle={toggle}
        onAdd={() => {
       setEditing(null);
       setShowAdd(true);
     }}

     onNavigate={go}
     onGame={() => go('play')}
    userName={currentUser?.name}
  />}
      {page==='tasks'&&<TasksPage tasks={tasks} query={query} setQuery={setQuery} onToggle={toggle} onAdd={()=>{setEditing(null);setShowAdd(true)}} onEdit={openEdit} onDelete={remove}/>}
      {page==='calendar'&&<CalendarPage tasks={tasks} events={events} setEvents={setEvents} language={language}/> }
      {page==='reminders'&&<RemindersPage reminders={reminders} setReminders={setReminders} language={language} onToast={setToast} notificationPermission={notificationPermission} onEnableNotifications={enableNotifications}/> }
      {page==='period'&&<PeriodPage language={language}/> }
      {page==='countdown'&&<CountdownPage events={events} setEvents={setEvents} language={language}/> }
      {page==='history'&&<HistoryPage language={language}/> }
      {page==='friends'&&<FriendsPage onToast={setToast}/>}
      {page==='shared'&&<SharedTasksPage onToast={setToast}/>}
      {page==='play'&&<PlayPage selected={selectedGame} setSelected={setSelectedGame} onToast={setToast}/>}
      {page==='progress'&&<ProgressPage tasks={tasks} done={done} pct={pct}/>}
{page==='profile'&&
  <ProfilePage
    dark={dark}
    setDark={setDark}
    onToast={setToast}
    currentUser={currentUser}
    setCurrentUser={setCurrentUser}
  />
}
    </main>
    {showAdd&&<TaskModal task={editing} onClose={()=>{setShowAdd(false);setEditing(null)}} onSave={addTask}/>}
    {toast&&<div className="toast"><CheckCircle2 size={17}/>{toast}</div>}
  </div>
}

function PageHeading({eyebrow,title,desc,action}){return <div className="page-heading"><div><div className="eyebrow">{eyebrow}</div><h1>{title}</h1><p>{desc}</p></div>{action}</div>}
function HomePage({tasks,reminders,events,done,pct,onToggle,onAdd,onNavigate,onGame,userName}){ 
 const name=userName || "there"; 
 const upcomingReminders = (reminders || [])

  .filter(reminder => !reminder.done)
  .sort((a, b) => new Date(a.when) - new Date(b.when))
  .slice(0, 3);

  const upcomingEvents = (events || [])
  .filter(event =>
    event.target && new Date(event.target).getTime() > Date.now()
  )
  .sort((a, b) => new Date(a.target) - new Date(b.target))
  .slice(0, 3);

 const open=tasks.filter(t=>!t.done).slice(0,4);
 return (<div className="content"><PageHeading eyebrow="THURSDAY, NOVEMBER 20" title={`Good morning, ${name} ☀️`} desc="A fresh day is a fresh chance to grow." action={<button className="btn primary" onClick={onAdd}><Plus size={17}/> Add a task</button>}/>

  <section className="hero-card"><div className="hero-copy"><div className="hero-pill"><Sparkles size={14}/> YOUR DAILY REMINDER</div><h2>Make today<br/><i>count.</i></h2><p>You don't have to do it all. Just take one small step at a time.</p><button className="hero-link" onClick={()=>onNavigate('tasks')}>See my tasks <ChevronRight size={16}/></button></div><div className="hero-art"><div className="sun-disc"/><div className="hill hill-back"/><div className="hill hill-front"/><div className="flower f1">✿</div><div className="flower f2">✿</div><div className="flower f3">✿</div><div className="hero-bird">⌁</div></div></section>
  <div className="stats-grid"><Stat icon={CheckCircle2} label="Tasks completed" value={`${done}/${tasks.length}`} hint="You're showing up" color="mint"/><Stat icon={Flame} label="Daily progress" value={`${pct}%`} hint="Every step matters" color="peach"/><Stat icon={Heart} label="Your mood" value="Keep going" hint="Be kind to yourself" color="pink"/></div>
  <div className="section-row"><div><h2>Today's little goals</h2><p>A few things to make today meaningful.</p></div><button className="text-btn" onClick={()=>onNavigate('tasks')}>View all <ChevronRight size={15}/></button></div>
  <div className="home-columns"><div className="panel task-panel"><div className="panel-top"><b>My task list</b><span className="soft-count">{tasks.filter(t=>!t.done).length} left</span></div>{tasks.length===0?<Empty text="No tasks planned yet. Add one little goal!"/>:tasks.slice(0,5).map(t=><TaskRow key={t.id} task={t} onToggle={onToggle}/>)}<button className="add-inline" onClick={onAdd}><Plus size={16}/> Add another task</button></div>
   <div className="right-stack"><div className="panel progress-panel"><div className="panel-top"><b>Today's progress</b><span className="tiny-spark">✦</span></div><div className="progress-ring" style={{'--progress':`${pct*3.6}deg`}}><div><strong>{pct}%</strong><small>complete</small></div></div><p>{pct===100?'You did it! Make space for a little joy.':pct>=50?'Look at you go. Keep that gentle momentum!':'Every completed task is a win.'}</p></div><div className="play-promo"><div className="promo-emoji">🎠</div><div><b>Done for the day?</b><p>Your happy little break is waiting.</p><button onClick={onGame}>Visit play zone <ChevronRight size={14}/></button></div></div></div></div>
  <div className="section-row friends-title"><div><h2>Your circle of friends</h2><p>Good things are even better when shared.</p></div><button className="text-btn" onClick={()=>onNavigate('friends')}>Meet your circle <ChevronRight size={15}/></button></div><div className="friend-strip"><FriendMini initials="A" name="Anu" status="Finished 3 tasks" color="lavender"/><FriendMini initials="M" name="Meghana" status="Working on goals" color="peach"/><FriendMini initials="R" name="Ravi" status="Taking a little break" color="blue"/><button className="invite-card" onClick={()=>onNavigate('friends')}><span>＋</span><b>Invite a friend</b></button></div>
  
{/* Upcoming Reminders */}
<div className="panel">
  <div className="panel-top">
    <b>⏰ Upcoming Reminders</b>
    <button
      className="btn secondary"
      onClick={() => onNavigate("reminders")}
    >
      View all
    </button>
  </div>

  {upcomingReminders.length === 0 ? (
    <p className="soft-count">
      No upcoming reminders. Enjoy your day! 🌸
    </p>
  ) : (
    upcomingReminders.map(reminder => (
      <div className="reminder-item" key={reminder.id}>
        <div>
          <strong>{reminder.text}</strong>
          <p>{new Date(reminder.when).toLocaleString()}</p>
        </div>
      </div>
    ))
  )}
</div>

{/* Upcoming Events */}
<div className="panel">
  <div className="panel-top">
    <b>🎉 Upcoming Events</b>
    <button
      className="btn secondary"
      onClick={() => onNavigate("countdown")}
    >
      View all
    </button>
  </div>

  {upcomingEvents.length === 0 ? (
    <p className="soft-count">
      No upcoming events yet. Add a special moment! ✨
    </p>
  ) : (
     upcomingEvents.map(event => {
      const diff = new Date(event.target).getTime() - Date.now();
      const days = Math.floor(diff / 86400000);
      const hours = Math.floor((diff % 86400000) / 3600000);

 return (
        <div className="reminder-item" key={event.id}>
          <div>
            <strong>{event.title}</strong>
            <p>{days} days and {hours} hours remaining</p>
          </div>
        </div>
      );
    })
  )}
  </div>
 </div>
 );
}


function Stat({icon:Icon,label,value,hint,color}){return <div className="stat-card"><div className={`stat-icon ${color}`}><Icon size={18}/></div><div className="stat-label">{label}</div><strong>{value}</strong><small>{hint}</small></div>}
function TaskRow({task,onToggle,compact=false}){return <div className={`task-row ${task.done?'is-done':''}`}><button className="check-btn" onClick={()=>onToggle(task.id)} aria-label="Toggle task">{task.done&&<Check size={14}/>}</button><div className="task-info"><b>{task.title}</b><small><Clock3 size={12}/>{task.time||'Anytime'} <span>·</span> {task.category}</small></div><span className={`priority ${task.priority?.toLowerCase()}`}>{task.priority}</span></div>}
function FriendMini({initials,name,status,color}){return <div className="friend-mini"><div className={`friend-avatar ${color}`}>{initials}</div><div><b>{name}</b><small>{status}</small></div><span className="online-dot"/></div>}
function TasksPage({tasks,query,setQuery,onToggle,onAdd,onEdit,onDelete}){const [filter,setFilter]=useState('All');const filtered=tasks.filter(t=>(filter==='All'||(filter==='Completed'?t.done:!t.done))&&t.title.toLowerCase().includes(query.toLowerCase()));return <div className="content"><PageHeading eyebrow="YOUR PERSONAL PLANNER" title="My tasks 🌱" desc="A calm plan for everything you want to get done." action={<button className="btn primary" onClick={onAdd}><Plus size={17}/> New task</button>}/><div className="toolbar"><div className="search-box"><Search size={17}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Find a task..."/></div><div className="filter-tabs">{['All','Pending','Completed'].map(f=><button key={f} className={filter===f?'selected':''} onClick={()=>setFilter(f)}>{f}</button>)}</div></div><div className="panel all-tasks"><div className="panel-top"><b>{filter} tasks</b><span className="soft-count">{filtered.length} items</span></div>{filtered.length===0?<Empty text="Nothing here just yet. Try adding a task or changing your filter."/>:filtered.map(t=><div className="manage-task" key={t.id}><TaskRow task={t} onToggle={onToggle}/><div className="manage-actions"><button onClick={()=>onEdit(t)} title="Edit"><Pencil size={15}/></button><button onClick={()=>onDelete(t.id)} title="Delete"><Trash2 size={15}/></button></div></div>)}</div></div>}
function TaskModal({task,onClose,onSave}){const [title,setTitle]=useState(task?.title||'');const [category,setCategory]=useState(task?.category||'Personal');
const [time,setTime]=useState(
  task?.time && task.time !== "Anytime" ? task.time : ""
);
  const [priority,setPriority]=useState(task?.priority||'Medium');const [date,setDate]=useState(task?.date||new Date().toISOString().slice(0,10));return <div className="modal-backdrop" onMouseDown={e=>e.target===e.currentTarget&&onClose()}><form className="task-modal" onSubmit={e=>{e.preventDefault();if(title.trim())onSave({title:title.trim(),category,time:time||'Anytime',priority,date,done:task?.done||false})}}><div className="modal-head"><div><div className="eyebrow">A LITTLE STEP</div><h2>{task?'Edit task':'Add a new task'}</h2></div><button type="button" className="icon-btn" onClick={onClose}><X size={19}/></button></div><label>What would you like to do?<input autoFocus value={title} onChange={e=>setTitle(e.target.value)} placeholder="e.g. Practise Java for 30 minutes" required/></label><div className="form-two"><label>Category<select value={category} onChange={e=>setCategory(e.target.value)}><option>Personal</option><option>Learning</option><option>Work</option><option>Health</option><option>Friends</option></select></label><label>Priority<select value={priority} onChange={e=>setPriority(e.target.value)}><option>Low</option><option>Medium</option><option>High</option></select></label></div><div className="form-two"><label>Time<input type="time" value={time} onChange={e=>setTime(e.target.value)}/></label><label>Date<input type="date" value={date} onChange={e=>setDate(e.target.value)}/></label></div><div className="modal-actions"><button type="button" className="btn ghost" onClick={onClose}>Cancel</button><button className="btn primary" type="submit"><Plus size={16}/>{task?'Save changes':'Add task'}</button></div></form></div>}

function FriendsPage({ onToast }) {
  const [email, setEmail] = useState("");
  const [friends, setFriends] = useState([]);
  const [received, setReceived] = useState([]);
  const [sent, setSent] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);
  const [sending, setSending] = useState(false);

  // Load friends and pending requests from backend
  const loadFriendsData = async () => {
    try {
      setLoading(true);

      const [friendData, receivedData, sentData] =
        await Promise.all([
          getMyFriends(),
          getReceivedFriendRequests(),
          getSentFriendRequests()
        ]);

      setFriends(friendData || []);
      setReceived(receivedData || []);
      setSent(sentData || []);

    } catch (error) {
      onToast(error.message || "Unable to load friends.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadFriendsData();
  }, []);

  // Send a friend request
  const handleSendRequest = async (e) => {
    e.preventDefault();

    if (!email.trim()) return;

    try {
      setSending(true);

      await sendFriendRequest(email.trim());

      setEmail("");
      onToast("Friend request sent successfully! 💛");

      await loadFriendsData();

    } catch (error) {
      onToast(error.message || "Unable to send friend request.");
    } finally {
      setSending(false);
    }
  };

  // Accept or reject a request
  const handleRequestResponse = async (requestId, action) => {
    try {
      setBusyId(requestId);

      if (action === "accept") {
        await acceptFriendRequest(requestId);
        onToast("Friend request accepted! 🌷");
      } else {
        await rejectFriendRequest(requestId);
        onToast("Friend request rejected.");
      }

      await loadFriendsData();

    } catch (error) {
      onToast(error.message || "Unable to process request.");
    } finally {
      setBusyId(null);
    }
  };

  // Remove an accepted friend
const handleRemoveFriend = async (friendId, friendName) => {
  const confirmed = window.confirm(
    `Are you sure you want to remove ${friendName} from your friends?`
  );

  if (!confirmed) return;

  try {
    setBusyId(friendId);

    await removeFriend(friendId);

    onToast(`${friendName} removed from your circle.`);

    await loadFriendsData();

  } catch (error) {
    onToast(error.message || "Unable to remove friend.");
  } finally {
    setBusyId(null);
  }
};

  return (
    <div className="content">

      <PageHeading
        eyebrow="BETTER TOGETHER"
        title="Your circle 💛"
        desc="Connect with friends and celebrate little wins together."
      />

      <div className="friends-hero">
        <div>
          <div className="hero-pill">YOUR LITTLE COMMUNITY</div>
          <h2>
            Grow together,
            <br />
            <i>one day at a time.</i>
          </h2>
          <p>
            Invite your favourite people and build your circle.
          </p>
        </div>

        <div className="friends-illustration">
          🌼<span>🌱</span><b>♡</b>
        </div>
      </div>

      {/* Send friend request */}
      <div className="panel invite-panel">
        <div className="invite-icon">
          <Send />
        </div>

        <div>
          <b>Invite a friend</b>
          <p>Enter your friend's registered Together email address.</p>

          <form onSubmit={handleSendRequest}>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter friend's email"
              required
            />

            <button
              className="btn primary"
              type="submit"
              disabled={sending}
            >
              <Plus size={16} />
              {sending ? "Sending..." : "Send request"}
            </button>
          </form>
        </div>
      </div>

      {loading ? (
        <div className="panel">
          <p>Loading your friends...</p>
        </div>
      ) : (
        <>
          {/* Incoming requests */}
          <div className="section-row">
            <div>
              <h2>Friend requests</h2>
              <p>People who would like to connect with you.</p>
            </div>
            <span className="soft-count">
              {received.length} pending
            </span>
          </div>

          <div className="panel all-tasks">
            {received.length === 0 ? (
              <Empty text="No new friend requests right now." />
            ) : (
              received.map((request) => (
                <div className="manage-task" key={request.id}>
                  <div className="task-info">
                    <b>{request.senderName}</b>
                    <small>Wants to connect with you</small>
                  </div>

                  <div className="manage-actions">
                    <button
                      className="btn primary"
                      disabled={busyId === request.id}
                      onClick={() =>
                        handleRequestResponse(request.id, "accept")
                      }
                    >
                      Accept
                    </button>

                    <button
                      className="btn ghost"
                      disabled={busyId === request.id}
                      onClick={() =>
                        handleRequestResponse(request.id, "reject")
                      }
                    >
                      Reject
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Sent requests */}
          <div className="section-row">
            <div>
              <h2>Sent requests</h2>
              <p>Invitations waiting for a response.</p>
            </div>
            <span className="soft-count">{sent.length} sent</span>
          </div>

          <div className="panel all-tasks">
            {sent.length === 0 ? (
              <Empty text="You haven't sent any pending requests." />
            ) : (
              sent.map((request) => (
                <div className="manage-task" key={request.id}>
                  <div className="task-info">
                    <b>{request.receiverName}</b>
                    <small>Request pending</small>
                  </div>
                  <span className="soft-count">Pending</span>
                </div>
              ))
            )}
          </div>

          {/* Accepted friends */}
          <div className="section-row">
            <div>
              <h2>People in your circle</h2>
              <p>Your accepted Together friends.</p>
            </div>
            <span className="soft-count">
              {friends.length} friends
            </span>
          </div>

          <div className="members-grid">
            {friends.length === 0 ? (
              <Empty text="Your circle is waiting to grow. Send a friend request to get started! 🌱" />
            ) : (
              friends.map((friend) => (
                <div className="member-card" key={friend.id}>
  <div className="friend-avatar large lavender">
    {friend.name?.charAt(0).toUpperCase() || "F"}
  </div>

  <b>{friend.name}</b>
  <small>Connected friend 💛</small>
  <p>{friend.email}</p>

  <button
    className="btn ghost"
    disabled={busyId === friend.id}
    onClick={() => handleRemoveFriend(friend.id, friend.name)}
  >
    <Trash2 size={15} />
    {busyId === friend.id ? "Removing..." : "Remove friend"}
  </button>
</div>
              ))
            )}
          </div>
        </>
      )}

    </div>
  );
}


function SharedTasksPage({ onToast }) {
  const [friends, setFriends] = useState([]);
  const [sharedTasks, setSharedTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [busyId, setBusyId] = useState(null);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("Personal");
  const [dueDate, setDueDate] = useState("");
  const [friendId, setFriendId] = useState("");

  const loadSharedData = async () => {
    try {
      setLoading(true);

      const [friendData, taskData] = await Promise.all([
        getMyFriends(),
        getMySharedTasks()
      ]);

      setFriends(friendData || []);
      setSharedTasks(taskData || []);

    } catch (error) {
      onToast(error.message || "Unable to load shared tasks.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSharedData();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();

    if (!title.trim() || !friendId) {
      onToast("Please enter a title and select a friend.");
      return;
    }

    try {
      setCreating(true);

      await createSharedTask({
        title: title.trim(),
        description: description.trim(),
        category,
        dueDate: dueDate || null,
        friendId: Number(friendId)
      });

      setTitle("");
      setDescription("");
      setCategory("Personal");
      setDueDate("");
      setFriendId("");

      onToast("Shared task created successfully! 💛");

      await loadSharedData();

    } catch (error) {
      onToast(error.message || "Unable to create shared task.");
    } finally {
      setCreating(false);
    }
  };

  const handleProgress = async (task) => {
    try {
      setBusyId(task.id);

      const updatedTask = await updateSharedTaskProgress(
        task.id,
        !task.myCompleted
      );

      setSharedTasks(previous =>
        previous.map(item =>
          item.id === updatedTask.id ? updatedTask : item
        )
      );

      onToast(
        updatedTask.myCompleted
          ? "Your progress is completed! 🌷"
          : "Your task progress was updated."
      );

    } catch (error) {
      onToast(error.message || "Unable to update progress.");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="content">

      <PageHeading
        eyebrow="GROW TOGETHER"
        title="Shared tasks 💛"
        desc="Small goals become special when you achieve them together."
      />

      <div className="panel invite-panel">
        <div className="invite-icon">
          <Plus />
        </div>

        <div>
          <b>Create a shared task</b>
          <p>Choose an accepted friend and start working together.</p>

          <form onSubmit={handleCreate}>

            <input
              type="text"
              placeholder="Enter task title"
              value={title}
              onChange={e => setTitle(e.target.value)}
              maxLength={200}
              required
            />

            <textarea
              placeholder="Add a description (optional)"
              value={description}
              onChange={e => setDescription(e.target.value)}
              maxLength={1000}
            />

            <select
              value={friendId}
              onChange={e => setFriendId(e.target.value)}
              required
            >
              <option value="">Select a friend</option>
              {friends.map(friend => (
                <option key={friend.id} value={friend.id}>
                  {friend.name}
                </option>
              ))}
            </select>

            <select
              value={category}
              onChange={e => setCategory(e.target.value)}
            >
              <option value="Personal">Personal</option>
              <option value="Study">Study</option>
              <option value="Work">Work</option>
              <option value="Fitness">Fitness</option>
              <option value="Other">Other</option>
            </select>

            <label>Due date</label>
            <input
              type="date"
              value={dueDate}
              onChange={e => setDueDate(e.target.value)}
            />

            <button
              className="btn primary"
              type="submit"
              disabled={creating || friends.length === 0}
            >
              <Plus size={16} />
              {creating ? "Creating..." : "Create shared task"}
            </button>

            {friends.length === 0 && (
              <small>
                Add an accepted friend before creating a shared task.
              </small>
            )}

          </form>
        </div>
      </div>

      <div className="section-row">
        <div>
          <h2>Tasks we're doing together</h2>
          <p>Both friends have their own completion status.</p>
        </div>
        <span className="soft-count">
          {sharedTasks.length} tasks
        </span>
      </div>

      {loading ? (
        <div className="panel">
          <p>Loading shared tasks...</p>
        </div>
      ) : sharedTasks.length === 0 ? (
        <div className="panel">
          <Empty text="No shared tasks yet. Create your first goal together! 🌱" />
        </div>
      ) : (
        <div className="members-grid">

          {sharedTasks.map(task => (

            <div className="member-card" key={task.id}>

              <div className="hero-pill">
                🤝 {task.category || "Shared task"}
              </div>

              <h3>{task.title}</h3>

              <p>{task.description}</p>

              {task.dueDate && (
                <small>Due: {task.dueDate}</small>
              )}

              <div className="shared-progress-box">

  <div className="shared-progress-item">
    <b>Your progress</b>
    <p>
      {task.myCompleted ? "✅ Completed" : "⏳ In progress"}
    </p>
  </div>

  <div className="shared-progress-item">
    <b>Friend's progress</b>
    <p>
      {task.friendCompleted ? "✅ Completed" : "⏳ In progress"}
    </p>
  </div>

</div>

              <div>
                <b>Overall status</b>
                <p>
                  {task.completed
                    ? "🎉 Both completed!"
                    : "🌱 Waiting for both friends"}
                </p>
              </div>

              <button
                className="btn primary"
                disabled={busyId === task.id}
                onClick={() => handleProgress(task)}
              >
                {busyId === task.id
                  ? "Updating..."
                  : task.myCompleted
                    ? "Mark as incomplete"
                    : "Mark as completed"}
              </button>

            </div>
          ))}

        </div>
      )}

    </div>
  );
}

function Member({initials,name,detail,mood,color,percent}){return <div className="member-card"><div className={`friend-avatar large ${color}`}>{initials}</div><b>{name}</b><small>{mood}</small><div className="member-progress"><span style={{width:percent+'%'}}/></div><p>{detail}</p><button className="text-btn">Send encouragement <Heart size={14}/></button></div>}
function ProgressPage({tasks,done,pct}){const completed=tasks.filter(t=>t.done).length;const cats=['Learning','Personal','Work','Health'];return <div className="content"><PageHeading eyebrow="NOTICE YOUR GROWTH" title="Your progress 🌷" desc="Every small effort deserves to be noticed."/><div className="progress-summary"><div><span className="eyebrow">TODAY'S COMPLETION</span><strong>{pct}%</strong><p>{completed} of {tasks.length} tasks completed today</p></div><div className="big-ring" style={{'--progress':pct*3.6+'deg'}}><div><Trophy size={24}/><b>{completed}</b><small>completed</small></div></div></div><div className="section-row"><div><h2>Your little wins</h2><p>A snapshot of today's activity.</p></div></div><div className="stats-grid progress-stats"><Stat icon={CheckCircle2} label="Completed" value={completed} hint="Tasks checked off" color="mint"/><Stat icon={Clock3} label="Still in progress" value={tasks.length-completed} hint="No rush, keep going" color="peach"/><Stat icon={Star} label="Consistency" value="Growing" hint="One day at a time" color="yellow"/></div><div className="panel category-panel"><div className="panel-top"><b>Tasks by category</b><span className="soft-count">Today</span></div>{cats.map((c,i)=>{const count=tasks.filter(t=>t.category===c).length;return <div className="category-line" key={c}><span>{c}</span><div className="bar-track"><i style={{width:(tasks.length?count/tasks.length*100:0)+'%'}}/></div><b>{count}</b></div>})}</div><p className="gentle-note">🌿 Remember: rest is productive too. Your worth is not measured by a checklist.</p></div>}

function ProfilePage({
  dark,
  setDark,
  onToast,
  currentUser,
  setCurrentUser
}) {
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(currentUser?.name || "");
  const [email, setEmail] = useState(currentUser?.email || "");
  const [saving, setSaving] = useState(false);

  async function handleSaveProfile(e) {
    e.preventDefault();

    if (!name.trim() || !email.trim()) {
      onToast("Please enter both name and email.");
      return;
    }

    try {
      setSaving(true);

      const updatedUser = await updateMyProfile({
        name: name.trim(),
        email: email.trim()
      });

      const userDetails = {
        userId: updatedUser.userId,
        name: updatedUser.name,
        email: updatedUser.email
      };

      sessionStorage.setItem(
        "togetherUser",
        JSON.stringify(userDetails)
      );

      setCurrentUser(userDetails);
      setName(updatedUser.name);
      setEmail(updatedUser.email);
      setEditing(false);

      onToast("Profile updated successfully!");
    } catch (error) {
      onToast(error.message || "Unable to update profile.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="content">
      <PageHeading
        eyebrow="YOUR LITTLE SPACE"
        title="Profile & settings"
        desc="Make Together feel like yours."
      />

      <div className="panel profile-card">
        <div className="avatar profile-avatar">
          {(currentUser?.name || "S").charAt(0).toUpperCase()}
        </div>

        {editing ? (
          <form onSubmit={handleSaveProfile}>
            <h2>Edit your profile</h2>

            <label>Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />

            <label>Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />

            <div className="profile-actions">
              <button
                className="btn primary"
                type="submit"
                disabled={saving}
              >
                {saving ? "Saving..." : "Save changes"}
              </button>

              <button
                className="btn secondary"
                type="button"
                onClick={() => {
                  setEditing(false);
                  setName(currentUser?.name || "");
                  setEmail(currentUser?.email || "");
                }}
              >
                Cancel
              </button>
            </div>
          </form>
        ) : (
          <>
            <h2>{currentUser?.name || "Together User"}</h2>
            <p>{currentUser?.email || "No email available"}</p>
            <p>Growing at my own pace 🌱</p>

            <button
              className="btn secondary"
              onClick={() => setEditing(true)}
            >
              Edit profile
            </button>
          </>
        )}
      </div>

      <div className="panel settings-panel">
        <div className="setting-row">
          <div>
            <b>Appearance</b>
            <small>Choose a cosy theme for your space.</small>
          </div>

          <button
            className="btn secondary"
            onClick={() => setDark(!dark)}
          >
            {dark ? <Sun size={16} /> : <Moon size={16} />}
            {dark ? "Light mode" : "Dark mode"}
          </button>
        </div>

        <div className="setting-row">
          <div>
            <b>Browser notifications</b>
            <small>
              Enable reminders from the Reminders page while Together is open.
            </small>
          </div>
          <span className="coming-soon">Browser permission</span>
        </div>

        <div className="setting-row">
          <div>
            <b>Account & privacy</b>
            <small>Your personal data is stored in your Together account.</small>
          </div>
          <span className="coming-soon">Account protected</span>
        </div>
      </div>
    </div>
  );
}

function PlayPage({selected,setSelected,onToast}){return <div className="content"><PageHeading eyebrow="A LITTLE BREAK FOR YOU" title="The happy play zone 🎠" desc="Pick an adventure, solve a puzzle or challenge a friend."/><div className="play-banner"><div><span className="hero-pill">PLAY • EXPLORE • CELEBRATE</span><h2>Make room for<br/><i>a little joy.</i></h2><p>Four carefully chosen games, each with a goal and a little challenge.</p></div><div className="banner-art">🪁<span>🌈</span><b>✿</b></div></div>{selected?<GameView game={selected} onBack={()=>setSelected(null)} onToast={onToast}/>:<><div className="section-row"><div><h2>Choose your adventure</h2><p>Each game includes a quick guide and a proper win condition.</p></div><span className="soft-count">4 games</span></div><div className="games-grid">{games.map(g=><button className="game-card" key={g.id} onClick={()=>setSelected(g)}><div className={`game-art ${g.color}`}><span>{g.emoji}</span><i>↗</i></div><div className="game-details"><div><b>{g.name}</b><small>{g.desc}</small></div><span className="game-tag">{g.tag}</span></div></button>)}</div></>}</div>}
function GameView({game,onBack,onToast}){return <div className="game-stage"><div className="game-stage-head"><button className="text-btn" onClick={onBack}><ArrowLeft size={16}/> All games</button><span className="soft-count">{game.name}</span></div>{game.id==='tic'?<TicGame/>:game.id==='bubble'?<BubbleShooter/>:game.id==='treasure'?<TreasureHunt/>:<EscapeRoom/>}</div>}
function GameGuide({title,steps}){const [open,setOpen]=useState(false);return <div className="game-guide"><button className="text-btn" onClick={()=>setOpen(v=>!v)}>{open?'Hide':'How to play'} <ChevronRight size={15} style={{transform:open?'rotate(90deg)':'none'}}/></button>{open&&<ol>{steps.map((s,i)=><li key={i}>{s}</li>)}</ol>}</div>}
function TicGame(){const [board,setBoard]=useState(Array(9).fill(''));const [turn,setTurn]=useState('X');const [mode,setMode]=useState('computer');const [scores,setScores]=useState({X:0,O:0});const wins=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
const winningLine = wins.find(line =>
  line.every(i => board[i] && board[i] === board[line[0]])
);
const winner = winningLine ? board[winningLine[0]] : null;
const draw=!winner&&board.every(Boolean);const finish=(b,next)=>{setBoard(b);setTurn(next)};const computerMove=(b)=>{const empty=b.map((v,i)=>v?null:i).filter(v=>v!==null);let pick=empty.find(i=>{const c=[...b];c[i]='O';return wins.some(w=>w.every(x=>c[x]==='O'))});if(pick===undefined)pick=empty.find(i=>{const c=[...b];c[i]='X';return wins.some(w=>w.every(x=>c[x]==='X'))});if(pick===undefined&&empty.includes(4))pick=4;if(pick===undefined)pick=empty[Math.floor(Math.random()*empty.length)];if(pick!==undefined)b[pick]='O';return b};const play=i=>{if(board[i]||winner||draw)return;let b=[...board];b[i]=turn;if(mode==='computer'&&turn==='X'){b=computerMove(b);finish(b,'X')}else finish(b,turn==='X'?'O':'X')};useEffect(()=>{if(winner)setScores(s=>({...s,[winner]:s[winner]+1}))},[winner]);const reset=()=>{setBoard(Array(9).fill(''));setTurn('X')};return <div className="mini-game"><div className="game-intro"><span>⭕</span><h3>Tic-Tac-Toe</h3><p>{winner?`${winner==='X'?'You':'Your opponent'} won this round!`:draw?'It is a draw. Play another round!':mode==='computer'?(turn==='X'?'Your turn — you are X.':'Computer is thinking…'):`Player ${turn==='X'?'1':'2'}'s turn`}</p></div><div className="game-mode"><button className={mode==='computer'?'chosen':''} onClick={()=>{setMode('computer');reset()}}>Vs computer</button><button className={mode==='friends'?'chosen':''} onClick={()=>{setMode('friends');reset()}}>2 players</button></div><div className="memory-meta"><span>You / X: {scores.X}</span><span>{mode==='computer'?'Computer':'Player 2'} / O: {scores.O}</span></div>
<div className="tic-board">{board.map((v,i)=><button key={i} onClick={()=>play(i)} className={[v==='X'?'x':v==='O'?'o':'', winningLine?.includes(i) ? 'winning-cell' : ''].join(' ') } disabled={!!v||!!winner||draw}>{v}</button>)}</div>

{(winner||draw)&&<div className="win-note">{winner?'🏆 Round complete!':'🤝 Well played!'}</div>}<button className="btn secondary" onClick={reset}><RotateCcw size={15}/> New round</button><GameGuide title="How to play" steps={['Choose to play against the computer or pass the device between two players.','Take turns marking a square: X goes first, then O.','Make a line of three horizontally, vertically or diagonally to win.']}/></div>}
function BubbleShooter(){const palette=['#e8a6b5','#e9c66f','#91bfa1','#9e9bd0','#8ebbd0'];const [grid,setGrid]=useState(()=>Array.from({length:5},(_,r)=>Array.from({length:8},(_,c)=>(r<3||Math.random()>.35)?Math.floor(Math.random()*palette.length):null)));const [aim,setAim]=useState(2);const [shots,setShots]=useState(0);const [cleared,setCleared]=useState(0);const [message,setMessage]=useState('Choose a colour and shoot a matching group.');const [next,setNext]=useState(0);const [mode,setMode]=useState('solo');const [turn,setTurn]=useState(0);const [playerScores,setPlayerScores]=useState([0,0]);const shoot=col=>{if(!grid.some(row=>row.some(Boolean)))return;const g=grid.map(r=>[...r]);let row=-1;for(let r=g.length-1;r>=0;r--){if(g[r][col]===null){row=r;break}}if(row===-1){setMessage('That column is full — choose another one.');return;}const color=palette[next];g[row][col]=next;let stack=[[row,col]],seen=new Set([`${row},${col}`]),group=[];while(stack.length){const [r,c]=stack.pop();group.push([r,c]);[[r-1,c],[r+1,c],[r,c-1],[r,c+1]].forEach(([nr,nc])=>{const k=`${nr},${nc}`;if(nr>=0&&nr<5&&nc>=0&&nc<8&&!seen.has(k)&&g[nr][nc]===next){seen.add(k);stack.push([nr,nc])}})}if(group.length>=3){group.forEach(([r,c])=>g[r][c]=null);setCleared(v=>v+group.length);if(mode==='friends')setPlayerScores(v=>v.map((n,i)=>i===turn?n+group.length:n));setMessage(`Nice shot! ${group.length} bubbles cleared.`)}else setMessage('Keep aiming — match 3 or more of the same colour.');setGrid(g);setShots(v=>v+1);setNext(Math.floor(Math.random()*palette.length));if(mode==='friends')setTurn(v=>1-v)};const reset=()=>{setGrid(Array.from({length:5},(_,r)=>Array.from({length:8},(_,c)=>(r<3||Math.random()>.35)?Math.floor(Math.random()*palette.length):null)));setShots(0);setCleared(0);setPlayerScores([0,0]);setTurn(0);setNext(Math.floor(Math.random()*palette.length));setMessage('New board! Clear as many bubbles as you can.')};return <div className="mini-game"><div className="game-intro"><span>🫧</span><h3>Bubble Shooter</h3><p>Match colours, clear clusters and beat your best score.</p></div><div className="game-mode"><button className={mode==='solo'?'chosen':''} onClick={()=>{setMode('solo');setTurn(0)}}>Solo</button><button className={mode==='friends'?'chosen':''} onClick={()=>{setMode('friends');setTurn(0)}}>2 players</button></div>{mode==='friends'&&<div className="memory-meta"><span>Player 1: {playerScores[0]}</span><span>Player 2: {playerScores[1]}</span></div>}<div className="bubble-score">Bubbles cleared <b>{cleared}</b> · Shots <b>{shots}</b>{mode==='friends'?` · Player ${turn+1}'s turn`:''}</div><div className="shooter-board">{grid.map((row,r)=><div className="shooter-row" key={r}>{row.map((v,c)=><button key={c} disabled={v===null} aria-label={`Bubble row ${r+1} column ${c+1}`} style={{background:v===null?'transparent':palette[v],visibility:v===null?'hidden':'visible'}} onClick={()=>shoot(c)}/>)}</div>)}</div><p className="turn-label">{message}</p><div className="shooter-controls"><span>Next bubble</span><button className="shooter-current" style={{background:palette[next]}} aria-label="Next bubble" onClick={()=>setNext((next+1)%palette.length)}/>{palette.map((p,i)=><button key={p} className={'palette-dot '+(aim===i?'selected':'')} style={{background:p}} onClick={()=>{setAim(i);setNext(i)}} aria-label={`Choose colour ${i+1}`}/>)}</div><button className="btn secondary" onClick={reset}><RotateCcw size={15}/> Restart level</button><GameGuide steps={['Tap a colour dot to choose your bubble.','Tap a column in the board to shoot into it.','Groups of three or more matching bubbles disappear and add to your score.','In 2-player mode, take turns after every shot; cleared bubbles count for the shooter.','Clear the board to complete the level.']}/></div>}
function TreasureHunt(){const [found,setFound]=useState([]);const [clues,setClues]=useState(0);const [mode,setMode]=useState('solo');const [turn,setTurn]=useState(0);const [scores,setScores]=useState([0,0]);const [hint,setHint]=useState('Tap the map tiles to explore. Three hidden treasures are waiting!');const treasures=[2,7,13];const [layout,setLayout]=useState(()=>Array.from({length:16},(_,i)=>({id:i,kind:treasures.includes(i)?'treasure':'empty'})));const explore=i=>{if(found.includes(i))return;const isTreasure=treasures.includes(i);setFound(v=>[...v,i]);setClues(v=>v+1);if(mode==='friends'){if(isTreasure)setScores(v=>v.map((n,p)=>p===turn?n+1:n));setTurn(v=>1-v)}setHint(isTreasure?'✨ You found a treasure! Keep exploring.':'🌿 Just a clue in the grass. Try another tile!')};const reset=()=>{setFound([]);setClues(0);setScores([0,0]);setTurn(0);setHint('A fresh map! Find all three hidden treasures.');setLayout(Array.from({length:16},(_,i)=>({id:i,kind:treasures.includes(i)?'treasure':'empty'})))};const total=found.filter(i=>treasures.includes(i)).length;return <div className="mini-game"><div className="game-intro"><span>🗺️</span><h3>Treasure Hunt</h3><p>Explore the island and uncover all three hidden treasures.</p></div><div className="game-mode"><button className={mode==='solo'?'chosen':''} onClick={()=>{setMode('solo');setTurn(0)}}>Solo hunt</button><button className={mode==='friends'?'chosen':''} onClick={()=>{setMode('friends');setTurn(0)}}>2 players</button></div>{mode==='friends'&&<div className="memory-meta"><span>Player 1: {scores[0]} gems</span><span>Player 2: {scores[1]} gems</span></div>}<div className="memory-meta"><span>Found: {total}/3 💎</span><span>{mode==='friends'?`Player ${turn+1}'s turn`:`Tiles explored: ${clues}/16`}</span></div><div className="treasure-map">{layout.map(tile=><button key={tile.id}
className={found.includes(tile.id)?  (tile.kind === 'treasure' ? 'explored treasure-found' :'explored') : ''} onClick={()=>explore(tile.id)} disabled={found.includes(tile.id)}>{found.includes(tile.id)?(tile.kind==='treasure'?'💎':'🌱'):'🌳'}</button>)}</div><div className="win-note">{total===3?'🏆 Island cleared! You found every treasure!':hint}</div><button className="btn secondary" onClick={reset}><RotateCcw size={15}/> Explore a new map</button><GameGuide steps={['The island has 16 hidden tiles. Tap a tile to search it.','Three tiles contain treasure gems. The others reveal a small nature clue.','Find all three gems to win the hunt.','In 2-player mode, take turns searching; each gem is a point for the player who finds it.','You can restart to play another round.']}/></div>}
function EscapeRoom(){const [room,setRoom]=useState(0);const [answers,setAnswers]=useState({});const [seconds,setSeconds]=useState(180);const [started,setStarted]=useState(false);const [complete,setComplete]=useState(false);
const puzzles = [
  {
    emoji: '🕰️',
    title: 'The Clock Room',
    clue: 'I have hands but cannot clap. I have a face but no eyes. What am I?',
    answer: 'clock',
    hint: 'You look at me to know the time.'
  },
  {
    emoji: '🔢',
    title: 'The Number Code',
    clue: 'Find the missing number: 3, 6, 9, 12, __',
    answer: '15',
    hint: 'Each number increases by 3.'
  },
  {
    emoji: '🔤',
    title: 'The Secret Letter',
    clue: 'You see me once in JUNE, twice in NOVEMBER, but not at all in MAY. What am I?',
    answer: 'e',
    hint: 'Look carefully at how the three month names are spelled.'
  }
];useEffect(()=>{if(!started||complete||seconds<=0)return;const t=setInterval(()=>setSeconds(s=>s-1),1000);return()=>clearInterval(t)},[started,complete,seconds]);const submit=()=>{const val=(answers[room]||'').trim().toLowerCase();if(val===puzzles[room].answer){if(room===2)setComplete(true);else setRoom(v=>v+1)}else setAnswers(a=>({...a,[`wrong${room}`]:'Not quite — read the clue again or use a hint.'}))};const reset=()=>{setRoom(0);setAnswers({});setSeconds(180);setStarted(false);setComplete(false)};return <div className="mini-game"><div className="game-intro"><span>🗝️</span><h3>Escape Room</h3><p>Solve three riddles together and unlock the exit before time runs out.</p></div><div className="escape-timer">⏳ {Math.floor(seconds/60)}:{String(seconds%60).padStart(2,'0')}</div>{!started&&!complete?<><p>Ready to enter the mystery room?</p><button className="btn primary" onClick={()=>setStarted(true)}>Start escape challenge</button></>:complete?<div className="win-note escape-win">🏆 You escaped! All three locks are open. Brilliant thinking!</div>:seconds===0?<div className="win-note">⏰ Time is up! Try the room again.</div>:<div className="escape-card"><div className="eyebrow">ROOM {room+1} OF 3</div><h4>{puzzles[room].emoji} {puzzles[room].title}</h4><p>{puzzles[room].clue}</p><input value={answers[room]||''} onChange={e=>setAnswers(a=>({...a,[room]:e.target.value,[`wrong${room}`]:''}))} onKeyDown={e=>e.key==='Enter'&&submit()} placeholder="Your answer"/><small>{answers[`wrong${room}`]||''}</small><div className="escape-actions"><button className="text-btn" onClick={()=>setAnswers(a=>({...a,[`hint${room}`]:true}))}>Need a hint?</button><button className="btn primary" onClick={submit}>Unlock</button></div>{answers[`hint${room}`]&&<p className="hint-text">Hint: {puzzles[room].hint}</p>}</div>}<button className="btn secondary" onClick={reset}><RotateCcw size={15}/> Restart escape room</button><GameGuide steps={['Press Start to begin the three-minute countdown.','Read each riddle and type your answer.','Use a hint if you get stuck. Correct answers unlock the next room.','Play cooperatively by passing the device between friends and solving each room together.','Solve all three to escape before the timer reaches zero.']}/></div>}

function localISO(d=new Date()){const x=new Date(d);return `${x.getFullYear()}-${String(x.getMonth()+1).padStart(2,'0')}-${String(x.getDate()).padStart(2,'0')}`}
function CalendarPage({tasks,events,setEvents,language,onToast}){const [month,setMonth]=useState(new Date());const [title,setTitle]=useState('');
const [date,setDate]=useState(localISO());
const [sharedTasks, setSharedTasks] = useState([]);

useEffect(() => {
  const loadSharedTasks = async () => {
    try {
      const data = await getMySharedTasks();
      setSharedTasks(data || []);
    } catch (error) {
      onToast?.(error.message || "Unable to load shared tasks.");
    }
  };

  loadSharedTasks();
}, []);
  const y=month.getFullYear(),m=month.getMonth();const first=new Date(y,m,1).getDay(),days=new Date(y,m+1,0).getDate();const key=(n)=>`${y}-${String(m+1).padStart(2,'0')}-${String(n).padStart(2,'0')}`;
const all = [
  ...tasks.map(t => ({
    ...t,
    date: t.date || t.dueDate,
    kind: "task"
  })),

  ...sharedTasks
    .filter(t => t.dueDate)
    .map(t => ({
      ...t,
      date: t.dueDate,
      kind: "shared"
    })),

  ...events.map(e => ({
    ...e,
    kind: "event"
  }))
];
return <div className="content"><PageHeading eyebrow="PLAN YOUR DAYS" title={language==='te'?'మీ క్యాలెండర్':'Your calendar 📅'} desc={language==='te'?'పనులు, ముఖ్యమైన రోజులు ఒకేచోట.':'See tasks and important dates in one calm place.'}/><div className="panel calendar-panel"><div className="calendar-head"><button className="icon-btn" onClick={()=>setMonth(new Date(y,m-1,1))}><ChevronLeft/></button><h2>{month.toLocaleDateString(language==='te'?'te-IN':'en-IN',{month:'long',year:'numeric'})}</h2><button className="icon-btn" onClick={()=>setMonth(new Date(y,m+1,1))}><Right/></button></div><div className="calendar-grid">{(language==='te'?['ఆది','సోమ','మంగళ','బుధ','గురు','శుక్ర','శని']:['Sun','Mon','Tue','Wed','Thu','Fri','Sat']).map(d=><b className="weekday" key={d}>{d}</b>)}{Array.from({length:first},(_,i)=><span key={'e'+i}/>)}{Array.from({length:days},(_,i)=>{const n=i+1,k=key(n),items=all.filter(a=>a.date===k);return <button key={k} className={'calendar-day '+(k===localISO()?'today':'')} onClick={()=>setDate(k)}><span>{n}</span>{items.length>0&&<i/>}</button>})}</div><div className="calendar-selected"><b>{new Date(date+'T12:00:00').toLocaleDateString(language==='te'?'te-IN':'en-IN',{weekday:'long',day:'numeric',month:'long'})}</b>{all.filter(a=>a.date===date).length===0?<p>{language==='te'?'ఈ రోజుకు ఏమీ షెడ్యూల్ కాలేదు.':'Nothing scheduled for this day.'}</p>:all.filter(a=>a.date===date).map((a,i)=>
<div className="calendar-event" key={`${a.kind}-${a.id || i}`}>
    <span>
      {a.kind === "task" ? "✓" :
       a.kind === "shared" ? "🤝" : "✿"}
    </span>

    <div>
      <b>{a.title}</b>
      <small>
        {a.kind === "task" ? "Personal task" :
         a.kind === "shared" ? "Shared task" : "Event"}
      </small>
    </div>
  </div>
)}    

</div></div><form className="panel inline-add" onSubmit={e=>{e.preventDefault();if(title.trim()){setEvents(old=>[...old,{id:Date.now(),title:title.trim(),date}]);setTitle('')}}}><b>{language==='te'?'ముఖ్యమైన ఈవెంట్ జోడించండి':'Add an important event'}</b><div className="form-two"><input value={title} onChange={e=>setTitle(e.target.value)} placeholder={language==='te'?'ఈవెంట్ పేరు':'Event name'} required/><input type="date" value={date} onChange={e=>setDate(e.target.value)}/></div><button className="btn primary"><Plus size={15}/> {language==='te'?'జోడించండి':'Add event'}</button></form></div>}
function RemindersPage({reminders,setReminders,language,onToast,notificationPermission,onEnableNotifications}){const [text,setText]=useState('');
const [sharedTasks, setSharedTasks] = useState([]);
const [dismissedSharedReminders, setDismissedSharedReminders] = useState([]);

useEffect(() => {
  const loadSharedTasks = async () => {
    try {
      const data = await getMySharedTasks();
      setSharedTasks(data || []);
    } catch (error) {
      onToast(error.message || "Unable to load shared reminders.");
    }
  };

  loadSharedTasks();
}, []);
const [when,setWhen]=useState('');const [repeat,setRepeat]=useState('Never');const permissionLabel=notificationPermission==='granted'?'Notifications enabled':notificationPermission==='denied'?'Blocked in browser':notificationPermission==='unsupported'?'Not supported':'Not enabled';

const today = new Date();
today.setHours(0, 0, 0, 0);

const tomorrow = new Date(today);
tomorrow.setDate(tomorrow.getDate() + 1);

const sharedDueReminders = sharedTasks.flatMap(task => {
  if (!task.dueDate || task.completed) return [];

  const dueDate = new Date(`${task.dueDate}T00:00:00`);
  dueDate.setHours(0, 0, 0, 0);

  const daysUntilDue = Math.round(
    (dueDate - today) / (1000 * 60 * 60 * 24)
  );

  if (daysUntilDue !== 0 && daysUntilDue !== 1) return [];

  return [{
    id: `${task.id}-${daysUntilDue}`,
    taskId: task.id,
    title: task.title,
    daysUntilDue,
    date: task.dueDate
  }];

});

const visibleSharedReminders = sharedDueReminders.filter(
  reminder => !dismissedSharedReminders.includes(reminder.id)
);

useEffect(() => {
  if (notificationPermission !== "granted") return;

  visibleSharedReminders.forEach((reminder) => {
    const notificationKey = `shared-reminder-${reminder.id}`;

    if (sessionStorage.getItem(notificationKey)) return;

    new Notification("Together – Shared Task Reminder", {
      body: `${reminder.title} is ${
        reminder.daysUntilDue === 0 ? "due today!" : "due tomorrow!"
      }`,
      icon: "/favicon.ico"
    });

    sessionStorage.setItem(notificationKey, "shown");
  });
}, [visibleSharedReminders, notificationPermission]);

return ( <div className="content"><PageHeading eyebrow="GENTLE NUDGES" title="Reminders 🔔" desc="A gentle nudge for the things that matter."/><div className="notification-setup"><div><b><BellRing size={17}/> Browser notifications</b><p>{permissionLabel}. Allow notifications to receive reminders while this app is open.</p></div><button className="btn secondary" onClick={onEnableNotifications} disabled={notificationPermission==='granted'}>{notificationPermission==='granted'?'Enabled':'Enable notifications'}</button></div>

<form
  className="panel inline-add"
  onSubmit={async (e) => {
    e.preventDefault();

    if (!text.trim() || !when) return;

    try {
      const savedReminder = await createReminder({
        title: text.trim(),
        description: "",
        reminderTime: when,
        repeatType: repeat
      });

      console.log("Selected repeat:", repeat);
      console.log("Saved reminder response:", savedReminder);
      console.log("Returned repeatType:", savedReminder.repeatType);

      setReminders(old => [
        {
          id: savedReminder.id,
          text: savedReminder.title,
          when: savedReminder.reminderTime,
          repeat: savedReminder.repeatType || "Never",
          done: savedReminder.completed
        },
        ...old
      ]);

      setText("");
      setWhen("");
      setRepeat("Never");

      onToast("Reminder saved successfully!");
    } catch (error) {
      onToast(error.message || "Unable to save reminder.");
    }
  }}
>
  <b>Create a reminder</b>

  <input
    value={text}
    onChange={e => setText(e.target.value)}
    placeholder="What should we remind you about?"
    required
  />

  <div className="form-two">
    <input
      type="datetime-local"
      value={when}
      onChange={e => setWhen(e.target.value)}
      required
    />

    <select
      value={repeat}
      onChange={e => setRepeat(e.target.value)}
    >
      <option>Never</option>
      <option>Daily</option>
      <option>Weekly</option>
      <option>Monthly</option>
    </select>
  </div>

  <button className="btn primary">
    <Plus size={15} /> Save reminder
  </button>
</form>


<div className="panel all-tasks">
  <div className="panel-top">
    <b>Your reminders</b>
    <span className="soft-count">
      {reminders.length} saved
    </span>
  </div>

  {reminders.length === 0 ? (
    <Empty text="No reminders yet. Create your first gentle nudge! 🌱" />
  ) : (
    reminders.map((reminder) => (
      <div className="reminder-item" key={reminder.id}>
        <div>
          <strong>{reminder.text}</strong>
          <p>
            {new Date(reminder.when).toLocaleString()}
          </p>
          <small>Repeat: {reminder.repeat}</small>
        </div>

        <button
          className="btn secondary"
          onClick={async () => {
            try {
              await deleteReminder(reminder.id);

              setReminders(old =>
                old.filter(item => item.id !== reminder.id)
              );

              onToast("Reminder deleted successfully!");
            } catch (error) {
              onToast(error.message || "Unable to delete reminder.");
            }
          }}
        >
          Delete
        </button>
      </div>
    ))
  )}
</div>


<div className="reminder-section">
  <h3>🤝 Shared Task Reminders</h3>

  {visibleSharedReminders.length === 0 ? (
    <p>No shared tasks are due today or tomorrow.</p>
  ) : (
    visibleSharedReminders.map((reminder) => (
      <div className="reminder-item" key={reminder.id}>
        <div>
          <strong>{reminder.title}</strong>
          <p>
            {reminder.daysUntilDue === 0
              ? "Due today!"
              : "Due tomorrow!"}
          </p>
        </div>

        <button
          onClick={() =>
            setDismissedSharedReminders(previous => [
              ...previous,
              reminder.id
            ])
          }
        >
          Dismiss
        </button>
      </div>
    ))
  )}
</div>

<p className="gentle-note">
  Important: reminders are checked while Together is open in this browser.
  If the tab/browser is closed or the device is asleep, notifications may
  not fire. Reliable background push notifications need a service worker
  and backend push service.
</p>
</div>
);
}



function PeriodPage({ language }) {
  const [logs, setLogs] = useState([]);
  const [start, setStart] = useState("");
  const [cycle, setCycle] = useState(28);
  const [length, setLength] = useState(5);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadPeriods = async () => {
      try {
        const data = await getMyPeriods();
        setLogs(data || []);
      } catch (err) {
        console.error("Unable to load period records:", err);
        setError(err.message || "Unable to load your period records.");
      } finally {
        setLoading(false);
      }
    };

    loadPeriods();
  }, []);

  const sortedLogs = [...logs].sort((a, b) =>
    b.startDate.localeCompare(a.startDate)
  );

  const latest = sortedLogs[0];

  const next = latest
    ? new Date(
        new Date(latest.startDate + "T12:00:00").getTime() +
        latest.cycleLength * 86400000
      )
    : null;

  const save = async (e) => {
    e.preventDefault();
    setError("");

    try {
      const newLog = await createPeriod({
        startDate: start,
        endDate: null,
        cycleLength: Number(cycle),
        periodLength: Number(length)
      });

      setLogs(old => [newLog, ...old]);
      setStart("");
    } catch (err) {
      setError(err.message || "Unable to save your period record.");
    }
  };

  const removeLog = async (id) => {
    try {
      await deletePeriod(id);
      setLogs(old => old.filter(log => log.id !== id));
    } catch (err) {
      setError(err.message || "Unable to delete this record.");
    }
  };

  return (
    <div className="content">
      <PageHeading
        eyebrow="YOUR PRIVATE SPACE"
        title={language === "te" ? "పీరియడ్ ట్రాకర్ 🌷" : "Period tracker 🌷"}
        desc="A private place to log your cycle and view estimates."
      />

      <div className="privacy-callout">
        <LockKeyhole size={18} />
        <span>
          <b>Private by design.</b> Your cycle records are securely linked
          to your account and are visible only to you. They are never shared
          with friends, shared tasks, or leaderboards.
        </span>
      </div>

      <div className="stats-grid">
        <Stat
          icon={CalendarDays}
          label="Average cycle setting"
          value={`${cycle} days`}
          hint="Editable estimate"
          color="mint"
        />
        <Stat
          icon={HeartPulse}
          label="Period length setting"
          value={`${length} days`}
          hint="Editable estimate"
          color="pink"
        />
        <Stat
          icon={CalendarCheck}
          label="Estimated next period"
          value={next ? next.toLocaleDateString() : "Not enough data"}
          hint="Prediction, not certainty"
          color="peach"
        />
      </div>

      <form className="panel inline-add" onSubmit={save}>
        <b>Log a period start date</b>

        <div className="form-two">
          <label>
            Start date
            <input
              type="date"
              value={start}
              onChange={e => setStart(e.target.value)}
              required
            />
          </label>

          <label>
            Typical cycle length (days)
            <input
              type="number"
              min="15"
              max="90"
              value={cycle}
              onChange={e => setCycle(e.target.value)}
            />
          </label>
        </div>

        <label>
          Typical period length (days)
          <input
            type="number"
            min="1"
            max="30"
            value={length}
            onChange={e => setLength(e.target.value)}
          />
        </label>

        <button className="btn primary" disabled={loading}>
          <Plus size={15} /> Save private log
        </button>
      </form>

      {error && <p className="error-message">{error}</p>}

      <div className="panel all-tasks">
        <div className="panel-top">
          <b>Cycle history</b>
          <span className="soft-count">{logs.length} logs</span>
        </div>

        {loading ? (
          <p>Loading your private records...</p>
        ) : logs.length === 0 ? (
          <Empty text="Your period history will appear here after you add a start date." />
        ) : (
          sortedLogs.map(log => (
            <div className="manage-task" key={log.id}>
              <div className="task-info">
                <b>
                  {new Date(log.startDate + "T12:00:00").toLocaleDateString(
                    undefined,
                    { day: "numeric", month: "long", year: "numeric" }
                  )}
                </b>
                <small>
                  {log.periodLength} day period · {log.cycleLength} day cycle setting
                </small>
              </div>

              <div className="manage-actions">
                <button onClick={() => removeLog(log.id)} type="button">
                  <Trash2 size={15} />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      <p className="gentle-note">
        Cycle predictions and fertile-window estimates can be inaccurate
        and should not be used as contraception or medical advice.
      </p>
    </div>
  );
}


function CountdownPage({ events, setEvents }) {
  const [title, setTitle] = useState("");
  const [target, setTarget] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [now, setNow] = useState(Date.now());

  



  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  
 const handleSubmit = async (e) => {
  e.preventDefault();

  if (!title.trim() || !target) return;

  try {
    const eventData = {
      title: title.trim(),
      target: target
    };

    if (editingId !== null) {
      const updatedEvent = await updateEvent(editingId, eventData);

      setEvents(old =>
        old.map(event =>
          event.id === editingId ? updatedEvent : event
        )
      );
    } else {
      const newEvent = await createEvent(eventData);

      setEvents(old => [...old, newEvent]);
    }

    setTitle("");
    setTarget("");
    setEditingId(null);

  } catch (error) {
    alert(error.message || "Unable to save event.");
  }
};


  const handleEdit = (event) => {
    setTitle(event.title);
    setTarget(event.target);
    setEditingId(event.id);
  };


const handleRemove = async (id) => {
  try {
    await deleteEvent(id);

    setEvents(old =>
      old.filter(event => event.id !== id)
    );

    if (editingId === id) {
      setTitle("");
      setTarget("");
      setEditingId(null);
    }

  } catch (error) {
    alert(error.message || "Unable to delete event.");
  }
};


  return (
    <div className="content">
      <PageHeading
        eyebrow="SPECIAL MOMENTS AHEAD"
        title="Countdown to something lovely ✨"
        desc="Keep the days you are looking forward to close."
      />

      <form className="panel inline-add" onSubmit={handleSubmit}>
        <b>{editingId !== null ? "Edit countdown" : "Add a countdown"}</b>

        <div className="form-two">
          <input
            value={title}
            onChange={e => setTitle(e.target.value)}
            placeholder="e.g. Birthday, wedding, trip"
            required
          />

          <input
            type="datetime-local"
            value={target}
            onChange={e => setTarget(e.target.value)}
            required
          />
        </div>

        <button className="btn primary" type="submit">
          <Plus size={15} />
          {editingId !== null ? "Save changes" : "Add countdown"}
        </button>

        {editingId !== null && (
          <button
            type="button"
            className="text-btn"
            onClick={() => {
              setTitle("");
              setTarget("");
              setEditingId(null);
            }}
          >
            Cancel editing
          </button>
        )}
      </form>

      <div className="countdown-grid">
        {events.filter(e => e.target).map(event => {
          const diff = new Date(event.target).getTime() - now;
          const past = diff < 0;
          const d = Math.abs(diff);

          const days = Math.floor(d / 86400000);
          const hours = Math.floor(d % 86400000 / 3600000);
          const mins = Math.floor(d % 3600000 / 60000);
          const secs = Math.floor(d % 60000 / 1000);

          return (
            <div className="countdown-card" key={event.id}>
              <div className="eyebrow">
                {past ? "TIME SINCE" : "COUNTING DOWN"}
              </div>

              <h2>{event.title}</h2>

              <div className="countdown-units">
                {[[days, "days"], [hours, "hours"], [mins, "mins"], [secs, "secs"]].map(([value, label]) => (
                  <div key={label}>
                    <b>{String(value).padStart(2, "0")}</b>
                    <small>{label}</small>
                  </div>
                ))}
              </div>

              <small>{new Date(event.target).toLocaleString()}</small>

              <div className="countdown-actions">
                <button
                  type="button"
                  className="text-btn"
                  onClick={() => handleEdit(event)}
                >
                  Edit
                </button>

                <button
                  type="button"
                  className="text-btn"
                  onClick={() => handleRemove(event.id)}
                >
                  Remove
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {events.filter(e => e.target).length === 0 && (
        <Empty text="Add a birthday, anniversary, wedding or trip to start a live countdown." />
      )}
    </div>
  );
}


function HistoryPage({ language }) {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("ALL");

  useEffect(() => {
    const loadHistory = async () => {
      try {
        const data = await getMyHistory();
        setHistory(data || []);
      } catch (error) {
        console.error("Unable to load history:", error);
      } finally {
        setLoading(false);
      }
    };

    loadHistory();
  }, []);

  // Filter history
  const filteredHistory = history.filter((item) => {
    if (filter === "ALL") return true;
    return item.activityType === filter;
  });

  // Achievement calculations
  const totalCompleted = history.length;

  const personalCompleted = history.filter(
    item => item.activityType === "PERSONAL"
  ).length;

  const sharedCompleted = history.filter(
    item => item.activityType === "SHARED"
  ).length;


const groupedHistory = filteredHistory.reduce((groups, item) => {
  const date = new Date(item.completedAt).toLocaleDateString("en-CA");

  if (!groups[date]) {
    groups[date] = [];
  }

  groups[date].push(item);

  return groups;
}, {});

const sortedDates = Object.keys(groupedHistory).sort(
  (a, b) => b.localeCompare(a)
);

const formatHistoryDate = (date) => {
  const today = new Date().toLocaleDateString("en-CA");

  const yesterdayDate = new Date();
  yesterdayDate.setDate(yesterdayDate.getDate() - 1);

  const yesterday = yesterdayDate.toLocaleDateString("en-CA");

  if (date === today) return "Today";

  if (date === yesterday) return "Yesterday";

  return new Date(`${date}T00:00:00`).toLocaleDateString(
    "en-IN",
    {
      day: "numeric",
      month: "long",
      year: "numeric"
    }
  );
};


  return (
    <div className="content">

      <PageHeading
        eyebrow="LOOK HOW FAR YOU'VE COME"
        title="Your history 🌱"
        desc="A record of the little things you have completed."
      />

      {/* Achievement Statistics */}
      <div className="history-stats">

        <div className="stat-card">
          <div className="eyebrow">TOTAL ACHIEVEMENTS</div>
          <h2>{totalCompleted}</h2>
          <small>Tasks completed</small>
        </div>

        <div className="stat-card">
          <div className="eyebrow">PERSONAL WINS</div>
          <h2>{personalCompleted}</h2>
          <small>Your individual progress</small>
        </div>

        <div className="stat-card">
          <div className="eyebrow">SHARED WINS</div>
          <h2>{sharedCompleted}</h2>
          <small>Progress with friends</small>
        </div>

      </div>

      {/* History Section */}
      <div className="panel all-tasks">

        <div className="panel-top">
          <b>Activity History</b>
          <span className="soft-count">
            {filteredHistory.length} activities
          </span>
        </div>

        {/* History Filters */}
        <div className="history-filters">
          {["ALL", "PERSONAL", "SHARED"].map((type) => (
            <button
              key={type}
              type="button"
              className={`btn ${filter === type ? "primary" : "ghost"}`}
              onClick={() => setFilter(type)}
            >
              {type === "ALL"
                ? "All"
                : type === "PERSONAL"
                ? "Personal"
                : "Shared"}
            </button>
          ))}
      </div>

    
        
        {/* History Records */}
        {loading ? (
          <p>Loading your history...</p>
        ) : filteredHistory.length === 0 ? (
          <Empty text="Your completed tasks will appear here. Every little win counts." />
        ) : (
          sortedDates.map((date) => (
            <div className="history-date-group" key={date}>
              <h3 className="history-date-heading">
                {formatHistoryDate(date)}
              </h3>

              {groupedHistory[date].map((item) => (
                <div className="manage-task" key={item.id}>
                  <div className="stat-icon mint">
                    <Check size={17} />
                  </div>

                  <div className="task-info">
                    <b>{item.taskTitle}</b>
                    <small>
                      {new Date(item.completedAt).toLocaleTimeString(
                        "en-IN",
                        {
                          hour: "2-digit",
                          minute: "2-digit"
                        }
                      )}
                      {" · "}
                      {item.category || "General"}
                    </small>
                  </div>

                  <span className="soft-count">
                    {item.activityType === "SHARED" ? "Shared" : "Personal"}
                  </span>
                </div>
              ))}
            </div>
          ))
        )}

      </div> {/* End panel */}
    </div>  
  );
} // End HistoryPage component

function Empty({ text }) {
  return (
    <div className="empty">
      <span>🌱</span>
      <p>{text}</p>
    </div>
  );
}

export default App;