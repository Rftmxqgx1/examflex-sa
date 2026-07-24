import { Controller, Get, Res } from "@nestjs/common";
import { Response } from "express";
import { Public } from "./auth/jwt-auth.decorator";
import * as fs from "fs";
import * as path from "path";

function serveHtml(res: Response, ...locations: string[]) {
  for (const loc of locations) {
    if (fs.existsSync(loc)) {
      return res.type("text/html").send(fs.readFileSync(loc, "utf-8"));
    }
  }
  return res.status(404).json({ error: "Page not found" });
}

@Controller()
export class AppController {
  @Get()
  @Public()
  root(@Res() res: Response) {
    serveHtml(res,
      path.join(process.cwd(), "preview.html"),
      path.join(process.cwd(), "public", "preview.html"),
    );
  }

  @Get("login")
  @Public()
  login(@Res() res: Response) {
    serveHtml(res,
      path.join(process.cwd(), "login.html"),
      path.join(process.cwd(), "public", "login.html"),
    );
  }

  @Get("register")
  @Public()
  register(@Res() res: Response) {
    serveHtml(res,
      path.join(process.cwd(), "register.html"),
      path.join(process.cwd(), "public", "register.html"),
    );
  }

  @Get("onboard")
  @Public()
  onboard(@Res() res: Response) {
    serveHtml(res,
      path.join(process.cwd(), "onboard.html"),
      path.join(process.cwd(), "public", "onboard.html"),
    );
  }

  @Get("dashboard")
  @Public()
  dashboard(@Res() res: Response) {
    serveHtml(res,
      path.join(process.cwd(), "dashboard.html"),
      path.join(process.cwd(), "public", "dashboard.html"),
    );
  }

  @Get("papers")
  @Public()
  papers(@Res() res: Response) {
    serveHtml(res,
      path.join(process.cwd(), "papers.html"),
      path.join(process.cwd(), "public", "papers.html"),
    );
  }

  @Get("analytics")
  @Public()
  analytics(@Res() res: Response) {
    serveHtml(res,
      path.join(process.cwd(), "analytics.html"),
      path.join(process.cwd(), "public", "analytics.html"),
    );
  }

  @Get("health")
  @Public()
  health() {
    return { status: "ok", service: "examflex-sa" };
  }
}
