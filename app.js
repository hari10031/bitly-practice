import express from "express";
const app = express();
const port = 3000;
import connectDb from "./db/connect.js";
import Url from "./models/url.js";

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

function isAlphanumeric(str) {
    const regex = /^[a-zA-Z0-9]+$/;
    return regex.test(str);
}
app.post("/api/urls", async (req, res) => {
    try {
        const { url, customCode, expiresAt } = req.body;
        if (!url || url.trim() === "") {
            return res.status(400).json({
                "error": "URL is required"
            });
        }
        let validurl = new URL(url);
        try {

            return res.status(400).json({
                "error": "Invalid URL"
            });

        } catch (err) {
            return res.status(400).json({
                error: "Invalid URL"
            });
        }
        if (validurl.protocol !== "http:" && validurl.protocol !== "https:") {
            return res.status(400).json({
                error: "Only HTTP and HTTPS URLs are allowed"
            });
        }

        if (customCode && customCode.trim() !== "" && customCode.trim().length >= 3 && customCode.trim().length <= 20 && isAlphanumeric(customCode)) {
            const duplicate = await Url.findOne({
                uniquecode: customCode
            });
            if (duplicate) {
                return res.status(409).json({
                    "error": "Custom code already exists! Try with other one!!"
                });
            }
            if (expiresAt && new Date(expiresAt) < new Date()) {
                return res.status(400).json({
                    "error": "Expiration date must be in the future"
                });
            }
            await Url.create({ url, uniquecode: customCode, expiresAt });

            return res.status(200).json({
                "url": "bit.ly/" + customCode
            });
        }
        let uniquecode;
        while (true) {

            uniquecode = generateuniquecode();
            const notunique = await Url.findOne({ uniquecode });
            if (!notunique) {
                break;
            }

        }
        if (expiresAt && new Date(expiresAt) < new Date()) {
            return res.status(400).json({
                "error": "Expiration date must be in the future"
            });
        } else if (expiresAt && new Date(expiresAt) < new Date()) {
            await Url.create({ url, uniquecode, expiresAt });

            return res.status(200).json({
                "url": "bit.ly/" + uniquecode
            });
        }
        const save = await Url.create({ url, uniquecode });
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
        const result = await Url.findOne({ uniquecode: shortCode });

        if (!result) {
            return res.status(404).json({
                "error": "URL not found"
            });
        }
        if (result.expiresAt && new Date(result.expiresAt) < new Date()) {
            return res.status(410).json({
                "error": "URL has expired"
            });
        }
        await Url.updateOne(
            {
                uniquecode: shortCode
            },
            {
                $inc: {
                    clicks: 1
                }
            }
        )

        return res.status(200).redirect(result.url);


    } catch (err) {
        return res.status(500).json({
            "error": err.message
        });

    }
})
app.get("/api/urls/:shortCode/stats", async (req, res) => {
    const { shortCode } = req.params;
    try {
        const result = await Url.findOne({ uniquecode: shortCode });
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


app.delete("/api/urls/:shortCode", async (req, res) => {
    try {
        const { shortCode } = req.params;
        const result = await Url.findOne({ uniquecode: shortCode });
        if (!result) {
            return res.status(404).json({
                "error": "URL not found"
            });
        }
        await Url.deleteOne({ uniqueCode: shortCode });
        return res.status(200).json({
            "message": "URL deleted successfully"
        });

    } catch (err) {
        return res.status(500).json({
            "error": err.message
        });
    }
})


app.patch("/api/urls/:shortCode", async (req, res) => {
    try {
        const { shortCode } = req.params;
        const { expiresAt } = req.body;
        const result = await Url.findOne({ uniquecode: shortCode });
        if (!result) {
            return res.status(404).json({
                "error": "URL not found"
            });
        }
        if (expiresAt && new Date(expiresAt) < new Date()) {
            return res.status(400).json({
                "error": "Expiration date must be in the future"
            });
        }
        await Url.updateOne({ uniquecode: shortCode }, { expiresAt });
        return res.status(200).json({
            "message": "Expiration date updated successfully"
        })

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