export interface OutgoingDocument {
    id: number;
    category: "legal_docs" | "memo" | "fuel_requests";
    date: string;
    particulars?: string;
    type?: string;
    recipient?: string;
    vehicle?: string;
    driver?: string;
    amount?: string;
    file_path?: string;
    created_at: string;
    updated_at: string;
    user?: {
        id: number;
        name: string;
        department: string;
    };
    [key: string]: any;
}
