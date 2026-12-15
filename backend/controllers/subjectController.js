import Subject from '../models/Subject.js';

export const getSubjects = async (req, res, next) => {
  try {
    const subjects = await Subject.find({ userId: req.user._id }).sort({ createdAt: 1 });
    res.status(200).json({ subjects });
  } catch (error) {
    next(error);
  }
};

export const createSubject = async (req, res, next) => {
  try {
    const {
      code,
      shortName,
      name,
      instructor,
      credits,
      day,
      time,
      room,
      attendedClasses,
      totalClasses,
      slots,
      syllabus,
    } = req.body;

    const subject = await Subject.create({
      userId: req.user._id,
      code: code?.trim() || 'CA205L',
      shortName: shortName?.trim() || '',
      name: name.trim(),
      instructor: instructor?.trim() || 'Faculty',
      credits: Number(credits) || 4,
      day: day || 'Monday',
      time: time?.trim() || '09:10 - 10:00',
      room: room?.trim() || 'A-201',
      attendedClasses: Number(attendedClasses) || 0,
      totalClasses: Number(totalClasses) || 0,
      slots: Array.isArray(slots) ? slots : [],
      syllabus: Array.isArray(syllabus) ? syllabus : [],
    });

    res.status(201).json({ message: 'Subject added', subject });
  } catch (error) {
    next(error);
  }
};

export const markAttendance = async (req, res, next) => {
  try {
    const { action, date } = req.body;
    const subject = await Subject.findOne({ _id: req.params.id, userId: req.user._id });
    if (!subject) {
      res.status(404);
      return next(new Error('Subject not found'));
    }

    subject.totalClasses += 1;
    if (action === 'present') {
      subject.attendedClasses += 1;
    }

    subject.attendanceHistory.push({
      date: date ? new Date(date) : new Date(),
      status: action,
    });

    await subject.save();
    res.status(200).json({
      message: action === 'present' ? 'Marked Present' : 'Marked Absent',
      subject,
    });
  } catch (error) {
    next(error);
  }
};

export const addTimetableSlot = async (req, res, next) => {
  try {
    const { day, startTime, endTime, room, type } = req.body;
    const subject = await Subject.findOne({ _id: req.params.id, userId: req.user._id });
    if (!subject) {
      res.status(404);
      return next(new Error('Subject not found'));
    }

    subject.slots.push({
      day,
      startTime,
      endTime,
      room: room || subject.room || 'A-201',
      type: type || 'Lecture',
    });

    await subject.save();
    res.status(200).json({ message: 'Timetable slot added', subject });
  } catch (error) {
    next(error);
  }
};

export const deleteTimetableSlot = async (req, res, next) => {
  try {
    const subject = await Subject.findOne({ _id: req.params.id, userId: req.user._id });
    if (!subject) {
      res.status(404);
      return next(new Error('Subject not found'));
    }

    subject.slots = subject.slots.filter((s) => String(s._id) !== req.params.slotId);
    await subject.save();
    res.status(200).json({ message: 'Slot removed', subject });
  } catch (error) {
    next(error);
  }
};

export const toggleSyllabusTopic = async (req, res, next) => {
  try {
    const subject = await Subject.findOne({ _id: req.params.id, userId: req.user._id });
    if (!subject) {
      res.status(404);
      return next(new Error('Subject not found'));
    }

    const topic = subject.syllabus.id(req.params.topicId);
    if (!topic) {
      res.status(404);
      return next(new Error('Syllabus topic not found'));
    }

    topic.completed = !topic.completed;
    await subject.save();
    res.status(200).json({ message: 'Syllabus updated', subject });
  } catch (error) {
    next(error);
  }
};

export const importSubjectsBulk = async (req, res, next) => {
  try {
    const { items } = req.body;
    if (!Array.isArray(items) || items.length === 0) {
      res.status(400);
      return next(new Error('No valid rows provided for import'));
    }

    const docs = items.map((item) => ({
      userId: req.user._id,
      code: item.code || 'SUB',
      shortName: item.shortName || item.code || '',
      name: item.name,
      instructor: item.instructor || 'Faculty',
      day: item.day || 'Monday',
      time: item.time || '09:10 - 10:00',
      room: item.room || 'A-201',
      attendedClasses: Number(item.attendedClasses) || 0,
      totalClasses: Number(item.totalClasses) || 0,
      slots: item.slots || [],
    }));

    const created = await Subject.insertMany(docs);
    res.status(201).json({ message: `Imported ${created.length} subjects`, subjects: created });
  } catch (error) {
    next(error);
  }
};

export const deleteSubject = async (req, res, next) => {
  try {
    const subject = await Subject.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    if (!subject) {
      res.status(404);
      return next(new Error('Subject not found'));
    }
    res.status(200).json({ message: 'Subject removed', id: req.params.id });
  } catch (error) {
    next(error);
  }
};
