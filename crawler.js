import fs from "fs/promises";
import fetch from "node-fetch";
import * as cheerio from "cheerio";

const BASE = "https://wireui.dev";

const pagesToCrawl = [
    "/getting-started",
    "/components",
    "/components/button",
    "/components/icon",
    "/components/badge",
    "/components/avatar",
    "/components/alert",
    "/components/card",
    "/components/dropdown",
    "/components/modal",
    "/components/input",
    "/components/textarea",
    "/components/select",
    "/components/checkbox",
    "/components/radio",
    "/components/toggle",
    "/components/color-picker",
    "/components/time-picker",
    "/components/datetime-picker",
    "/components/phone",
    "/components/currency",
    "/components/password",
    "/components/number",
    "/components/maskable",
    "/actions",
    "/actions/notifications",
];

async function fetchPage(path) {
    const res = await fetch(BASE + path);
    if (!res.ok) throw new Error(`Failed: ${path} (${res.status})`);

    const html = await res.text();
    const $ = cheerio.load(html);

    const title =
        $("h1").first().text().trim() ||
        $("title").text().trim();

    const content =
        $("main").text().trim() ||
        $("article").text().trim() ||
        $("body").text().trim();

    return { path, url: BASE + path, title, content };
}

async function main() {
    const results = [];

    for (const path of pagesToCrawl) {
        try {
            const page = await fetchPage(path);
            console.log("Fetched:", path);
            results.push(page);
        } catch (e) {
            console.error("Error:", path, e.message);
        }
    }

    await fs.mkdir("data", { recursive: true });
    await fs.writeFile("data/pages.json", JSON.stringify(results, null, 2), "utf8");
    console.log(`Offline cache saved to data/pages.json (${results.length} pages)`);
}

main();
