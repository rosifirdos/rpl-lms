import { test, describe, before, after } from 'node:test';
import assert from 'node:assert/strict';
import app from '../src/app.js';
import prisma from '../src/config/prisma.js';
import { cleanupTestArtifacts } from './setup.js';
import { ACADEMIC } from '../src/constants/academic.js';

/**
 * Pencarian global (GET /api/search) — komponen pencarian header.
 *
 * Fokus pengujian:
 *   - Hasil dibatasi per peran: mahasiswa hanya kelas yang diikuti, dosen
 *     hanya kelas yang diampu, admin seluruh data + pengguna & mata kuliah.
 *   - Mahasiswa tidak melihat konten yang belum dipublikasikan (BR-005).
 *   - Validasi kata kunci minimum dan otentikasi.
 */
describe('Pencarian global (GET /api/search)', () => {
  let server;
  let baseUrl;
  let adminToken;
  let lecturerToken;
  let studentToken;

  let course;
  let lecturer;
  let admin;
  let student;
  let otherStudent;

  const createdClassIds = [];
  const suffix = `${Date.now()}`.slice(-6);
  const token = `QSRCH${suffix}`;

  const request = (path, { method = 'GET', token: authToken, body } = {}) =>
    fetch(`${baseUrl}${path}`, {
      method,
      headers: {
        ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
        ...(body ? { 'Content-Type': 'application/json' } : {}),
      },
      ...(body ? { body: JSON.stringify(body) } : {}),
    });

  async function login(identifier) {
    const response = await request('/api/auth/login', {
      method: 'POST',
      token: null,
      body: { identifier, password: 'password123' },
    });
    const payload = await response.json();
    assert.equal(response.status, 200, `Login ${identifier} gagal: ${payload.message}`);
    return payload.data.accessToken;
  }

  async function search(query, authToken) {
    const response = await request(`/api/search?q=${encodeURIComponent(query)}`, {
      token: authToken,
    });
    const payload = await response.json();
    assert.equal(response.status, 200, payload.message);
    return payload.data;
  }

  async function createClass(label, studentIds) {
    const classRecord = await prisma.class.create({
      data: {
        course_id: course.id,
        lecturer_id: lecturer.id,
        name: `TEST-${token}-${label}`.slice(0, 50),
        academic_year: '2099/2100',
        semester: 'ganjil',
        meetings: { create: ACADEMIC.generate16Meetings() },
      },
      include: { meetings: { orderBy: { meeting_number: 'asc' } } },
    });
    for (const studentId of studentIds) {
      await prisma.enrollment.create({
        data: { class_id: classRecord.id, student_id: studentId, enrolled_by: admin.id },
      });
    }
    createdClassIds.push(classRecord.id);
    return classRecord;
  }

  let classA;
  let classB;
  let materialFileId = null;

  before(async () => {
    await cleanupTestArtifacts(prisma);

    await new Promise((resolve) => {
      server = app.listen(0, '127.0.0.1', () => {
        baseUrl = `http://127.0.0.1:${server.address().port}`;
        resolve();
      });
    });

    [adminToken, lecturerToken, studentToken] = await Promise.all([
      login('admin'),
      login('198501152010121002'),
      login('2024001001'),
    ]);

    const [courseRecord, lecturerRecord, adminRecord, studentRecord, otherStudentRecord] =
      await Promise.all([
        prisma.course.findFirst({ where: { is_active: true } }),
        prisma.dosen.findUnique({ where: { nidn: '198501152010121002' } }),
        prisma.user.findUnique({ where: { username: 'admin' } }),
        prisma.mahasiswa.findUnique({ where: { nim: '2024001001' } }),
        prisma.mahasiswa.findUnique({ where: { nim: '2024001002' } }),
      ]);
    course = courseRecord;
    lecturer = lecturerRecord;
    admin = adminRecord;
    student = studentRecord;
    otherStudent = otherStudentRecord;
    assert.ok(course && lecturer && admin && student && otherStudent);

    // Kelas A diikuti mahasiswa uji; kelas B hanya diikuti mahasiswa lain.
    classA = await createClass('A', [student.id]);
    classB = await createClass('B', [otherStudent.id]);

    const meetingA1 = classA.meetings.find((meeting) => meeting.meeting_number === 1);
    const meetingA8 = classA.meetings.find((meeting) => meeting.meeting_number === 8);
    const meetingB1 = classB.meetings.find((meeting) => meeting.meeting_number === 1);

    const file = await prisma.file.create({
      data: {
        original_name: 'materi.pdf',
        storage_name: `test-search-${suffix}-${Math.random().toString(36).slice(2)}.pdf`,
        file_path: `/tmp/test-search-${suffix}.pdf`,
        mime_type: 'application/pdf',
        size_bytes: 1024,
        uploaded_by: admin.id,
      },
    });
    materialFileId = file.id;

    await prisma.material.create({
      data: {
        meeting_id: meetingA1.id,
        title: `Materi ${token}`,
        description: 'Materi untuk pencarian global',
        file_id: file.id,
      },
    });

    await prisma.assignment.create({
      data: {
        meeting_id: meetingA1.id,
        title: `Tugas ${token}`,
        weight_percentage: 10,
        due_date: new Date(Date.now() + 86400000),
        is_published: true,
      },
    });

    await prisma.assignment.create({
      data: {
        meeting_id: meetingA1.id,
        title: `Draf ${token}`,
        weight_percentage: 10,
        due_date: new Date(Date.now() + 86400000),
        is_published: false,
      },
    });

    await prisma.quiz.create({
      data: {
        meeting_id: meetingA1.id,
        title: `Kuis ${token}`,
        duration_minutes: 30,
        open_at: new Date(Date.now() - 3600000),
        close_at: new Date(Date.now() + 86400000),
        is_published: true,
        assessment_type: 'QUIZ',
      },
    });

    await prisma.quiz.create({
      data: {
        meeting_id: meetingA8.id,
        title: `UTS ${token}`,
        duration_minutes: 90,
        open_at: new Date(Date.now() - 3600000),
        close_at: new Date(Date.now() + 86400000),
        is_published: true,
        assessment_type: 'UTS',
      },
    });

    // Kelas B juga punya konten bertoken sama; tidak boleh muncul ke mahasiswa
    // yang tidak ter-enroll.
    await prisma.quiz.create({
      data: {
        meeting_id: meetingB1.id,
        title: `Kuis B ${token}`,
        duration_minutes: 30,
        open_at: new Date(Date.now() - 3600000),
        close_at: new Date(Date.now() + 86400000),
        is_published: true,
        assessment_type: 'QUIZ',
      },
    });
  });

  after(async () => {
    if (createdClassIds.length > 0) {
      await prisma.class.deleteMany({ where: { id: { in: createdClassIds } } });
    }
    if (materialFileId) {
      await prisma.file.deleteMany({ where: { id: materialFileId } });
    }
    await new Promise((resolve) => server.close(resolve));
    await prisma.$disconnect();
  });

  test('mahasiswa hanya menerima konten kelas yang diikuti dan sudah terbit', async () => {
    const data = await search(token, studentToken);

    assert.equal(data.total, data.results.length);
    const byType = (type) => data.results.filter((result) => result.type === type);

    assert.equal(byType('class').length, 1, 'kelas B tidak boleh terlihat');
    assert.equal(byType('class')[0].id, classA.id);
    assert.equal(byType('material').length, 1);
    assert.equal(byType('assignment').length, 1, 'draf tidak boleh terlihat');
    assert.equal(byType('quiz').length, 1, 'kuis kelas B tidak boleh terlihat');
    assert.equal(byType('exam').length, 1);
    assert.equal(byType('user').length, 0);
    assert.equal(byType('course').length, 0);

    for (const result of data.results) {
      assert.match(result.link, /^\//);
      assert.ok(result.title);
      assert.ok(result.subtitle);
    }
  });

  test('dosen menerima konten seluruh kelas yang diampu, termasuk draf', async () => {
    const data = await search(token, lecturerToken);
    const byType = (type) => data.results.filter((result) => result.type === type);

    assert.equal(byType('class').length, 2);
    assert.equal(byType('assignment').length, 2, 'dosen melihat draf kelasnya');
    assert.equal(byType('quiz').length, 2, 'kuis di kelas A dan B');
    assert.equal(byType('exam').length, 1);
  });

  test('admin menerima seluruh data serta dapat mencari pengguna dan mata kuliah', async () => {
    const all = await search(token, adminToken);
    assert.equal(all.results.filter((result) => result.type === 'class').length, 2);

    const users = await search('admin', adminToken);
    assert.ok(users.results.some((result) => result.type === 'user'));

    const courses = await search(course.code, adminToken);
    assert.ok(courses.results.some((result) => result.type === 'course'));
  });

  test('kata kunci terlalu pendek ditolak 400 dan tanpa token 401', async () => {
    const short = await request('/api/search?q=a', { token: studentToken });
    assert.equal(short.status, 400);

    const anonymous = await request(`/api/search?q=${encodeURIComponent(token)}`, { token: null });
    assert.equal(anonymous.status, 401);
  });
});