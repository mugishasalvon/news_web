module.exports = (...allowedRoles) => {
  return (req, res, next) => {
    if (req.userType === 'admin') {
      return next();
    }
    if (!req.author || !allowedRoles.includes(req.author.role)) {
      return res.status(403).json({ success: false, message: 'Your role does not have access to this section' });
    }
    next();
  };
};
