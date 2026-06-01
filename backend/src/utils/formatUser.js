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
    firstName: doc.firstName,
    lastName: doc.lastName,
    email: doc.email,
    role: doc.role,
    isActive: doc.isActive,
    lastLogin: doc.lastLogin,
    createdAt: doc.createdAt,
    updatedAt: doc.updatedAt,
  };
};
