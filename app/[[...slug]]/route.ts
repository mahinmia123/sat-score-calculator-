import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ slug?: string[] }> }
) {
  const { slug } = await params;
  const slugPath = slug ? slug.join("/") : "";
  
  let filePath = "";
  let contentType = "text/html; charset=utf-8";
  
  if (slugPath === "") {
    filePath = path.join(process.cwd(), "index.html");
  } else if (slugPath === "sitemap.xml") {
    filePath = path.join(process.cwd(), "sitemap.xml");
    contentType = "application/xml; charset=utf-8";
  } else if (slugPath === "robots.txt") {
    filePath = path.join(process.cwd(), "robots.txt");
    contentType = "text/plain; charset=utf-8";
  } else {
    // Locate either directory/index.html or path.html
    const dirHtml = path.join(process.cwd(), slugPath, "index.html");
    const fileHtml = path.join(process.cwd(), slugPath + ".html");
    
    if (fs.existsSync(dirHtml)) {
      filePath = dirHtml;
    } else if (fs.existsSync(fileHtml)) {
      filePath = fileHtml;
    } else {
      // Direct file fallback
      const directFile = path.join(process.cwd(), slugPath);
      if (fs.existsSync(directFile) && !fs.lstatSync(directFile).isDirectory()) {
        filePath = directFile;
        if (slugPath.endsWith(".xml")) {
          contentType = "application/xml; charset=utf-8";
        } else if (slugPath.endsWith(".txt")) {
          contentType = "text/plain; charset=utf-8";
        } else if (slugPath.endsWith(".css")) {
          contentType = "text/css; charset=utf-8";
        }
      } else {
        // Fallback to main index.html for smooth client-side or 404
        filePath = path.join(process.cwd(), "index.html");
      }
    }
  }
  
  try {
    if (fs.existsSync(filePath)) {
      const content = fs.readFileSync(filePath);
      return new NextResponse(content, {
        headers: {
          "Content-Type": contentType,
          "Cache-Control": "no-store, max-age=0, must-revalidate",
        },
      });
    }
  } catch (err) {
    console.error("Error serving static file:", err);
  }
  
  return new NextResponse("File Not Found", { status: 404 });
}
