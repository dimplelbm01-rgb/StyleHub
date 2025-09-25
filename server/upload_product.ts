import express from "express";
import multer from "multer";
import path from "path";
import { fileURLToPath } from "url";

const router = express.Router();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
console.log("PATH GET ", __dirname);

// Set up multer to store files in /uploads
const storage = multer.diskStorage({
    destination: __dirname + "/uploads/",
    filename: (req, file, cb) => {
        const ext = path.extname(file.originalname);
        const uniqueName = `${Date.now()}-${Math.round(Math.random() * 1e9)}${ext}`;
        cb(null, uniqueName);
    },
});

const upload = multer({ storage });

router.post("/upload", upload.single("image"), (req, res) => {
    console.log("HIT POASM1", import.meta.url);
    try {
        if (!req.file)
            return res.status(400).json({ error: "No file uploaded" });
        if (process.env.NODE_ENV == "production") {
            const url = `https://stylehub-demo.lbmsolutions.digital/uploads/${req.file.filename}`;
            res.json({ url });
        } else {
            const url = `${process.env.HOST}:${process.env.PORT}/uploads/${req.file.filename}`;
            res.json({ url });
        }
    } catch (e) {
        res.json(500).json({ error: "Upload failed" });
    }
});

export default router;
