import { Controller, Get, Res } from "@nestjs/common";
import { Response } from "express";
import { Public } from "./auth/jwt-auth.decorator";
import * as fs from "fs";
import * as path from "path";

@Controller()
export class AppController {
  @Get()
  @Public()
  root(@Res() res: Response) {
    const paths = [
      path.join(process.cwd(), "preview.html"),
      path.join(process.cwd(), "public", "preview.html"),
    ];
    for (const htmlPath of paths) {
      if (fs.existsSync(htmlPath)) {
        const html = fs.readFileSync(htmlPath, "utf-8");
        return res.type("text/html").send(html);
      }
    }
    return res.status(200).json({ status: "ok", service: "examflex-sa" });
  }

  @Get("login")
  @Public()
  login(@Res() res: Response) {
    const paths = [
      path.join(process.cwd(), "login.html"),
      path.join(process.cwd(), "public", "login.html"),
    ];
    for (const htmlPath of paths) {
      if (fs.existsSync(htmlPath)) {
        const html = fs.readFileSync(htmlPath, "utf-8");
        return res.type("text/html").send(html);
      }
    }
    return res.status(404).json({ error: "Login page not found" });
  }

  @Get("register")
  @Public()
  register(@Res() res: Response) {
    const paths = [
      path.join(process.cwd(), "register.html"),
      path.join(process.cwd(), "public", "register.html"),
    ];
    for (const htmlPath of paths) {
      if (fs.existsSync(htmlPath)) {
        const html = fs.readFileSync(htmlPath, "utf-8");
        return res.type("text/html").send(html);
      }
    }
    return res.status(404).json({ error: "Register page not found" });
  }

  @Get("onboard")
  @Public()
  onboard(@Res() res: Response) {
    const paths = [
      path.join(process.cwd(), "onboard.html"),
      path.join(process.cwd(), "public", "onboard.html"),
    ];
    for (const htmlPath of paths) {
      if (fs.existsSync(htmlPath)) {
        const html = fs.readFileSync(htmlPath, "utf-8");
        return res.type("text/html").send(html);
      }
    }
    return res.status(404).json({ error: "Onboard page not found" });
  }

  @Get("dashboard")
  @Public()
  dashboard(@Res() res: Response) {
    const paths = [
      path.join(process.cwd(), "dashboard.html"),
      path.join(process.cwd(), "public", "dashboard.html"),
    ];
    for (const htmlPath of paths) {
      if (fs.existsSync(htmlPath)) {
        const html = fs.readFileSync(htmlPath, "utf-8");
        return res.type("text/html").send(html);
      }
    }
    return res.status(404).json({ error: "Dashboard page not found" });
  }

  @Get("health")
  @Public()
  health() {
    return { status: "ok", service: "examflex-sa" };
  }
}
