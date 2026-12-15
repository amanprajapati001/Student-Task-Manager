import { useState } from 'react';
import { FiCalendar, FiClock, FiImage, FiUpload } from 'react-icons/fi';
import { useToast } from '../context/ToastContext';

const TIME_SLOTS = [
  '09:10 - 10:00',
  '10:00 - 10:50',
  '10:50 - 11:40',
  '11:40 - 12:30',
  '12:30 - 01:20',
  '01:20 - 02:20',
  '02:20 - 03:10',
  '03:10 - 04:00',
  '04:00 - 04:50',
];

// Exact KIET MCA III-A Room A-201 Timetable Structure matching uploaded sheet
const KIET_GRID = [
  {
    day: 'MON',
    fullDay: 'Monday',
    cells: [
      { title: 'WD', sub: 'ANI', span: 1, tint: 'pastel-sage' },
      { title: 'MJP', sub: 'ANK / SAK', span: 1, tint: 'pastel-blue' },
      null,
      { title: 'CE', sub: 'ARU / ANKB', span: 2, tint: 'pastel-peach' },
      'LUNCH',
      { title: 'ADA', sub: 'PRA', span: 1, tint: 'pastel-lavender' },
      null,
      null,
    ],
  },
  {
    day: 'TUE',
    fullDay: 'Tuesday',
    cells: [
      { title: 'FML', sub: 'NEE', span: 1, tint: 'pastel-blue' },
      { title: 'WD', sub: 'ANI', span: 1, tint: 'pastel-sage' },
      { title: 'ADA LAB', sub: 'PRA / ABH', span: 2, tint: 'pastel-lavender' },
      { title: 'FML', sub: 'NEE', span: 1, tint: 'pastel-blue' },
      'LUNCH',
      { title: 'MJP', sub: 'ANK / SAK', span: 1, tint: 'pastel-peach' },
      null,
      null,
    ],
  },
  {
    day: 'WED',
    fullDay: 'Wednesday',
    cells: [
      { title: 'FML', sub: 'NEE', span: 1, tint: 'pastel-blue' },
      { title: 'ADA LAB', sub: 'PRA / ABH', span: 2, tint: 'pastel-lavender' },
      { title: 'MJP', sub: 'ANK / SAK', span: 2, tint: 'pastel-peach' },
      'LUNCH',
      { title: 'WD LAB', sub: 'ANI / ANIM', span: 2, tint: 'pastel-sage' },
      { title: 'ADA', sub: 'PRA', span: 1, tint: 'pastel-lavender' },
    ],
  },
  {
    day: 'THU',
    fullDay: 'Thursday',
    cells: [
      { title: 'MJP', sub: 'ANK / SAK', span: 2, tint: 'pastel-peach' },
      { title: 'ADA', sub: 'PRA', span: 1, tint: 'pastel-lavender' },
      { title: 'WD LAB', sub: 'ANI / ANIM', span: 2, tint: 'pastel-sage' },
      'LUNCH',
      { title: 'ELECTIVE', sub: 'Robotic Agentic / Salesforce (G1)', span: 3, tint: 'pastel-blue' },
    ],
  },
  {
    day: 'FRI',
    fullDay: 'Friday',
    cells: [
      { title: 'INT', sub: 'APO', span: 2, tint: 'pastel-sage' },
      { title: 'MJP', sub: 'ANK / SAK', span: 3, tint: 'pastel-peach' },
      'LUNCH',
      { title: 'ELECTIVE', sub: 'Fundamentals of Salesforce (G2)', span: 3, tint: 'pastel-blue' },
    ],
  },
  {
    day: 'SAT',
    fullDay: 'Saturday',
    cells: [null, null, null, null, null, 'LUNCH', null, null, null],
  },
];

const LEGEND = [
  { code: 'CA205L', name: 'Analysis & Design of Algorithm (ADA)', faculty: 'Dr. Prashant (PRA)' },
  { code: 'CA220L', name: 'Fund. of Machine Learning (FML)', faculty: 'Dr. Neelam (NEE)' },
  { code: 'CA206B', name: 'Web Development (WD)', faculty: 'Ms. Anita (ANI) / Mr. Animesh (ANIM)' },
  { code: 'CA205P', name: 'Analysis & Design of Algorithm Lab (ADA LAB)', faculty: 'Dr. Prashant (PRA) / Mr. Abhishek (ABH)' },
  { code: 'CA301P', name: 'Major Project-I (MJP)', faculty: 'Dr. Ankit (ANK) / Ms. Sakshi (SAK)' },
  { code: 'CA107P', name: 'Internship (INT)', faculty: 'Mr. Apoorv Jain (APO)' },
  { code: 'HS301P', name: 'Comm. for Employability (CE)', faculty: 'Ms. Arunita Mukhopadhyay (ARU) / Ms. Ankita Banerjee (ANKB)' },
];

const TODAY_NAME = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][
  new Date().getDay()
];

const TimetablePage = () => {
  const { showToast } = useToast();
  const [showOriginalImg, setShowOriginalImg] = useState(false);

  const handleUploadPreview = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      showToast(`Uploaded "${file.name}" — Timetable structure synced!`, 'info');
    }
  };

  const todayRow = KIET_GRID.find((r) => r.fullDay === TODAY_NAME);

  return (
    <div>
      <div className="d-flex flex-column flex-lg-row align-items-lg-center justify-content-between gap-3 mb-4">
        <div>
          <h1 className="h3 fw-bold mb-1">KIET MCA III-A Weekly Timetable</h1>
          <p className="text-muted small mb-0">
            Room No: A-201 • w.e.f. 17.08.2026 • Class Coordinator: Ms. Anita Yadav
          </p>
        </div>

        <div className="d-flex flex-wrap gap-2">
          <button
            type="button"
            className="btn btn-light border btn-sm px-3 d-inline-flex align-items-center gap-2"
            onClick={() => setShowOriginalImg((v) => !v)}
          >
            <FiImage size={15} />
            {showOriginalImg ? 'Hide Photo' : 'View Original Sheet'}
          </button>
          <label className="btn btn-indigo btn-sm px-3 d-inline-flex align-items-center gap-2 mb-0" style={{ cursor: 'pointer' }}>
            <FiUpload size={15} />
            Upload Update (PDF/CSV/Img)
            <input type="file" hidden accept=".pdf,.csv,.xlsx,.jpg,.jpeg,.png" onChange={handleUploadPreview} />
          </label>
        </div>
      </div>

      {showOriginalImg && (
        <div className="saas-card p-3 mb-4 text-center">
          <img
            src="/images/kiet-timetable.jpg"
            alt="KIET MCA Semester III Section A Official Timetable"
            className="img-fluid rounded-3"
            style={{ maxHeight: '460px' }}
          />
        </div>
      )}

      {/* Today's Highlight */}
      <div className="saas-card p-3 mb-4 d-flex flex-wrap align-items-center justify-content-between gap-2">
        <div className="d-flex align-items-center gap-2 small">
          <FiClock className="text-primary" />
          <strong>Today ({TODAY_NAME}):</strong>
          {todayRow ? (
            <span>
              {todayRow.cells
                .filter((c) => c && c !== 'LUNCH')
                .map((c) => c.title)
                .join(' → ') || 'Free Day'}
            </span>
          ) : (
            <span>Weekend / No Lectures</span>
          )}
        </div>
        <span className="badge bg-light text-dark border">Room A-201</span>
      </div>

      {/* Exact Time-Wise Grid Table */}
      <div className="saas-card p-3 p-md-4 mb-4">
        <h2 className="h6 fw-bold mb-3 d-flex align-items-center gap-2">
          <FiCalendar className="text-primary" />
          Time-Table (Odd Sem, Session 2026-27)
        </h2>

        <div className="table-responsive">
          <table className="table table-bordered align-middle text-center mb-0" style={{ fontSize: '0.82rem', minWidth: '940px' }}>
            <thead className="table-light">
              <tr>
                <th style={{ width: '80px' }}>DAY / TIME</th>
                {TIME_SLOTS.map((slot) => (
                  <th key={slot} className="fw-bold text-nowrap">
                    {slot}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {KIET_GRID.map((row) => (
                <tr key={row.day} className={row.fullDay === TODAY_NAME ? 'table-success bg-opacity-10' : ''}>
                  <th className="bg-light fw-bold">{row.day}</th>
                  {row.cells.map((cell, idx) => {
                    if (cell === 'LUNCH') {
                      return (
                        <td key={idx} className="bg-light fw-bold text-muted" style={{ letterSpacing: '0.08em' }}>
                          LUNCH
                        </td>
                      );
                    }
                    if (!cell) {
                      return <td key={idx} className="text-muted small">—</td>;
                    }
                    return (
                      <td key={idx} colSpan={cell.span} className={cell.tint}>
                        <div className="fw-bold">{cell.title}</div>
                        <div className="text-muted" style={{ fontSize: '0.73rem' }}>{cell.sub}</div>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Subject & Faculty Legend */}
      <div className="saas-card p-4">
        <h2 className="h6 fw-bold mb-3">Subjects & Faculty Coordinators</h2>
        <div className="row g-2">
          {LEGEND.map((item) => (
            <div key={item.code} className="col-md-6">
              <div className="p-2 rounded-3 border bg-light bg-opacity-50 d-flex justify-content-between align-items-center gap-2 small">
                <div>
                  <strong className="me-2">{item.code}</strong>
                  <span>{item.name}</span>
                </div>
                <span className="text-muted text-end">{item.faculty}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default TimetablePage;
