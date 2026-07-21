const requireRole = (allowedRoles) => {
  return (req, res, next) => {
    // req.user is set by the previous requireAuth middleware
    if (!req.user) {
      return res.status(500).json({ error: 'Auth context missing in route validation chain.' });
    }

    // Admins bypass role checks to manage global operational modules
    if (req.user.isAdmin) {
      return next();
    }

    // Verify if the user's explicit role matches the route requirements
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ error: 'Access denied. Unauthorized role privileges.' });
    }

    next();
  };
};

module.exports = requireRole;