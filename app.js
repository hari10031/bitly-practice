import express from "express";
const app = express();
const port = 3000;
import connectDb from "./db/connect.js";
import url from "./models/url.js";

app.use(express.json());
function generateuniquecode(length = 6) {
    const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
    let result = "";
    for (let i = 0; i < length; i++) {
        const index = Math.floor(Math.random() * chars.length);
        result += chars[index];
    }
    return result;

}
app.post("/api/urls", async (req, res) => {
    try {
        const { url } = req.body;
        if (!url) {
            return res.status(400).json({
                "error": "URL is required"
            });
        }
        const uniquecode = generateuniquecode();
        const save = await url.create({ url, uniquecode });
        return res.status(200).json({
            "url": "bit.ly/" + uniquecode
        });

    } catch (err) {
        return res.status(500).json({
            "error": err.message
        });

    }



})

app.get("/:shortCode", async (req, res) => {
    try {
        const { shortCode } = req.params;
        const result = await url.findOne({ uniquecode: shortCode });

        if (!result) {
            return res.status(404).json({
                "error": "URL not found"
            });
        }
        await url.updateOne(
            {
                uniquecode: shortCode
            },
            {
                $inc: {
                    clicks: 1
                }
            }
        )

        return res.status(200).json({
            "url": result.url
        });
        s

    } catch (err) {
        return res.status(500).json({
            "error": err.message
        });

    }
})
app.get("/api/urls/:shortCode/stats", async (req, res) => {
    const { shortCode } = req.params;
    try {
        const result = await connectDb.findOne({ uniquecode: shortCode });
        if (!result) {
            return res.status(404).json({
                "error": "URL not found"
            });
        }
        // const update = await connectDb.updateOne({ uniquecode: shortCode }, { $inc: { clicks: 1 } });

        return res.status(200).json({ result });
    } catch (err) {
        return res.status(500).json({
            "error": err.message
        });
    }


})

app.listen(port, () => {
    connectDb();
    console.log(`Server is running on port ${port}`);
})