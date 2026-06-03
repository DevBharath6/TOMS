import Student, { STUDENT_STATUSES } from "../../models/Student.model.js";
import Client from "../../models/Client.model.js";
import Program from "../../models/Program.model.js";
import { logActivity } from "../../services/activityLog.service.js";
import { ApiError } from "../../utils/ApiError.js";
import { parseStudentWorkbook } from "./studentExcel.parser.js";

const generateStudentId = async () => {
  const count = await Student.countDocuments();
  return `STU-${String(count + 1).padStart(5, "0")}`;
};

const populateStudent = (query) =>
  query
    .populate("clientId", "clientName clientCode")
    .populate("programId", "programName programCode");

export const getStudents = async ({
  page = 1,
  limit = 20,
  search,
  status,
  clientId,
  programId,
}) => {
  const filter = {};
  if (status) filter.status = status;
  if (clientId) filter.clientId = clientId;
  if (programId) filter.programId = programId;
  if (search) {
    const regex = new RegExp(search, "i");
    filter.$or = [
      { fullName: regex },
      { email: regex },
      { studentId: regex },
      { phone: regex },
      { batch: regex },
    ];
  }

  const skip = (page - 1) * limit;
  const [students, total] = await Promise.all([
    populateStudent(Student.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit)),
    Student.countDocuments(filter),
  ]);

  return {
    students,
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) || 1 },
  };
};

export const getStudentById = async (id) => {
  const student = await populateStudent(Student.findById(id));
  if (!student) throw new ApiError(404, "Student not found");
  return student;
};

export const createStudent = async (data, userId) => {
  const client = await Client.findById(data.clientId);
  if (!client) throw new ApiError(400, "Client not found");

  if (data.programId) {
    const program = await Program.findById(data.programId);
    if (!program) throw new ApiError(400, "Program not found");
  }

  const studentId = data.studentId?.trim().toUpperCase() || (await generateStudentId());
  const duplicate = await Student.findOne({ studentId });
  if (duplicate) throw new ApiError(409, "Student ID already exists");

  const student = await Student.create({
    studentId,
    clientId: data.clientId,
    programId: data.programId || undefined,
    fullName: data.fullName.trim(),
    email: data.email?.trim().toLowerCase() || "",
    phone: data.phone?.trim() || "",
    whatsappNumber: data.whatsappNumber?.trim() || "",
    batch: data.batch?.trim() || "",
    status: data.status || "active",
    attendancePercentage: data.attendancePercentage,
    certificateStatus: data.certificateStatus?.trim() || "",
    placementStatus: data.placementStatus?.trim() || "",
    createdBy: userId,
    updatedBy: userId,
  });

  await logActivity({
    action: "create",
    entityType: "student",
    entityId: student._id,
    actorId: userId,
    metadata: { studentId: student.studentId, fullName: student.fullName },
  });

  return populateStudent(Student.findById(student._id));
};

export const updateStudent = async (id, data, userId) => {
  const student = await Student.findById(id);
  if (!student) throw new ApiError(404, "Student not found");

  if (data.clientId !== undefined) {
    const client = await Client.findById(data.clientId);
    if (!client) throw new ApiError(400, "Client not found");
    student.clientId = data.clientId;
  }
  if (data.programId !== undefined) {
    if (data.programId) {
      const program = await Program.findById(data.programId);
      if (!program) throw new ApiError(400, "Program not found");
      student.programId = data.programId;
    } else {
      student.programId = undefined;
    }
  }
  if (data.fullName !== undefined) student.fullName = data.fullName.trim();
  if (data.email !== undefined) student.email = data.email.trim().toLowerCase();
  if (data.phone !== undefined) student.phone = data.phone.trim();
  if (data.whatsappNumber !== undefined) student.whatsappNumber = data.whatsappNumber.trim();
  if (data.batch !== undefined) student.batch = data.batch.trim();
  if (data.status !== undefined) {
    if (!STUDENT_STATUSES.includes(data.status)) throw new ApiError(400, "Invalid status");
    student.status = data.status;
  }
  if (data.attendancePercentage !== undefined) {
    student.attendancePercentage = data.attendancePercentage;
  }
  if (data.certificateStatus !== undefined) student.certificateStatus = data.certificateStatus.trim();
  if (data.placementStatus !== undefined) student.placementStatus = data.placementStatus.trim();

  student.updatedBy = userId;
  await student.save();

  await logActivity({
    action: "update",
    entityType: "student",
    entityId: student._id,
    actorId: userId,
  });

  return populateStudent(Student.findById(student._id));
};

export const validateStudentImport = async (buffer) => {
  const parsed = parseStudentWorkbook(buffer);
  if (parsed.error) {
    return { valid: false, errors: [{ rowNumber: 0, message: parsed.error }], rows: [], validCount: 0 };
  }

  const errors = [];
  const validRows = [];

  for (const row of parsed.rows) {
    const rowErrors = [];
    if (!row.fullName) rowErrors.push("Full name is required");
    if (!row.clientCode) rowErrors.push("Client code is required");

    let client = null;
    if (row.clientCode) {
      client = await Client.findOne({
        clientCode: String(row.clientCode).trim().toUpperCase(),
      });
      if (!client) rowErrors.push(`Client not found: ${row.clientCode}`);
    }

    let program = null;
    if (row.programCode && client) {
      program = await Program.findOne({
        programCode: String(row.programCode).trim().toUpperCase(),
        clientId: client._id,
      });
      if (!program) rowErrors.push(`Program not found for client: ${row.programCode}`);
    }

    if (row.status && !STUDENT_STATUSES.includes(row.status)) {
      rowErrors.push("Invalid status (active, inactive, completed)");
    }

    if (rowErrors.length) {
      errors.push({ rowNumber: row.rowNumber, messages: rowErrors });
    } else {
      validRows.push({
        ...row,
        clientId: client._id,
        programId: program?._id,
      });
    }
  }

  return {
    valid: errors.length === 0,
    errors,
    rows: validRows,
    validCount: validRows.length,
    errorCount: errors.length,
  };
};

export const importStudents = async (rows, userId) => {
  const created = [];
  for (const row of rows) {
    const student = await createStudent(
      {
        clientId: row.clientId,
        programId: row.programId,
        fullName: row.fullName,
        email: row.email,
        phone: row.phone,
        whatsappNumber: row.whatsappNumber,
        batch: row.batch,
        status: row.status || "active",
      },
      userId
    );
    created.push(student);
  }

  await logActivity({
    action: "import",
    entityType: "student",
    entityId: created[0]?._id || userId,
    actorId: userId,
    metadata: { count: created.length },
  });

  return { imported: created.length, students: created };
};
