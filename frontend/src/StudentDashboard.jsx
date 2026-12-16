import { useCallback, useEffect, useState } from 'react'
import { createStudent, deleteStudent, getStudents, updateStudent } from './api.js'

const EMPTY_STUDENT = {
  codigo: '',
  dni: '',
  nombres: '',
  apellidos: '',
  correoElectronico: '',
  carreraProfesional: '',
}

const FIELDS = [
  ['codigo', 'Código'],
  ['dni', 'DNI'],
  ['nombres', 'Nombres'],
  ['apellidos', 'Apellidos'],
  ['correoElectronico', 'Correo electrónico'],
  ['carreraProfesional', 'Carrera profesional'],
]

function StudentDashboard() {
  const [students, setStudents] = useState([])
  const [form, setForm] = useState(EMPTY_STUDENT)
  const [editingId, setEditingId] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [deletingId, setDeletingId] = useState(null)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  const loadStudents = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const result = await getStudents()
      setStudents(Array.isArray(result) ? result : [])
    } catch (requestError) {
      setError(requestError.message || 'No se pudieron cargar los estudiantes.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    let active = true

    getStudents()
      .then((result) => {
        if (active) setStudents(Array.isArray(result) ? result : [])
      })
      .catch((requestError) => {
        if (active) setError(requestError.message || 'No se pudieron cargar los estudiantes.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  function resetForm() {
    setForm(EMPTY_STUDENT)
    setEditingId(null)
  }

  function startEditing(student) {
    setForm(Object.fromEntries(FIELDS.map(([name]) => [name, student[name] ?? ''])))
    setEditingId(student.id)
    setError('')
    setNotice('')
    document.getElementById('student-form')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setSaving(true)
    setError('')
    setNotice('')
    try {
      if (editingId == null) {
        await createStudent(form)
        setNotice('Estudiante registrado correctamente.')
      } else {
        await updateStudent(editingId, form)
        setNotice('Estudiante actualizado correctamente.')
      }
      resetForm()
      await loadStudents()
    } catch (requestError) {
      setError(requestError.message || 'No se pudo guardar el estudiante.')
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(student) {
    if (!window.confirm(`¿Eliminar a ${student.nombres} ${student.apellidos}?`)) return
    setDeletingId(student.id)
    setError('')
    setNotice('')
    try {
      await deleteStudent(student.id)
      if (editingId === student.id) resetForm()
      setNotice('Estudiante eliminado correctamente.')
      await loadStudents()
    } catch (requestError) {
      setError(requestError.message || 'No se pudo eliminar el estudiante.')
    } finally {
      setDeletingId(null)
    }
  }

  return (
    <div className="dashboard">
      <section className="dashboard-heading">
        <div>
          <p className="eyebrow">Administración</p>
          <h2>Estudiantes</h2>
          <p>Registra y administra la información estudiantil.</p>
        </div>
        <button className="button button-secondary refresh-button" type="button" onClick={loadStudents} disabled={loading}>
          {loading ? 'Cargando…' : 'Actualizar lista'}
        </button>
      </section>

      {error && <p className="feedback feedback-error" role="alert">{error}</p>}
      {notice && <p className="feedback feedback-success" role="status">{notice}</p>}

      <section className="panel" aria-labelledby="students-title">
        <div className="panel-heading">
          <div>
            <h3 id="students-title">Listado</h3>
            <p>{students.length} {students.length === 1 ? 'registro' : 'registros'}</p>
          </div>
        </div>
        <div className="table-scroll">
          <table className="students-table">
            <thead>
              <tr>
                <th>Código</th><th>DNI</th><th>Nombres</th><th>Apellidos</th>
                <th>Correo electrónico</th><th>Carrera profesional</th><th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td className="table-message" colSpan="7">Cargando estudiantes…</td></tr>
              ) : students.length === 0 ? (
                <tr><td className="table-message" colSpan="7">Aún no hay estudiantes registrados.</td></tr>
              ) : students.map((student) => (
                <tr key={student.id}>
                  <td>{student.codigo}</td><td>{student.dni}</td><td>{student.nombres}</td>
                  <td>{student.apellidos}</td><td>{student.correoElectronico}</td>
                  <td>{student.carreraProfesional}</td>
                  <td className="row-actions">
                    <button type="button" className="text-button" onClick={() => startEditing(student)}>Editar</button>
                    <button type="button" className="text-button danger-text" onClick={() => handleDelete(student)} disabled={deletingId === student.id}>
                      {deletingId === student.id ? 'Eliminando…' : 'Eliminar'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="panel form-panel" id="student-form" aria-labelledby="form-title">
        <div className="panel-heading">
          <div>
            <h3 id="form-title">{editingId == null ? 'Registrar estudiante' : 'Editar estudiante'}</h3>
            <p>Completa todos los campos requeridos.</p>
          </div>
          {editingId != null && <button type="button" className="text-button" onClick={resetForm}>Cancelar edición</button>}
        </div>
        <form className="student-form" onSubmit={handleSubmit}>
          {FIELDS.map(([name, label]) => (
            <label className="student-field" key={name} htmlFor={`student-${name}`}>
              <span>{label}</span>
              <input
                id={`student-${name}`}
                name={name}
                type={name === 'correoElectronico' ? 'email' : 'text'}
                value={form[name]}
                onChange={(event) => setForm((current) => ({ ...current, [name]: event.target.value }))}
                maxLength={254}
                required
              />
            </label>
          ))}
          <div className="student-form-actions">
            <button className="button button-primary" type="submit" disabled={saving}>
              {saving ? 'Guardando…' : editingId == null ? 'Registrar estudiante' : 'Guardar cambios'}
            </button>
            {editingId != null && <button className="button button-secondary" type="button" onClick={resetForm}>Cancelar</button>}
          </div>
        </form>
      </section>
    </div>
  )
}

export default StudentDashboard
