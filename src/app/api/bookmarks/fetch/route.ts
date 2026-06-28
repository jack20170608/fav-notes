import { NextResponse } from "next/server";
import * as cheerio from "cheerio";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { url } = body;

    if (!url) {
      return NextResponse.json(
        { error: "URL is required" },
        { status: 400 }
      );
    }

    // Validate URL
    let validUrl: URL;
    try {
      validUrl = new URL(url);
    } catch {
      return NextResponse.json(
        { error: "Invalid URL" },
        { status: 400 }
      );
    }

    // Fetch the page
    const response = await fetch(validUrl.toString(), {
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
      },
    });

    if (!response.ok) {
      return NextResponse.json(
        { error: "Failed to fetch URL" },
        { status: 500 }
      );
    }

    const html = await response.text();
    const $ = cheerio.load(html);

    // Get title
    const title =
      $("meta[property='og:title']").attr("content") ||
      $("meta[name='twitter:title']").attr("content") ||
      $("title").text() ||
      url;

    // Get description
    const description =
      $("meta[property='og:description']").attr("content") ||
      $("meta[name='twitter:description']").attr("content") ||
      $("meta[name='description']").attr("content") ||
      "";

    // Get favicon
    let favicon =
      $("link[rel='icon']").attr("href") ||
      $("link[rel='shortcut icon']").attr("href") ||
      "";

    // Make favicon absolute
    if (favicon && !favicon.startsWith("http")) {
      if (favicon.startsWith("//")) {
        favicon = validUrl.protocol + favicon;
      } else if (favicon.startsWith("/")) {
        favicon = validUrl.origin + favicon;
      } else {
        favicon = validUrl.origin + "/" + favicon;
      }
    }

    // Default to Google's favicon service
    if (!favicon) {
      favicon = `https://www.google.com/s2/favicons?domain=${validUrl.hostname}&sz=64`;
    }

    return NextResponse.json({
      url: validUrl.toString(),
      title: title.trim(),
      description: description.trim(),
      favicon,
    });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to fetch URL metadata" },
      { status: 500 }
    );
  }
}