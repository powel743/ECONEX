module.exports = function requireRole(role) {
  return (req, res, next) => {
    const userRole = req.currentUser?.role;
    if (!userRole) return res.status(403).json({ message: 'No role found' });
    if (userRole !== role && userRole !== 'admin') {
      return res.status(403).json({ message: 'Forbidden: insufficient role' });
    }
    next();
  };
};
