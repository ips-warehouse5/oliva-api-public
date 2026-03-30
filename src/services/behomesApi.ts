import axios from "axios";
import envs from "@/utils/envConfig";

const API_URL = envs.BEHOMES_API_URL!;
const API_KEY = envs.BEHOMES_API_KEY!;
const OBJECTS_PER_PAGE = Number(envs.BEHOMES_OBJECTS_PER_PAGE || 10);
const TIMEOUT = Number(envs.BEHOMES_API_TIMEOUT_MS || 20000);

export interface BehomesApiResponse {
    filter_params: {
        max_pages: number;
    };
    response: any[];
}

export async function fetchBehomesPage(page: number): Promise<BehomesApiResponse> {
    const res = await axios.get(API_URL, {
        params: {
            api_key: API_KEY,
            filter: "yes",
            objects_per_page: OBJECTS_PER_PAGE,
            page,
            object_status: "active"
        },
        timeout: TIMEOUT
    });

    return res.data;
}
