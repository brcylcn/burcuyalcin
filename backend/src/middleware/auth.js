import jwt from "jsonwebtoken";
import mongoose from "mongoose";

export function auth(req, res, next) {
  const authorization = req.headers.authorization;

  // Authorization ve Bearer kontrolü
  if (!authorization || !authorization.startsWith("Bearer ")) {
    return res.status(401).json({
      error: {
        message: "Unauthorized",
      },
    });
  }

  // Bearer önekini kaldır ve token'ı al
  const token = authorization.slice(7).trim();

  try {
    // Token'ın imzasını ve süresini doğrula
    const payload = jwt.verify(
      token,
      process.env.JWT_SECRET,
      {
        algorithms: ["HS256"],
      }
    );

    if (!mongoose.isValidObjectId(payload.sub)) {
      return res.status(401).json({
        error: {
          message: "Unauthorized",
        },
      });
    }

    // Giriş yapan kullanıcının ID'sini sakla
    req.user = {
      id: payload.sub,
    };

    next();
  } catch (err) {
    return res.status(401).json({
      error: {
        message: "Unauthorized",
      },
    });
  }
}