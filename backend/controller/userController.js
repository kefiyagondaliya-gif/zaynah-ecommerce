import User from "../model/userModel.js";
import bcrypt from "bcryptjs";
import fs from "fs";
import path from "path";
import ExcelJS from "exceljs";
import Country from "../model/countryModel.js";
import State from "../model/stateModel.js";
import City from "../model/cityModel.js";
import jwt from "jsonwebtoken";

export const createUser = async (req, res) => {
  try {
    const {
      firstName,
      lastName,
      email,
      password,
      zip,
      country,
      state,
      city
    } = req.body;

    if (!country || !state || !city) {
      return res.status(400).json({ message: "Country, State and City are required" });
    }

    const countryExists = await Country.findById(country);
    if (!countryExists) {
      return res.status(400).json({ message: "Invalid country" });
    }

    const stateExists = await State.findById(state);
    if (!stateExists) {
      return res.status(400).json({ message: "Invalid state" });
    }

    const cityExists = await City.findById(city);
    if (!cityExists) {
      return res.status(400).json({ message: "Invalid city" });
    }

    if (String(stateExists.country) !== String(country)) {
      return res.status(400).json({ message: "State does not belong to country" });
    }

    if (String(cityExists.state) !== String(state)) {
      return res.status(400).json({ message: "City does not belong to selected state" });
    }

    // 🔐 HASH PASSWORD (ONLY ONCE)
    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      firstName,
      lastName,
      email,
      password: hashedPassword,
      zip,
      country,
      state,
      city,
      photo: req.file ? req.file.path : null
    });

    res.status(201).json({
      success: true,
      data: user
    });

  } catch (error) {
    console.error("CREATE USER ERROR:", error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

export const getUser = async (req, res) => {
  try {
    const { search, startDate, endDate, sort, sortField } = req.query;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 5;
    const skip = (page - 1) * limit;

    let query = {};

    // 🔍 SEARCH (merge, don't overwrite)
    if (search) {
      query.$or = [
        { firstName: { $regex: search, $options: "i" } },
        { lastName: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } }
      ];
    }

    // 📅 DATE FILTER
    if (startDate && endDate) {
      query.createdAt = {
        $gte: new Date(startDate),
        $lte: new Date(endDate)
      };
    }

    // ↕ SAFE SORT
    let sortObj = { createdAt: -1 }; // default
    if (sortField && (sort === "1" || sort === "-1")) {
      sortObj = { [sortField]: Number(sort) };
    }

    const totalUser = await User.countDocuments(query);

    const users = await User.find(query)
      .populate("city", "cityName")
      .populate("state", "stateName")
      .populate("country", "countryName")
      .sort(sortObj)
      .skip(skip)
      .limit(limit);

    res.status(200).json({
      page,
      limit,
      totalUser,
      totalPage: Math.ceil(totalUser / limit),
      users
    });

  } catch (error) {
    res.status(500).json(`Error in getUser ${error}`);
  }
};

export const getUserById = async (req, res) => {
  try {
    const id = req.params.id;

    const user = await User.findById(id)
      .populate("country")
      .populate("state")
      .populate("city");

    if (!user) {
      return res.status(404).json({ message: "user not found" });
    }
    res.status(200).json({
      success: true,
      data: user
    });
  } catch (error) {
    res.status(500).json({ message: "server error", error });
    console.log(`error in getUserById:${error}`);
  }
}
export const getAuthById = async (req, res) => {
  try {
    const user = req.user; 

    res.status(200).json({
      success: true,
      user
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message
    });
  }
};
export const updateUser = async (req, res) => {
  try {
    const id = req.params.id;
    const user = await User.findById(id);
    if (!user) return res.status(404).json("User not found");

    // 🔥 HANDLE PHOTO UPDATE
    if (req.file) {
      if (user.photo) {
        const oldPath = path.resolve(user.photo);
        if (fs.existsSync(oldPath)) {
          fs.unlinkSync(oldPath);
        }
      }
      req.body.photo = req.file.path;
    } else {
      delete req.body.photo;
    }

    // 🔐 HANDLE PASSWORD
    if (req.body.password) {
      req.body.password = await bcrypt.hash(req.body.password, 10);
    } else {
      delete req.body.password;
    }

    const updatedUser = await User.findByIdAndUpdate(
      id,
      req.body,
      { new: true }
    );

    res.status(200).json({
      message: "User updated successfully",
      data: updatedUser
    });

  } catch (error) {
    res.status(500).json(`Error updating user: ${error}`);
  }
};


export const deleteUser = async (req, res) => {
  try {
    const id = req.params.id;
    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json("User not found");
    }

    if (user.photo && fs.existsSync(user.photo)) {
      fs.unlinkSync(user.photo);
    };

    const deleteUser = await User.findByIdAndDelete(id);

    res.status(200).json("User Deleted Successfully");

  } catch (error) {

    res.status(500).json(`error in deleting data:${error}`);
  }
}


export const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: "Invalid email or password" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Invalid email or password" });
    }

    // ✅ CREATE TOKEN (includes role)
    const token = jwt.sign(
      { id: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    // ✅ SEND TOKEN + USER + ROLE
    res.status(200).json({
      success: true,
      message: "Login Successful",
      token,
      user: {
        _id: user._id,
        firstName: user.firstName,
        email: user.email,
        role: user.role
      }
    });

  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

 export const loginAdmin = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: "Invalid email or password" });
    }

    if (user.role !== "admin") {
      return res.status(403).json({ message: "Access denied" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Invalid email or password" });
    }

    const token = jwt.sign(
      { id: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.status(200).json({
      success: true,
      message: "Admin Login Successful",
      token,
      user: {
        _id: user._id,
        firstName: user.firstName,
        email: user.email,
        role: user.role
      }
    });

  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};


export const exportUser = async (req, res) => {
  try {
    const users = await User.find();
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet("Users Data");
    worksheet.columns = [
      { header: "First Name", key: "firstName", width: 20 },
      { header: "Last Name", key: "lastName", width: 20 },
      { header: "Email", key: "email", width: 20 },
      { header: "Country", key: "countryName", width: 20 },
      { header: "State", key: "stateName", width: 20 },
      { header: "City", key: "cityName", width: 20 },
      { header: "Zip", key: "zip", width: 20 },

    ];

    users.forEach((user) => {
      worksheet.addRow({
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        country: user.country?.countryName,
        state: user.state?.stateName,
        city: user.city?.cityName,
        zip: user.zip
      })
    });

    const fileName = "users.xlsx";
    const folderPath = path.join("reports", "/");

    const filePath = path.join(folderPath, fileName);
    await workbook.xlsx.writeFile(filePath);
    res.status(200).json({ fileName });

  } catch (error) {
    res.status(500).json(`Error in getUser${error}`);
  }
};