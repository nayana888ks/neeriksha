import { NextRequest, NextResponse } from "next/server";
import { deleteIssue } from "@/lib/issuesStore";

export async function DELETE(req: NextRequest) {
  try {
    const url = new URL(req.url);
    let id = url.searchParams.get("id");
    
    // Also try pathname-based ID extraction (for /api/issues/delete/[id] format)
    if (!id && req.nextUrl.pathname) {
      const parts = req.nextUrl.pathname.split("/");
      id = parts[parts.length - 1];
    }

    if (!id) {
      return NextResponse.json(
        { ok: false, message: "Missing issue id" },
        { status: 400 }
      );
    }

    const deleted = deleteIssue(id);

    if (!deleted) {
      return NextResponse.json(
        { ok: false, message: "Issue not found" },
        { status: 404 }
      );
    }

    // Also try to delete from backend
    try {
      await fetch(`http://localhost:5000/api/reports/${id}`, {
        method: "DELETE",
      });
    } catch (err) {
      console.warn("Could not delete from backend", err);
    }

    return NextResponse.json(
      { ok: true, message: "Issue deleted" },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error in DELETE /api/issues/delete:", error);
    return NextResponse.json(
      { ok: false, message: "Internal server error" },
      { status: 500 }
    );
  }
}
