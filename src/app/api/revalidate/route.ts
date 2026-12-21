import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";

export async function POST() {
  try {
    revalidatePath("/", "layout");
    revalidatePath("/");
    revalidatePath("/shop");
    revalidatePath("/hot-offers");
    return NextResponse.json({ revalidated: true, now: Date.now() });
  } catch (err: unknown) {
    return NextResponse.json(
      {
        revalidated: false,
        error: err instanceof Error ? err.message : "Revalidation failed",
      },
      { status: 500 }
    );
  }
}
