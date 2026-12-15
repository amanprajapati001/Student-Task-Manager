import Note from '../models/Note.js';

export const getNotes = async (req, res, next) => {
  try {
    const notes = await Note.find({ userId: req.user._id }).sort({ updatedAt: -1 });
    res.status(200).json({ notes });
  } catch (error) {
    next(error);
  }
};

export const createNote = async (req, res, next) => {
  try {
    const { subject, title, content, color } = req.body;
    const note = await Note.create({
      userId: req.user._id,
      subject: subject?.trim() || 'General',
      title: title.trim(),
      content: content.trim(),
      color: color || 'indigo',
    });
    res.status(201).json({ message: 'Study note saved', note });
  } catch (error) {
    next(error);
  }
};

export const updateNote = async (req, res, next) => {
  try {
    const note = await Note.findOne({ _id: req.params.id, userId: req.user._id });
    if (!note) {
      res.status(404);
      return next(new Error('Note not found'));
    }

    const { subject, title, content, color } = req.body;
    if (subject !== undefined) note.subject = subject.trim();
    if (title !== undefined) note.title = title.trim();
    if (content !== undefined) note.content = content.trim();
    if (color !== undefined) note.color = color;

    await note.save();
    res.status(200).json({ message: 'Note updated', note });
  } catch (error) {
    next(error);
  }
};

export const deleteNote = async (req, res, next) => {
  try {
    const note = await Note.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    if (!note) {
      res.status(404);
      return next(new Error('Note not found'));
    }
    res.status(200).json({ message: 'Note deleted', id: req.params.id });
  } catch (error) {
    next(error);
  }
};
