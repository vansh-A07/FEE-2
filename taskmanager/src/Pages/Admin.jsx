import React, { useEffect, useState } from "react";
import { api } from "../api";

function makeId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
}

export default function Admin() {
  const [users, setUsers] = useState([]);
  const [tasks, setTasks] = useState([]);

  // inputs
  const [title, setTitle] = useState("");
  const [date, setDate] = useState("");
  const [assign, setAssign] = useState("");
  const [category, setCategory] = useState("");
  const [desc, setDesc] = useState("");

  // filters
  const [filterStatus, setFilterStatus] = useState("all");
  const [filterDate, setFilterDate] = useState("");
  const [search, setSearch] = useState("");

  const currentUser = JSON.parse(localStorage.getItem("currentUser") || "null");

  useEffect(() => {
    loadUsers();
    loadTasks();
  }, []);

  useEffect(() => {
    if (users.length > 0 && !assign) {
      const firstEmp = users.find(u => u.role === "employee");
      if (firstEmp) setAssign(firstEmp.id);
    }
  }, [users]);

  const loadUsers = async () => {
    const res = await api.get("/users");
    setUsers(res.data);
  };

  const loadTasks = async () => {
    const res = await api.get("/tasks?_sort=created&_order=desc");
    setTasks(res.data);
  };

  const createTask = async () => {
    if (!title || !assign) {
      alert("Title and assignee are required!");
      return;
    }
    const newTask = {
      id: makeId(),
      title,
      date,
      assignee: assign,
      category,
      desc,
      status: "Assigned",
      created: Date.now()
    };
    await api.post("/tasks", newTask);
    setTitle(""); setDesc(""); setCategory(""); setDate("");
    loadTasks();
  };

  const deleteUser = async (id) => {
    if (!confirm("Remove user?")) return;
    await api.delete(`/users/${id}`);
    const userTasks = tasks.filter(t => t.assignee === id);
    for (const t of userTasks) {
      await api.delete(`/tasks/${t.id}`).catch(()=>{});
    }
    await loadUsers();
    await loadTasks();
  };

  const deleteTask = async (id) => {
    if (!confirm("Delete this task?")) return;
    await api.delete(`/tasks/${id}`);
    loadTasks();
  };

  const editTask = async (task) => {
    const newTitle = prompt("Edit title", task.title);
    if (!newTitle) return;
    const newDesc = prompt("Edit description", task.desc || "");
    await api.patch(`/tasks/${task.id}`, { title: newTitle, desc: newDesc });
    loadTasks();
  };

  const filteredTasks = tasks.filter((t) => {
    if (filterStatus !== "all" && t.status !== filterStatus) return false;
    if (filterDate && t.date !== filterDate) return false;
    if (!search) return true;
    const s = search.toLowerCase();
    const user = users.find(u => u.id === t.assignee);
    return t.title.toLowerCase().includes(s) || (user?.name?.toLowerCase().includes(s));
  });

  const count = {
    all: tasks.length,
    new: tasks.filter(t => t.status === "Assigned").length,
    done: tasks.filter(t => t.status === "Completed").length,
    failed: tasks.filter(t => t.status === "Failed").length
  };

  return (
    <>
      <div className="topbar">
        <div className="greet"><div>Hello</div><div id="userName" className="strong">{currentUser?.name}</div></div>
        <button id="logout" className="btn small" onClick={() => { localStorage.removeItem("currentUser"); window.location.href = "/"; }}>Log out</button>
      </div>

      <div className="container-wide">
        <div className="left-panel card-surf">
          <label>Title</label>
          <input id="title" value={title} onChange={(e)=>setTitle(e.target.value)} />

          <label>Date</label>
          <input id="date" type="date" value={date} onChange={(e)=>setDate(e.target.value)} />

          <label>Assign to</label>
          <select id="assign" value={assign} onChange={(e)=>setAssign(e.target.value)}>
            <option value="">-- select --</option>
            {users.filter(u=>u.role==='employee').map(u=> <option key={u.id} value={u.id}>{u.name}</option>)}
          </select>

          <label>Category</label>
          <input id="category" placeholder="Dev, Bug, Etc..." value={category} onChange={(e)=>setCategory(e.target.value)} />

          <label>Description</label>
          <textarea id="desc" value={desc} onChange={(e)=>setDesc(e.target.value)}></textarea>

          <button id="create" className="btn" onClick={createTask}>Create</button>
          <div style={{height:18}}></div>
          <h4>Users</h4>
          <div id="usersList">
            {users.map(u => (
              <div className="user-item" key={u.id}>
                <div>
                  {u.name}
                  <div className="small">{u.role} • {u.email || ""}</div>
                </div>
                <div><button className="btn small del-user" onClick={()=>deleteUser(u.id)}>Delete</button></div>
              </div>
            ))}
          </div>
        </div>

        <div className="right-panel">
          <div className="stats card-surf">
            <div className="stat-card new">New <div id="countNew" className="num">{count.new}</div></div>
            <div className="stat-card done">Completed <div id="countDone" className="num">{count.done}</div></div>
            <div className="stat-card failed">Failed <div id="countFailed" className="num">{count.failed}</div></div>
            <div className="stat-card all">All Tasks <div id="countAll" className="num">{count.all}</div></div>
          </div>

          <div className="tasks-wrap card-surf">
            <h3>All Tasks</h3>
            <div className="filters">
              <select id="filterStatus" value={filterStatus} onChange={(e)=>setFilterStatus(e.target.value)}>
                <option value="all">All</option>
                <option>Assigned</option>
                <option>In Progress</option>
                <option>Completed</option>
                <option>Failed</option>
              </select>
              <input id="filterDate" type="date" value={filterDate} onChange={(e)=>setFilterDate(e.target.value)} />
              <input id="search" placeholder="Search title or assignee" value={search} onChange={(e)=>setSearch(e.target.value)} />
            </div>

            <table className="table">
              <thead><tr><th>Title</th><th>Assignee</th><th>Date</th><th>Category</th><th>Status</th><th></th></tr></thead>
              <tbody id="tasksTable">
                {filteredTasks.map(t=>{
                  const user = users.find(u=>u.id===t.assignee) || { name: "Unknown" };
                  return (
                    <tr key={t.id}>
                      <td>{t.title}</td>
                      <td>{user.name}</td>
                      <td>{t.date || ""}</td>
                      <td>{t.category || ""}</td>
                      <td>{t.status}</td>
                      <td style={{textAlign:'right'}}>
                        <button className="btn small edit" onClick={()=>editTask(t)}>Edit</button>
                        <button className="btn small del" onClick={()=>deleteTask(t.id)}>Delete</button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>

          </div>
        </div>
      </div>
    </>
  );
}
