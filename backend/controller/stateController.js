import states from "../model/stateModel.js";
import country from "../model/countryModel.js"

import fs from "fs";
import path from "path";
import ExcelJS from "exceljs";

export const createState = async (req, res) => {
    try {
        const { stateName, stateCode, status, country: countryId } = req.body;

        if (!countryId) {
            return res.status(400).json("Country is required");
        }

        // check if state already exists
        const stateExists = await states.findOne({ stateName });
        if (stateExists) {
            return res.status(400).json("State name already exists");
        }

        // verify country exists
        const countryExists = await country.findById(countryId);
        if (!countryExists) {
            return res.status(400).json("Invalid country ID");
        }


        const exists = await states.findOne({ stateName });
        if (exists) {
            return res.status(400).json("state name already exists");
        }

        const newState = await states.create({
            stateName,
            stateCode,
            status: status || "Active",
            country: countryId || null,
        });
        res.status(201).json("State Created Successfully");
    } catch (error) {
        res.status(400).json(`State Failed to Create ${error}`);
    }
};

export const getState = async (req, res) => {
    try {
        const { sort, sortField } = req.query;
        const search = req.query.search || "";
        const country_id = req.query.country_id || "";
        const page = Number(req.query.page) || 1;
        const limit = Number(req.query.limit) || 5;
        const skip = (page - 1) * limit;

        // Build query dynamically
        let query = {};

        if (search) {
            query.$or = [
                { stateName: { $regex: search, $options: "i" } },
                { stateCode: { $regex: search, $options: "i" } }
            ];
        }

        if (country_id) {
            query.country = country_id; // combine with search if exists
        }

        const totalRecord = await states.countDocuments(query);
        let sortObj = { createdAt: -1 };
        if (sortField && (sort === "1" || sort === "-1")) {
            sortObj = { [sortField]: Number(sort) };
        }

        const get = await states.find(query)
            .populate("country", "countryName")
            .sort(sortObj)
            .skip(skip)
            .limit(limit);

        res.status(200).json({
            data: get,
            totalPage: Math.ceil(totalRecord / limit),
        });
    } catch (error) {
        res.status(400).json(`State Failed to Get: ${error}`);
    }
}

export const updateState = async (req, res) => {
    try {
        const { id } = req.params;

        const update = await states.findByIdAndUpdate(
            id,
            req.body,
            { new: true }
        )
        res.status(200).json(update);
    } catch (error) {
        res.status(400).json(`Failed to Update State${error}`);
    }
}

export const deleteState = async (req, res) => {
    try {
        await states.findByIdAndDelete(req.params.id);
        res.status(200).json("State Deleted");
    } catch (error) {
        res.status(400).json(`Failed to Delete State ${error}`);
    }
}

export const getStateById = async (req, res) => {
    try {
        const id = req.params.id;

        const State = await states.findById(id);

        if (!State) {
            return res.status(404).json({ message: "State not found" });
        }
        res.status(200).json({
            success: true,
            data: State
        });
    } catch (error) {
        res.status(500).json({ message: "server error", error });
        console.log(`error in getStateById:${error}`);
    }
}
export const exportState = async (req, res) => {
    try {
        const stats = await states.find().populate("country", "countryName");
        const workbook = new ExcelJS.Workbook();
        const worksheet = workbook.addWorksheet("State Data");
        worksheet.columns = [
            { header: "Country Name", key: "countryName", width: 20 },
            { header: "State Name", key: "stateName", width: 20 },
            { header: "State Code", key: "stateCode", width: 20 },
        ];

        stats.forEach((state) => {
            worksheet.addRow({
                countryName: state.country?.countryName || "",
                stateName: state.stateName,
                stateCode: state.stateCode
            })
        });

        const fileName = "states.xlsx";
        const folderPath = path.join("reports", "/");

        const filePath = path.join(folderPath, fileName);
        await workbook.xlsx.writeFile(filePath);
        res.status(200).json({ fileName });

    } catch (error) {
        res.status(500).json(`Error in getState${error}`);
    }
};