const Protector = require("../models/protector");

// Get all protectors
const getProtectors = async (req, res) => {
  try {
    const protectors = await Protector.find();
    
    res.status(200).json({
      success: true,
      message: "Protectors retrieved successfully",
      data: protectors
    });
  } catch (error) {
    console.error("Get protectors error:", error);
    res.status(500).json({
      success: false,
      message: "Internal server error",
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

module.exports = {
  getProtectors
};
