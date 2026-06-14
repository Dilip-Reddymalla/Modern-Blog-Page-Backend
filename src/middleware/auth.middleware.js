const jwt = require("jsonwebtoken");

const getToken = (req) => {
  // Check for new accessToken cookie first
  if (req.cookies && req.cookies.accessToken) {
    return req.cookies.accessToken;
  }
  // Fallback to old token cookie
  if (req.cookies && req.cookies.token) {
    return req.cookies.token;
  }
  // Check Authorization header
  if (req.headers.authorization && req.headers.authorization.startsWith("Bearer ")) {
    return req.headers.authorization.split(" ")[1];
  }
  return null;
};

const optionalAuthMiddleware = (req, res, next) => {
  const token = getToken(req);

  if (!token) {
    req.user = null;
    return next();
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    return next();
  } catch (error) {
    if (error.name === "TokenExpiredError") {
      const refreshToken = req.cookies.refreshToken;

      if (refreshToken) {
        try {
          const decoded = jwt.verify(
            refreshToken,
            process.env.JWT_REFRESH_SECRET || process.env.JWT_SECRET,
          );
          req.user = decoded;
          return next();
        } catch (refreshError) {
          // fall through to clear cookies and continue as anonymous
        }
      }
    }

    res.clearCookie("accessToken");
    res.clearCookie("refreshToken");
    res.clearCookie("token");
    req.user = null;
    return next();
  }
};

const authMiddlewareCheckUser = (req, res, next) => {
  try {
    const token = getToken(req);

    if (!token) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    // If token is expired, check for refresh token
    if (error.name === "TokenExpiredError") {
      const refreshToken = req.cookies.refreshToken;

      if (!refreshToken) {
        res.clearCookie("accessToken");
        res.clearCookie("token");
        return res.status(401).json({
          message: "Token expired - please login again",
        });
      }

      try {
        const decoded = jwt.verify(
          refreshToken,
          process.env.JWT_REFRESH_SECRET || process.env.JWT_SECRET,
        );
        req.user = decoded;
        return next();
      } catch (refreshError) {
        // Both tokens invalid - logout user
        res.clearCookie("accessToken");
        res.clearCookie("refreshToken");
        res.clearCookie("token");
        return res.status(401).json({
          message: "Invalid session - please login again",
        });
      }
    }

    // Invalid token signature or other errors
    res.clearCookie("accessToken");
    res.clearCookie("token");
    return res.status(401).json({
      message: "Invalid token",
    });
  }
};
const authMiddlewareCheckAdmin = (req, res, next) => {
  try {
    const token = getToken(req);

    if (!token) {
      return res.status(401).json({
        message: "Unauthorized please login first",
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    req.user = decoded;

    if (decoded.role === "admin" || decoded.role === "owner") {
      return next();
    }

    return res.status(403).json({
      message: "Admin access required",
    });
  } catch (error) {
    // If token is expired, check for refresh token
    if (error.name === "TokenExpiredError") {
      const refreshToken = req.cookies.refreshToken;

      if (!refreshToken) {
        res.clearCookie("accessToken");
        res.clearCookie("token");
        return res.status(401).json({
          message: "Token expired - please login again",
        });
      }

      try {
        const decoded = jwt.verify(
          refreshToken,
          process.env.JWT_REFRESH_SECRET || process.env.JWT_SECRET,
        );
        req.user = decoded;

        if (decoded.role === "admin" || decoded.role === "owner") {
          return next();
        }

        return res.status(403).json({
          message: "Admin access required",
        });
      } catch (refreshError) {
        // Both tokens invalid - logout user
        res.clearCookie("accessToken");
        res.clearCookie("refreshToken");
        res.clearCookie("token");
        return res.status(401).json({
          message: "Invalid session - please login again",
        });
      }
    }

    // Invalid token signature or other errors
    res.clearCookie("accessToken");
    res.clearCookie("token");
    return res.status(401).json({
      message: "Invalid token",
    });
  }
};

const authMiddlewareCheckOwner = (req, res, next) => {
  try {
    const token = getToken(req);

    if (!token) {
      return res.status(401).json({
        message: "Unauthorized please login first",
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    req.user = decoded;

    if (decoded.role === "owner") {
      return next();
    }

    return res.status(403).json({
      message: "Owner access required",
    });
  } catch (error) {
    // If token is expired, check for refresh token
    if (error.name === "TokenExpiredError") {
      const refreshToken = req.cookies.refreshToken;

      if (!refreshToken) {
        res.clearCookie("accessToken");
        res.clearCookie("token");
        return res.status(401).json({
          message: "Token expired - please login again",
        });
      }

      try {
        const decoded = jwt.verify(
          refreshToken,
          process.env.JWT_REFRESH_SECRET || process.env.JWT_SECRET,
        );
        req.user = decoded;

        if (decoded.role === "owner") {
          return next();
        }

        return res.status(403).json({
          message: "Owner access required",
        });
      } catch (refreshError) {
        // Both tokens invalid - logout user
        res.clearCookie("accessToken");
        res.clearCookie("refreshToken");
        res.clearCookie("token");
        return res.status(401).json({
          message: "Invalid session - please login again",
        });
      }
    }

    // Invalid token signature or other errors
    res.clearCookie("accessToken");
    res.clearCookie("token");
    return res.status(401).json({
      message: "Invalid token",
    });
  }
};

module.exports = { optionalAuthMiddleware, authMiddlewareCheckUser, authMiddlewareCheckAdmin, authMiddlewareCheckOwner };
