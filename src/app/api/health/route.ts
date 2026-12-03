import { NextRequest, NextResponse } from "next/server";

interface HealthResponse {
    success: boolean,
    health: string,
}
export const GET = async (request: NextRequest): Promise<NextResponse<HealthResponse>> => {
    const res: HealthResponse = {
        success: true,
        health: "OK"
    }
    return NextResponse.json(res)
}