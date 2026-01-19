const express = require('express');
const Student = require('../models/Student');
const router = express.Router();

// 👉 Add new student
router.post('/', async (req, res) => {
    console.log(req.body)
  try {
    const { name, rollNo, stuClass, mobile } = req.body;

    // Create new student
    const student = new Student({ name, rollNo, stuClass, mobile });
    await student.save();

    res.status(201).json(student);
  } catch (err) {
    console.error('Error saving student:', err.message);
    res.status(500).json({ error: 'Failed to save student', details: err.message });
  }
});

// 👉 Get all students
router.get('/', async (req, res) => {
  try {
    const students = await Student.find().sort({ rollNo: 1 }); // sorted by rollNo
    res.json(students);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch students' });
  }
});

// 👉 Update student
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const updated = await Student.findByIdAndUpdate(id, req.body, { new: true });
    if (!updated) return res.status(404).json({ error: 'Student not found' });
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: 'Failed to update student' });
  }
});

// 👉 Delete student
router.delete('/:id', async (req, res) => {
  console.log("inside delete");
  try {
    const { id } = req.params;
    const deleted = await Student.findByIdAndDelete(id);
    if (!deleted) return res.status(404).json({ error: 'Student not found' });
    res.json({ message: 'Student deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete student' });
  }
});

module.exports = router;
