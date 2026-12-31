// The session cookie is sent with cross-site requests, so refuse changes that
// come from any website other than our own client.
const originGuard = (req, res, next) => {
  const { origin } = req.headers;
  const safe = ["GET", "HEAD", "OPTIONS"].includes(req.method);

  if (safe || !origin || origin === process.env.CLIENT_URL) return next();
  return res.status(403).json({ message: "Request from an unknown website" });
};

export default originGuard;
