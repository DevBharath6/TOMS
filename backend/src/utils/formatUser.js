/**
 * Returns a safe user object for API responses (no password).
 */
export const formatUser = (user) => {
  if (!user) {
    return null;
  }

  const doc = user.toObject ? user.toObject() : user;

  return {
    _id: doc._id,
    employeeId: doc.employeeId,
    firstName: doc.firstName,
    lastName: doc.lastName,
    email: doc.email,
    phone: doc.phone,
    avatarUrl: doc.avatarUrl || "",
    role: doc.role,
    roles: doc.roles?.length ? doc.roles : doc.role ? [doc.role] : [],
    isActive: doc.isActive,
    mustChangePassword: doc.mustChangePassword,
    lastLogin: doc.lastLogin,
    createdAt: doc.createdAt,
    updatedAt: doc.updatedAt,
  };
};
