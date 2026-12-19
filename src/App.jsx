import './App.css'
import { useEffect, useState } from 'react'
import axios from 'axios'

function App() {
  const [students, setStudents] = useState([])
  const [id, setId] = useState('')
  const [name, setName] = useState('')
  const [course, setCourse] = useState('')
  const [editingId, setEditingId] = useState(null)

  async function fetchAllStudents() {
    try {
      const response = await axios.get('http://127.0.0.1:8000/students')
      setStudents(response.data)
    } catch (error) {
      console.error('Unable to fetch students:', error)
    }
  }

  useEffect(() => {
    let ignore = false

    async function loadStudents() {
      try {
        const response = await axios.get('http://127.0.0.1:8000/students')
        if (!ignore) {
          setStudents(response.data)
        }
      } catch (error) {
        console.error('Unable to fetch students:', error)
      }
    }

    loadStudents()

    return () => {
      ignore = true
    }
  }, [])

  function resetForm() {
    setId('')
    setName('')
    setCourse('')
    setEditingId(null)
  }

  function editStudent(student) {
    setEditingId(student.id)
    setId(String(student.id))
    setName(student.name)
    setCourse(student.course)
  }

  async function submitStudent(event) {
    event.preventDefault()
    const payload = {
      id: Number(id),
      name,
      course,
    }

    try {
      if (editingId !== null) {
        await axios.put(`http://127.0.0.1:8000/students/${editingId}`, payload)
      } else {
        await axios.post('http://127.0.0.1:8000/students', payload)
        alert('Student record successfully created!')
      }
      resetForm()
      fetchAllStudents()
    } catch (error) {
      console.error(
        editingId !== null ? 'Unable to update student:' : 'Unable to create student:',
        error
      )
    }
  }

  async function deleteStudent(studentId) {
    try {
      await axios.delete(`http://127.0.0.1:8000/students/${studentId}`)
      if (editingId === studentId) {
        resetForm()
      }
      fetchAllStudents()
    } catch (error) {
      console.error('Unable to delete student:', error)
    }
  }

  return (
    <div className='container'>
      <h1>Student Management System</h1>
      <form className='student-form' onSubmit={submitStudent}>
        <input
          type="number"
          placeholder='ID'
          value={id}
          onChange={(event) => setId(event.target.value)}
          required
        />
        <input
          type="text"
          placeholder='Name'
          value={name}
          onChange={(event) => setName(event.target.value)}
          required
        />
        <input
          type="text"
          placeholder='Course'
          value={course}
          onChange={(event) => setCourse(event.target.value)}
          required
        />
        <button type="submit">{editingId !== null ? 'Update' : 'Submit'}</button>
        {editingId !== null && (
          <button type="button" onClick={resetForm}>
            Cancel
          </button>
        )}
      </form>

      <table>
        <thead>
          <tr>
            <th>ID</th>
            <th>Name</th>
            <th>Course</th>
            <th>Edit</th>
            <th>Delete</th>
          </tr>
        </thead>
        <tbody>
          {students.map((student) => (
            <tr key={student.id}>
              <td>{student.id}</td>
              <td>{student.name}</td>
              <td>{student.course}</td>
              <td>
                <button
                  type="button"
                  className="edit-btn"
                  onClick={() => editStudent(student)}
                >
                  Edit
                </button>
              </td>
              <td>
                <button
                  type="button"
                  className="delete-btn"
                  onClick={() => deleteStudent(student.id)}
                >
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default App