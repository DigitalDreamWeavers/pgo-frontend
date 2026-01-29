/**
 * Service for fetching Philippine location data from the PSGC API
 * Reference: https://psgc.gitlab.io/api/
 */

const BASE_URL = "https://psgc.gitlab.io/api";
const TARLAC_PROVINCE_CODE = "036900000";

export interface Municipality {
    code: string;
    name: string;
    oldName: string;
    isCity: boolean;
    provinceCode: string;
    regionCode: string;
    islandGroupCode: string;
}

export interface Barangay {
    code: string;
    name: string;
    oldName: string;
    cityCode: string;
    municipalityCode: string;
    provinceCode: string;
    regionCode: string;
    islandGroupCode: string;
}

export const locationService = {
    /**
     * Get all municipalities/cities in Tarlac province
     */
    async getTarlacMunicipalities(): Promise<Municipality[]> {
        try {
            const response = await fetch(`${BASE_URL}/provinces/${TARLAC_PROVINCE_CODE}/cities-municipalities.json`);
            if (!response.ok) throw new Error("Failed to fetch municipalities");
            const data = await response.json();
            // Sort alphabetically for better UX
            return data.sort((a: Municipality, b: Municipality) => a.name.localeCompare(b.name));
        } catch (error) {
            console.error("Error fetching Tarlac municipalities:", error);
            return [];
        }
    },

    /**
     * Get all barangays for a specific municipality/city code
     */
    async getBarangays(municipalityCode: string): Promise<Barangay[]> {
        if (!municipalityCode) return [];
        try {
            const response = await fetch(`${BASE_URL}/cities-municipalities/${municipalityCode}/barangays.json`);
            if (!response.ok) throw new Error("Failed to fetch barangays");
            const data = await response.json();
            // Sort alphabetically for better UX
            return data.sort((a: Barangay, b: Barangay) => a.name.localeCompare(b.name));
        } catch (error) {
            console.error("Error fetching barangays:", error);
            return [];
        }
    }
};
