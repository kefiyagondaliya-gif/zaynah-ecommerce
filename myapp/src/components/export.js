import axios from "axios";

export const exportFile = async (apiUrl, fileUrl) => {
  try {
    const res = await axios.get(apiUrl);

    if (res.status === 200) {
      window.open(fileUrl, "_blank");
    } else {
      alert("Download failed");
    }
  } catch (error) {
    console.log("Export error:", error);
    alert("Something went wrong while exporting");
  }
};
