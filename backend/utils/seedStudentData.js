import User from '../models/User.js';
import Task from '../models/Task.js';
import Subject from '../models/Subject.js';
import Note from '../models/Note.js';
import Assignment from '../models/Assignment.js';
import Placement from '../models/Placement.js';
import EmailItem from '../models/EmailItem.js';

const daysFromNow = (days) => new Date(Date.now() + days * 24 * 60 * 60 * 1000);

export const seedStarterDataForUser = async (userId) => {
  const existingTasks = await Task.countDocuments({ userId });
  if (existingTasks === 0) {
    await Task.insertMany([
      {
        userId,
        title: 'CA301P Major Project-I (MJP) — Viva & MERN Architecture Review',
        description:
          'Prepare TaskFlow architecture slides, MongoDB schemas, and live demo for Dr. Ankit & Ms. Sakshi.',
        category: 'Projects',
        priority: 'High',
        status: 'In Progress',
        dueDate: daysFromNow(2),
      },
      {
        userId,
        title: 'CA206B Web Development (WD) — REST API & JWT Lab Submission',
        description:
          'Submit Express + MongoDB CRUD assignment to Ms. Anita / Mr. Animesh on Moodle.',
        category: 'Assignments',
        priority: 'High',
        status: 'Pending',
        dueDate: daysFromNow(0),
      },
      {
        userId,
        title: 'CA205L Analysis & Design of Algorithm (ADA) — DP & Greedy Numericals',
        description:
          'Solve Floyd-Warshall, Matrix Chain Multiplication, and Huffman Coding problems for Dr. Prashant.',
        category: 'Exams',
        priority: 'High',
        status: 'Pending',
        dueDate: daysFromNow(4),
      },
      {
        userId,
        title: 'CA220L Fund. of Machine Learning (FML) — SVM & Decision Tree Notes',
        description:
          'Revise Unit 3 classification metrics (Precision, Recall, F1) taught by Dr. Neelam.',
        category: 'Study',
        priority: 'Medium',
        status: 'In Progress',
        dueDate: daysFromNow(5),
      },
      {
        userId,
        title: 'HS301P Comm. for Employability (CE) — Mock HR Interview Prep',
        description:
          'Practice STAR method behavioral answers for Ms. Arunita Mukhopadhyay / Ms. Ankita Banerjee.',
        category: 'College',
        priority: 'Medium',
        status: 'Pending',
        dueDate: daysFromNow(6),
      },
      {
        userId,
        title: 'CA107P Internship (INT) — Weekly Progress Report Upload',
        description: 'Submitted weekly internship logbook to Mr. Apoorv Jain.',
        category: 'Assignments',
        priority: 'Medium',
        status: 'Completed',
        dueDate: daysFromNow(-2),
        completedAt: daysFromNow(-2),
      },
      {
        userId,
        title: 'Update Resume & GitHub Portfolio for Campus Placements',
        description: 'Added TaskFlow MERN project and KIET MCA III-A coursework highlights.',
        category: 'Personal',
        priority: 'Low',
        status: 'Completed',
        dueDate: daysFromNow(-1),
        completedAt: daysFromNow(-1),
      },
    ]);
  }

  const existingSubjects = await Subject.countDocuments({ userId });
  if (existingSubjects === 0) {
    await Subject.insertMany([
      {
        userId,
        code: 'CA206B',
        shortName: 'WD',
        name: 'Web Development (WD)',
        instructor: 'Ms. Anita (ANI) / Mr. Animesh (ANIM)',
        credits: 4,
        day: 'Monday',
        time: '09:10 - 10:00',
        room: 'A-201',
        attendedClasses: 23,
        totalClasses: 26,
        slots: [
          { day: 'Monday', startTime: '09:10', endTime: '10:00', room: 'A-201', type: 'Lecture' },
          { day: 'Tuesday', startTime: '10:00', endTime: '10:50', room: 'A-201', type: 'Lecture' },
          { day: 'Wednesday', startTime: '02:20', endTime: '04:00', room: 'A-201', type: 'Lab' },
          { day: 'Thursday', startTime: '11:40', endTime: '01:20', room: 'A-201', type: 'Lab' },
        ],
        syllabus: [
          { unit: 'Unit 1', title: 'HTML5, CSS3 & Modern Responsive Design', completed: true },
          { unit: 'Unit 2', title: 'JavaScript ES6+, DOM & Async Programming', completed: true },
          { unit: 'Unit 3', title: 'React.js Components, Hooks & Routing', completed: true },
          { unit: 'Unit 4', title: 'Node.js, Express REST APIs & JWT Auth', completed: false },
          { unit: 'Unit 5', title: 'MongoDB & Mongoose Aggregation', completed: false },
        ],
      },
      {
        userId,
        code: 'CA205L',
        shortName: 'ADA',
        name: 'Analysis & Design of Algorithm (ADA)',
        instructor: 'Dr. Prashant (PRA) / Mr. Abhishek (ABH)',
        credits: 4,
        day: 'Monday',
        time: '02:20 - 03:10',
        room: 'A-201',
        attendedClasses: 20,
        totalClasses: 25,
        slots: [
          { day: 'Monday', startTime: '02:20', endTime: '03:10', room: 'A-201', type: 'Lecture' },
          { day: 'Tuesday', startTime: '10:50', endTime: '12:30', room: 'A-201', type: 'Lab' },
          { day: 'Wednesday', startTime: '10:00', endTime: '11:40', room: 'A-201', type: 'Lab' },
          { day: 'Wednesday', startTime: '04:00', endTime: '04:50', room: 'A-201', type: 'Lecture' },
          { day: 'Thursday', startTime: '10:50', endTime: '11:40', room: 'A-201', type: 'Lecture' },
        ],
        syllabus: [
          { unit: 'Unit 1', title: 'Asymptotic Notations & Recurrence Relations', completed: true },
          { unit: 'Unit 2', title: 'Divide & Conquer and Greedy Algorithms', completed: true },
          { unit: 'Unit 3', title: 'Dynamic Programming & Backtracking', completed: false },
          { unit: 'Unit 4', title: 'Graph Algorithms & NP-Completeness', completed: false },
        ],
      },
      {
        userId,
        code: 'CA220L',
        shortName: 'FML',
        name: 'Fund. of Machine Learning (FML)',
        instructor: 'Dr. Neelam (NEE)',
        credits: 4,
        day: 'Tuesday',
        time: '09:10 - 10:00',
        room: 'A-201',
        attendedClasses: 14,
        totalClasses: 20,
        slots: [
          { day: 'Tuesday', startTime: '09:10', endTime: '10:00', room: 'A-201', type: 'Lecture' },
          { day: 'Tuesday', startTime: '12:30', endTime: '01:20', room: 'A-201', type: 'Lecture' },
          { day: 'Wednesday', startTime: '09:10', endTime: '10:00', room: 'A-201', type: 'Lecture' },
        ],
        syllabus: [
          { unit: 'Unit 1', title: 'Supervised vs Unsupervised Learning', completed: true },
          { unit: 'Unit 2', title: 'Linear & Logistic Regression', completed: true },
          { unit: 'Unit 3', title: 'Decision Trees, Random Forest & SVM', completed: false },
          { unit: 'Unit 4', title: 'Clustering & Dimensionality Reduction', completed: false },
        ],
      },
      {
        userId,
        code: 'CA301P',
        shortName: 'MJP',
        name: 'Major Project-I (MJP)',
        instructor: 'Dr. Ankit (ANK) / Ms. Sakshi (SAK)',
        credits: 6,
        day: 'Monday',
        time: '10:00 - 10:50',
        room: 'A-201',
        attendedClasses: 19,
        totalClasses: 21,
        slots: [
          { day: 'Monday', startTime: '10:00', endTime: '10:50', room: 'A-201', type: 'Project' },
          { day: 'Tuesday', startTime: '02:20', endTime: '03:10', room: 'A-201', type: 'Project' },
          { day: 'Wednesday', startTime: '11:40', endTime: '01:20', room: 'A-201', type: 'Project' },
          { day: 'Thursday', startTime: '09:10', endTime: '10:50', room: 'A-201', type: 'Project' },
          { day: 'Friday', startTime: '10:50', endTime: '01:20', room: 'A-201', type: 'Project' },
        ],
        syllabus: [
          { unit: 'Phase 1', title: 'Synopsis & Problem Statement Approval', completed: true },
          { unit: 'Phase 2', title: 'System Architecture & ER Diagram', completed: true },
          { unit: 'Phase 3', title: 'Full-Stack Implementation & Testing', completed: false },
        ],
      },
      {
        userId,
        code: 'HS301P',
        shortName: 'CE',
        name: 'Comm. for Employability (CE)',
        instructor: 'Ms. Arunita Mukhopadhyay (ARU) / Ms. Ankita Banerjee (ANKB)',
        credits: 2,
        day: 'Monday',
        time: '11:40 - 01:20',
        room: 'A-201',
        attendedClasses: 15,
        totalClasses: 18,
        slots: [
          { day: 'Monday', startTime: '11:40', endTime: '01:20', room: 'A-201', type: 'Lecture' },
        ],
        syllabus: [
          { unit: 'Unit 1', title: 'Group Discussion & Technical Articulation', completed: true },
          { unit: 'Unit 2', title: 'Resume Building & Mock Interviews', completed: false },
        ],
      },
      {
        userId,
        code: 'CA107P',
        shortName: 'INT',
        name: 'Internship (INT)',
        instructor: 'Mr. Apoorv Jain (APO)',
        credits: 4,
        day: 'Friday',
        time: '09:10 - 10:50',
        room: 'A-201',
        attendedClasses: 12,
        totalClasses: 14,
        slots: [
          { day: 'Friday', startTime: '09:10', endTime: '10:50', room: 'A-201', type: 'Project' },
        ],
        syllabus: [
          { unit: 'Module 1', title: 'Internship Offer & Weekly Logbook', completed: true },
          { unit: 'Module 2', title: 'Final Evaluation & Certificate', completed: false },
        ],
      },
      {
        userId,
        code: 'ELECTIVE',
        shortName: 'ELEC',
        name: 'Robotic Agentic Automation / Fundamentals of Salesforce',
        instructor: 'Elective Faculty (G1 / G2)',
        credits: 3,
        day: 'Thursday',
        time: '02:20 - 04:50',
        room: 'A-201',
        attendedClasses: 11,
        totalClasses: 13,
        slots: [
          { day: 'Thursday', startTime: '02:20', endTime: '04:50', room: 'A-201', type: 'Elective' },
          { day: 'Friday', startTime: '02:20', endTime: '04:50', room: 'A-201', type: 'Elective' },
        ],
        syllabus: [
          { unit: 'Unit 1', title: 'Agentic Workflows & CRM Automation Basics', completed: true },
          { unit: 'Unit 2', title: 'Apex / Bot Triggers & Integration', completed: false },
        ],
      },
    ]);
  }

  const existingNotes = await Note.countDocuments({ userId });
  if (existingNotes === 0) {
    await Note.insertMany([
      {
        userId,
        subject: 'CA206B Web Development',
        title: 'MERN + JWT Auth Flow (Ms. Anita)',
        content:
          '1. Register/Login hashes password with bcryptjs.\n2. Express issues signed JWT.\n3. Axios interceptor sends Authorization: Bearer <token>.\n4. Protect middleware verifies token on all private routes.',
        color: 'emerald',
      },
      {
        userId,
        subject: 'CA205L ADA',
        title: 'Time Complexities Cheat Sheet (Dr. Prashant)',
        content:
          'Merge Sort: O(n log n)\nQuick Sort Avg: O(n log n), Worst: O(n^2)\nDijkstra (Binary Heap): O((V + E) log V)\nFloyd-Warshall: O(V^3)',
        color: 'blue',
      },
      {
        userId,
        subject: 'CA220L FML',
        title: 'Bias-Variance Tradeoff (Dr. Neelam)',
        content:
          'High Bias = Underfitting. High Variance = Overfitting.\nUse Cross-Validation and L1/L2 regularization to balance generalization.',
        color: 'amber',
      },
    ]);
  }

  const existingAssignments = await Assignment.countDocuments({ userId });
  if (existingAssignments === 0) {
    await Assignment.insertMany([
      {
        userId,
        subjectCode: 'CA206B',
        subjectName: 'Web Development (WD)',
        title: 'MERN Stack CRUD + Authentication Mini Project',
        instructions: 'Upload GitHub repo link and architecture PDF on Moodle.',
        requiredFormat: 'PDF + GitHub Link',
        deadline: daysFromNow(2),
        status: 'Pending',
        source: 'Moodle',
      },
      {
        userId,
        subjectCode: 'CA205L',
        subjectName: 'Analysis & Design of Algorithm (ADA)',
        title: 'Lab File Programs 1-8 (Greedy & DP)',
        instructions: 'Include complexity analysis and output screenshots.',
        requiredFormat: 'PDF',
        deadline: daysFromNow(4),
        status: 'Pending',
        source: 'Manual',
      },
      {
        userId,
        subjectCode: 'CA220L',
        subjectName: 'Fund. of Machine Learning (FML)',
        title: 'Decision Tree & SVM Dataset Evaluation Notebook',
        instructions: 'Submit .ipynb notebook with confusion matrix.',
        requiredFormat: 'IPYNB / PDF',
        deadline: daysFromNow(6),
        status: 'Pending',
        source: 'Moodle',
      },
      {
        userId,
        subjectCode: 'CA107P',
        subjectName: 'Internship (INT)',
        title: 'Week 4 Internship Logbook',
        instructions: 'Signed weekly report for Mr. Apoorv Jain.',
        requiredFormat: 'PDF',
        deadline: daysFromNow(-1),
        status: 'Submitted',
        submittedAt: daysFromNow(-1),
        source: 'Manual',
      },
    ]);
  }

  const existingPlacements = await Placement.countDocuments({ userId });
  if (existingPlacements === 0) {
    await Placement.insertMany([
      {
        userId,
        company: 'TCS Digital',
        role: 'Software Developer (MCA)',
        packageLpa: '7.0 LPA',
        location: 'Noida / Pan-India',
        status: 'Interview',
        deadline: daysFromNow(3),
        notes: 'Technical + HR round scheduled via KIET Placement Cell.',
      },
      {
        userId,
        company: 'Accenture',
        role: 'Associate Software Engineer',
        packageLpa: '4.6 LPA',
        location: 'Gurugram',
        status: 'Online Test',
        deadline: daysFromNow(5),
        notes: 'Cognitive & Coding assessment link received.',
      },
      {
        userId,
        company: 'Capgemini',
        role: 'Full Stack Trainee (MERN)',
        packageLpa: '5.75 LPA',
        location: 'Pune / Noida',
        status: 'Applied',
        deadline: daysFromNow(8),
        notes: 'Resume uploaded with TaskFlow MERN project.',
      },
    ]);
  }

  const existingEmails = await EmailItem.countDocuments({ userId });
  if (existingEmails === 0) {
    await EmailItem.insertMany([
      {
        userId,
        sender: 'placements@kiet.edu',
        subject: 'TCS Digital Campus Drive — Resume & Document Verification',
        snippet: 'Shortlisted MCA Semester III students must upload updated resume before Friday.',
        category: 'Placements',
        extractedDetails: {
          assignmentName: 'TCS Digital Resume Upload',
          subjectName: 'Placement Cell',
          deadline: daysFromNow(3).toISOString().split('T')[0],
          requiredFile: 'PDF Resume',
        },
        confirmed: false,
      },
      {
        userId,
        sender: 'anita.yadav@kiet.edu',
        subject: 'CA206B Web Development Lab Submission Reminder',
        snippet: 'Please submit your MERN REST API lab assignment on Moodle by this week.',
        category: 'Assignments',
        extractedDetails: {
          assignmentName: 'MERN REST API Lab Assignment',
          subjectName: 'Web Development (WD)',
          deadline: daysFromNow(2).toISOString().split('T')[0],
          requiredFile: 'PDF + GitHub Link',
        },
        confirmed: false,
      },
      {
        userId,
        sender: 'moodle@kiet.edu',
        subject: 'New Quiz/Assignment Posted in CA220L FML',
        snippet: 'Dr. Neelam posted Decision Tree evaluation assignment.',
        category: 'College',
        extractedDetails: {
          assignmentName: 'Decision Tree Evaluation',
          subjectName: 'Fund. of Machine Learning (FML)',
          deadline: daysFromNow(6).toISOString().split('T')[0],
          requiredFile: 'IPYNB / PDF',
        },
        confirmed: true,
      },
    ]);
  }
};

export const ensureDemoStudentExists = async () => {
  const demoEmail = 'aman.prajapati@kiet.edu';
  let demoUser = await User.findOne({ email: demoEmail });

  if (!demoUser) {
    demoUser = await User.create({
      name: 'Aman Prajapati',
      email: demoEmail,
      password: 'aman123',
    });
  }

  await seedStarterDataForUser(demoUser._id);
  return demoUser;
};
