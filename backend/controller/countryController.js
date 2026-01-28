import country from "../model/countryModel.js";

import fs from "fs";
import path from "path";
import ExcelJS from "exceljs";

export const createCountry = async (req, res) => {
    try {
        const { countryName, countryCode, status } = req.body;

        const exists = await country.findOne({ countryName });
        if (exists) {
            return res.status(400).json("country name already exists");
        }

        const newCountry = await country.create({
            countryName,
            countryCode,
            status: status || "Active",
        });
        res.status(201).json("Country Created Successfully");
    } catch (error) {
        res.status(400).json(`Country Failed to Create ${error}`);
    }
};

export const getCountry = async (req, res) => {
    try {
        const { sort, sortField } = req.query;
        const search = req.query.search || "";
        const page = Number(req.query.page) || 1;
        const limit = Number(req.query.limit) || 5;

        const skip = (page - 1) * limit;

        let query = {};

        if (search) {
            query = {
                $or: [
                    { countryName: { $regex: search, $options: "i" } },
                    { countryCode: { $regex: search, $options: "i" } },
                ]
            }
        }
        const totalRecords = await country.countDocuments(query);
        let sortObj = { createdAt: -1 };
        if (sortField && (sort === "1" || sort === "-1")) {
            sortObj = { [sortField]: Number(sort) };
        }


        const get = await country.find(query).sort(sortObj).skip(skip).limit(limit);
        res.status(200).json({
            data: get,
            currentPage: page,
            totalRecords: totalRecords,
            totalPage: Math.ceil(totalRecords / limit)
        });
    } catch (error) {
        res.status(400).json(`Country Failed to Get ${error}`);
    }
}

export const updateCountry = async (req, res) => {
    try {
        const { id } = req.params;

        const update = await country.findByIdAndUpdate(
            id,
            req.body,
            { new: true }
        )
        res.status(200).json(update);
    } catch (error) {
        res.status(400).json(`Failed to Update Country ${error}`);
    }
}

export const deleteCountry = async (req, res) => {
    try {
        await country.findByIdAndDelete(req.params.id);
        res.status(200).json("Country Deleted");
    } catch (error) {
        res.status(400).json(`Failed to Delete Country ${error}`);
    }
}

export const getCountryById = async (req, res) => {
    try {
        const id = req.params.id;

        const Country = await country.findById(id);

        if (!Country) {
            return res.status(404).json({ message: "country not found" });
        }
        res.status(200).json({
            success: true,
            data: Country
        });
    } catch (error) {
        res.status(500).json({ message: "server error", error });
        console.log(`error in getCountryById:${error}`);
    }
}
export const exportCountry = async (req, res) => {
    try {
        const countries = await country.find();
        const workbook = new ExcelJS.Workbook();
        const worksheet = workbook.addWorksheet("Country Data");
        worksheet.columns = [
            { header: "Country Name", key: "countryName", width: 20 },
            { header: "Country Code", key: "countryCode", width: 20 },
        ];

        countries.forEach((country) => {
            worksheet.addRow({
                countryName: country.countryName,
                countryCode: country.countryCode,
            })
        });

        const fileName = "countries.xlsx";
        const folderPath = path.join("reports", "/");

        const filePath = path.join(folderPath, fileName);
        await workbook.xlsx.writeFile(filePath);
        res.status(200).json({ fileName });

    } catch (error) {
        res.status(500).json(`Error in countryUser${error}`);
    }
};