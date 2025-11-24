import React, { useEffect, useState } from "react";
import { api } from "../api";

export default function Employee() {
  const currentUser = JSON.parse(localStorage.getItem("currentUser") || "null");
  const [tasks, setTasks] = useState([]);
  const [filterStatus, setFilterStatus] = useState("all");
  const [filterDate, setFilterDate] = useState("");

  useEffect(()=> {
    loadTasks();
  }, []);

  const loadTasks = async () => {
    if (!currentUser) return;
    const res = await api.get(`/tasks?assignee=${currentUser.id}`);
    setTasks(res.data);
  };

  const updateStatus = async (id, status) => {
    await api.patch(`/tasks/${id}`, { status });
    await loadTasks();
  };

  const deleteTask = async (id) => {
    if(!confirm("Delete this task?")) return;
    await api.delete(`/tasks/${id}`);
    await loadTasks();
  };

  const filtered = tasks.filter(t=>{
    if (filterStatus !== "all" && t.status !== filterStatus) return false;
    if (filterDate && t.date !== filterDate) return false;
    return true;
  });

  const countAll = tasks.length;
  const countNew = tasks.filter(t=>t.status==='Assigned').length;
  const countDone = tasks.filter(t=>t.status==='Completed').length;
  const countFailed = tasks.filter(t=>t.status==='Failed').length;

  return (
    <>
      <div className="topbar">
        <div className="greet"><div>Hello</div><div id="userName" className="strong">{currentUser?.name}</div></div>
        <button id="logout" className="btn small" onClick={()=>{localStorage.removeItem('currentUser'); window.location.href='/'}}>Log out</button>
      </div>

      <div className="container-wide">
        <div className="left-panel card-surf">
          <h3>My Summary</h3>
          <div className="summary">
            <div className="sum-card">New <div id="eNew" className="num">{countNew}</div></div>
            <div className="sum-card">Completed <div id="eDone" className="num">{countDone}</div></div>
            <div className="sum-card">Failed <div id="eFailed" className="num">{countFailed}</div></div>
            <div className="sum-card">All <div id="eAll" className="num">{countAll}</div></div>
          </div>
          <div style={{height:12}}></div>
          <div className="filters">
            <select id="empFilterStatus" value={filterStatus} onChange={(e)=>setFilterStatus(e.target.value)}>
              <option value="all">All</option>
              <option>Assigned</option>
              <option>In Progress</option>
              <option>Completed</option>
              <option>Failed</option>
            </select>
            <input id="empFilterDate" type="date" value={filterDate} onChange={(e)=>setFilterDate(e.target.value)} />
          </div>
        </div>

        <div className="right-panel">
          <div className="tasks-wrap card-surf">
            <h3>My Tasks</h3>
            <div id="myTasks">
              {filtered.length === 0 && <div className="small">No tasks</div>}
              {filtered.map(task=>(
                <div className="task-card" key={task.id}>
                  <div className="task-info">
                    <b>{task.title}</b>
                    <div className="small">{task.desc || ""}</div>
                    <div className="small">{task.date || ""} • {task.category || ""}</div>
                  </div>
                  <div>
                    <select className="select-status" value={task.status} onChange={(e)=>updateStatus(task.id, e.target.value)}>
                      <option>Assigned</option>
                      <option>In Progress</option>
                      <option>Completed</option>
                      <option>Failed</option>
                    </select>
                    <button className="btn small" style={{marginLeft:8}} onClick={()=>deleteTask(task.id)}>Delete</button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
