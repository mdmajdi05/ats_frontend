import { NextRequest, NextResponse } from "next/server";

interface StatusResponse {
    success: boolean,
    status: string,
}
export const GET = async (request: NextRequest): Promise<NextResponse<StatusResponse>> => {
    const res: StatusResponse = {
        success: true,
        status: "Implemented to be later"
    }
    return NextResponse.json(res)
}