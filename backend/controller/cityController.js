import city from "../model/cityModel.js";
import country from "../model/countryModel.js"
import state from "../model/stateModel.js";

import fs from "fs";
import path from "path";
import ExcelJS from "exceljs";

export const createCity = async (req, res) => {
    try {
        const { cityName, cityCode, status, country: countryId, state: stateId } = req.body;

        if (!countryId || !stateId) {
            return res.status(400).json("Both country and state are required");
        }

        // Validate state and country existence
        const countryExists = await country.findById(countryId);
        if (!countryExists) return res.status(400).json("Invalid country ID");

        const stateExists = await state.findById(stateId);
        if (!stateExists) return res.status(400).json("Invalid state ID");

        // Optional: check state belongs to country
        if (String(stateExists.country) !== countryId) {
            return res.status(400).json("State does not belong to the selected country");
        }

        const newCity = await city.create({
            cityName,
            cityCode,
            status: status || "Active",
            country: countryId,
            state: stateId
        });

        res.status(201).json({ message: "City Created Successfully", city: newCity });
    } catch (error) {
        res.status(400).json(`City Failed to Create: ${error}`);
    }
};
export const getCityByState = async (req, res) => {
    try {
        const { state_id } = req.query;

        if (!state_id) {
            return res.status(400).json("State ID is required");
        }

        const cities = await city.find({ state: state_id });

        res.status(200).json({ data: cities });
    } catch (error) {
        res.status(500).json(`Failed to get cities ${error}`);
    }
};

export const getcity = async (req, res) => {
    try {
        const { sort, sortField } = req.query;
        const search = req.query.search || "";
        const page = Number(req.query.page) || 1;
        const limit = Number(req.query.limit) || 5;
        let query = {};

        const skip = (page - 1) * limit;
        if (search) {
            query = {
                $or: [
                    { cityName: { $regex: search, $options: "i" } },
                    { cityCode: { $regex: search, $options: "i" } },

                ]
            }
        }
        const totalRecord = await city.countDocuments(query);
        let sortObj = { createdAt: -1 };
        if (sortField && (sort === "1" || sort === "-1")) {
            sortObj = { [sortField]: Number(sort) };
        }

        const get = await city
            .find(query)
            .populate("state", "stateName")
            .populate("country", "countryName")
            .limit(limit)
            .skip(skip)
            .sort(sortObj);

        res.status(200).json({
            data: get,
            totalPage: Math.ceil(totalRecord / limit),
        });
    } catch (error) {
        res.status(400).json(`city Failed to Get ${error}`);
    }
}

export const updatecity = async (req, res) => {
    try {
        const { id } = req.params;

        const update = await city.findByIdAndUpdate(
            id,
            req.body,
            { new: true }
        )
        res.status(200).json(update);
    } catch (error) {
        res.status(400).json(`Failed to Update city${error}`);
    }
}

export const deletecity = async (req, res) => {
    try {
        await city.findByIdAndDelete(req.params.id);
        res.status(200).json("city Deleted");
    } catch (error) {
        res.status(400).json(`Failed to Delete city ${error}`);
    }
}

export const getCityById = async (req, res) => {
    try {
        const { id } = req.params;
        console.log("City ID received:", req.params.id); // 👈 ADD THIS

        const City = await city
            .findById(id)
            .populate("country", "countryName")
            .populate("state", "stateName");

        if (!City) {
            return res.status(404).json({
                success: false,
                message: "City not found"
            });
        }

        res.status(200).json({
            success: true,
            data: City
        });
    } catch (error) {
        console.log("error in getCityById:", error);
        res.status(500).json({
            success: false,
            message: "Server error"
        });
    }
};

export const exportCity = async (req, res) => {
    try {
        const cities = await city.find()
            .populate("state", "stateName")
            .populate("country", "countryName");
        const workbook = new ExcelJS.Workbook();
        const worksheet = workbook.addWorksheet("City Data");
        worksheet.columns = [
            { header: "Country Name", key: "countryName", width: 20 },
            { header: "State Name", key: "stateName", width: 20 },
            { header: "City Name", key: "cityName", width: 20 },
            { header: "City Code", key: "cityCode", width: 20 },
        ];

        cities.forEach((city) => {
            worksheet.addRow({
                countryName: city.country?.countryName || "",
                stateName: city.state?.stateName || "",
                cityName: city.cityName,
                cityCode: city.cityCode,
            })
        });

        const fileName = "cities.xlsx";
        const folderPath = path.join("reports", "/");

        const filePath = path.join(folderPath, fileName);
        await workbook.xlsx.writeFile(filePath);
        res.status(200).json({ fileName });

    } catch (error) {
        res.status(500).json(`Error in getCities${error}`);
    }
};