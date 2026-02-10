import express from "express";

const app = express();
app.use(express.json());

const EMAIL = "vaibhav1073.be23@chitkara.edu.in";

const GEMINI_KEY = process.env.GEMINI_KEY;

function fib(n) {
    if (n === 1) return [0];
    if (n === 2) return [0, 1];

    const ans = [0, 1];
    for (let i = 2; i < n; i++) {
        ans.push(ans[i - 1] + ans[i - 2]);
    }

    return ans;
}


function isPrime(n) {
    if (n < 2) return false;
    if (n === 2 || n === 3) return true;
    if (n % 2 === 0 || n % 3 === 0) return false;

    for (let i = 5; i * i <= n; i += 6) {
        if (n % i === 0 || n % (i + 2) === 0) return false;
    }

    return true;
}


function f(a, b) {
    if (b === 0) {
        return Math.abs(a);
    }
    return f(b, a % b);
}
function lcm(arr) {
    return arr.reduce((a, b) => (a * b) / f(a, b));
}
function hcf(arr) {
    return arr.reduce(f);
}


async function askAI(q) {
    const model = "gemini-2.5-flash";
    const url =
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;

    const data = {
        contents: [
            {
                role: "user",
                parts: [
                    { text: q }
                ]
            }
        ]
    };

    const response = await fetch(url, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "X-goog-api-key": GEMINI_KEY
        },
        body: JSON.stringify(data)
    });

    const result = await response.json();

    return result.candidates[0].content.parts[0].text;
}


app.post("/bfhl", async (req, res) => {
    try {
        const b = req.body;
        let data = null;

        if (b.fibonacci !== undefined) {
            if (typeof b.fibonacci !== "number" || b.fibonacci < 0)
                return res.status(400).json({ is_success: false });

            data = fib(b.fibonacci);
        }
        else if (b.prime !== undefined) {
            if (!Array.isArray(b.prime))
                return res.status(400).json({ is_success: false });

            data = b.prime.filter(isPrime);
        }
        else if (b.lcm !== undefined) {
            if (!Array.isArray(b.lcm))
                return res.status(400).json({ is_success: false });

            data = lcm(b.lcm);
        }
        else if (b.hcf !== undefined) {
            if (!Array.isArray(b.hcf))
                return res.status(400).json({ is_success: false });

            data = hcf(b.hcf);
        }
        else if (b.AI !== undefined) {
            if (typeof b.AI !== "string")
                return res.status(400).json({ is_success: false });

            data = await askAI(b.AI);
        }
        else {
            return res.status(400).json({ is_success: false });
        }

        res.json({
            is_success: true,
            official_email: EMAIL,
            data
        });

    } catch (e) {
        res.status(500).json({ is_success: false });
    }
});

app.get("/health", (req, res) => {
    res.json({
        is_success: true,
        official_email: EMAIL
    });
});

export default app;