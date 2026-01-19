const Student = require('../models/Student');
const Teacher = require('../models/Faculty');
const Assignment = require('../models/FacultyAssignment');

exports.addStudent = async (req, res) => {
  const student = await Student.create(req.body);
  res.json(student);
};

exports.updateStudent = async (req, res) => {
  const student = await Student.findByIdAndUpdate(req.params.id, req.body, { new: true });
  res.json(student);
};

exports.deleteStudent = async (req, res) => {
  await Student.findByIdAndDelete(req.params.id);
  res.sendStatus(204);
};

exports.assignTeacherToClass = async (req, res) => {
  const { classNo, subject, teacherId } = req.body;
  const assignment = await Assignment.findOneAndUpdate(
    { class: classNo, subject },
    { teacher: teacherId },
    { upsert: true, new: true }
  );
  res.json(assignment);
};

exports.getAssignments = async (req, res) => {
  const assignments = await Assignment.find().populate('teacher');
  res.json(assignments);
};
