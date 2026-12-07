import prisma from '../../config/prisma.js';
import { ROLES } from '../../constants/roles.js';
import { ASSESSMENT_TYPE, EXAM_ASSESSMENT_TYPES } from '../../constants/quiz.js';
import { AppError } from '../../utils/errors.js';
import { formatLecturerName } from '../../utils/format.js';

/**
 * Pencarian global lintas data E-Learning Kampus.
 *
 * Endpoint `GET /api/search` dipakai komponen pencarian di header (tampil pada
 * seluruh dasbor). Hasil SELALU dibatasi sesuai hak akses peran:
 *
 *   - Mahasiswa hanya melihat konten kelas yang ia ikuti (BR-003) dan hanya
 *     yang sudah dipublikasikan (BR-005).
 *   - Dosen hanya melihat konten kelas yang ia ampu.
 *   - Admin melihat seluruh kelas, konten, serta data master pengguna dan
 *     mata kuliah.
 *
 * Tidak ada data mentah yang bocor: setiap baris dipetakan ke bentuk hasil
 * ringkas `{ type, id, title, subtitle, link }` yang aman untuk dropdown.
 */

const DEFAULT_LIMIT = 5;
const MAX_LIMIT = 10;
const MIN_QUERY_LENGTH = 2;

const SEMESTER_LABEL = Object.freeze({ ganjil: 'Ganjil', genap: 'Genap' });
const ROLE_LABEL = Object.freeze({ mahasiswa: 'Mahasiswa', dosen: 'Dosen', admin: 'Admin' });

/** Prisma `contains` case-insensitive (PostgreSQL). */
function ci(value) {
  return { contains: value, mode: 'insensitive' };
}

/** Filter kelas untuk relasi konten (`material`/`assignment`/`quiz`). */
function classFilter(classIds) {
  return classIds ? { class_id: { in: classIds } } : {};
}

/** Gabungan kode mata kuliah + nama kelas, mis. "TIF101 • TI-A". */
function classLabel(classRow) {
  return [classRow?.course?.code, classRow?.name].filter(Boolean).join(' • ');
}

/** Rentang tanggal ringkas ala Indonesia ("7 Des 2026"). */
function formatDate(value) {
  if (!value) return '';
  try {
    return new Intl.DateTimeFormat('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }).format(new Date(value));
  } catch {
    return new Date(value).toISOString().slice(0, 10);
  }
}

/** Include minimal untuk konten yang menempel pada pertemuan + kelas. */
const contentInclude = {
  meeting: {
    select: {
      id: true,
      meeting_number: true,
      title: true,
      class: {
        select: {
          id: true,
          name: true,
          course: { select: { code: true, name: true } },
        },
      },
    },
  },
};

const classInclude = {
  course: { select: { code: true, name: true } },
  lecturer: {
    select: {
      gelar_depan: true,
      gelar_belakang: true,
      user: { select: { profile: { select: { full_name: true } } } },
    },
  },
};

export class SearchService {
  /**
   * Tentukan kelas yang boleh diakses pengguna.
   *
   * @returns {Promise<{ isAdmin: boolean, classIds: string[] | null }>} `null`
   *   berarti tanpa batasan (Admin).
   */
  static async resolveScope(user) {
    if (user.role === ROLES.ADMIN) {
      return { isAdmin: true, classIds: null };
    }

    if (user.role === ROLES.MAHASISWA) {
      const student = await prisma.mahasiswa.findUnique({
        where: { user_id: user.id },
        select: { id: true },
      });
      if (!student) return { isAdmin: false, classIds: [] };

      const rows = await prisma.enrollment.findMany({
        where: { student_id: student.id },
        select: { class_id: true },
      });
      return { isAdmin: false, classIds: [...new Set(rows.map((row) => row.class_id))] };
    }

    if (user.role === ROLES.DOSEN) {
      const lecturer = await prisma.dosen.findUnique({
        where: { user_id: user.id },
        select: { id: true },
      });
      if (!lecturer) return { isAdmin: false, classIds: [] };

      const rows = await prisma.class.findMany({
        where: { lecturer_id: lecturer.id },
        select: { id: true },
      });
      return { isAdmin: false, classIds: rows.map((row) => row.id) };
    }

    throw new AppError(`Peran pengguna "${user.role}" tidak dikenali`, 403);
  }

  /**
   * Jalankan pencarian global.
   *
   * @param {object} user pengguna terautentikasi (`req.user`)
   * @param {{ q: string, limit?: number }} params
   * @returns {Promise<{ query: string, total: number, results: object[] }>}
   */
  static async search(user, { q, limit }) {
    const term = String(q ?? '').trim();
    if (term.length < MIN_QUERY_LENGTH) {
      return { query: term, total: 0, results: [] };
    }

    const take = Math.min(MAX_LIMIT, Math.max(1, Number(limit) || DEFAULT_LIMIT));
    const scope = await this.resolveScope(user);
    const isStudent = user.role === ROLES.MAHASISWA;
    const classIds = scope.classIds;
    const meetingScope = classFilter(classIds);

    const classWhere = {
      ...(classIds ? { id: { in: classIds } } : {}),
      OR: [{ name: ci(term) }, { course: { code: ci(term) } }, { course: { name: ci(term) } }],
    };

    const materialWhere = {
      meeting: { ...meetingScope, ...(isStudent ? { is_published: true } : {}) },
      OR: [{ title: ci(term) }, { description: ci(term) }, { meeting: { title: ci(term) } }],
    };

    const assignmentWhere = {
      meeting: meetingScope,
      ...(isStudent ? { is_published: true } : {}),
      OR: [{ title: ci(term) }, { instructions: ci(term) }, { meeting: { title: ci(term) } }],
    };

    const quizWhere = {
      assessment_type: ASSESSMENT_TYPE.QUIZ,
      meeting: meetingScope,
      ...(isStudent ? { is_published: true } : {}),
      OR: [{ title: ci(term) }, { instructions: ci(term) }, { meeting: { title: ci(term) } }],
    };

    const examWhere = {
      assessment_type: { in: [...EXAM_ASSESSMENT_TYPES] },
      meeting: meetingScope,
      ...(isStudent ? { is_published: true } : {}),
      OR: [{ title: ci(term) }, { instructions: ci(term) }, { meeting: { title: ci(term) } }],
    };

    const userWhere = {
      OR: [
        { username: ci(term) },
        { email: ci(term) },
        { profile: { full_name: ci(term) } },
        { mahasiswa: { nim: ci(term) } },
        { dosen: { nidn: ci(term) } },
        { dosen: { nip: ci(term) } },
      ],
    };

    const courseWhere = {
      OR: [{ code: ci(term) }, { name: ci(term) }],
    };

    const [classRows, materialRows, assignmentRows, quizRows, examRows, userRows, courseRows] =
      await Promise.all([
        prisma.class.findMany({
          where: classWhere,
          take,
          orderBy: [{ academic_year: 'desc' }, { semester: 'asc' }, { name: 'asc' }],
          include: classInclude,
        }),
        prisma.material.findMany({
          where: materialWhere,
          take,
          orderBy: { created_at: 'desc' },
          include: contentInclude,
        }),
        prisma.assignment.findMany({
          where: assignmentWhere,
          take,
          orderBy: { due_date: 'asc' },
          include: contentInclude,
        }),
        prisma.quiz.findMany({
          where: quizWhere,
          take,
          orderBy: { created_at: 'desc' },
          include: contentInclude,
        }),
        prisma.quiz.findMany({
          where: examWhere,
          take,
          orderBy: { created_at: 'desc' },
          include: contentInclude,
        }),
        scope.isAdmin
          ? prisma.user.findMany({
              where: userWhere,
              take,
              orderBy: { username: 'asc' },
              select: {
                id: true,
                username: true,
                email: true,
                role: true,
                profile: { select: { full_name: true } },
              },
            })
          : Promise.resolve([]),
        scope.isAdmin
          ? prisma.course.findMany({
              where: courseWhere,
              take,
              orderBy: { code: 'asc' },
              select: { id: true, code: true, name: true, credits: true },
            })
          : Promise.resolve([]),
      ]);

    const results = [];

    for (const classRow of classRows) {
      const lecturer = formatLecturerName(classRow.lecturer);
      results.push({
        type: 'class',
        id: classRow.id,
        title: classLabel(classRow),
        subtitle: [
          `${SEMESTER_LABEL[classRow.semester] ?? classRow.semester} ${classRow.academic_year}`,
          lecturer,
        ]
          .filter(Boolean)
          .join(' • '),
        link: `/classes/${classRow.id}`,
      });
    }

    for (const material of materialRows) {
      results.push({
        type: 'material',
        id: material.id,
        title: material.title,
        subtitle: `${classLabel(material.meeting.class)} • Pertemuan ${material.meeting.meeting_number}`,
        link: `/classes/${material.meeting.class.id}/meetings/${material.meeting.id}`,
      });
    }

    for (const assignment of assignmentRows) {
      results.push({
        type: 'assignment',
        id: assignment.id,
        title: assignment.title,
        subtitle: `${classLabel(assignment.meeting.class)} • Tenggat ${formatDate(assignment.due_date)}`,
        link: `/classes/${assignment.meeting.class.id}/assignments/${assignment.id}`,
      });
    }

    for (const quiz of quizRows) {
      results.push({
        type: 'quiz',
        id: quiz.id,
        title: quiz.title,
        subtitle: `${classLabel(quiz.meeting.class)} • Kuis`,
        link: `/classes/${quiz.meeting.class.id}/quizzes/${quiz.id}`,
      });
    }

    for (const exam of examRows) {
      results.push({
        type: 'exam',
        id: exam.id,
        title: exam.title,
        subtitle: `${classLabel(exam.meeting.class)} • ${exam.assessment_type}`,
        link: `/classes/${exam.meeting.class.id}/exams/${exam.id}`,
      });
    }

    for (const userRow of userRows) {
      results.push({
        type: 'user',
        id: userRow.id,
        title: userRow.profile?.full_name || userRow.username,
        subtitle: `${ROLE_LABEL[userRow.role] ?? userRow.role} • ${userRow.email}`,
        link: '/admin/users',
      });
    }

    for (const course of courseRows) {
      results.push({
        type: 'course',
        id: course.id,
        title: `${course.code} — ${course.name}`,
        subtitle: `${course.credits} SKS`,
        link: '/admin/courses',
      });
    }

    return { query: term, total: results.length, results };
  }
}