import { useCallback, useEffect, useMemo, useState } from 'react';
import { studentApi } from './api';

const emptyForm = { name: '', email: '', course: '', age: '' };

function Icon({ name, size = 18 }) {
  const common = { width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true };
  const paths = {
    cap: <><path d="m2 10 10-5 10 5-10 5-10-5Z"/><path d="M6 12v5c3.5 2.7 8.5 2.7 12 0v-5M22 10v6"/></>,
    search: <><circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 5 5"/></>,
    plus: <><path d="M12 5v14M5 12h14"/></>,
    users: <><path d="M16 20v-1.5a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4V20"/><circle cx="9.5" cy="7" r="3.5"/><path d="M17 4.2a3.5 3.5 0 0 1 0 6.7M21 20v-1.5a4 4 0 0 0-3-3.9"/></>,
    edit: <><path d="m14 5 5 5M4 20l4.2-.8L19 8.4a2.1 2.1 0 0 0-3-3L5.2 16.2 4 20Z"/></>,
    trash: <><path d="M3 6h18M8 6V4h8v2m3 0-1 14H6L5 6m4 4v6m6-6v6"/></>,
    refresh: <><path d="M20 7v5h-5M4 17v-5h5"/><path d="M5.5 9A7 7 0 0 1 18 6l2 2M4 16l2 2a7 7 0 0 0 12.5-3"/></>,
    close: <><path d="m6 6 12 12M18 6 6 18"/></>,
    check: <path d="m5 12 4 4L19 6"/>,
    book: <><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v17H6.5A2.5 2.5 0 0 0 4 22V5.5Z"/><path d="M4 17a2.5 2.5 0 0 1 2.5-2.5H20"/></>
  };
  return <svg {...common}>{paths[name]}</svg>;
}

function App() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [backendOnline, setBackendOnline] = useState(false);
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState(null);
  const [error, setError] = useState('');

  const notify = (message, kind = 'success') => {
    setNotice({ message, kind });
    window.setTimeout(() => setNotice(null), 3600);
  };

  const loadStudents = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [health, result] = await Promise.all([studentApi.health(), studentApi.getAll()]);
      setBackendOnline(Boolean(health.success));
      setStudents(Array.isArray(result.data) ? result.data : []);
    } catch (err) {
      setBackendOnline(false);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadStudents(); }, [loadStudents]);

  const filteredStudents = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return students;
    return students.filter((student) =>
      [student.name, student.email, student.course, String(student.id)].some((value) => String(value || '').toLowerCase().includes(query))
    );
  }, [students, search]);

  const openAdd = () => {
    setEditingStudent(null);
    setForm(emptyForm);
    setModalOpen(true);
  };

  const openEdit = (student) => {
    setEditingStudent(student);
    setForm({ name: student.name || '', email: student.email || '', course: student.course || '', age: student.age ?? '' });
    setModalOpen(true);
  };

  const closeModal = () => {
    if (!saving) setModalOpen(false);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const student = {
      name: form.name.trim(),
      email: form.email.trim(),
      course: form.course.trim(),
      age: form.age === '' ? null : Number(form.age)
    };
    if (!student.name || !student.email || !student.course) {
      notify('Please complete the name, email and course fields.', 'error');
      return;
    }
    if (student.age !== null && (!Number.isInteger(student.age) || student.age < 0 || student.age > 120)) {
      notify('Enter a valid age between 0 and 120.', 'error');
      return;
    }
    setSaving(true);
    try {
      if (editingStudent) {
        await studentApi.update(editingStudent.id, student);
        notify('Student details updated.');
      } else {
        await studentApi.create(student);
        notify('Student registered successfully.');
      }
      setModalOpen(false);
      await loadStudents();
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (student) => {
    const confirmed = window.confirm(`Delete ${student.name} from the student records?`);
    if (!confirmed) return;
    try {
      await studentApi.remove(student.id);
      notify('Student deleted successfully.');
      await loadStudents();
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand-mark"><Icon name="cap" size={25} /></div>
        <div className="brand-name">Sesh's-<span>Desk</span></div>
        <div className="brand-caption">STUDENT PORTAL</div>
        <div className="side-rule" />
        <div className="nav-label">WORKSPACE</div>
        <div className="nav-item active"><Icon name="users" /> <span>Students</span></div>
        <div className="sidebar-bottom">
          <div className={`connection-dot ${backendOnline ? 'online' : ''}`} />
          <div><strong>{backendOnline ? 'Backend connected' : 'Backend offline'}</strong><small>Node.js · MySQL API</small></div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div className="breadcrumb">Workspace <span>/</span> <strong>Students</strong></div>
          <div className="topbar-right"><span className="date-label">STUDENT MANAGEMENT SYSTEM</span><div className="avatar">S</div></div>
        </header>

        <section className="page-heading">
          <div>
            <div className="eyebrow">ACADEMIC DIRECTORY</div>
            <h1>Student Management</h1>
            <p>Manage student records, keep information organized, and find records quickly.</p>
          </div>
          <button className="primary-button" onClick={openAdd}><Icon name="plus" /> Add student</button>
        </section>

        <section className="summary-grid">
          <div className="summary-card"><div className="summary-icon blue"><Icon name="users" size={20}/></div><div><span>Total students</span><strong>{students.length}</strong></div><small>REGISTERED RECORDS</small></div>
          <div className="summary-card"><div className="summary-icon violet"><Icon name="book" size={20}/></div><div><span>Courses represented</span><strong>{new Set(students.map(s => s.course).filter(Boolean)).size}</strong></div><small>UNIQUE COURSES</small></div>
          <div className="summary-card"><div className={`summary-icon ${backendOnline ? 'green' : 'amber'}`}><span className="pulse-dot" /></div><div><span>System status</span><strong className="status-value">{backendOnline ? 'Connected' : 'Offline'}</strong></div><small>API & DATABASE</small></div>
        </section>

        <section className="table-card">
          <div className="table-header">
            <div><h2>Student records</h2><p>View and manage all registered students.</p></div>
            <div className="table-actions">
              <label className="search-box"><Icon name="search" size={18}/><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search name, email, course..." aria-label="Search students"/><kbd>⌕</kbd></label>
              <button className="icon-button" onClick={loadStudents} title="Refresh records" aria-label="Refresh records"><Icon name="refresh" /></button>
            </div>
          </div>

          {error && <div className="error-panel"><strong>Unable to load students</strong><span>{error}</span><button onClick={loadStudents}>Try again</button></div>}

          <div className="table-wrap">
            <table>
              <thead><tr><th>STUDENT</th><th>EMAIL ADDRESS</th><th>COURSE</th><th>AGE</th><th className="actions-heading">ACTIONS</th></tr></thead>
              <tbody>
                {loading ? <tr><td colSpan="5" className="empty-state"><span className="spinner"/>Loading student records...</td></tr> : filteredStudents.length === 0 ? <tr><td colSpan="5" className="empty-state"><div className="empty-icon"><Icon name="users" size={25}/></div><strong>{search ? 'No matching students' : 'No students registered yet'}</strong><span>{search ? 'Try a different name, email or course.' : 'Add your first student to get started.'}</span>{!search && <button className="text-button" onClick={openAdd}>Add first student <span>→</span></button>}</td></tr> : filteredStudents.map((student) => (
                  <tr key={student.id}>
                    <td><div className="student-cell"><div className="student-avatar">{(student.name || 'S').trim().charAt(0).toUpperCase()}</div><div><strong>{student.name}</strong><small>Student ID: #{student.id}</small></div></div></td>
                    <td className="email-cell">{student.email}</td>
                    <td><span className="course-pill">{student.course}</span></td>
                    <td>{student.age ?? '—'}</td>
                    <td><div className="row-actions"><button className="row-action edit" onClick={() => openEdit(student)} title="Edit student" aria-label={`Edit ${student.name}`}><Icon name="edit" size={16}/></button><button className="row-action delete" onClick={() => handleDelete(student)} title="Delete student" aria-label={`Delete ${student.name}`}><Icon name="trash" size={16}/></button></div></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="table-footer"><span>Showing <strong>{filteredStudents.length}</strong> of <strong>{students.length}</strong> students</span><span className="secured-label"><Icon name="check" size={14}/> Synced with MySQL</span></div>
        </section>
        <footer className="page-footer">Sesh's-Desk <span>·</span> Full Stack Student Management System <span>·</span> React + Express + MySQL</footer>
      </main>

      {modalOpen && <div className="modal-backdrop" onMouseDown={(e) => { if (e.target === e.currentTarget) closeModal(); }}><section className="student-modal" role="dialog" aria-modal="true" aria-labelledby="modal-title">
        <div className="modal-heading"><div><div className="eyebrow">STUDENT DIRECTORY</div><h2 id="modal-title">{editingStudent ? 'Edit student' : 'Add new student'}</h2><p>{editingStudent ? 'Update the student information below.' : 'Enter the details to register a new student.'}</p></div><button className="icon-button" onClick={closeModal} aria-label="Close"><Icon name="close"/></button></div>
        <form onSubmit={handleSubmit} className="student-form">
          <label>Full name<input autoFocus value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Aarav Kumar" required maxLength="100"/></label>
          <label>Email address<input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="e.g. aarav@example.com" required maxLength="150"/></label>
          <label>Course<input value={form.course} onChange={(e) => setForm({ ...form, course: e.target.value })} placeholder="e.g. Information Technology" required maxLength="100"/></label>
          <label>Age <span className="optional">(optional)</span><input type="number" min="0" max="120" value={form.age} onChange={(e) => setForm({ ...form, age: e.target.value })} placeholder="e.g. 20"/></label>
          <div className="form-actions"><button type="button" className="secondary-button" onClick={closeModal} disabled={saving}>Cancel</button><button type="submit" className="primary-button" disabled={saving}>{saving ? 'Saving...' : editingStudent ? 'Save changes' : 'Register student'}</button></div>
        </form>
      </section></div>}

      {notice && <div className={`toast ${notice.kind}`}><span className="toast-icon"><Icon name={notice.kind === 'success' ? 'check' : 'close'} size={16}/></span>{notice.message}</div>}
    </div>
  );
}

export default App;
