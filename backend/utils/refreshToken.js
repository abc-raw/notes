import jwt from "jsonwebtoken";

const refresh = async (req, res) => {
  try {
    const refreshToken = req.cookies.refreshToken;

    if (!refreshToken) {
      return res.status(401).json({
        success: false,
        message: "No refresh token provided",
      });
    }

    const decode = jwt.verify(refreshToken, process.env.REFRESH_TOKEN_KEY);

    const newAccessToken = jwt.sign(
      {
        username: decode.username,
      },
      process.env.ACCESS_TOKEN_KEY,
      { expiresIn: "15m" },
    );

    res.status(200).json({
      success: true,
      accessToken: newAccessToken,
    });
  } catch (error) {
    console.error("Error refreshing token:", error);
    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
  //
};

export default refresh;
