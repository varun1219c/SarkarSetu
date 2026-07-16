import SavedScheme from "../models/SavedScheme.js";

export const saveScheme = async (req, res) => {
  try {
    const { schemeId, schemeName, category, benefits } = req.body;

    const exists = await SavedScheme.findOne({
      user: req.user._id,
      schemeId,
    });

    if (exists) {
      return res.status(400).json({
        success: false,
        message: "Scheme already saved",
      });
    }

    const scheme = await SavedScheme.create({
      user: req.user._id,
      schemeId,
      schemeName,
      category,
      benefits,
    });

    res.status(201).json({
      success: true,
      data: scheme,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const getSavedSchemes = async (req, res) => {
  try {
    const schemes = await SavedScheme.find({
      user: req.user._id,
    });

    res.json({
      success: true,
      data: schemes,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const deleteSavedScheme = async (req, res) => {
  try {
    await SavedScheme.findByIdAndDelete(req.params.id);

    res.json({
      success: true,
      message: "Scheme removed successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};