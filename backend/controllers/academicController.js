import Assignment from '../models/Assignment.js';
import Placement from '../models/Placement.js';
import EmailItem from '../models/EmailItem.js';

// --- ASSIGNMENTS & MOODLE ---
export const getAssignments = async (req, res, next) => {
  try {
    const assignments = await Assignment.find({ userId: req.user._id }).sort({ deadline: 1 });
    res.status(200).json({ assignments });
  } catch (error) {
    next(error);
  }
};

export const createAssignment = async (req, res, next) => {
  try {
    const { subjectCode, subjectName, title, instructions, requiredFormat, deadline, source } =
      req.body;
    const assignment = await Assignment.create({
      userId: req.user._id,
      subjectCode: subjectCode || 'CA206B',
      subjectName,
      title,
      instructions: instructions || '',
      requiredFormat: requiredFormat || 'PDF',
      deadline,
      source: source || 'Manual',
    });
    res.status(201).json({ message: 'Assignment saved', assignment });
  } catch (error) {
    next(error);
  }
};

export const toggleAssignmentStatus = async (req, res, next) => {
  try {
    const assignment = await Assignment.findOne({ _id: req.params.id, userId: req.user._id });
    if (!assignment) {
      res.status(404);
      return next(new Error('Assignment not found'));
    }
    assignment.status = assignment.status === 'Submitted' ? 'Pending' : 'Submitted';
    assignment.submittedAt = assignment.status === 'Submitted' ? new Date() : null;
    await assignment.save();
    res.status(200).json({ message: `Marked as ${assignment.status}`, assignment });
  } catch (error) {
    next(error);
  }
};

export const importAssignmentsBulk = async (req, res, next) => {
  try {
    const { items } = req.body;
    if (!Array.isArray(items) || items.length === 0) {
      res.status(400);
      return next(new Error('No assignment rows provided'));
    }
    const docs = items.map((i) => ({
      userId: req.user._id,
      subjectCode: i.subjectCode || 'CA205L',
      subjectName: i.subjectName || 'General',
      title: i.title,
      instructions: i.instructions || '',
      requiredFormat: i.requiredFormat || 'PDF',
      deadline: i.deadline ? new Date(i.deadline) : new Date(Date.now() + 5 * 86400000),
      status: i.status === 'Submitted' ? 'Submitted' : 'Pending',
      source: 'CSV',
    }));
    const created = await Assignment.insertMany(docs);
    res.status(201).json({ message: `Imported ${created.length} assignments`, assignments: created });
  } catch (error) {
    next(error);
  }
};

export const deleteAssignment = async (req, res, next) => {
  try {
    await Assignment.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    res.status(200).json({ message: 'Assignment deleted', id: req.params.id });
  } catch (error) {
    next(error);
  }
};

// --- PLACEMENTS ---
export const getPlacements = async (req, res, next) => {
  try {
    const placements = await Placement.find({ userId: req.user._id }).sort({ createdAt: -1 });
    res.status(200).json({ placements });
  } catch (error) {
    next(error);
  }
};

export const createPlacement = async (req, res, next) => {
  try {
    const placement = await Placement.create({ ...req.body, userId: req.user._id });
    res.status(201).json({ message: 'Placement entry added', placement });
  } catch (error) {
    next(error);
  }
};

export const updatePlacement = async (req, res, next) => {
  try {
    const placement = await Placement.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      req.body,
      { new: true }
    );
    if (!placement) {
      res.status(404);
      return next(new Error('Placement record not found'));
    }
    res.status(200).json({ message: 'Placement updated', placement });
  } catch (error) {
    next(error);
  }
};

export const deletePlacement = async (req, res, next) => {
  try {
    await Placement.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    res.status(200).json({ message: 'Placement deleted', id: req.params.id });
  } catch (error) {
    next(error);
  }
};

// --- EMAILS (GMAIL INTEGRATION & CLASSIFICATION) ---
export const getEmails = async (req, res, next) => {
  try {
    const emails = await EmailItem.find({ userId: req.user._id }).sort({ receivedAt: -1 });
    res.status(200).json({ emails });
  } catch (error) {
    next(error);
  }
};

export const createEmailItem = async (req, res, next) => {
  try {
    const email = await EmailItem.create({ ...req.body, userId: req.user._id });
    res.status(201).json({ message: 'Email saved', email });
  } catch (error) {
    next(error);
  }
};

export const confirmEmailToAssignment = async (req, res, next) => {
  try {
    const email = await EmailItem.findOne({ _id: req.params.id, userId: req.user._id });
    if (!email) {
      res.status(404);
      return next(new Error('Email not found'));
    }
    email.confirmed = true;
    await email.save();

    let createdAssignment = null;
    if (email.extractedDetails?.assignmentName) {
      createdAssignment = await Assignment.create({
        userId: req.user._id,
        subjectName: email.extractedDetails.subjectName || 'College',
        title: email.extractedDetails.assignmentName,
        requiredFormat: email.extractedDetails.requiredFile || 'PDF',
        deadline: email.extractedDetails.deadline
          ? new Date(email.extractedDetails.deadline)
          : new Date(Date.now() + 4 * 86400000),
        source: 'Gmail',
      });
    }

    res.status(200).json({
      message: createdAssignment
        ? 'Confirmed & added to Assignments!'
        : 'Email confirmed!',
      email,
      assignment: createdAssignment,
    });
  } catch (error) {
    next(error);
  }
};

// --- OFFICIAL INTEGRATION STATUS ---
export const getIntegrationStatus = async (req, res) => {
  res.status(200).json({
    cyberVidya: {
      configured: Boolean(process.env.CYBERVIDYA_API_URL && process.env.CYBERVIDYA_API_KEY),
      mode: 'CSV / Manual Entry',
    },
    moodle: {
      configured: Boolean(process.env.MOODLE_BASE_URL && process.env.MOODLE_WS_TOKEN),
      mode: 'Manual & CSV Import',
    },
    gmail: {
      configured: Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET),
      mode: 'Read-Only OAuth Ready (Configure credentials in .env)',
    },
  });
};
