import fs from "fs";
import path from "path";

const deleteFiles = (files = []) => {
  files.forEach((file) => {
    if (!file) return;

    // ALWAYS convert to absolute path
    const absolutePath = path.resolve(process.cwd(), file);

    // console.log("Deleting:", absolutePath);

    if (fs.existsSync(absolutePath)) {
      fs.unlinkSync(absolutePath);
    } else {
      console.log("File not found:", absolutePath);
    }
  });
};

export default deleteFiles;
