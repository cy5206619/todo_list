import { useEffect, useMemo, useState } from 'react'

const STORAGE_KEY = 'daylist.tasks.v1'

const categoryMap = {
  工作: { icon: 'briefcase', color: '#d86b43' },
  生活: { icon: 'home', color: '#4f8b75' },
  学习: { icon: 'book', color: '#6278a8' },
  其他: { icon: 'dots', color: '#8c7b70' },
}

const starterTasks = [
  {
    id: 'starter-1',
    title: '整理本周工作计划',
    note: '梳理重要事项，安排好时间',
    date: todayString(),
    time: '09:30', 
    category: '工作',
    priority: '高',
    completed: false,
    createdAt: Date.now(),
  },
  {
    id: 'starter-2',
    title: '阅读 30 分钟',
    note: '继续读完手边的那本书',
    date: todayString(1),
    time: '20:00',
    category: '学习',
    priority: '中',
    completed: false,
    createdAt: Date.now() + 1,
  },
]

function todayString(offset = 0) {
  const date = new Date()
  date.setDate(date.getDate() + offset)
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

function Icon({ name, size = 20 }) {
  const paths = {
    plus: <path d="M12 5v14M5 12h14" />,
    search: <><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></>,
    calendar: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M16 3v4M8 3v4M3 10h18" /></>,
    clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
    bell: <><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" /><path d="M10 21h4" /></>,
    check: <path d="m5 12 4 4L19 6" />,
    trash: <><path d="M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14M10 11v6M14 11v6" /></>,
    list: <><path d="M9 6h12M9 12h12M9 18h12" /><path d="M3.5 6h.01M3.5 12h.01M3.5 18h.01" /></>,
    briefcase: <><rect x="3" y="7" width="18" height="13" rx="2" /><path d="M8 7V4h8v3M3 12h18" /></>,
    home: <><path d="m3 11 9-8 9 8" /><path d="M5 10v11h14V10M9 21v-7h6v7" /></>,
    book: <><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V4H6.5A2.5 2.5 0 0 0 4 6.5z" /><path d="M4 6.5v13" /></>,
    dots: <><circle cx="5" cy="12" r="1" /><circle cx="12" cy="12" r="1" /><circle cx="19" cy="12" r="1" /></>,
    chevron: <path d="m9 18 6-6-6-6" />,
    close: <path d="M18 6 6 18M6 6l12 12" />,
    flag: <><path d="M5 21V4" /><path d="M5 5h12l-2 4 2 4H5" /></>,
    inbox: <><path d="M4 4h16v16H4z" /><path d="M4 14h4l2 3h4l2-3h4" /></>,
  }
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {paths[name]}
    </svg>
  )
}

function formatDate(dateString) {
  const today = todayString()
  const tomorrow = todayString(1)
  if (dateString === today) return '今天'
  if (dateString === tomorrow) return '明天'
  const date = new Date(`${dateString}T00:00:00`)
  return `${date.getMonth() + 1}月${date.getDate()}日`
}

function isOverdue(task) {
  if (task.completed || !task.date) return false
  const due = new Date(`${task.date}T${task.time || '23:59'}`)
  return due.getTime() < Date.now()
}

function App() {
  const [tasks, setTasks] = useState(() => {
    const saved = localStorage.getItem(STORAGE_KEY)
    return saved ? JSON.parse(saved) : starterTasks
  })
  const [activeView, setActiveView] = useState('全部任务')
  const [search, setSearch] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [notificationState, setNotificationState] = useState(
    'Notification' in window ? Notification.permission : 'unsupported',
  )

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks))
  }, [tasks])

  useEffect(() => {
    if (notificationState !== 'granted') return undefined
    const timer = window.setInterval(() => {
      const now = new Date()
      tasks.forEach((task) => {
        if (task.completed || task.notified || !task.date || !task.time) return
        const due = new Date(`${task.date}T${task.time}`)
        if (due <= now && now - due < 60000) {
          new Notification('待办提醒', { body: task.title })
          setTasks((current) => current.map((item) => (
            item.id === task.id ? { ...item, notified: true } : item
          )))
        }
      })
    }, 15000)
    return () => window.clearInterval(timer)
  }, [tasks, notificationState])

  const counts = useMemo(() => ({
    all: tasks.filter((task) => !task.completed).length,
    today: tasks.filter((task) => !task.completed && task.date === todayString()).length,
    upcoming: tasks.filter((task) => !task.completed && task.date > todayString()).length,
    completed: tasks.filter((task) => task.completed).length,
  }), [tasks])

  const filteredTasks = useMemo(() => {
    const query = search.trim().toLowerCase()
    return tasks
      .filter((task) => {
        if (activeView === '全部任务') return !task.completed
        if (activeView === '今天') return !task.completed && task.date === todayString()
        if (activeView === '即将到来') return !task.completed && task.date > todayString()
        if (activeView === '已完成') return task.completed
        return !task.completed && task.category === activeView
      })
      .filter((task) => !query || `${task.title} ${task.note}`.toLowerCase().includes(query))
      .sort((a, b) => {
        if (a.completed !== b.completed) return Number(a.completed) - Number(b.completed)
        return `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`)
      })
  }, [tasks, activeView, search])

  const addTask = (task) => {
    setTasks((current) => [{ ...task, id: crypto.randomUUID(), createdAt: Date.now(), completed: false }, ...current])
    setShowForm(false)
  }

  const toggleTask = (id) => {
    setTasks((current) => current.map((task) => (
      task.id === id ? { ...task, completed: !task.completed } : task
    )))
  }

  const deleteTask = (id) => {
    setTasks((current) => current.filter((task) => task.id !== id))
  }

  const requestNotifications = async () => {
    if (!('Notification' in window)) return
    const permission = await Notification.requestPermission()
    setNotificationState(permission)
  }

  return (
    <div className="app-shell">
      <Sidebar
        activeView={activeView}
        setActiveView={setActiveView}
        counts={counts}
        notificationState={notificationState}
        requestNotifications={requestNotifications}
      />

      <main className="main-content">
        <header className="topbar">
          <div className="mobile-brand">
            <span className="brand-mark"><Icon name="check" size={16} /></span>
            日程清单
          </div>
          <div className="search-box">
            <Icon name="search" size={19} />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="搜索任务..."
              aria-label="搜索任务"
            />
          </div>
          <button className="primary-button top-add" onClick={() => setShowForm(true)}>
            <Icon name="plus" size={18} />
            新建任务
          </button>
        </header>

        <section className="content-wrap">
          <div className="page-heading">
            <div>
              <p className="eyebrow">{new Intl.DateTimeFormat('zh-CN', { month: 'long', day: 'numeric', weekday: 'long' }).format(new Date())}</p>
              <h1>{activeView}</h1>
              <p className="heading-subtitle">把今天过得从容一点。</p>
            </div>
            <button className="primary-button mobile-add" onClick={() => setShowForm(true)}>
              <Icon name="plus" size={18} /> 新建
            </button>
          </div>

          {activeView !== '已完成' && (
            <div className="summary-card">
              <div>
                <span className="summary-label">今日进度</span>
                <strong>{counts.today === 0 ? '安排妥当' : `还有 ${counts.today} 件事`}</strong>
                <p>{counts.today === 0 ? '今天没有未完成的任务，享受你的时间吧。' : '专注当下，一件一件完成。'}</p>
              </div>
              <div className="progress-ring" style={{ '--progress': `${Math.max(12, 100 - counts.today * 18)}%` }}>
                <span>{Math.max(0, tasks.filter((task) => task.date === todayString() && task.completed).length)}</span>
                <small>已完成</small>
              </div>
            </div>
          )}

          <div className="list-header">
            <span>{filteredTasks.length} 个任务</span>
            {search && <button className="text-button" onClick={() => setSearch('')}>清除搜索</button>}
          </div>

          <div className="task-list">
            {filteredTasks.length > 0 ? filteredTasks.map((task) => (
              <TaskCard key={task.id} task={task} onToggle={toggleTask} onDelete={deleteTask} />
            )) : (
              <div className="empty-state">
                <span className="empty-icon"><Icon name="inbox" size={28} /></span>
                <h2>这里很清静</h2>
                <p>{search ? '没有找到匹配的任务。' : '新建一个任务，开始安排你的时间。'}</p>
                {!search && activeView !== '已完成' && (
                  <button className="primary-button" onClick={() => setShowForm(true)}>
                    <Icon name="plus" size={18} /> 新建任务
                  </button>
                )}
              </div>
            )}
          </div>
        </section>
      </main>

      {showForm && <TaskForm onClose={() => setShowForm(false)} onSubmit={addTask} />}
    </div>
  )
}

function Sidebar({ activeView, setActiveView, counts, notificationState, requestNotifications }) {
  const mainItems = [
    ['全部任务', 'list', counts.all],
    ['今天', 'calendar', counts.today],
    ['即将到来', 'clock', counts.upcoming],
    ['已完成', 'check', counts.completed],
  ]

  return (
    <aside className="sidebar">
      <div className="brand">
        <span className="brand-mark"><Icon name="check" size={17} /></span>
        <span>日程清单</span>
      </div>

      <nav>
        <p className="nav-label">任务</p>
        {mainItems.map(([label, icon, count]) => (
          <button
            key={label}
            className={`nav-item ${activeView === label ? 'active' : ''}`}
            onClick={() => setActiveView(label)}
          >
            <Icon name={icon} size={19} />
            <span>{label}</span>
            <small>{count}</small>
          </button>
        ))}

        <p className="nav-label category-label">分类</p>
        {Object.entries(categoryMap).map(([label, details]) => (
          <button
            key={label}
            className={`nav-item ${activeView === label ? 'active' : ''}`}
            onClick={() => setActiveView(label)}
          >
            <span className="category-dot" style={{ background: details.color }} />
            <span>{label}</span>
          </button>
        ))}
      </nav>

      <div className="notification-card">
        <span className="notification-icon"><Icon name="bell" size={19} /></span>
        <div>
          <strong>{notificationState === 'granted' ? '提醒已开启' : '不错过重要事项'}</strong>
          <p>{notificationState === 'granted' ? '我们会按时提醒你' : '开启浏览器通知提醒'}</p>
        </div>
        {notificationState === 'default' && (
          <button onClick={requestNotifications}>开启</button>
        )}
      </div>
      <p className="sidebar-footer">专注当下，轻松完成</p>
    </aside>
  )
}

function TaskCard({ task, onToggle, onDelete }) {
  const overdue = isOverdue(task)
  return (
    <article className={`task-card ${task.completed ? 'completed' : ''}`}>
      <button className="check-button" onClick={() => onToggle(task.id)} aria-label={task.completed ? '恢复任务' : '完成任务'}>
        {task.completed && <Icon name="check" size={15} />}
      </button>
      <div className="task-body">
        <div className="task-title-row">
          <h3>{task.title}</h3>
          {task.priority === '高' && <span className="priority"><Icon name="flag" size={13} /> 高优先级</span>}
        </div>
        {task.note && <p className="task-note">{task.note}</p>}
        <div className="task-meta">
          <span className={overdue ? 'overdue' : ''}><Icon name="calendar" size={15} /> {overdue ? '已过期 · ' : ''}{formatDate(task.date)}</span>
          {task.time && <span><Icon name="clock" size={15} /> {task.time}</span>}
          <span><i style={{ background: categoryMap[task.category]?.color }} /> {task.category}</span>
        </div>
      </div>
      <button className="delete-button" onClick={() => onDelete(task.id)} aria-label="删除任务">
        <Icon name="trash" size={18} />
      </button>
    </article>
  )
}

function TaskForm({ onClose, onSubmit }) {
  const [form, setForm] = useState({
    title: '',
    note: '',
    date: todayString(),
    time: '',
    category: '工作',
    priority: '中',
  })

  const update = (key, value) => setForm((current) => ({ ...current, [key]: value }))
  const submit = (event) => {
    event.preventDefault()
    if (!form.title.trim()) return
    onSubmit({ ...form, title: form.title.trim(), note: form.note.trim() })
  }

  return (
    <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <form className="task-form" onSubmit={submit}>
        <div className="form-header">
          <div>
            <p className="eyebrow">记下此刻</p>
            <h2>新建任务</h2>
          </div>
          <button type="button" className="close-button" onClick={onClose}><Icon name="close" size={20} /></button>
        </div>

        <label>
          <span>任务名称</span>
          <input
            autoFocus
            value={form.title}
            onChange={(event) => update('title', event.target.value)}
            placeholder="准备完成什么？"
            required
          />
        </label>
        <label>
          <span>补充说明</span>
          <textarea
            value={form.note}
            onChange={(event) => update('note', event.target.value)}
            placeholder="添加一些细节..."
            rows="3"
          />
        </label>

        <div className="form-grid">
          <label>
            <span>日期</span>
            <input type="date" value={form.date} onChange={(event) => update('date', event.target.value)} required />
          </label>
          <label>
            <span>提醒时间</span>
            <input type="time" value={form.time} onChange={(event) => update('time', event.target.value)} />
          </label>
        </div>
        <div className="form-grid">
          <label>
            <span>分类</span>
            <select value={form.category} onChange={(event) => update('category', event.target.value)}>
              {Object.keys(categoryMap).map((category) => <option key={category}>{category}</option>)}
            </select>
          </label>
          <label>
            <span>优先级</span>
            <select value={form.priority} onChange={(event) => update('priority', event.target.value)}>
              <option>低</option>
              <option>中</option>
              <option>高</option>
            </select>
          </label>
        </div>

        <div className="form-actions">
          <button type="button" className="secondary-button" onClick={onClose}>取消</button>
          <button type="submit" className="primary-button"><Icon name="plus" size={18} /> 添加任务</button>
        </div>
      </form>
    </div>
  )
}

export default App
