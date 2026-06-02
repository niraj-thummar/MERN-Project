const isRequestor = (req, res, next) => {
  if (req.user.role !== "REQUESTOR")
    return res.status(403).json({ message: "Access denied" });
  next();
};

const isTechnician = (req, res, next) => {
  if (req.user.role !== "TECHNICIAN")
    return res.status(403).json({ message: "Access denied" });
  next();
};

const isHOD = (req, res, next) => {
  if (req.user.role !== "HOD" && req.user.role !== "ADMIN")
    return res.status(403).json({ message: "Access denied" });
  next();
};
const isAdmin = (req, res, next) => {
  if (req.user.role !== "ADMIN")
    return res.status(403).json({ message: "Access denied" });
    next();
};  
module.exports = { isRequestor, isTechnician, isHOD, isAdmin };
