import { useEffect, useState } from "react";

const API = "http://localhost:5000/students";

async function request(url, method, body) {
  try {
    const res = await fetch(url, {
      method,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      },
      body: body && JSON.stringify(body),
    });
    if (res.status === 401) {
      localStorage.removeItem("token");
      window.location.reload();
      return;
    }
    if (!res.ok) throw new Error();
    return res;
  } catch {
    alert("Request fail hui, server check karo");
  }
}

export default function Students() {
  const [name, setName] = useState("");
  const [fee, setFee] = useState("");
  const [date, setDate] = useState(new Date().toLocaleDateString("en-CA"));
  const [students, setStudents] = useState([]);
  const month = date.slice(0, 7);

  useEffect(() => {
    request(API, "GET")
      .then((res) => res && res.json())
      .then((data) => data && setStudents(data));
  }, []);

  async function addStudent(e) {
    e.preventDefault();
    if (!name.trim() || Number(fee) <= 0) return;
    const res = await request(API, "POST", { name: name.trim(), fee });
    if (!res) return;
    const student = await res.json();
    setStudents((old) => [...old, student]);
    setName("");
    setFee("");
  }

  async function update(id, body) {
    const res = await request(`${API}/${id}`, "PATCH", body);
    if (!res) return;
    const updated = await res.json();
    setStudents((old) => old.map((s) => (s.id === updated.id ? updated : s)));
  }

  async function deleteStudent(id) {
    const res = await request(`${API}/${id}`, "DELETE");
    if (!res) return;
    setStudents((old) => old.filter((s) => s.id !== id));
  }

  const presentCount = students.filter((s) => s.presentDates.includes(date)).length;
  const pending = students
    .filter((s) => !s.paidMonths.includes(month))
    .reduce((total, s) => total + s.fee, 0);

  return (
    <div>
      <h2>Students ({students.length}) - Present: {presentCount}</h2>
      <h3>Pending fees ({month}): ₹{pending}</h3>
      <p>
        Date:{" "}
        <input type="date" value={date}
          onChange={(e) => e.target.value && setDate(e.target.value)} />
      </p>
      <form onSubmit={addStudent}>
        <input placeholder="Student name" value={name}
          onChange={(e) => setName(e.target.value)} />
        <input type="number" placeholder="Fees" value={fee}
          onChange={(e) => setFee(e.target.value)} />
        <button>Add</button>
      </form>
      <ul>
        {students.map((s) => {
          const present = s.presentDates.includes(date);
          const paid = s.paidMonths.includes(month);
          return (
            <li key={s.id}>
              {s.name} - ₹{s.fee}{" "}
              <button onClick={() => update(s.id, { date, present: !present })}>
                {present ? "Present" : "Absent"}
              </button>{" "}
              <button onClick={() => update(s.id, { month, paid: !paid })}>
                {paid ? "Paid" : "Pending"}
              </button>{" "}
              <button onClick={() => deleteStudent(s.id)}>Delete</button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}